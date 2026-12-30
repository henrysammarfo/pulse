//! Pulse and the port working together on one session.

use ::flybypulse::{Config, PulseClient, PulseError, ReactEvent, record::Board};
use flyby_engine::*;
use thruput_sdk::*;

const HOME: StellarAddress = StellarAddress::Contract([7; 32]);

fn who(name: &str) -> ContractAddress {
    ContractAddress::named(name)
}
fn port() -> FlybyPortClient {
    FlybyPortClient::new(&who("port"))
}
fn pulse() -> PulseClient {
    PulseClient::new(&who("pulse"))
}
fn board(love: u64, fire: u64, clap: u64, wow: u64) -> Board {
    Board {
        love,
        fire,
        clap,
        wow,
    }
}
fn key() -> Key {
    b"pulse".as_slice().try_into().unwrap()
}

struct Session(TestEnvironmentHandle);

impl Session {
    fn new() -> Self {
        let env = TestEnvironment::no_cost();
        flyby_port::register_mock_contract(&env).deploy_contract_to(&who("port"));
        ::flybypulse::register_mock_contract(&env).deploy_contract_to(&who("pulse"));
        let s = Session(env);
        s.run("operator", || {
            port().initialize(&who("operator"));
            pulse().initialize(&Config {
                port: Address::new(who("port")),
                home: HOME,
            });
        })
        .assert_success();
        s.next_block();
        s
    }

    fn open() -> Self {
        let s = Self::new();
        s.receive(HOME, Board::new()).assert_success();
        s.next_block();
        s
    }

    fn run<R: xdr::WriteXDR + 'static>(
        &self,
        caller: &str,
        f: impl FnOnce() -> R + std::panic::UnwindSafe + 'static,
    ) -> TransactResult {
        self.0.transact(|tx| tx.call(&who(caller)).run(f))
    }

    fn next_block(&self) {
        self.0.advance_block();
    }

    fn at(&self, ns: u64) {
        self.0.advance_block_at(TimePoint::new(ns));
    }

    fn now(&self) -> u64 {
        let t = self
            .run("alice", get_block_timepoint)
            .assert_return_as::<TimePoint>();
        *t
    }

    fn receive(&self, app: StellarAddress, initial: Board) -> TransactResult {
        self.run("operator", move || {
            port().receive(
                1,
                &who("pulse"),
                &app,
                key(),
                initial.to_state(),
                Data::default(),
            )
        })
    }

    fn react(&self, kind: u32) -> TransactResult {
        self.run("alice", move || pulse().react(1, kind))
    }

    fn save(&self) -> TransactResult {
        self.run("alice", || pulse().save(1))
    }

    fn board(&self) -> Option<Board> {
        self.run("alice", || pulse().board(1)).assert_return_as()
    }
}

fn commits(result: &TransactResult) -> Vec<(u64, u64, State, bool)> {
    let mut state: Vec<u8> = result
        .filter_events::<StateEvent>(&who("port"))
        .iter()
        .flat_map(|e| e.payload().part.as_slice().to_vec())
        .collect();
    result
        .filter_events::<CommitEvent>(&who("port"))
        .iter()
        .map(|e| {
            let c = e.payload();
            assert_eq!(c.app, HOME);
            state.extend_from_slice(c.state.as_slice());
            let state = std::mem::take(&mut state);
            let id = e.topic(1).unwrap().as_ref()[24..].try_into().unwrap();
            (
                u64::from_be_bytes(id),
                c.number,
                state.as_slice().try_into().unwrap(),
                c.release,
            )
        })
        .collect()
}

fn saved(result: &TransactResult) -> Vec<(u64, Board, bool)> {
    commits(result)
        .into_iter()
        .map(|(id, _, state, release)| (id, Board::from_state(&state).unwrap(), release))
        .collect()
}

const SECOND: u64 = 1_000_000_000;

#[test]
fn all_four_reactions_add_up_also_several_in_one_block() {
    let s = Session::open();
    for _ in 0..3 {
        for kind in 0..4 {
            let r = s.react(kind);
            r.assert_success();
            assert_eq!(r.filter_events::<ReactEvent>(&who("pulse")).len(), 1);
        }
    }
    s.run("bob", || pulse().react(1, 2)).assert_success();
    s.next_block();
    assert_eq!(s.board(), Some(board(3, 3, 4, 3)));

    s.react(0).assert_success();
    s.next_block();
    assert_eq!(s.board(), Some(board(4, 3, 4, 3)));
}

#[test]
fn an_unknown_reaction_is_refused() {
    let s = Session::open();
    for kind in [4, 5, u32::MAX] {
        assert_eq!(
            s.react(kind).assert_abort_as::<PulseError>(),
            PulseError::NoSuchReaction
        );
    }
    s.next_block();
    assert_eq!(s.board(), Some(Board::new()));
}

#[test]
fn a_save_commits_the_full_board_at_most_every_five_seconds() {
    let s = Session::open();
    for kind in [0, 0, 1, 3, 2, 3] {
        s.react(kind).assert_success();
    }
    s.next_block();
    let start = s.now() + SECOND;
    s.at(start);

    let first = s.save();
    first.assert_success();
    assert_eq!(saved(&first), [(1, board(2, 1, 1, 2), false)]);
    assert!(!s.run("bob", || pulse().save(1)).is_success());

    s.at(start + SECOND);
    s.react(1).assert_success();
    assert_eq!(
        s.save().assert_abort_as::<PulseError>(),
        PulseError::SavedTooSoon
    );
    s.at(start + 5 * SECOND - 1);
    assert_eq!(
        s.save().assert_abort_as::<PulseError>(),
        PulseError::SavedTooSoon
    );
    s.at(start + 5 * SECOND);
    let second = s.save();
    second.assert_success();
    assert_eq!(saved(&second), [(1, board(2, 2, 1, 2), false)]);
}

#[test]
fn after_a_release_reactions_and_saves_are_refused() {
    let s = Session::new();
    s.receive(HOME, board(1, 2, 3, 4)).assert_success();
    s.next_block();
    s.react(0).assert_success();
    s.react(3).assert_success();
    s.next_block();

    s.run("alice", || {
        FlybyAppClient::new(&who("pulse")).flyby_release(1)
    })
    .assert_abort();
    s.next_block();

    let gone = s.run("operator", || {
        FlybyAppClient::new(&who("pulse")).flyby_release(1)
    });
    gone.assert_success();
    assert_eq!(saved(&gone), [(1, board(2, 2, 3, 5), true)]);
    s.next_block();

    assert_eq!(
        s.react(0).assert_abort_as::<PulseError>(),
        PulseError::NotHere
    );
    assert_eq!(
        s.save().assert_abort_as::<PulseError>(),
        PulseError::NotHere
    );
    s.next_block();
    assert_eq!(s.board(), None);
}

#[test]
fn a_board_from_another_contract_is_refused() {
    let s = Session::new();
    let stranger = StellarAddress::Contract([9; 32]);
    assert_eq!(
        s.receive(stranger, Board::new())
            .assert_abort_as::<PulseError>(),
        PulseError::Stranger
    );
}

#[test]
fn a_reaction_in_the_block_of_a_save_is_not_lost() {
    let s = Session::open();
    let first = s.save();
    first.assert_success();
    assert_eq!(saved(&first), [(1, Board::new(), false)]);
    assert!(!s.react(0).is_success());
    s.next_block();
    s.react(0).assert_success();
    s.next_block();
    assert_eq!(s.board(), Some(board(1, 0, 0, 0)));
}

//! Pulse on the session: one shared board. Anyone may add a reaction, and
//! reactions only ever add up, so any number of them fit in one block.
//! Its Stellar half is `apps/flybypulse/stellar`.
#![cfg_attr(not(feature = "dev"), no_std)]

use flyby_engine::*;
use thruput_sdk::storage::{Deletable, Node, Value};
use thruput_sdk::*;

#[path = "../../stellar/src/record.rs"]
pub mod record;
use record::Board;

thruput_sdk::declare_mock_contract!();

#[contract_exception]
pub enum PulseError {
    AlreadyInitialized = 1,
    /// The record came from a contract other than Pulse on Stellar.
    Stranger = 2,
    NotAllowed = 3,
    /// The board is not on the session, or has gone home.
    NotHere = 4,
    BadState = 5,
    /// A reaction is 0 (love), 1 (fire), 2 (clap) or 3 (wow).
    NoSuchReaction = 6,
    /// Somebody saved less than 5 seconds ago.
    SavedTooSoon = 7,
}

#[contract_type]
#[cfg_attr(feature = "dev", derive(Debug))]
pub struct Config {
    pub port: Address<FlybyPortClient>,
    /// The Pulse contract on Stellar.
    pub home: StellarAddress,
}

/// Someone added a reaction. Pages read the board again when they hear it.
#[derive(Event, Clone, Debug)]
pub struct ReactEvent {
    #[topic]
    pub delegation: u64,
    pub kind: u32,
}

/// The board was saved to Stellar.
#[derive(Event, Clone, Debug)]
pub struct SaveEvent {
    #[topic]
    pub delegation: u64,
    pub total: u64,
}

#[thruput_sdk::storage]
#[cfg_attr(feature = "dev", derive(Debug))]
pub struct Pulse {
    config: Value<Config>,
    /// The loan the board is here under. Missing while it is home.
    here: Value<u64>,
    board: Node<Sums<Board>>,
    /// When the board was last saved, in nanoseconds.
    last_save: Value<u64>,
}

const SAVE_GAP_NS: u64 = 5_000_000_000;

impl Pulse {
    fn is_here(&self, delegation: u64) -> bool {
        self.here.try_get().none_if_missing() == Some(delegation)
    }

    fn current(&self) -> Board {
        self.board.get()
    }
}

#[contract(throws = PulseError, emits(ReactEvent, SaveEvent))]
impl Pulse {
    pub fn initialize(&mut self, config: &Config) {
        ensure(
            self.config.try_get().none_if_missing().is_none(),
            PulseError::AlreadyInitialized,
        );
        self.config.set_exclusive(config);
    }

    /// The loan the board is here under, or none while it is home.
    pub fn here(&self) -> Option<u64> {
        self.here.try_get().none_if_missing()
    }

    /// The board as it is on the session right now. None while it is home.
    pub fn board(&self, delegation: u64) -> Option<Board> {
        self.is_here(delegation).then(|| self.current())
    }

    /// Adds one reaction from anyone.
    pub fn react(&mut self, delegation: u64, kind: u32) {
        ensure(self.is_here(delegation), PulseError::NotHere);
        ensure(kind < 4, PulseError::NoSuchReaction);
        self.board.add(|board| {
            board.react(kind);
        });
        log_event(&ReactEvent { delegation, kind });
    }

    /// Saves the whole board to Stellar. Anyone may ask.
    pub fn save(&mut self, delegation: u64) {
        ensure(self.is_here(delegation), PulseError::NotHere);
        let now: u64 = *get_block_timepoint();
        if let Some(last) = self.last_save.try_get().none_if_missing() {
            ensure(
                now.saturating_sub(last) >= SAVE_GAP_NS,
                PulseError::SavedTooSoon,
            );
        }
        self.last_save.set_exclusive(&now);
        let board = self.current();
        let state = board.to_state();
        // Written anew, as that is exclusive: a reaction in this block has to run again rather than be left out.
        self.board.delete_exclusive();
        self.board.add(|sums| *sums = board.clone());
        self.config.get().port.client().commit(delegation, state);
        log_event(&SaveEvent {
            delegation,
            total: board.total(),
        });
    }
}

#[contract]
impl FlybyApp for Pulse {
    fn flyby_receive(
        &mut self,
        delegation: u64,
        app: &StellarAddress,
        _key: Key,
        state: State,
        _data: Data,
    ) {
        let config = self.config.get();
        ensure(config.port == get_caller(), PulseError::NotAllowed);
        ensure(*app == config.home, PulseError::Stranger);
        let board = if state.is_empty() {
            Board::new()
        } else {
            Board::from_state(&state).or_throw(PulseError::BadState)
        };
        self.here.set_exclusive(&delegation);
        self.board.delete_exclusive();
        self.board.add(|sums| *sums = board.clone());
    }

    /// The board goes home when its owner asks for it on Stellar.
    fn flyby_release(&mut self, delegation: u64) {
        let port = self.config.get().port;
        ensure(
            get_caller() == port.client().operator(),
            PulseError::NotAllowed,
        );
        ensure(self.is_here(delegation), PulseError::NotHere);
        let board = self.current();
        let state = board.to_state();
        self.board.delete_exclusive();
        self.here.delete_exclusive();
        port.client().release(delegation, state);
    }
}

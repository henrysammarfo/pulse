extern crate std;

use super::*;
use flyby_hub::testutils::TestHub;
use soroban_sdk::testutils::Address as _;

fn world() -> (Env, TestHub, PulseClient<'static>) {
    let chain = Env::default();
    chain.mock_all_auths();
    let hub = TestHub::new(&chain);
    let owner = Address::generate(&chain);
    let pulse = chain.register(Pulse, (hub.hub.address.clone(), owner));
    (chain.clone(), hub, PulseClient::new(&chain, &pulse))
}

fn saved(chain: &Env, love: u64, fire: u64, clap: u64, wow: u64) -> Bytes {
    Board { love, fire, clap, wow }.to_state(chain)
}

#[test]
fn the_board_goes_out_and_comes_home() {
    let (chain, hub, pulse) = world();
    assert_eq!(pulse.board(), Board::new());
    let id = pulse.open(&hub.operator, &BytesN::from_array(&chain, &[9; 32]));
    assert!(pulse.away());
    let key = Bytes::from_slice(&chain, b"pulse");
    let commit = |number, state: &Bytes, home| {
        hub.commit(&pulse.address, &key, id, number, state, home, None)
    };
    assert!(commit(1, &saved(&chain, 3, 1, 0, 2), false));
    assert_eq!(pulse.board(), Board { love: 3, fire: 1, clap: 0, wow: 2 });
    assert!(commit(2, &saved(&chain, 4, 1, 5, 2), true));
    assert!(!pulse.away());
    assert_eq!(pulse.board(), Board { love: 4, fire: 1, clap: 5, wow: 2 });
}

#[test]
fn a_reaction_that_goes_down_is_refused() {
    let (chain, hub, pulse) = world();
    let id = pulse.open(&hub.operator, &BytesN::from_array(&chain, &[9; 32]));
    let key = Bytes::from_slice(&chain, b"pulse");
    let commit = |number, state: &Bytes, home| {
        hub.commit(&pulse.address, &key, id, number, state, home, None)
    };
    assert!(commit(1, &saved(&chain, 3, 3, 3, 3), false));
    for home in [false, true] {
        assert!(!commit(2, &saved(&chain, 2, 3, 3, 3), home));
        assert!(!commit(2, &saved(&chain, 3, 3, 3, 2), home));
        assert!(!commit(2, &Bytes::from_array(&chain, &[0; 7]), home));
    }
    assert_eq!(pulse.board(), Board { love: 3, fire: 3, clap: 3, wow: 3 });
}

#[test]
fn only_the_hub_brings_the_board_home() {
    let (chain, _, pulse) = world();
    chain.set_auths(&[]);
    let forged = pulse.try_flyby_undelegate(&Bytes::from_slice(&chain, b"pulse"), &saved(&chain, 9, 0, 0, 0));
    assert!(forged.is_err());
    assert_eq!(pulse.board(), Board::new());
}

//! Pulse on Stellar: one shared board of reactions. The owner lends it to a
//! Flyby session, where anyone can react many times a second, and Stellar keeps
//! every saved copy. A saved copy may never lower a reaction.
#![no_std]

use flyby_stellar::{record, HubClient};
use soroban_sdk::{contract, contracterror, contractimpl, contracttype, Address, Bytes, BytesN, Env};

pub mod record;
use record::Board;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum Error {
    BadState = 1,
    NotAllowed = 2,
    /// A reaction went down.
    GoesDown = 3,
}

#[contracttype]
enum Key {
    Hub,
    Owner,
    /// The board as it last came home.
    Board,
}

#[contract]
pub struct Pulse;

#[contractimpl]
impl Pulse {
    pub fn __constructor(env: Env, hub: Address, owner: Address) {
        env.storage().instance().set(&Key::Hub, &hub);
        env.storage().instance().set(&Key::Owner, &owner);
    }

    /// Hands the board to a session. The hub refuses one that is away already.
    pub fn open(env: Env, operator: u32, engine_app: BytesN<32>) -> u64 {
        only_owner(&env);
        let state = stored(&env).to_state(&env);
        hub(&env).delegate_checked(
            &env.current_contract_address(),
            &board_key(&env),
            &state,
            &operator,
            &engine_app,
            &Bytes::new(&env),
        )
    }

    /// Asks the session to bring the board home.
    pub fn close(env: Env) -> u32 {
        only_owner(&env);
        hub(&env).request_undelegation(&env.current_contract_address(), &board_key(&env))
    }

    /// Takes the board back from a session that did not answer `close`.
    pub fn rollback(env: Env) -> Result<Board, Error> {
        only_owner(&env);
        let state = hub(&env).rollback(&env.current_contract_address(), &board_key(&env));
        let board = decode(&state)?;
        env.storage().instance().set(&Key::Board, &board);
        Ok(board)
    }

    /// The board on Stellar: the last committed one while it is on a session.
    pub fn board(env: Env) -> Result<Board, Error> {
        match hub(&env).record(&env.current_contract_address(), &board_key(&env)) {
            Some(record) => decode(&record.state),
            None => Ok(stored(&env)),
        }
    }

    /// Whether the board is on a session right now.
    pub fn away(env: Env) -> bool {
        hub(&env)
            .record(&env.current_contract_address(), &board_key(&env))
            .is_some()
    }

    /// The rule Stellar holds a session to: no reaction ever goes down.
    pub fn flyby_check(_env: Env, _key: Bytes, old: Bytes, new: Bytes) -> Result<(), Error> {
        if !decode(&new)?.keeps(&decode(&old)?) {
            return Err(Error::GoesDown);
        }
        Ok(())
    }

    pub fn flyby_undelegate(env: Env, key: Bytes, state: Bytes) -> Result<(), Error> {
        only_hub(&env);
        if key != board_key(&env) {
            return Err(Error::BadState);
        }
        env.storage().instance().set(&Key::Board, &decode(&state)?);
        Ok(())
    }
}

fn board_key(env: &Env) -> Bytes {
    Bytes::from_slice(env, b"pulse")
}

/// For what the hub calls. It keeps this contract no longer, as that would cost more than an operator pays for a commit.
fn only_hub(env: &Env) {
    let hub: Address = env.storage().instance().get(&Key::Hub).unwrap();
    hub.require_auth();
}

fn only_owner(env: &Env) {
    let owner: Address = env.storage().instance().get(&Key::Owner).unwrap();
    owner.require_auth();
}

fn hub(env: &Env) -> HubClient<'_> {
    let storage = env.storage().instance();
    // Stellar archives a contract nobody renews: this gives it 30 more days.
    storage.extend_ttl(518_400 / 2, 518_400);
    let address: Address = storage.get(&Key::Hub).unwrap();
    HubClient::new(env, &address)
}

fn stored(env: &Env) -> Board {
    env.storage()
        .instance()
        .get(&Key::Board)
        .unwrap_or_else(Board::new)
}

fn decode(state: &Bytes) -> Result<Board, Error> {
    Board::from_state(state).ok_or(Error::BadState)
}

#[cfg(test)]
mod test;

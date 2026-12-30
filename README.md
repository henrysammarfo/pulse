# Pulse

Pulse is one live reaction board that everyone shares, built on [Flyby](https://flyby.network) over Stellar testnet.

Tap Love, Fire, Clap or Wow. The reaction lands on a Flyby session, a fast chain that makes a block about every 10 milliseconds while people use it, and every open page updates on its own. Anyone can press **Save to Stellar** to write the whole board to Stellar.

**Live:** https://pulse-flyby.pages.dev

## How it works on Flyby

- **On Stellar** (`apps/flybypulse/stellar`): the Pulse contract owns one shared record, the board of four counters. Its owner lends the board to the session with `open`. Stellar checks every saved copy with `flyby_check` and refuses any copy where a reaction went down.
- **On the session** (`apps/flybypulse/contract`): the session contract holds the board while it is lent. `react(delegation, kind)` adds one to a reaction from anyone, and `save(delegation)` commits the whole board to Stellar. Reactions only add up, so many of them fit in one block. Each reaction logs a `ReactEvent`, which is how pages hear about changes.
- **The page** (`apps/flybypulse/src`): plain TypeScript. It reads the board lock from the Flyby hub, reads the live board from the session, and re-reads after each event. Each visit gets a fresh session key that lives in memory only. Nothing is kept in browser storage. The page also reads the last saved board from Stellar.

```mermaid
flowchart LR
  A[Visitor taps a reaction] --> B[Pulse on the Flyby session]
  B -- ReactEvent --> C[Every open page updates]
  B -- save: commit --> D[Flyby hub on Stellar]
  D -- flyby_check: no reaction goes down --> E[Pulse on Stellar keeps the board]
  E -- read --> C
```

## On Stellar testnet

| What | ID |
| --- | --- |
| Pulse on Stellar | [`CDG4IGKUX7PZTTHADG3YKAWFNE2QU6MZ2LS56Q2RASVU5CAJ2MEFBNDJ`](https://stellar.expert/explorer/testnet/contract/CDG4IGKUX7PZTTHADG3YKAWFNE2QU6MZ2LS56Q2RASVU5CAJ2MEFBNDJ) |
| Pulse on the session | `Gd2FyquwtUEZ4mAdGKiTSrLVnvBMTJRvwZVTtnFRwYjU` |
| Board lock (delegation) | `263` |
| Flyby hub | [`CAMH6WV4EAWIS3O3Y2EBAE6TQQX2VIJYSIU6L54PXSZ4TF5AXZZMELBM`](https://stellar.expert/explorer/testnet/contract/CAMH6WV4EAWIS3O3Y2EBAE6TQQX2VIJYSIU6L54PXSZ4TF5AXZZMELBM) |
| Session | https://session.flyby.network |

Test money only. Flyby is an unaudited testnet prototype, and people using it trust the session operator, because there are no fraud proofs.

## Run it

Needs Node 22.18 or newer, Rust with `rustup` and the `wasm32v1-none` target, the `stellar` tool 30 or newer, and a C compiler. See the [Flyby skill](https://flyby.network/skill.md).

```sh
npm install
npm run setup        # once: the session compiler
npm run contracts    # builds both contracts, and again after a contract change
npm run check        # type-checks the page
npm run dev          # deploys to the Flyby session and Stellar testnet, serves http://127.0.0.1:5180
```

Tests for the Stellar contract:

```sh
(cd stellar && cargo test -p flyby-flybypulse)
```

Put the page online, as described in [Flyby's docs](https://flyby.network/docs/online/):

```sh
cd apps/flybypulse
node deploy.ts --gateway https://session.flyby.network --dir data/online --out data/online/app.json
VITE_GATEWAY=https://session.flyby.network VITE_FLYBY=https://flyby.network npm run build
cp data/online/app.json dist/
```

Then upload `dist/` to any static host with HTTPS. `data/` holds the contract keys, so keep it private.

## License

Pulse's own code is under the MIT license. It builds on the Flyby SDK and template, which are Apache 2.0.

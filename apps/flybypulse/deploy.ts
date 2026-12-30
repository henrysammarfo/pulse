// Puts Pulse on Stellar and on a session, and lends it the shared board.
// Usage: node deploy.ts [--gateway https://session.flyby.network] [--dir data/online] [--out data/online/app.json] [--replace]

import { gas } from "@flyby/sdk";
import { Client as Home } from "@flyby/sdk/bindings/stellar/flybypulse/index.js";
import { launch } from "../launch.ts";
import { Pulse } from "./src/flybypulse.ts";

await launch({
  stellar: "flyby_flybypulse",
  engine: "flybypulse.rv32a",
  Home,
  initialize: (at, { port, home }) =>
    Pulse.v0_1.initialize.invocation(at, gas(), { config: { port, home } }),
  join: (home, session) => home.open(session),
  lends: { key: "pulse", close: (home) => home.close(), rollback: (home) => home.rollback() },
});

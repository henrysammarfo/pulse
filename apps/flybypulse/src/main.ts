// Pulse: one live reaction board shared by everyone, on a Flyby session over Stellar testnet.
// Each visitor gets a fresh session key held in memory only. Nothing is kept in browser storage.

import { engineAddress, gas, openFlyby, readOptions, run } from "@flyby/sdk";
import { GATEWAY } from "../../gateway.ts";
import { fund } from "../../storage.ts";
import { whyNot } from "../../why.ts";
import { Pulse } from "./flybypulse.ts";
import { Client as Home } from "@flyby/sdk/bindings/stellar/flybypulse/index.js";

type Board = { love: bigint; fire: bigint; clap: bigint; wow: bigint };
type Contracts = { home: string; app: string; network: string; hub: string; operator: number };

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const KEY = new TextEncoder().encode("pulse");
const NAMES = ["Love", "Fire", "Clap", "Wow"];
const buttons = [...document.querySelectorAll<HTMLButtonElement>(".react")];
const saveButton = $<HTMLButtonElement>("save");

function say(text: string, bad = false) {
  $("notice").textContent = text;
  $("notice").dataset.tone = bad ? "bad" : "";
}
function live(state: "wait" | "on" | "off", text: string) {
  $("live").dataset.state = state;
  $("liveText").textContent = text;
}
const n = (v: bigint | number) => Number(v).toLocaleString("en");
const parts = (b: Board) => [b.love, b.fire, b.clap, b.wow];
const sum = (b: Board) => b.love + b.fire + b.clap + b.wow;

let shown: bigint[] = [];
function drawBoard(board: Board) {
  const values = parts(board);
  const total = sum(board);
  values.forEach((v, i) => {
    $(`c${i}`).textContent = n(v);
    $(`b${i}`).style.width = total ? `${(Number(v) / Number(total)) * 100}%` : "0%";
    if (shown.length && v !== shown[i]) {
      const card = buttons[i]!;
      card.classList.remove("bump");
      void card.offsetWidth;
      card.classList.add("bump");
    }
  });
  shown = values;
  $("total").textContent = n(total);
}

function drawSaved(board: Board) {
  $("savedTotal").textContent = n(sum(board));
  $("savedSplit").textContent = parts(board).map((v, i) => `${NAMES[i]} ${n(v)}`).join(" · ");
}

function link(id: string, text: string, href: string) {
  const a = document.createElement("a");
  a.href = href;
  a.rel = "noopener";
  a.target = "_blank";
  a.textContent = text;
  $(id).replaceChildren(a);
}

const contracts = (await (await fetch("/app.json", { cache: "no-store" })).json()) as Contracts;
link("homeId", contracts.home, `https://stellar.expert/explorer/testnet/contract/${contracts.home}`);
$("appId").textContent = contracts.app;

const flyby = await openFlyby(GATEWAY, { expect: contracts as never }).catch((e) => {
  console.warn(e);
  return undefined;
});

if (!flyby) {
  live("off", "Offline");
  say("Can't reach the live session right now. Reload in a moment.", true);
} else {
  const app = engineAddress(contracts.app);
  const onStellar = new Home({ ...readOptions(flyby.status.network), contractId: contracts.home });
  // A fresh key for this visit, kept in memory only.
  const player = flyby.wallet(crypto.getRandomValues(new Uint8Array(32)));
  let delegation: bigint | undefined;
  let ready = false;
  let yours = 0;
  let pending = 0;

  async function findBoard() {
    const held = await flyby!.record(contracts.home, KEY);
    if (!held) return undefined;
    $("lockId").textContent = String(held.delegation);
    return held.delegation;
  }

  async function readBoard(): Promise<Board | null> {
    delegation = await findBoard();
    if (delegation === undefined) return null;
    const { value } = await Pulse.v0_1.board.view({ client: flyby!.client, address: app, args: { delegation } });
    return value as Board | null;
  }

  async function readSaved() {
    try {
      const board = (await onStellar.board()).result.unwrap() as Board;
      drawSaved(board);
    } catch (e) {
      console.warn(e);
    }
  }

  const { again } = flyby.watch<Board | null>({
    contracts: [app],
    read: readBoard,
    show(board) {
      if (board) {
        drawBoard(board);
        if (!ready) {
          ready = true;
          buttons.forEach((b) => (b.disabled = false));
          saveButton.disabled = false;
          live("on", "Live");
          if (!pending) say("Tap a reaction. Everyone watching sees it right away.");
        }
      } else {
        ready = false;
        buttons.forEach((b) => (b.disabled = true));
        saveButton.disabled = true;
        live("off", "Paused");
        say("The board is off the session right now. It comes back when it is lent again.");
      }
    },
  });

  const status = async () => {
    try {
      const s = (await (await fetch(`${flyby.url}/status`, { cache: "no-store" })).json()) as { block?: number | string };
      if (s.block !== undefined) $("block").textContent = `Block ${n(BigInt(s.block))} on the session`;
    } catch (e) {
      console.warn(e);
    }
  };
  void status();
  setInterval(status, 3000);
  $("speed").textContent = "~10 ms";

  const funded = fund(flyby, player.account.address).catch((e) => {
    console.warn("faucet", e);
    throw e;
  });

  for (const button of buttons) {
    button.addEventListener("click", async () => {
      if (!ready || delegation === undefined) return;
      const kind = Number(button.dataset.kind);
      const started = performance.now();
      pending++;
      say(`Sending ${NAMES[kind]}…`);
      try {
        await funded;
        await run(player, Pulse.v0_1.react.invocation(app, gas(), { delegation, kind: BigInt(kind) }));
        yours++;
        $("yours").textContent = String(yours);
        const ms = Math.round(performance.now() - started);
        say(`${NAMES[kind]} sent and confirmed in ${ms} ms.`);
        $("mine").textContent = `Last reaction confirmed in ${ms} ms`;
        await again();
      } catch (e) {
        console.warn(e);
        say(whyNot(e), true);
      } finally {
        pending--;
      }
    });
  }

  saveButton.addEventListener("click", async () => {
    if (!ready || delegation === undefined) return;
    saveButton.disabled = true;
    say("Saving the board to Stellar…");
    try {
      await funded;
      await run(player, Pulse.v0_1.save.invocation(app, gas(), { delegation }));
      // The commit lands on Stellar a few seconds later.
      for (let i = 0; i < 10; i++) {
        await new Promise((done) => setTimeout(done, 1500));
        await readSaved();
      }
      say("Saved. Stellar now holds the latest board.");
    } catch (e) {
      console.warn(e);
      say(whyNot(e), true);
    } finally {
      saveButton.disabled = !ready;
    }
  });

  void readSaved();
  setInterval(readSaved, 15000);
}

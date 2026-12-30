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
function bump(card: HTMLElement) {
  card.classList.remove("bump");
  void card.offsetWidth;
  card.classList.add("bump");
}
function drawBoard(board: Board) {
  const values = parts(board);
  const total = sum(board);
  values.forEach((v, i) => {
    $(`c${i}`).textContent = n(v);
    $(`b${i}`).style.width = total ? `${(Number(v) / Number(total)) * 100}%` : "0%";
    if (shown.length && v !== shown[i]) bump(buttons[i]!);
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
  let saving = false;

  async function findBoard() {
    const held = await flyby!.record(contracts.home, KEY);
    if (!held) return undefined;
    $("lockId").textContent = String(held.delegation);
    return held.delegation;
  }

  let shownTotal = 0n;
  let retry: ReturnType<typeof setTimeout> | undefined;

  // Ask Stellar for the board's number once, and again only when the board is gone.
  async function readBoard(): Promise<Board | null> {
    delegation ??= await findBoard();
    if (delegation === undefined) return null;
    const { value, stateBlockHeight } = await Pulse.v0_1.board.view({ client: flyby!.client, address: app, args: { delegation } });
    $("block").textContent = `Block ${n(stateBlockHeight)} on the session`;
    if (!value) delegation = undefined; // released: look up its new number next time
    return (value as Board | null) ?? null;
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
        shownTotal = sum(board);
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
        clearTimeout(retry);
        retry = setTimeout(() => void again(), 3000);
      }
    },
  });

  // A failed faucet request is tried again on the next tap. The visitor's key stays in memory only.
  let funding: Promise<void> | undefined;
  const funded = () => (funding ??= fund(flyby, player.account.address).catch((e) => {
    funding = undefined;
    throw e;
  }));
  void funded().catch(() => {});


  for (const button of buttons) {
    button.addEventListener("click", async () => {
      if (!ready || delegation === undefined) return;
      const kind = Number(button.dataset.kind);
      const started = performance.now();
      pending++;
      // Show the visitor's own tap at once. Shared counts come only from the session.
      yours++;
      $("yours").textContent = String(yours);
      bump(button);
      say("Sending " + NAMES[kind] + "…");
      let confirmed = false;
      try {
        await funded();
        await run(player, Pulse.v0_1.react.invocation(app, gas(), { delegation, kind: BigInt(kind) }));
        confirmed = true;
        const ms = Math.round(performance.now() - started);
        say(NAMES[kind] + " sent and confirmed in " + ms + " ms.");
        $("speed").textContent = ms + " ms";
        await again();
      } catch (e) {
        if (!confirmed) {
          yours--;
          $("yours").textContent = String(yours);
        }
        say(whyNot(e), true);
      } finally {
        pending--;
      }
    });
  }

  saveButton.addEventListener("click", async () => {
    if (!ready || delegation === undefined || saving) return;
    saving = true;
    saveButton.disabled = true;
    const target = shownTotal;
    say("Saving the board to Stellar…");
    try {
      await funded();
      await run(player, Pulse.v0_1.save.invocation(app, gas(), { delegation }), Pulse.v0_1.save);
      // The commit lands on Stellar a few seconds later. Only say "Saved" once Stellar has it.
      const deadline = Date.now() + 60_000;
      let confirmed = false;
      while (Date.now() < deadline) {
        await new Promise((done) => setTimeout(done, 1500));
        try {
          const board = (await onStellar.board()).result.unwrap() as Board;
          drawSaved(board);
          if (sum(board) >= target) {
            confirmed = true;
            break;
          }
        } catch {
          // Stellar may miss a read; try again until the minute is up.
        }
      }
      say(confirmed ? "Saved. Stellar now holds the latest board." : "Sent. Stellar hasn't confirmed it yet.");
    } catch (e) {
      const text = e instanceof Error ? e.message : String(e);
      if (text === "SavedTooSoon" || text.includes("SavedTooSoon")) {
        say("Somebody just saved. Try again in a few seconds.");
      } else {
        say(whyNot(e), true);
      }
    } finally {
      saving = false;
      saveButton.disabled = !ready;
    }
  });

  void readSaved();
  setInterval(readSaved, 15000);
}

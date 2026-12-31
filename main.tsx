import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  start,
  move,
  prizes,
  stops,
  remaining,
  ending,
  endings,
  type State,
} from "./game";
import { useSound, reveal } from "./sound";
import art from "./concepts/Mobile.png";
const fmt = (n: number) => n.toLocaleString("en-US");
const key = "neon-encore-v1";
const initial = {
  game: null as State | null,
  seen: false,
  played: 0,
  total: 0,
  best: 0,
  accepted: 0,
  rejected: 0,
  perfect: 0,
  jackpots: 0,
  unlocked: [] as number[],
};
function load(): typeof initial {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || initial;
  } catch {
    return initial;
  }
}
const positions = ["0 0", "50% 0", "100% 0", "0 100%", "50% 100%", "100% 100%"];
function portrait(i: number, classes = "") {
  return (
    <div
      key={i}
      className={"sprite " + classes}
      style={{ backgroundPosition: positions[i] }}
    />
  );
}
const story = [
  [
    "Backstage",
    "Years of playing tiny venues have led to tonight. Win enough Star Credits and you can record your debut album.",
  ],
  [
    "Aria • Host",
    "I stood on that very spot once. Now it’s your turn! Sixteen capsules, one million-credit prize.",
  ],
  [
    "Rei • Producer",
    "I’ll make you an offer after each act. How much is that dream of yours worth?",
  ],
  [
    "Aria • Host",
    "Keep one capsule sealed. Open the others and hope for small numbers. The spotlight’s yours!",
  ],
];
function App() {
  const [data, set] = useState(load),
    [page, show] = useState(data.game ? "game" : "home"),
    [slide, step] = useState(0),
    [failed, warn] = useState(false);
  const sound = useSound(page === "game" ? data.game?.phase || "stage" : page);
  const [opening, animate] = useState(-1);
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  function save(next: typeof initial) {
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      warn(true);
    }
  }
  function play() {
    save({ ...data, seen: true, game: start() });
    show("game");
  }
  function intro() {
    step(0);
    show("intro");
  }
  function home() {
    clearTimeout(timer.current);
    animate(-1);
    show("home");
  }
  const active = data.game && data.game.phase !== "result";
  const back = <button onClick={home}>‹ &nbsp; Title screen</button>;
  if (page === "home")
    return (
      <main>
        <div className="hero">
          <img src={art} alt="Neon Encore — Aria and Rei" />
        </div>
        <div>
          <small>Tonight’s grand prize</small>
          <div className="gold">1,000,000</div>
          <small>★ Star Credits ★</small>
          <p>Every dream has a price. What's yours?</p>
        </div>
        <button
          className="action"
          onClick={() => (active ? show("game") : data.seen ? play() : intro())}
        >
          {active ? "RESUME" : "▶︎  PLAY"}
        </button>
        <nav className="row">
          {sound}
          <button
            onClick={() => {
              step(0);
              show("story");
            }}
          >
            ✦ Story
          </button>
          <button onClick={() => show("help")}>How to play</button>
          <button onClick={() => show("stats")}>Stats</button>
        </nav>
        {active && (
          <button
            onClick={() => {
              if (confirm("End the current run and start over?")) play();
            }}
          >
            Start over
          </button>
        )}
      </main>
    );
  if (page === "story" || page === "intro") {
    const done = page === "story" ? home : play;
    return (
      <main>
        <small>Neon Encore • {slide + 1} / 4</small>
        {portrait(
          slide === 2 ? 1 : slide === 3 ? 2 : 0,
          slide === 2 ? "rei big" : "big",
        )}
        <div className="panel story">
          <small>{story[slide][0]}</small>
          <p>{story[slide][1]}</p>
        </div>
        <button
          className="action"
          onClick={() => (slide === 3 ? done() : step(slide + 1))}
        >
          {slide < 3 ? "NEXT ›" : page === "story" ? "BACK" : "TAKE THE STAGE"}
        </button>
        <button onClick={done}>Skip</button>
      </main>
    );
  }
  if (page === "help")
    return (
      <main>
        {back}
        <h2>How to play</h2>
        <div className="panel story">
          <small>Protect your prize</small>
          <p>
            Keep one capsule sealed. Open 4, 3, 3, 2, 1 and 1 across six acts.
            Every revealed prize leaves the board.
          </p>
          <small>Crowd hype</small>
          <p>
            Opening a value in the lower half adds 20 hype. The upper half costs
            10. The middle stays neutral. Reach 100 to lock in a 10% boost on
            Rei’s next offer, capped at the top remaining prize.
          </p>
          <small>Make your call</small>
          <p>
            Take an offer to end the show or keep playing. Decline all six to
            keep or swap your capsule. Star Credits are fictional.
          </p>
        </div>
      </main>
    );
  if (page === "stats")
    return (
      <main>
        {back}
        <h2>Career stats</h2>
        <div className="panel summary">
          {Object.entries({
            Shows: data.played,
            "Total credits": data.total,
            Average: Math.round(data.total / (data.played || 1)),
            Best: data.best,
            Jackpots: data.jackpots,
            Accepted: data.accepted,
            Rejected: data.rejected,
            "Offers beating your capsule": data.perfect,
          }).map(([k, v]) => (
            <div className="row" key={k}>
              {k}
              <b>{fmt(v)}</b>
            </div>
          ))}
        </div>
        <small>Endings • {data.unlocked.length} / 8</small>
        <div className="panel summary">
          {endings.map((e, i) => (
            <div key={e}>
              {data.unlocked.includes(i) ? "★ " + e : "☆  Locked"}
            </div>
          ))}
        </div>
      </main>
    );
  const s = data.game!,
    { deck, held, opened, round, hype, offers, phase, win } = s;
  function pick(i: number) {
    if (opening !== -1) return;
    if (held === -1) {
      act(i);
      return;
    }
    reveal();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      act(i);
      return;
    }
    animate(i);
    timer.current = window.setTimeout(() => {
      animate(-1);
      act(i);
    }, 460);
  }
  function act(a: string | number) {
    const next = move(s, a);
    if (next === s) return;
    const d = { ...data, game: next };
    if (a === "decline") d.rejected++;
    if (next.phase === "result") {
      d.played++;
      d.total += next.win;
      d.best = Math.max(d.best, next.win);
      if (next.win === 1000000) d.jackpots++;
      if (a === "accept") {
        d.accepted++;
        if (next.win > deck[held]) d.perfect++;
      }
      d.unlocked = [...new Set([...d.unlocked, ending(next.win)])];
    }
    save(d);
  }
  const header = (
    <>
      <div className="row">
        <button
          style={{ width: 44, fontSize: 26 }}
          aria-label="Title screen"
          onClick={home}
        >
          ‹
        </button>
        {sound}
        {phase === "final" ? (
          <small style={{ marginRight: 12 }}>✦ Final Encore ✦</small>
        ) : (
          <>
            <small>Act 0{round + 1}</small>
            <button
              className={"crowd" + (hype === 100 ? " boosted" : "")}
              onClick={(e) =>
                (
                  e.currentTarget.nextElementSibling as HTMLDialogElement
                ).showModal()
              }
              aria-haspopup="dialog"
            >
              <span className="row">
                <span>Hype {hype}%</span>
                <span className="meter">
                  <div style={{ width: hype + "%" }} />
                </span>
                <span aria-live="polite">
                  {s.hypeDelta != null
                    ? (s.hypeDelta > 0 ? "+" : "") + s.hypeDelta
                    : ""}
                </span>
                ⓘ
              </span>
              <span>
                {hype === 100
                  ? phase === "offer"
                    ? "★ Encore boost applied"
                    : "★ +10% offer boost locked"
                  : "100 hype = +10% offer"}
              </span>
            </button>
            <dialog className="panel" aria-label="Crowd hype">
              <h2>Crowd hype</h2>
              <p>
                Start at 30. Each reveal depends on where the prize ranks among
                the sealed capsules just before you open it.
              </p>
              <div className="summary">
                <div className="row">
                  Lower half <b>+20</b>
                </div>
                <div className="row">
                  Middle prize <b>0</b>
                </div>
                <div className="row">
                  Upper half <b>−10</b>
                </div>
              </div>
              <p>
                Reach 100 to lock in a 10% boost to Rei’s next offer. It can’t
                exceed the largest remaining prize.
              </p>
              <p>
                Hype carries over between acts. After a boosted offer it resets
                to 30.
              </p>
              <form method="dialog">
                <button className="action">Got it</button>
              </form>
            </dialog>
          </>
        )}
      </div>
      {failed && <small>Storage unavailable • session only</small>}
    </>
  );
  const left = remaining(s),
    other = deck.findIndex((_, i) => i !== held && !opened.includes(i));
  if (phase === "result")
    return (
      <main>
        <small>
          {s.choice === "accept"
            ? "Offer accepted"
            : s.choice === "swap"
              ? "Capsule swapped"
              : "Capsule kept"}
        </small>
        {portrait(win >= 100000 ? 5 : 1, "big")}
        <div>
          <h2>{endings[ending(win)]}</h2>
          <div className="gold winnings">{fmt(win)}</div>
          <small>★ Star Credits ★</small>
          <p>
            {
              [
                "The street corner is yours. Keep singing!",
                "Your first local show is booked!",
                "Time to record your first single!",
                "Your debut EP is funded!",
                "Your first album is a go!",
                "Pack your bags for a national tour!",
                "Your world tour starts tonight!",
                "A million stars. The world knows your name!",
              ][ending(win)]
            }
          </p>
        </div>
        <div className="panel summary">
          <div className="row">
            Your original #{held + 1}
            <b>{fmt(deck[held])}</b>
          </div>
          {s.choice !== "accept" && (
            <div className="row">
              Other capsule #{other + 1}
              <b>{fmt(deck[other])}</b>
            </div>
          )}
          <div className="row">
            Highest offer<b>{fmt(Math.max(...offers))}</b>
          </div>
        </div>
        <button className="action" onClick={play}>
          PLAY AGAIN
        </button>
        {back}
      </main>
    );
  if (phase === "final")
    return (
      <main>
        {header}

        {portrait(2, "big")}
        <h2>Keep it or swap?</h2>
        <section className="duel">
          <small>✦ Remaining prizes ✦</small>
          <div className="pair">
            {left.map((value) => (
              <div key={value}>
                <span>★</span>
                {fmt(value)}
              </div>
            ))}
            <i>OR</i>
          </div>
          <p>Each capsule holds one of these prizes.</p>
        </section>
        <button className="action" onClick={() => act("keep")}>
          KEEP #{held + 1}
        </button>
        <button className="action alt" onClick={() => act("swap")}>
          SWAP FOR #{other + 1}
        </button>
      </main>
    );
  if (phase === "offer")
    return (
      <main className="offer">
        {header}
        <div className="producer">
          <small>✦ Rei • Executive Producer ✦</small>
          <div className="portraitSlot">{portrait([5, 1, 4, 0, 3, 1][round], "rei")}</div>
          <div className="panel">
            {
              [
                "“A little insurance for your debut?”",
                "“The crowd can’t pay studio fees.”",
                "“Still holding out for more?”",
                "“I’ve run the numbers. Have you?”",
                "“You’re making this expensive.”",
                "“Last chance. What’s your dream worth?”",
              ][round]
            }
          </div>
        </div>
        <div>
          <small>Offer for #{held + 1}</small>
          <div className="gold">{fmt(offers[round])}</div>
          {hype === 100 && (
            <div className="receipt">
              {s.bonusCredits == null
                ? "Encore boost applied"
                : s.bonusCredits === 0
                  ? "Offer capped at top prize"
                  : fmt(offers[round] - s.bonusCredits) +
                    " + " +
                    fmt(s.bonusCredits) +
                    " Encore bonus"}
            </div>
          )}
          <small>★ Star Credits ★</small>
        </div>
        <button className="action" onClick={() => act("accept")}>
          TAKE THE OFFER
        </button>
        <button className="action alt" onClick={() => act("decline")}>
          {round === 5 ? "GO TO FINAL CHOICE" : "KEEP PERFORMING"}
        </button>
        <button onClick={() => act("review")}>Review prizes</button>
      </main>
    );
  const n = opened.length,
    count = stops[round] - n,
    last = opened[n - 1],
    v = deck[last],
    fresh = n === (stops[round - 1] || 0);
  const low = v < left[Math.floor(left.length / 2)];
  const quip =
    held < 0
      ? "One of these could fund your debut!"
      : !n
        ? "I’ll guard #" + (held + 1) + ". Find the small ones!"
        : fresh
          ? "Rei blinked first. Back to the stage!"
          : v === 1000000
            ? "The million! Ouch. We’re still in this."
            : v === 10
              ? "Just 10! I spend more on hair bows."
              : v === 1
                ? "One credit! Did you hear that crowd?"
                : fmt(v) +
                  (low
                    ? [
                        "! That’s my kind of encore.",
                        "! Listen to those cheers.",
                        "! You’re on fire.",
                      ][n % 3]
                    : [
                        " gone. Deep breath!",
                        " gone. Keep singing!",
                        "! I felt that one.",
                      ][n % 3]);
  return (
    <main>
      {header}
      <div className="row panel host">
        {portrait(fresh ? 1 : v === 1000000 ? 4 : low ? (n % 2 ? 5 : 2) : 3)}
        <div>
          <small style={{ color: "#ff92cc" }}>Aria • Host</small>
          <p role="status">{quip}</p>
        </div>
      </div>
      <div className="row prompt">
        {held < 0 ? (
          "Choose a capsule to keep"
        ) : count ? (
          "Open " + count + " more"
        ) : (
          <button onClick={() => act("offer")}>See offer ›</button>
        )}
        {held >= 0 && <span>★ Keeping #{held + 1}</span>}
      </div>
      <div className="grid">
        {deck.map((value, i) =>
          opened.includes(i) ? (
            <button
              key={"open" + i}
              disabled
              className={"gone " + (last === i ? "latest" : "")}
            >
              {fmt(value)}
            </button>
          ) : (
            <button
              className={
                "orb " + (held === i ? "held" : opening === i ? "opening" : "")
              }
              key={i}
              disabled={!count || held === i || opening !== -1}
              onClick={() => pick(i)}
            >
              <b>{String(i + 1).padStart(2, "0")}</b>
            </button>
          ),
        )}
      </div>
      <div className="panel">
        <small>★ Star Credits ★</small>
        <div className="grid prizes">
          {prizes.map((p) => (
            <span key={p} className={left.includes(p) ? "" : "out"}>
              {fmt(p)}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

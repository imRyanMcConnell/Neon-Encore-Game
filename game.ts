export const prizes = [
  1, 10, 50, 100, 250, 500, 1000, 5000, 10000, 25000, 50000, 75000, 100000,
  250000, 500000, 1000000,
];
export const stops = [4, 7, 10, 12, 13, 14];
export const endings = [
  "Humble Beginnings",
  "Underground Talent",
  "Rising Voice",
  "Breakout Artist",
  "Spotlight Star",
  "National Sensation",
  "International Idol",
  "Legendary Encore",
];
export function ending(win: number) {
  return [
    500,
    5000,
    25000,
    100000,
    250000,
    500000,
    1000000,
    Infinity,
  ].findIndex((x) => win < x);
}
export type State = {
  deck: number[];
  held: number;
  opened: number[];
  round: number;
  hype: number;
  hypeDelta?: number;
  bonusCredits?: number;
  offers: number[];
  phase: "board" | "offer" | "final" | "result";
  win: number;
  choice: string;
};
export function start(): State {
  const deck = prizes.slice();
  for (let i = 15; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return {
    deck,
    held: -1,
    opened: [],
    round: 0,
    hype: 30,
    offers: [],
    phase: "board",
    win: 0,
    choice: "",
  };
}
export function remaining(s: State) {
  return prizes.filter((p) => !s.opened.includes(s.deck.indexOf(p)));
}
export function move(state: State, a: number | string): State {
  const s = { ...state },
    r = s.round;
  if (s.phase === "board") {
    if (s.opened.length === stops[r])
      return a === "offer" ? { ...s, phase: "offer" } : state;
    if (
      typeof a !== "number" ||
      !s.deck[a] ||
      s.opened.includes(a) ||
      s.held === a
    )
      return state;
    if (s.held < 0) return { ...s, held: a };
    const values = remaining(s);
    const side = Math.sign((values.length - 1) / 2 - values.indexOf(s.deck[a]));
    if (s.hype < 100)
      s.hype = Math.min(
        100,
        Math.max(0, s.hype + (side > 0 ? 20 : side < 0 ? -10 : 0)),
      );
    s.hypeDelta = s.hype - state.hype;
    s.opened = [...s.opened, a];
    if (s.opened.length === stops[r]) {
      const left = remaining(s),
        avg = left.reduce((t, v) => t + v, 0) / left.length;
      const ratio =
        [0.4, 0.55, 0.65, 0.75, 0.85, 0.95][r] + Math.random() * 0.1 - 0.05;
      const amount = Math.round(avg * ratio * (s.hype === 100 ? 1.1 : 1));
      const clampOffer = (n: number) =>
        Math.max(left[0], Math.min(left[left.length - 1], n));
      s.bonusCredits = clampOffer(amount) - clampOffer(Math.round(avg * ratio));
      s.offers = [...s.offers, clampOffer(amount)];
    }
    return s;
  }
  if (s.phase === "offer") {
    if (a === "review") return { ...s, phase: "board" };
    if (a === "accept")
      return { ...s, phase: "result", choice: a, win: s.offers[r] };
    if (a === "decline")
      return {
        ...s,
        hypeDelta: undefined,
        bonusCredits: undefined,
        hype: s.hype === 100 ? 30 : s.hype,
        phase: r === 5 ? "final" : "board",
        round: Math.min(5, r + 1),
      };
  }
  if (s.phase === "final" && (a === "keep" || a === "swap")) {
    const other = s.deck.findIndex(
      (_, i) => i !== s.held && !s.opened.includes(i),
    );
    return {
      ...s,
      phase: "result",
      choice: a,
      win: s.deck[a === "keep" ? s.held : other],
    };
  }
  return state;
}

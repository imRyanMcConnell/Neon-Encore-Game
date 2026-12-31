import { start, move, remaining, stops, prizes, ending } from "./game.ts";
import test from "node:test";
import assert from "node:assert/strict";
test("every exit and offer review", () => {
  for (let i = 0; i < 100; i++) {
    let s = start();
    assert.deepEqual(
      [...s.deck].sort((a, b) => a - b),
      prizes,
    );
    s = move(s, i % 16);
    assert.equal(move(s, s.held), s);
    for (const stop of stops) {
      while (s.opened.length < stop) {
        const k = s.deck.findIndex(
          (_, j) => j !== s.held && !s.opened.includes(j),
        );
        s = move(s, k);
        assert.equal(move(s, k), s);
      }
      const l = remaining(s);
      s = move(s, "offer");
      assert.deepEqual(move(move(s, "review"), "offer"), s);
      const a = move(s, "accept");
      assert.equal(a.win, s.offers.at(-1));
      assert(a.win >= l[0] && a.win <= l.at(-1));
      assert.equal(move(a, "accept"), a);
      s = move(s, "decline");
    }
    assert.equal(move(s, "keep").win, s.deck[s.held]);
    assert.equal(
      move(s, "swap").win,
      remaining(s).find((x) => x !== s.deck[s.held]),
    );
  }
});
test("bonus locks until offer and resets", () => {
  let s = move({ ...start(), deck: prizes }, 15);
  for (let i = 0; i < 4; i++) s = move(s, i);
  assert.equal(s.hype, 100);
  assert.equal(move(move(s, "offer"), "decline").hype, 30);
  assert.deepEqual(
    [1, 500, 5000, 25000, 100000, 250000, 500000, 1000000].map(ending),
    [0, 1, 2, 3, 4, 5, 6, 7],
  );
});

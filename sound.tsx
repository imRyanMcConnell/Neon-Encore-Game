import React, { useEffect, useState } from "react";
import stage from "./audio/stage.mp3";
import offer from "./audio/offer.mp3";
import win from "./audio/win.mp3";
import pop from "./audio/pop.mp3";
const tracks = {
  stage: new Audio(stage),
  offer: new Audio(offer),
  win: new Audio(win),
  pop: new Audio(pop),
};
tracks.stage.loop = tracks.offer.loop = true;
tracks.stage.volume = tracks.offer.volume = 0.32;
tracks.pop.volume = tracks.win.volume = 0.58;
function enabled(name: string) {
  try {
    return localStorage.getItem("encore-" + name) !== "off";
  } catch {
    return true;
  }
}
let effects = enabled("effects");
function play(a: HTMLAudioElement) {
  void a.play().catch(() => {});
}
export function reveal() {
  if (effects) {
    tracks.pop.currentTime = 0;
    play(tracks.pop);
  }
}
export function useSound(scene: string) {
  const [music, setMusic] = useState(() => enabled("music"));
  const [fx, setFx] = useState(effects);
  const [ready, unlock] = useState(false);
  useEffect(() => {
    const start = () => unlock(true);
    window.addEventListener("click", start, { once: true });
    return () => window.removeEventListener("click", start);
  }, []);
  const track =
    scene === "result"
      ? tracks.win
      : scene === "offer" || scene === "final"
        ? tracks.offer
        : tracks.stage;
  useEffect(() => {
    if (!music || !ready) return;
    if (track === tracks.win) track.currentTime = 0;
    function sync() {
      if (document.hidden) track.pause();
      else play(track);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      track.pause();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [music, ready, track]);
  function toggle(name: string, on: boolean) {
    if (name === "music") setMusic(on);
    else {
      effects = on;
      setFx(on);
      if (on) reveal();
      else tracks.pop.pause();
    }
    try {
      localStorage.setItem("encore-" + name, on ? "on" : "off");
    } catch {}
  }
  return (
    <>
      <button
        className="sound"
        aria-label="Sound settings"
        onClick={(e) =>
          (e.currentTarget.nextElementSibling as HTMLDialogElement).showModal()
        }
      >
        {music || fx ? "♫" : "×"}
      </button>
      <dialog className="panel audioPanel" aria-label="Sound settings">
        <h2>Sound</h2>
        <button aria-pressed={music} onClick={() => toggle("music", !music)}>
          Music • {music ? "On" : "Off"}
        </button>
        <button aria-pressed={fx} onClick={() => toggle("effects", !fx)}>
          Effects • {fx ? "On" : "Off"}
        </button>
        <form method="dialog">
          <button className="action">Done</button>
        </form>
      </dialog>
    </>
  );
}

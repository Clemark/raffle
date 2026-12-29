import { useEffect, useRef, useState } from "react";
import { loadSpeed, saveSpeed } from "../lib/storage";

const ROW = 72; // must match .reel li height in index.css

export default function IdleReel({ entries }: { entries: string[] }) {
  const list = useRef<HTMLUListElement>(null);
  const animation = useRef<Animation | null>(null);
  const [speed, setSpeed] = useState(loadSpeed); // names per second
  const [reduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const count = entries.length;
  const scrolls = count > 5 && !reduced;

  useEffect(() => {
    if (!scrolls) return;
    const running = list.current!.animate(
      [
        { transform: "translateY(0)" },
        { transform: `translateY(-${count * ROW}px)` },
      ],
      { duration: count * 1000, iterations: Infinity },
    );
    animation.current = running;
    return () => running.cancel();
  }, [scrolls, count]);

  useEffect(() => {
    animation.current?.updatePlaybackRate(speed);
    saveSpeed(speed);
  }, [speed, scrolls, count]);

  // The first 5 names are repeated at the end so the loop has no gap.
  const rows = scrolls ? [...entries, ...entries.slice(0, 5)] : entries;

  return (
    <>
      <div
        className={reduced ? "reel manual" : "reel"}
        onMouseEnter={() => animation.current?.pause()}
        onMouseLeave={() => animation.current?.play()}
      >
        <ul ref={list}>
          {rows.map((name, i) => (
            <li key={i} aria-hidden={i >= count}>
              {name}
            </li>
          ))}
        </ul>
      </div>
      {scrolls && (
        <label className="speed">
          Scroll speed
          <input
            type="range"
            min="0.5"
            max="5"
            step="0.5"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
        </label>
      )}
    </>
  );
}

import { useEffect, useRef } from "react";
import Lens from "./Lens";

export default function IdleReel({
  entries,
  speed,
  reduced,
}: {
  entries: string[];
  speed: number;
  reduced: boolean;
}) {
  const list = useRef<HTMLUListElement>(null);
  const animation = useRef<Animation | null>(null);
  const count = entries.length;
  const scrolls = count > 0 && !reduced;

  useEffect(() => {
    if (!scrolls) return;
    const running = list.current!.animate(
      [
        { transform: "translateY(0)" },
        { transform: `translateY(-${(count / (count + 7)) * 100}%)` },
      ],
      { duration: count * 1000, iterations: Infinity },
    );
    animation.current = running;
    return () => running.cancel();
  }, [scrolls, count]);

  useEffect(() => {
    animation.current?.updatePlaybackRate(speed);
  }, [speed, scrolls, count]);

  // Repeat at least 7 rows so the loop has no gap, even with a short list.
  const rows = scrolls
    ? [
        ...entries,
        ...Array.from({ length: 7 }, (_, i) => entries[i % count]),
      ]
    : entries;

  return (
    <>
      <div className="reel-frame">
        <div className={reduced ? "reel manual" : "reel"}>
          <ul ref={list}>
            {rows.map((name, i) => (
              <li key={i} aria-hidden={i >= count}>
                {name}
              </li>
            ))}
          </ul>
        </div>
        <Lens source={list} names={rows} />
      </div>
    </>
  );
}

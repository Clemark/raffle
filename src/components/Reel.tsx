import { useEffect, useRef } from "react";

const ROW = 72; // must match .reel li height in index.css

export default function Reel({
  strip,
  onDone,
}: {
  strip: string[];
  onDone: () => void;
}) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    // The winner is third from the end, so it stops in the middle of 5 rows.
    const end = `translateY(-${(strip.length - 5) * ROW}px)`;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const animation = ref.current!.animate(
      [{ transform: "translateY(0)" }, { transform: end }],
      {
        duration: reduced ? 1 : 4500,
        easing: "cubic-bezier(0.25, 0.1, 0.1, 1)",
        fill: "forwards",
      },
    );
    animation.onfinish = onDone;
    return () => animation.cancel();
  }, [strip, onDone]);

  return (
    <div className="reel" aria-hidden="true">
      <ul ref={ref}>
        {strip.map((name, i) => (
          <li key={i}>{name}</li>
        ))}
      </ul>
    </div>
  );
}

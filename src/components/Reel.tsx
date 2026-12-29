import { useEffect, useRef } from "react";
import Lens from "./Lens";

export default function Reel({
  strip,
  onDone,
}: {
  strip: string[];
  onDone: () => void;
}) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    // 7 rows are visible and the winner is 4th from the end, so it stops in the middle.
    const end = `translateY(-${((strip.length - 7) / strip.length) * 100}%)`;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const animation = ref.current!.animate(
      [{ transform: "translateY(0)" }, { transform: end }],
      {
        duration: reduced ? 1 : 7000,
        easing: "cubic-bezier(0.2, 0.4, 0.05, 1)",
        fill: "forwards",
      },
    );
    let timer: number | undefined;
    // Hold on the winner for a second before the pop-up appears.
    animation.onfinish = () => {
      timer = window.setTimeout(onDone, 1000);
    };
    return () => {
      window.clearTimeout(timer);
      animation.cancel();
    };
  }, [strip, onDone]);

  return (
    <div className="reel-frame">
      <div className="reel" aria-hidden="true">
        <ul ref={ref}>
          {strip.map((name, i) => (
            <li key={i}>{name}</li>
          ))}
        </ul>
      </div>
      <Lens source={ref} names={strip} />
    </div>
  );
}

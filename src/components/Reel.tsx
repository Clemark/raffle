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
    // The winning row is fourth from the start, centered in the 7-row window.
    const startOffset = ((strip.length - 7) / strip.length) * 100;
    const start = `translateY(-${startOffset}%)`;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const overshootRows = 0.2 + Math.random() * 0.1;
    const overshoot = `translateY(${(overshootRows / strip.length) * 100}%)`;
    const shakeRows = 0.04 + Math.random() * 0.04;
    const shake = `translateY(-${(shakeRows / strip.length) * 100}%)`;
    const keyframes: Keyframe[] = reduced
      ? [{ transform: start }, { transform: "translateY(0)" }]
      : [
          {
            transform: start,
            offset: 0,
            easing: "cubic-bezier(0.25, 0.1, 0.25, 1)",
          },
          {
            transform: overshoot,
            offset: 0.95,
            easing: "cubic-bezier(0.3, 0, 0.7, 1)",
          },
          {
            transform: "translateY(0)",
            offset: 0.9725,
            easing: "cubic-bezier(0.3, 0, 0.7, 1)",
          },
          {
            transform: shake,
            offset: 0.9875,
            easing: "cubic-bezier(0.3, 0, 0.7, 1)",
          },
          { transform: "translateY(0)", offset: 1 },
        ];
    const animation = ref.current!.animate(
      keyframes,
      {
        duration: reduced ? 1 : 6000 + Math.random() * 2000,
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

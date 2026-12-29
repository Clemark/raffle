import { useEffect, useRef, type RefObject } from "react";

/**
 * A fixed magnifier over the middle row. It holds a bigger copy of the names
 * that follows the reel's position, so nothing changes size while moving.
 */
export default function Lens({
  source,
  names,
}: {
  source: RefObject<HTMLUListElement | null>;
  names: string[];
}) {
  const copy = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let frame = 0;
    const follow = () => {
      frame = requestAnimationFrame(follow);
      const ul = source.current;
      if (!ul || !copy.current) return;
      const offset =
        ul.getBoundingClientRect().top -
        ul.parentElement!.getBoundingClientRect().top;
      // The lens starts 3 rows down, so shift the copy back up by 3 rows.
      copy.current.style.transform = `translateY(calc(${offset}px - var(--row) * 3))`;
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [source]);

  return (
    <div className="lens" aria-hidden="true">
      <div className="lens-window">
        <ul ref={copy}>
          {names.map((name, i) => (
            <li key={i}>{name}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

import { useEffect, type RefObject } from "react";

/** Makes the name in the middle row bigger and brighter while the reel moves. */
export function useCenterFocus(list: RefObject<HTMLUListElement | null>) {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = requestAnimationFrame(update);
      const ul = list.current;
      const first = ul?.firstElementChild as HTMLElement | null;
      if (!ul || !first || ul.children.length <= 7) return; // short static list

      ul.classList.add("focus");
      const offset =
        ul.parentElement!.getBoundingClientRect().top -
        ul.getBoundingClientRect().top;
      const center = offset / first.offsetHeight + 3; // row number now in the middle

      // Only the rows near the middle need updating.
      for (let i = Math.floor(center) - 4; i <= Math.ceil(center) + 4; i++) {
        const row = ul.children[i] as HTMLElement | undefined;
        if (!row) continue;
        const closeness = Math.max(0, 1 - Math.abs(i - center)); // 1 = dead center
        row.style.scale = String(1 + 0.45 * closeness);
        row.style.opacity = String(0.35 + 0.65 * closeness);
      }
    };
    update();
    return () => cancelAnimationFrame(frame);
  }, [list]);
}

import { useEffect, useState } from "react";

const DELAY_MS = 2000;

/** While `wait` is true, returns the new text only after 2 seconds without changes. */
export function useSettledText(text: string, wait: boolean): string {
  const [settled, setSettled] = useState(text);
  if (!wait && settled !== text) setSettled(text);

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setSettled(text), DELAY_MS);
    return () => clearTimeout(timer); // another keystroke restarts the wait
  }, [text, wait]);

  return wait ? settled : text;
}

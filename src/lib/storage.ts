const KEY = "raffle:v1";

export function loadText(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveText(text: string): void {
  try {
    localStorage.setItem(KEY, text);
  } catch {
    // Storage is blocked or full: the app still works, it just won't remember.
  }
}

const SPEED_KEY = "raffle:speed";

export function loadSpeed(): number {
  try {
    return Number(localStorage.getItem(SPEED_KEY)) || 1;
  } catch {
    return 1;
  }
}

export function saveSpeed(speed: number): void {
  try {
    localStorage.setItem(SPEED_KEY, String(speed));
  } catch {
    // Not remembering the speed is fine.
  }
}

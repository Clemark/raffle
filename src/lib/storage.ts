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

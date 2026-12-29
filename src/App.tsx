import { useCallback, useEffect, useReducer } from "react";
import Reel from "./components/Reel";
import {
  parseEntries,
  randomIndex,
  removeAll,
  removeOne,
  shuffleEntries,
  sortEntries,
} from "./lib/entries";
import { loadText, saveText } from "./lib/storage";

type State = {
  text: string;
  winner: number | null;
  strip: string[];
  spinning: boolean;
  undo: string | null;
};

type Action =
  | { type: "edit"; text: string }
  | { type: "spin"; winner: number; strip: string[] }
  | { type: "done" }
  | { type: "remove" }
  | { type: "removeAll" }
  | { type: "back" }
  | { type: "undo" };

function reducer(state: State, action: Action): State {
  if (action.type === "done") return { ...state, spinning: false };
  if (state.spinning) return state; // everything is locked during a spin

  const entries = parseEntries(state.text);
  switch (action.type) {
    case "edit":
      return { ...state, text: action.text, winner: null, undo: null };
    case "spin":
      return {
        ...state,
        winner: action.winner,
        strip: action.strip,
        spinning: true,
      };
    case "remove":
      if (state.winner === null) return state;
      return {
        ...state,
        text: removeOne(state.text, state.winner),
        winner: null,
        undo: state.text,
      };
    case "removeAll":
      if (state.winner === null) return state;
      return {
        ...state,
        text: removeAll(state.text, entries[state.winner]),
        winner: null,
        undo: state.text,
      };
    case "back":
      return { ...state, winner: null };
    case "undo":
      if (state.undo === null) return state;
      return { ...state, text: state.undo, winner: null, undo: null };
  }
}

export default function App() {
  const [{ text, winner, strip, spinning, undo }, dispatch] = useReducer(
    reducer,
    null,
    () => ({
      text: loadText(),
      winner: null,
      strip: [],
      spinning: false,
      undo: null,
    }),
  );
  const entries = parseEntries(text);
  const edit = (next: string) => dispatch({ type: "edit", text: next });

  useEffect(() => saveText(text), [text]);

  const done = useCallback(() => dispatch({ type: "done" }), []);

  const spin = () => {
    if (spinning || entries.length === 0) return;
    const pick = () => entries[randomIndex(entries.length)];
    const picked = randomIndex(entries.length); // the winner is decided here
    const filler = (length: number) => Array.from({ length }, pick);
    dispatch({
      type: "spin",
      winner: picked,
      strip: [...filler(45), entries[picked], ...filler(2)],
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "Enter" && !e.repeat) {
        e.preventDefault();
        spin();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <main className="app">
      <section className="stage">
        <h1>Raffle</h1>
        {winner !== null ? (
          <>
            <Reel strip={strip} onDone={done} />
            <p className="winner" role="status">
              {spinning ? "" : `Winner: ${entries[winner]}`}
            </p>
          </>
        ) : entries.length === 0 ? (
          <p className="preview">Paste names, one per line, to get started.</p>
        ) : (
          <ul className="preview">
            {entries.map((name, i) => (
              <li key={i}>{name}</li>
            ))}
          </ul>
        )}

        <div className="actions">
          <button disabled={spinning || entries.length === 0} onClick={spin}>
            {winner === null ? "Spin" : "Spin again"}
          </button>
          {winner !== null && !spinning && (
            <>
              <button onClick={() => dispatch({ type: "remove" })}>
                Remove
              </button>
              <button onClick={() => dispatch({ type: "removeAll" })}>
                Remove all
              </button>
              <button onClick={() => dispatch({ type: "back" })}>
                Back to list
              </button>
            </>
          )}
          {undo !== null && !spinning && (
            <button onClick={() => dispatch({ type: "undo" })}>Undo</button>
          )}
        </div>
      </section>

      <aside className="panel">
        <label htmlFor="entries">Entries ({entries.length})</label>
        <textarea
          id="entries"
          value={text}
          readOnly={spinning}
          onChange={(e) => edit(e.target.value)}
          placeholder={"Alice\nBob\nCarl"}
          spellCheck={false}
        />
        <div className="actions">
          <button
            disabled={spinning}
            onClick={() => edit(shuffleEntries(text))}
          >
            Shuffle
          </button>
          <button disabled={spinning} onClick={() => edit(sortEntries(text))}>
            Sort
          </button>
        </div>
        <footer>Made by Clemark Cadapan</footer>
      </aside>
    </main>
  );
}

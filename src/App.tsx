import { useEffect, useReducer } from "react";
import {
  parseEntries,
  randomIndex,
  removeAll,
  removeOne,
  shuffleEntries,
  sortEntries,
} from "./lib/entries";
import { loadText, saveText } from "./lib/storage";

type State = { text: string; winner: number | null; undo: string | null };

type Action =
  | { type: "edit"; text: string }
  | { type: "spin" }
  | { type: "remove" }
  | { type: "removeAll" }
  | { type: "back" }
  | { type: "undo" };

function reducer(state: State, action: Action): State {
  const entries = parseEntries(state.text);
  switch (action.type) {
    case "edit":
      return { text: action.text, winner: null, undo: null };
    case "spin":
      if (entries.length === 0) return state;
      return { ...state, winner: randomIndex(entries.length) };
    case "remove":
      if (state.winner === null) return state;
      return {
        text: removeOne(state.text, state.winner),
        winner: null,
        undo: state.text,
      };
    case "removeAll":
      if (state.winner === null) return state;
      return {
        text: removeAll(state.text, entries[state.winner]),
        winner: null,
        undo: state.text,
      };
    case "back":
      return { ...state, winner: null };
    case "undo":
      if (state.undo === null) return state;
      return { text: state.undo, winner: null, undo: null };
  }
}

export default function App() {
  const [{ text, winner, undo }, dispatch] = useReducer(reducer, null, () => ({
    text: loadText(),
    winner: null,
    undo: null,
  }));
  const entries = parseEntries(text);
  const edit = (next: string) => dispatch({ type: "edit", text: next });

  useEffect(() => saveText(text), [text]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "Enter" && !e.repeat) {
        e.preventDefault();
        dispatch({ type: "spin" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <main className="app">
      <section className="stage">
        <h1>Raffle</h1>
        {winner !== null ? (
          <p className="winner" role="status">
            {entries[winner]}
          </p>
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
          <button
            disabled={entries.length === 0}
            onClick={() => dispatch({ type: "spin" })}
          >
            {winner === null ? "Spin" : "Spin again"}
          </button>
          {winner !== null && (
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
          {undo !== null && (
            <button onClick={() => dispatch({ type: "undo" })}>Undo</button>
          )}
        </div>
      </section>

      <aside className="panel">
        <label htmlFor="entries">Entries ({entries.length})</label>
        <textarea
          id="entries"
          value={text}
          onChange={(e) => edit(e.target.value)}
          placeholder={"Alice\nBob\nCarl"}
          spellCheck={false}
        />
        <div className="actions">
          <button onClick={() => edit(shuffleEntries(text))}>Shuffle</button>
          <button onClick={() => edit(sortEntries(text))}>Sort</button>
        </div>
        <footer>Made by Clemark Cadapan</footer>
      </aside>
    </main>
  );
}

import { useEffect, useState } from "react";
import { parseEntries, shuffleEntries, sortEntries } from "./lib/entries";
import { loadText, saveText } from "./lib/storage";

export default function App() {
  const [text, setText] = useState(loadText);
  const entries = parseEntries(text);

  useEffect(() => saveText(text), [text]);

  return (
    <main className="app">
      <section className="stage">
        <h1>Raffle</h1>
        {entries.length === 0 ? (
          <p>Paste names, one per line, to get started.</p>
        ) : (
          <ul className="preview">
            {entries.map((name, i) => (
              <li key={i}>{name}</li>
            ))}
          </ul>
        )}
      </section>

      <aside className="panel">
        <label htmlFor="entries">Entries ({entries.length})</label>
        <textarea
          id="entries"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"Alice\nBob\nCarl"}
          spellCheck={false}
        />
        <div className="actions">
          <button onClick={() => setText(shuffleEntries(text))}>Shuffle</button>
          <button onClick={() => setText(sortEntries(text))}>Sort</button>
        </div>
        <footer>Made by Clemark Cadapan</footer>
      </aside>
    </main>
  );
}

import { useCallback, useEffect, useReducer, useState } from "react";
import {
  ArrowDownAZ,
  ChevronRight,
  Shuffle,
  Upload,
} from "lucide-react";
import raffleLogo from "./assets/raffle.svg";
import IdleReel from "./components/IdleReel";
import Reel from "./components/Reel";
import UndoNotice from "./components/UndoNotice";
import {
  parseEntries,
  randomIndex,
  removeAll,
  removeOne,
  shuffleEntries,
  sortEntries,
} from "./lib/entries";
import WinnerDialog from "./components/WinnerDialog";
import { readNames } from "./lib/importFile";
import { loadSpeed, loadText, saveSpeed, saveText } from "./lib/storage";
import { useSettledText } from "./lib/useSettledText";

type State = {
  text: string;
  winner: number | null;
  strip: string[];
  spinning: boolean;
  undo: string | null;
  notice: string | null;
  noticeVisible: boolean;
};

type Action =
  | { type: "edit"; text: string }
  | { type: "spin"; winner: number; strip: string[] }
  | { type: "done" }
  | { type: "remove" }
  | { type: "removeAll" }
  | { type: "back" }
  | { type: "undo" }
  | { type: "expireNotice" };

const emptyReelEntries = ["Paste names", "One entry per line", "Start spinning"];

function reducer(state: State, action: Action): State {
  if (action.type === "done") return { ...state, spinning: false };
  if (state.spinning) return state; // everything is locked during a spin

  const entries = parseEntries(state.text);
  switch (action.type) {
    case "edit":
      return {
        ...state,
        text: action.text,
        winner: null,
        undo: null,
        noticeVisible: false,
      };
    case "spin":
      return {
        ...state,
        winner: action.winner,
        strip: action.strip,
        spinning: true,
      };
    case "remove":
      if (state.winner === null) return state;
      const removedName = entries[state.winner];
      return {
        ...state,
        text: removeOne(state.text, state.winner),
        winner: null,
        undo: state.text,
        notice: `${removedName} removed.`,
        noticeVisible: true,
      };
    case "removeAll":
      if (state.winner === null) return state;
      const allRemovedName = entries[state.winner];
      const removedCount = entries.filter(
        (entry) => entry.toLowerCase() === allRemovedName.toLowerCase(),
      ).length;
      return {
        ...state,
        text: removeAll(state.text, allRemovedName),
        winner: null,
        undo: state.text,
        notice: `${removedCount} instance${removedCount === 1 ? "" : "s"} of ${allRemovedName} removed.`,
        noticeVisible: true,
      };
    case "back":
      return { ...state, winner: null };
    case "undo":
      if (state.undo === null) return state;
      return {
        ...state,
        text: state.undo,
        winner: null,
        undo: null,
        noticeVisible: false,
      };
    case "expireNotice":
      if (state.undo === null || !state.noticeVisible) return state;
      return { ...state, undo: null, noticeVisible: false };
  }
}

export default function App() {
  const [
    { text, winner, strip, spinning, undo, notice, noticeVisible },
    dispatch,
  ] = useReducer(
    reducer,
    null,
    () => ({
      text: loadText(),
      winner: null,
      strip: [],
      spinning: false,
      undo: null,
      notice: null,
      noticeVisible: false,
    }),
  );
  const entries = parseEntries(text);
  const [typing, setTyping] = useState(false);
  const reelText = useSettledText(text, typing); // only typing is delayed
  const reelEntries = parseEntries(reelText);
  const [speed, setSpeed] = useState(loadSpeed);
  const [reduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const edit = (next: string, typed = false) => {
    setTyping(typed);
    dispatch({ type: "edit", text: next });
  };

  useEffect(() => saveText(text), [text]);
  useEffect(() => saveSpeed(speed), [speed]);

  const done = useCallback(() => dispatch({ type: "done" }), []);
  const expireNotice = useCallback(
    () => dispatch({ type: "expireNotice" }),
    [],
  );

  const spin = () => {
    if (spinning || winner !== null || entries.length === 0) return;
    const n = entries.length;
    const picked = randomIndex(n); // the winner is decided here
    const stripLength = Math.max(48, n + 3);
    const winnerRow = stripLength - 4;
    const strip = Array.from(
      { length: stripLength },
      (_, i) => entries[(((picked - winnerRow + i) % n) + n) % n],
    ).reverse();
    setTyping(false);
    dispatch({ type: "spin", winner: picked, strip });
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

  const [dragging, setDragging] = useState(false);
  const [open, setOpen] = useState(true);

  const addFile = async (file: File | undefined) => {
    if (spinning || !file || !/\.(txt|csv)$/i.test(file.name)) return;
    const names = await readNames(file);
    // Added after whatever is already in the box.
    edit([text.trimEnd(), names.trim()].filter(Boolean).join("\n"));
  };

  return (
    <main className="app">
      <section className="stage">
        <h1>
          <img src={raffleLogo} alt="Raffle" />
        </h1>
        <p className="brand-byline">by clemxnade</p>
        {winner !== null ? (
          <Reel strip={strip} onDone={done} />
        ) : entries.length === 0 ? (
          <IdleReel
            key="empty"
            entries={emptyReelEntries}
            speed={speed}
            reduced={reduced}
          />
        ) : reelEntries.length === 0 ? (
          <p className="preview">Paste names, one per line, to get started.</p>
        ) : (
          <IdleReel
            key={reelText}
            entries={reelEntries}
            speed={speed}
            reduced={reduced}
          />
        )}

        <div className="spin-controls">
          {winner === null && !reduced && (
            <label className="speed">
              Scroll speed
              <input
                type="range"
                min="0.5"
                max="5"
                step="0.5"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              />
            </label>
          )}
          <button
            className="spin"
            disabled={spinning || entries.length === 0}
            onClick={spin}
            aria-label="SPIN"
          >
            <span className="spin-label" aria-hidden="true">
              {"SPIN".split("").map((letter, index) => (
                <span className="spin-letter" key={letter}>
                  <span
                    className="spin-letter-reel"
                    style={{ transitionDelay: `${index * 70}ms` }}
                  >
                    <span>{letter}</span>
                    <span>{letter}</span>
                  </span>
                </span>
              ))}
            </span>
          </button>
        </div>
      </section>

      <button
        className="toggle"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Hide entries panel" : "Show entries panel"}
        aria-expanded={open}
      >
        <ChevronRight size={28} />
      </button>

      <aside
        inert={!open} // no focus or clicks while it's off screen
        className={`panel${open ? "" : " closed"}${dragging ? " dragging" : ""}`}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault(); // allows the drop
          setDragging(!spinning);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null))
            setDragging(false);
        }}
        onDrop={(e) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault(); // stops the browser from opening the file
          setDragging(false);
          addFile(e.dataTransfer.files[0]);
        }}
      >
        <label htmlFor="entries">
          <span>Entries</span>
          <span>{entries.length}</span>
        </label>
        <textarea
          id="entries"
          value={text}
          readOnly={spinning}
          onChange={(e) => edit(e.target.value, true)}
          placeholder={"Alice\nBob\nCarl"}
          spellCheck={false}
        />
        <div className="actions">
          <button
            disabled={spinning}
            onClick={() => edit(shuffleEntries(text))}
          >
            <Shuffle size={18} />
            Shuffle
          </button>
          <button disabled={spinning} onClick={() => edit(sortEntries(text))}>
            <ArrowDownAZ size={18} />
            Sort
          </button>
        </div>
        <label className={spinning ? "import disabled" : "import"}>
          <Upload size={18} />
          Import
          <input
            type="file"
            accept=".txt,.csv"
            disabled={spinning}
            onChange={(e) => {
              addFile(e.target.files?.[0]);
              e.target.value = ""; // lets the same file be picked again
            }}
          />
        </label>
        {dragging && (
          <div className="drop-overlay">
            <Upload size={48} />
            Drop file to add names
          </div>
        )}
      </aside>

      <UndoNotice
        notice={notice}
        visible={noticeVisible && !spinning && undo !== null}
        onUndo={() => {
          setTyping(false);
          dispatch({ type: "undo" });
        }}
        onExpire={expireNotice}
      />

      {winner !== null && !spinning && (
        <WinnerDialog
          name={entries[winner]}
          onDrawAgain={() => dispatch({ type: "back" })}
          onRemove={() => {
            setTyping(false);
            dispatch({ type: "remove" });
          }}
          onRemoveAll={() => {
            setTyping(false);
            dispatch({ type: "removeAll" });
          }}
        />
      )}
    </main>
  );
}

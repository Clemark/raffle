import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ListX, RotateCw, Trash2 } from "lucide-react";

const confettiColors = ["#facc15", "#ec4899", "#60a5fa", "#4ade80"];

type Props = {
  name: string;
  onDrawAgain: () => void;
  onRemove: () => void;
  onRemoveAll: () => void;
};

export default function WinnerDialog({
  name,
  onDrawAgain,
  onRemove,
  onRemoveAll,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [sideBursts] = useState(() =>
    Array.from({ length: 6 + Math.floor(Math.random() * 3) }, () => ({
      left:
        Math.random() < 0.5
          ? `${4 + Math.random() * 14}%`
          : `${82 + Math.random() * 14}%`,
      top: `${12 + Math.random() * 76}%`,
      lift: 55 + Math.random() * 45,
      drift: (Math.random() - 0.5) * 60,
    })),
  );

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal(); // blocks the page behind and traps keyboard focus
    return () => dialog.close();
  }, []);

  return (
    // onCancel runs when Escape is pressed
    <dialog
      ref={ref}
      className="winner-dialog"
      onCancel={onDrawAgain}
      aria-labelledby="winner-name"
    >
      <div className="winner-confetti" aria-hidden="true">
        {Array.from({ length: 20 }, (_, index) => {
          const angle = (index / 20) * Math.PI * 2;
          const distance = 100 + ((index * 37) % 140);
          const x = Math.cos(angle) * distance;
          const y = Math.sin(angle) * distance * 0.35 - distance * 0.55;
          const drift = ((index * 29) % 61) - 30;

          return (
            <span
              className="winner-confetti-pixel"
              key={`center-${index}`}
              style={
                {
                  "--origin-x": "50%",
                  "--origin-y": "50%",
                  "--x": `${x}px`,
                  "--y": `${y}px`,
                  "--lift": `${60 + (index % 4) * 16}px`,
                  "--drift": `${drift}px`,
                  "--drift-mid": `${(drift * 7) / 15}px`,
                  "--rotation": `${(index * 73) % 360}deg`,
                  "--delay": `${(index % 5) * 12}ms`,
                  "--size": `${6 + ((index * 3) % 4)}px`,
                  "--pixel-color": confettiColors[index % confettiColors.length],
                } as CSSProperties
              }
            />
          );
        })}
        {sideBursts.flatMap((burst, burstIndex) =>
          Array.from({ length: 5 }, (_, index) => {
            const angle = (index / 5) * Math.PI * 2;
            const distance = 45 + ((index * 19 + burstIndex * 13) % 45);
            const y = Math.sin(angle) * distance * 0.35 - distance * 0.55;
            const drift = burst.drift + ((index % 3) - 1) * 12;

            return (
              <span
                className="winner-confetti-pixel"
                key={`side-${burstIndex}-${index}`}
                style={
                  {
                    "--origin-x": burst.left,
                    "--origin-y": burst.top,
                    "--x": `${Math.cos(angle) * distance}px`,
                    "--y": `${y}px`,
                    "--lift": `${burst.lift}px`,
                    "--drift": `${drift}px`,
                    "--drift-mid": `${(drift * 7) / 15}px`,
                    "--rotation": `${(index * 97 + burstIndex * 43) % 360}deg`,
                    "--delay": `${burstIndex * 80 + index * 12}ms`,
                    "--size": `${6 + ((index + burstIndex) % 4)}px`,
                    "--pixel-color":
                      confettiColors[(index + burstIndex) % confettiColors.length],
                  } as CSSProperties
                }
              />
            );
          }),
        )}
      </div>
      <div className="winner-content">
        <p>Winner</p>
        <h2 id="winner-name">{name}</h2>
        <div className="actions">
          <button className="secondary" onClick={onRemove}>
            <Trash2 size={18} />
            Remove
          </button>
          <button className="secondary" onClick={onRemoveAll}>
            <ListX size={18} />
            Remove all instances
          </button>
          <button className="draw-again" onClick={onDrawAgain}>
            <RotateCw size={18} />
            Draw again
          </button>
        </div>
      </div>
    </dialog>
  );
}

import { useEffect, useRef } from "react";
import { ListX, RotateCw, Trash2 } from "lucide-react";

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
      <p>Winner</p>
      <h2 id="winner-name">{name}</h2>
      <div className="actions">
        <button onClick={onDrawAgain}>
          <RotateCw size={18} />
          Draw again
        </button>
        <button className="secondary" onClick={onRemove}>
          <Trash2 size={18} />
          Remove entry
        </button>
        <button className="secondary" onClick={onRemoveAll}>
          <ListX size={18} />
          Remove all instances
        </button>
      </div>
    </dialog>
  );
}

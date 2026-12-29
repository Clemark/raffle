import { useEffect } from "react";
import { Undo2 } from "lucide-react";

const NOTICE_DURATION = 5000;

type Props = {
  notice: string | null;
  visible: boolean;
  onUndo: () => void;
  onExpire: () => void;
};

export default function UndoNotice({
  notice,
  visible,
  onUndo,
  onExpire,
}: Props) {
  useEffect(() => {
    if (!visible) return;

    const timeout = window.setTimeout(onExpire, NOTICE_DURATION);
    return () => window.clearTimeout(timeout);
  }, [visible, onExpire]);

  if (notice === null) return null;

  return (
    <div
      className={`undo-notice${visible ? " showing" : " hiding"}`}
      role="status"
      aria-hidden={!visible}
    >
      <span>{notice}</span>
      <button disabled={!visible} onClick={onUndo}>
        <Undo2 size={16} />
        UNDO
      </button>
      {visible && (
        <div className="undo-notice-timer" aria-hidden="true">
          <div />
        </div>
      )}
    </div>
  );
}

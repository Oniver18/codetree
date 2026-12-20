import { useRef, useState } from 'react';
import { Copy, Download, Upload, Trash2 } from 'lucide-react';
import { exportProgress, importProgress, resetProgress } from '../../state/store';
import { Modal } from './Modal';

export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [paste, setPaste] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const download = () => {
    try {
      const blob = new Blob([exportProgress()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `codetree-progress-${new Date().toLocaleDateString('en-CA')}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      setNote({ ok: true, text: 'Download started. If nothing happened, use Copy instead.' });
    } catch {
      setNote({ ok: false, text: 'Downloads are blocked here. Use Copy instead.' });
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exportProgress());
      setNote({ ok: true, text: 'Progress copied. Paste it somewhere safe, like a note or email to yourself.' });
    } catch {
      setPaste(exportProgress());
      setNote({ ok: false, text: 'Clipboard is blocked here, so the export is in the box below — select it and copy.' });
    }
  };
  const doImport = (text: string) => {
    const r = importProgress(text);
    setNote(r.ok ? { ok: true, text: 'Progress imported.' } : { ok: false, text: r.error });
    if (r.ok) setPaste('');
  };

  return (
    <Modal onClose={onClose} label="Progress settings">
      <h2>Your progress</h2>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>
        Progress and your files in My code save automatically in this browser. Export them to back them up or move to another device.
      </p>

      <h3>Export</h3>
      <div className="row">
        <button className="btn" onClick={download}>
          <Download size={16} /> Download file
        </button>
        <button className="btn" onClick={copy}>
          <Copy size={16} /> Copy to clipboard
        </button>
      </div>

      <h3>Import</h3>
      <div className="row">
        <button className="btn" onClick={() => file.current?.click()}>
          <Upload size={16} /> Choose file
        </button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) doImport(await f.text());
            e.target.value = '';
          }}
        />
      </div>
      <textarea
        aria-label="Paste exported progress"
        placeholder="…or paste an export here"
        value={paste}
        onChange={(e) => setPaste(e.target.value)}
        style={{ marginTop: 10 }}
      />
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn btn-sm" disabled={!paste.trim()} onClick={() => doImport(paste)}>
          Import pasted progress
        </button>
      </div>
      {note && <p className={`note ${note.ok ? 'ok' : 'err'}`}>{note.text}</p>}

      <h3>Start over</h3>
      {!confirmReset ? (
        <button className="btn btn-danger" onClick={() => setConfirmReset(true)}>
          <Trash2 size={16} /> Reset all progress
        </button>
      ) : (
        <div className="row">
          <span className="muted" style={{ fontSize: 14 }}>
            This erases every badge and saved draft.
          </span>
          <button
            className="btn btn-danger"
            onClick={() => {
              resetProgress();
              setConfirmReset(false);
              setNote({ ok: true, text: 'Progress reset.' });
            }}
          >
            Yes, reset
          </button>
          <button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>
            Cancel
          </button>
        </div>
      )}
    </Modal>
  );
}

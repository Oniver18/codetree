import { Cloud, CloudOff, HardDrive, Loader2 } from 'lucide-react';
import { useCloud } from '../../state/cloud';

/** Shows where progress is being saved: your Claude account, or this browser. */
export function AccountChip({ onClick, compact }: { onClick?: () => void; compact?: boolean }) {
  const c = useCloud();
  const label =
    c.status === 'saved'
      ? 'Saved to your account'
      : c.status === 'saving'
        ? 'Saving…'
        : c.status === 'connecting'
          ? 'Connecting…'
          : c.status === 'error'
            ? 'Saving in this browser'
            : 'Saved in this browser';
  const icon =
    c.status === 'connecting' || c.status === 'saving' ? (
      <Loader2 size={15} className="spin" />
    ) : c.status === 'saved' ? (
      c.avatar ? <img src={c.avatar} alt="" className="acct-avatar" /> : <Cloud size={15} />
    ) : c.status === 'error' ? (
      <CloudOff size={15} />
    ) : (
      <HardDrive size={15} />
    );
  return (
    <button
      className={`acct acct-${c.status}${compact ? ' compact' : ''}`}
      onClick={onClick}
      title={c.note}
      aria-label={`${label}. ${c.note}`}
    >
      {icon}
      <span className="acct-label">{label}</span>
    </button>
  );
}

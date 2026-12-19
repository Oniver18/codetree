import { useEffect, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

/** Scrim + centered dialog. Wrap in <AnimatePresence> for exit animations. */
export function Modal({ onClose, children, className = '', label }: { onClose: () => void; children: ReactNode; className?: string; label: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <>
      <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <div className="dialog-wrap">
        <motion.div
          className={`dialog ${className}`}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <button className="icon-btn btn-ghost" style={{ position: 'absolute', top: 14, right: 14 }} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
          {children}
        </motion.div>
      </div>
    </>
  );
}

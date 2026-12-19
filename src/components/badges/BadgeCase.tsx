import { Trophy } from 'lucide-react';
import { regions, totalBadges } from '../../content';
import { earnedBadges, regionCounts } from '../../state/logic';
import type { Progress } from '../../state/store';
import { Modal } from '../ui/Modal';
import { Badge } from './Badge';

export function BadgeCase({ progress, onClose }: { progress: Progress; onClose: () => void }) {
  return (
    <Modal onClose={onClose} className="case" label="Badge collection">
      <h2 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Trophy size={22} color="var(--orange)" /> Badges
      </h2>
      <p className="muted" style={{ margin: 0 }}>
        {earnedBadges(progress)} of {totalBadges} earned. Each badge proves one skill.
      </p>
      {regions.map((r) => {
        const { done, total } = regionCounts(progress, r);
        return (
          <section key={r.id} className="case-region">
            <h3>
              <r.icon size={16} color={r.colors[0]} /> {r.name}
              <span className="muted" style={{ fontWeight: 500 }}>
                {r.comingSoon ? 'coming soon' : `${done}/${total}`}
              </span>
            </h3>
            <div className="case-grid">
              {r.skills.map((s) => {
                const earned = !!progress.badges[s.id];
                return (
                  <div key={s.id} className={`case-item${earned ? '' : ' locked'}`} title={`${s.name}: ${s.summary}`}>
                    <Badge skill={s} region={r} earned={earned} size={58} plain={r.comingSoon} />
                    <strong>{s.badge}</strong>
                    <span>{s.name}</span>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </Modal>
  );
}

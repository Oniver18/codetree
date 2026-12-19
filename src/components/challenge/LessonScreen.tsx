import { ArrowLeft, ArrowRight, Award } from 'lucide-react';
import { skillById } from '../../content';
import { nextChallengeIndex } from '../../state/logic';
import type { Progress } from '../../state/store';
import { Badge } from '../badges/Badge';
import { Markdown } from '../ui/Markdown';

interface Props {
  skillId: string;
  progress: Progress;
  onBack: () => void;
  onStart: (index: number) => void;
}

export function LessonScreen({ skillId, progress, onBack, onStart }: Props) {
  const { skill, region } = skillById[skillId];
  const earned = !!progress.badges[skill.id];
  const startAt = nextChallengeIndex(progress, skill);
  return (
    <div className="page">
      <div className="ch-top" style={{ position: 'sticky', top: 0, background: 'var(--card)', zIndex: 3 }}>
        <button className="btn btn-ghost btn-sm" onClick={onBack}>
          <ArrowLeft size={16} /> Map
        </button>
        <div className="ch-crumb">
          <span>{region.name} ›</span> {skill.name}
        </div>
      </div>
      <article className="lesson" style={{ paddingTop: 36 }}>
        <div className="lesson-hero">
          <Badge skill={skill} region={region} earned={earned} size={84} />
          <div>
            <div className="pill pill-orange" style={{ marginBottom: 8 }}>
              <Award size={13} /> {earned ? 'Earned' : 'Earn'}: {skill.badge}
            </div>
            <h1>{skill.name}</h1>
            <p>{skill.summary}</p>
          </div>
        </div>
        <Markdown text={skill.lesson} />
        <div className="lesson-foot">
          <button className="btn btn-blue" onClick={() => onStart(startAt)}>
            {startAt > 0 ? `Continue with challenge ${startAt + 1}` : 'Start the challenges'} <ArrowRight size={16} />
          </button>
          <span className="muted" style={{ fontSize: 14, alignSelf: 'center' }}>
            {skill.challenges.length} challenges · unlimited attempts
          </span>
        </div>
      </article>
    </div>
  );
}

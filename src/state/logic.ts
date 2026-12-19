import type { Region, Skill } from '../types';
import { challengeById, regionById, regions } from '../content';
import type { Progress } from './store';

export type NodeStatus = 'locked' | 'available' | 'progress' | 'done' | 'soon';

export const hasBadge = (p: Progress, skillId: string) => !!p.badges[skillId];

export function regionMastered(p: Progress, region: Region): boolean {
  return !region.comingSoon && region.skills.length > 0 && region.skills.every((s) => p.badges[s.id]);
}

export function regionUnlocked(p: Progress, region: Region): boolean {
  return region.requires.every((id) => regionMastered(p, regionById[id]));
}

export function regionStatus(p: Progress, region: Region): NodeStatus {
  if (region.comingSoon) return 'soon';
  if (!regionUnlocked(p, region)) return 'locked';
  if (regionMastered(p, region)) return 'done';
  const started = region.skills.some((s) => p.badges[s.id] || s.challenges.some((c) => p.challenges[c.id]));
  return started ? 'progress' : 'available';
}

export function skillUnlocked(p: Progress, region: Region, skill: Skill): boolean {
  return !region.comingSoon && regionUnlocked(p, region) && skill.requires.every((id) => p.badges[id]);
}

export function skillStatus(p: Progress, region: Region, skill: Skill): NodeStatus {
  if (region.comingSoon) return 'soon';
  if (p.badges[skill.id]) return 'done';
  if (!skillUnlocked(p, region, skill)) return 'locked';
  return skill.challenges.some((c) => p.challenges[c.id]) ? 'progress' : 'available';
}

export function skillCounts(p: Progress, skill: Skill) {
  const total = skill.challenges.length;
  const done = p.badges[skill.id] ? total : skill.challenges.filter((c) => p.challenges[c.id]).length;
  return { done, total };
}

export function regionCounts(p: Progress, region: Region) {
  return { done: region.skills.filter((s) => p.badges[s.id]).length, total: region.skills.length };
}

export const earnedBadges = (p: Progress) => Object.keys(p.badges).filter((id) => regions.some((r) => r.skills.some((s) => s.id === id))).length;

/** The skill the learner should do next in a region (for the "next up" glow). */
export function nextSkill(p: Progress, region: Region): Skill | undefined {
  return (
    region.skills.find((s) => skillStatus(p, region, s) === 'progress') ??
    region.skills.find((s) => skillStatus(p, region, s) === 'available')
  );
}

export function nextChallengeIndex(p: Progress, skill: Skill): number {
  const i = skill.challenges.findIndex((c) => !p.challenges[c.id]);
  return i === -1 ? 0 : i;
}

export interface CompletionOutcome {
  next: Progress;
  newBadges: string[];
  mastered: string[];
}

function masteredSet(p: Progress) {
  return new Set(regions.filter((r) => regionMastered(p, r)).map((r) => r.id));
}

export function completeChallenge(p: Progress, challengeId: string): CompletionOutcome {
  const ref = challengeById[challengeId];
  const before = masteredSet(p);
  const next: Progress = { ...p, challenges: { ...p.challenges, [challengeId]: p.challenges[challengeId] ?? Date.now() } };
  const newBadges: string[] = [];
  const skill = ref?.skill;
  if (skill && !next.badges[skill.id] && skill.challenges.every((c) => next.challenges[c.id])) {
    next.badges = { ...next.badges, [skill.id]: { at: Date.now(), via: 'skill' } };
    newBadges.push(skill.id);
  }
  const mastered = [...masteredSet(next)].filter((id) => !before.has(id));
  return { next, newBadges, mastered };
}

export function completeTestOut(p: Progress, region: Region): CompletionOutcome {
  const before = masteredSet(p);
  const next: Progress = { ...p, badges: { ...p.badges }, testOuts: { ...p.testOuts, [region.id]: Date.now() } };
  const newBadges: string[] = [];
  for (const id of region.testOut?.grants ?? []) {
    if (!next.badges[id]) {
      next.badges[id] = { at: Date.now(), via: 'testout' };
      newBadges.push(id);
    }
  }
  const mastered = [...masteredSet(next)].filter((id) => !before.has(id));
  return { next, newBadges, mastered };
}

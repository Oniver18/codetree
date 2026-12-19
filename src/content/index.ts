import type { Challenge, Region, Skill } from '../types';
import { htmlRegion } from './html';
import { cssRegion } from './css';
import { jsRegion } from './js';
import { futureRegions } from './future';

/**
 * Every region on the map. To add content, create a region file like
 * ./html/index.ts and add it here. See CONTRIBUTING.md.
 */
export const regions: Region[] = [htmlRegion, cssRegion, jsRegion, ...futureRegions];

export const regionById: Record<string, Region> = Object.fromEntries(regions.map((r) => [r.id, r]));

export interface SkillRef {
  skill: Skill;
  region: Region;
}
export const skillById: Record<string, SkillRef> = {};
export interface ChallengeRef {
  challenge: Challenge;
  region: Region;
  skill?: Skill;
  index: number;
}
export const challengeById: Record<string, ChallengeRef> = {};

for (const region of regions) {
  for (const skill of region.skills) {
    skillById[skill.id] = { skill, region };
    skill.challenges.forEach((challenge, index) => (challengeById[challenge.id] = { challenge, region, skill, index }));
  }
  region.testOut?.challenges.forEach((challenge, index) => (challengeById[challenge.id] = { challenge, region, index }));
}

export const totalBadges = regions.reduce((n, r) => n + r.skills.length, 0);

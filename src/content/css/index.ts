import { Palette } from 'lucide-react';
import type { Region } from '../../types';
import { selectors } from './selectors';
import { box } from './box';
import { type } from './type';
import { flexbox } from './flexbox';
import { grid } from './grid';
import { position } from './position';
import { responsive } from './responsive';
import { project } from './project';
import { cssTestOut } from './testout';

export const cssRegion: Region = {
  id: 'css',
  name: 'CSS',
  tagline: 'Make pages look exactly how you imagine.',
  icon: Palette,
  colors: ['#7cb2ff', '#2c5ad6'],
  shape: 'hex',
  requires: ['html'],
  pos: { x: -300, y: 250 },
  skills: [selectors, box, type, flexbox, grid, position, responsive, project],
  testOut: cssTestOut,
};

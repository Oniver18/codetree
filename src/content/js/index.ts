import { Braces } from 'lucide-react';
import type { Region } from '../../types';
import { variables } from './variables';
import { strings } from './strings';
import { functions } from './functions';
import { conditionals } from './conditionals';
import { loops } from './loops';
import { arrays } from './arrays';
import { methods } from './methods';
import { objects } from './objects';
import { dom } from './dom';
import { events } from './events';
import { debugging } from './debugging';
import { project } from './project';
import { jsTestOut } from './testout';

export const jsRegion: Region = {
  id: 'js',
  name: 'JavaScript',
  tagline: 'Make pages think, react and remember.',
  icon: Braces,
  colors: ['#ffe066', '#d99a00'],
  shape: 'octagon',
  requires: ['html'],
  pos: { x: 300, y: 250 },
  skills: [variables, strings, functions, conditionals, loops, arrays, methods, objects, dom, events, debugging, project],
  testOut: jsTestOut,
};

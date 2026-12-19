import { FileCode } from 'lucide-react';
import type { Region } from '../../types';
import { elements } from './elements';
import { links } from './links';
import { lists } from './lists';
import { semantic } from './semantic';
import { tables } from './tables';
import { forms } from './forms';
import { a11y } from './a11y';
import { project } from './project';
import { htmlTestOut } from './testout';

export const htmlRegion: Region = {
  id: 'html',
  name: 'HTML',
  tagline: 'The structure of every web page. Start here.',
  icon: FileCode,
  colors: ['#ff9d5c', '#cf4410'],
  shape: 'shield',
  requires: [],
  pos: { x: 0, y: 0 },
  skills: [elements, links, lists, semantic, tables, forms, a11y, project],
  testOut: htmlTestOut,
};

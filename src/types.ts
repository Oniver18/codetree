import type { LucideIcon } from 'lucide-react';

/** The three kinds of file a learner can edit. */
export type FileKind = 'html' | 'css' | 'js';
export type Code = Partial<Record<FileKind, string>>;

export interface FileSpec {
  starter: string;
  /** Defaults to true. Read-only files are shown in a locked tab. */
  editable?: boolean;
}

/**
 * Helpers available to every test. Tests run INSIDE the sandbox iframe,
 * so a test function must be self-contained: it may only use `t`
 * and browser globals (document, window, getComputedStyle...).
 */
export interface TestKit {
  /**
   * document.querySelector. Returns the element or null. Typed loosely (any)
   * so a test can use the result right after checking it with t.assert().
   */
  $(selector: string): any;
  /** document.querySelectorAll as an array */
  $$(selector: string): HTMLElement[];
  /** Find an element or fail with `message`. */
  need(selector: string, message?: string): HTMLElement;
  /** Computed style value, trimmed. */
  css(target: string | Element, prop: string): string;
  /** Computed style parsed as a number (px). */
  px(target: string | Element, prop: string): number;
  rect(target: string | Element): DOMRect;
  /** textContent with whitespace collapsed. */
  text(target: string | Element): string;
  /** Do two CSS colors match? Accepts any CSS color syntax. */
  sameColor(a: string, b: string): boolean;
  /** Fail the test with `message` (markdown) unless `condition` is truthy. */
  assert(condition: unknown, message: string): void;
  /** Deep equality check. */
  equal(actual: unknown, expected: unknown, message?: string): void;
  near(actual: number, expected: number, tolerance: number, message: string): void;
  /** A function the learner defined (listed in the challenge's `exports`). */
  fn(name: string): (...args: any[]) => any;
  /** A variable the learner declared (listed in the challenge's `exports`). */
  value(name: string): any;
  /** Call fn(name) with args and compare to expected, with a clear message. */
  check(name: string, args: unknown[], expected: unknown, hint?: string): void;
  /** Everything printed with console.log, one string per call. */
  logs: string[];
  /** The learner's raw code. Prefer behaviour tests over source checks. */
  code: Code;
  /** Strip comments from code before a source check. */
  strip(source: string): string;
  click(target: string | Element): void;
  /** Set an input's value and fire input + change events. */
  type(target: string | Element, value: string): void;
  /** Fire a cancelable submit event. Returns the event. */
  submit(target: string | Element): Event;
  key(target: string | Element, key: string): void;
  wait(ms: number): Promise<void>;
  /** Readable string for any value. */
  fmt(value: unknown): string;
  /** Viewport width this test runs at. */
  width: number;
}

export interface Test {
  /** Shown as a requirement before running, e.g. "Has an <h1>". */
  name: string;
  /** Runs inside the sandbox. Must not use outer variables: pass values via `data`. */
  run: (t: TestKit, data: any) => void | Promise<void>;
  /** JSON-serializable values handed to run() as its second argument. */
  data?: unknown;
  /** Run this test with the preview this wide (px). */
  viewport?: number;
}

export type ChallengeKind =
  | 'build'
  | 'recreate'
  | 'debug'
  | 'function'
  | 'component'
  | 'project'
  | 'console';

export interface Challenge {
  id: string;
  title: string;
  kind: ChallengeKind;
  /** page = rendered HTML/CSS/JS with a preview. script = JS only, console output. */
  runner: 'page' | 'script';
  /** Mini-markdown. */
  prompt: string;
  files: Partial<Record<FileKind, FileSpec>>;
  /** A known-good answer. Used for the target preview and content checks. */
  solution: Code;
  /** Show the solution rendered as a "Target" next to the learner's result. */
  target?: boolean;
  /** Names of functions/variables to hand to tests via t.fn(). */
  exports?: string[];
  tests: Test[];
  /** Progressive hints, gentlest first. */
  hints: string[];
  /** Shown after passing: why it works and other valid approaches. */
  explain?: string;
  previewHeight?: number;
  /** Preview widths the learner can toggle between. First is the default. */
  viewports?: number[];
  /** Hidden CSS added before the learner's CSS (layout scaffolding). */
  baseCss?: string;
  /** Start from the learner's code in this earlier challenge (multi-part projects). */
  carry?: string;
}

export interface Skill {
  id: string;
  name: string;
  summary: string;
  icon: LucideIcon;
  /** Skill ids (same region) that must be earned first. */
  requires: string[];
  /** Mini-markdown lesson shown before the challenges. */
  lesson: string;
  challenges: Challenge[];
  badge: string;
  project?: boolean;
}

export type BadgeShape = 'shield' | 'hex' | 'octagon' | 'circle' | 'diamond' | 'star' | 'pentagon';

export interface TestOut {
  intro: string;
  challenges: Challenge[];
  /** Skill ids granted when every test-out challenge is passed. */
  grants: string[];
}

export interface Region {
  id: string;
  name: string;
  tagline: string;
  icon: LucideIcon;
  colors: [string, string];
  shape: BadgeShape;
  /** Region ids that must be mastered first. */
  requires: string[];
  /** Position on the world map. */
  pos: { x: number; y: number };
  skills: Skill[];
  comingSoon?: boolean;
  testOut?: TestOut;
}

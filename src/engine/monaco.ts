/**
 * Monaco is bundled locally (no CDN), so the app works offline and on any
 * static host. Language workers give live squiggles for HTML, CSS and JS.
 */
import * as monaco from 'monaco-editor';
import EditorWorker from 'monaco-editor/editor/editor.worker?worker';
import CssWorker from 'monaco-editor/language/css/css.worker?worker';
import HtmlWorker from 'monaco-editor/language/html/html.worker?worker';
import TsWorker from 'monaco-editor/language/typescript/ts.worker?worker';
import { loader } from '@monaco-editor/react';

(self as any).MonacoEnvironment = {
  getWorker(_: string, label: string) {
    if (label === 'css' || label === 'scss' || label === 'less') return new CssWorker();
    if (label === 'html' || label === 'handlebars' || label === 'razor') return new HtmlWorker();
    if (label === 'typescript' || label === 'javascript') return new TsWorker();
    return new EditorWorker();
  },
};

loader.config({ monaco });

monaco.editor.defineTheme('codetree', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '7a7a7a', fontStyle: 'italic' },
    { token: 'keyword', foreground: 'c792ea' },
    { token: 'string', foreground: 'a5e8b8' },
    { token: 'number', foreground: 'ffb86c' },
    { token: 'tag', foreground: '8ab4ff' },
    { token: 'attribute.name', foreground: 'ffcb6b' },
    { token: 'attribute.value', foreground: 'a5e8b8' },
    { token: 'delimiter', foreground: 'a0a0a0' },
  ],
  colors: {
    'editor.background': '#1c1c1c',
    'editor.lineHighlightBackground': '#242424',
    'editorLineNumber.foreground': '#555555',
    'editorLineNumber.activeForeground': '#bbbbbb',
    'editorGutter.background': '#1c1c1c',
    'editor.selectionBackground': '#3a4a7a',
    'editorCursor.foreground': '#ffffff',
    'editorIndentGuide.background1': '#2c2c2c',
    'editorWidget.background': '#232323',
    'editorWidget.border': '#3a3a3a',
    'editorSuggestWidget.background': '#232323',
    'editorSuggestWidget.border': '#3a3a3a',
    'editorSuggestWidget.selectedBackground': '#33415f',
    'scrollbarSlider.background': '#ffffff18',
    'scrollbarSlider.hoverBackground': '#ffffff28',
  },
});

// Beginners write plain browser JS: only flag syntax errors, not type issues.
try {
  monaco.typescript.javascriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: false });
  monaco.typescript.javascriptDefaults.setCompilerOptions({
    target: monaco.typescript.ScriptTarget.ES2020,
    allowNonTsExtensions: true,
    lib: ['es2020', 'dom'],
  });
} catch {
  /* older API shape: defaults are fine */
}

export { monaco };

const cache = new Map<string, string>();
/** Syntax-highlight code to HTML for lesson blocks. */
export async function colorize(code: string, lang: string): Promise<string> {
  const language = lang === 'js' ? 'javascript' : lang;
  const key = language + '\u0000' + code;
  if (cache.has(key)) return cache.get(key)!;
  const html = await monaco.editor.colorize(code, language, { tabSize: 2 });
  cache.set(key, html);
  return html;
}

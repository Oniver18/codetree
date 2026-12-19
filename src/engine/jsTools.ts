import { parse, type Node } from 'acorn';

export interface CodeProblem {
  message: string;
  line: number;
  column: number;
  /** Plain-language explanation for beginners. */
  explain: string;
}

const PARSE_OPTS = { ecmaVersion: 'latest' as const, sourceType: 'script' as const };

/** Friendly explanations for common parser messages. */
function explainSyntax(msg: string, code: string, line: number): string {
  const src = code.split('\n')[line - 1] ?? '';
  if (/Unterminated string/.test(msg))
    return 'A text string was opened with a quote but never closed. Every " or \' needs a matching partner on the same line.';
  if (/Unterminated template/.test(msg)) return 'A template string started with a backtick ` but never got its closing backtick.';
  if (/Unexpected token/.test(msg) && /\)\s*$/.test(src) && !/\(/.test(src))
    return 'There is a closing parenthesis ) without a matching opening one (.';
  if (/Unexpected token/.test(msg))
    return 'JavaScript found a character it did not expect here. Look for a missing or extra bracket, parenthesis, comma or quote on this line or the one before it.';
  if (/Unexpected end of input|Unexpected token \(.*eof/i.test(msg))
    return 'Your code ended before something was closed. Count your { } and ( ) pairs: one is missing a closing partner.';
  if (/has already been declared/.test(msg))
    return 'You declared the same name twice with let/const. Declare it once, then change it without let/const.';
  if (/Assigning to rvalue|Invalid left-hand side/.test(msg))
    return 'You tried to store a value into something that cannot hold one. If you meant to compare, use === instead of =.';
  if (/'return' outside of function/.test(msg)) return '`return` only works inside a function.';
  if (/Unexpected keyword/.test(msg)) return 'A JavaScript keyword is in a place where it is not allowed. Check the spelling and the line above.';
  if (/Unexpected character/.test(msg)) return 'There is a character JavaScript does not understand. Curly “smart quotes” copied from documents are a common cause.';
  return 'JavaScript could not read this line. Check brackets, quotes and commas around it.';
}

export function checkSyntax(code: string): CodeProblem | null {
  try {
    parse(code, PARSE_OPTS);
    return null;
  } catch (e: any) {
    const line = e?.loc?.line ?? 1;
    const column = (e?.loc?.column ?? 0) + 1;
    const message = String(e?.message ?? 'Syntax error').replace(/\s*\(\d+:\d+\)\s*$/, '');
    return { message, line, column, explain: explainSyntax(message, code, line) };
  }
}

type AnyNode = Node & Record<string, any>;

function walk(node: AnyNode, visit: (n: AnyNode) => void) {
  visit(node);
  for (const key in node) {
    const v = node[key];
    if (key === 'loc' || !v || typeof v !== 'object') continue;
    if (Array.isArray(v)) for (const c of v) c && typeof c.type === 'string' && walk(c, visit);
    else if (typeof v.type === 'string') walk(v, visit);
  }
}

const LOOPS = new Set(['ForStatement', 'WhileStatement', 'DoWhileStatement', 'ForInStatement', 'ForOfStatement']);

/**
 * Insert a call to __lg() at the start of every loop body so the sandbox can
 * stop infinite loops. Insertions never add newlines, so line numbers in error
 * messages still match the learner's code.
 */
export function instrumentLoops(code: string): string {
  let ast: AnyNode;
  try {
    ast = parse(code, PARSE_OPTS) as AnyNode;
  } catch {
    return code;
  }
  const edits: { pos: number; text: string; order: number }[] = [];
  let n = 0;
  walk(ast, (node) => {
    if (!LOOPS.has(node.type)) return;
    const body = node.body as AnyNode;
    const call = '__lg();';
    if (body.type === 'BlockStatement') edits.push({ pos: body.start + 1, text: call, order: n++ });
    else {
      edits.push({ pos: body.start, text: '{' + call, order: n++ });
      edits.push({ pos: body.end, text: '}', order: -n });
    }
  });
  edits.sort((a, b) => b.pos - a.pos || a.order - b.order);
  let out = code;
  for (const e of edits) out = out.slice(0, e.pos) + e.text + out.slice(e.pos);
  return out;
}

/** Plain-language explanations for runtime errors. */
export function explainRuntime(name: string, message: string): string {
  let m: RegExpMatchArray | null;
  if (name === 'InfiniteLoop')
    return 'A loop kept running and never stopped, so it was halted. Check that the loop condition eventually becomes false — for example, that your counter actually changes each time.';
  if ((m = message.match(/^(\S+) is not defined/)))
    return `You used \`${m[1]}\`, but nothing with that name exists yet. Check the spelling and capitalization, and make sure it is created (with let, const or function) before it is used.`;
  if ((m = message.match(/Cannot read propert(?:y|ies) of (null|undefined)(?: \(reading '([^']+)'\))?/)))
    return m[1] === 'null'
      ? `You tried to use \`.${m[2] ?? 'something'}\` on null. This usually means document.querySelector() did not find anything — double-check the selector matches an element in the HTML (classes need a dot, ids need a #).`
      : `You tried to use \`.${m[2] ?? 'something'}\` on undefined. A variable or array item you expected to have a value is empty. Log it with console.log() to see what it really is.`;
  if ((m = message.match(/Cannot set propert(?:y|ies) of (null|undefined)/)))
    return `You tried to set a property on ${m[1]}. The thing before the dot does not exist — often a querySelector() that found nothing.`;
  if ((m = message.match(/(\S+) is not a function/)))
    return `\`${m[1]}\` is not a function, so it cannot be called with (). Check the spelling of the method name, and that the value is what you think it is.`;
  if (/Assignment to constant variable/.test(message))
    return 'You tried to change a variable created with const. Use let for values that need to change.';
  if (/Maximum call stack/.test(message))
    return 'A function kept calling itself forever (infinite recursion). Make sure there is a case where it stops calling itself.';
  if ((m = message.match(/Cannot access '([^']+)' before initialization/)))
    return `\`${m[1]}\` was used before the line that creates it. Move the declaration above where you use it.`;
  if (/is not iterable/.test(message)) return 'You tried to loop over something that is not a list. for...of needs an array or string.';
  if (/Invalid array length/.test(message)) return 'An array was given an impossible length — often from a negative or huge number.';
  return 'Your code threw an error while running. Read the message, find the line, and check the values involved with console.log().';
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Challenge, Code } from '../../types';
import { buildDoc, effectiveCode, newToken, withExplain, type LogLine, type RuntimeError } from '../../engine/sandbox';
import { checkSyntax } from '../../engine/jsTools';

interface Props {
  challenge: Challenge;
  code: Code;
  /** Render the code as-is (used for the target/solution preview). */
  raw?: boolean;
  /** Fixed viewport width; omit to fill the container. */
  width?: number;
  height: number;
  hidden?: boolean;
  /** Fill the parent's height instead of using `height`. */
  fill?: boolean;
  title: string;
  onLog?: (l: LogLine) => void;
  onError?: (e: RuntimeError) => void;
  onReload?: () => void;
}

/** Live preview: rebuilds a sandboxed iframe shortly after the code changes. */
export function Preview({ challenge, code, raw, width, height, hidden, fill, title, onLog, onError, onReload }: Props) {
  const [doc, setDoc] = useState('');
  const token = useRef('');
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  const cbs = useRef({ onLog, onError, onReload });
  cbs.current = { onLog, onError, onReload };

  const key = JSON.stringify(code) + '|' + width;
  useEffect(() => {
    const t = setTimeout(
      () => {
        const eff = raw ? code : effectiveCode(challenge, code);
        const badJs = !!(eff.js && checkSyntax(eff.js));
        token.current = newToken();
        cbs.current.onReload?.();
        setDoc(buildDoc(challenge, eff, { mode: 'preview', width: width ?? 640, token: token.current, noJs: badJs }));
      },
      doc ? 380 : 0,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, challenge]);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      const d = e.data;
      if (!d || d.__codetree !== token.current || e.source !== frame.current?.contentWindow) return;
      if (d.type === 'console') cbs.current.onLog?.({ level: d.level, text: d.text });
      else if (d.type === 'error') cbs.current.onError?.(withExplain(d));
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  useLayoutEffect(() => {
    if (!box.current || !width) return;
    const ro = new ResizeObserver(([entry]) => setAvail(entry.contentRect.width));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [width]);

  const scale = width && avail && avail < width ? avail / width : 1;

  // The frame is created only once its document exists: a frame given its first
  // document while off screen (e.g. in a drawer sliding in) can skip it.
  if (hidden) return doc ? <iframe ref={frame} title={title} sandbox="allow-scripts allow-forms" srcDoc={doc} style={{ display: 'none' }} /> : null;

  return (
    <div ref={box} className={`preview-frame${width && scale === 1 ? ' narrow' : ''}`} style={{ height: fill ? '100%' : height * scale + 2 }}>
      {doc && <iframe
        ref={frame}
        title={title}
        sandbox="allow-scripts allow-forms"
        srcDoc={doc}
        style={{
          width: width ?? '100%',
          height: fill ? '100%' : height,
          transform: scale !== 1 ? `scale(${scale})` : undefined,
          transformOrigin: '0 0',
        }}
      />}
    </div>
  );
}

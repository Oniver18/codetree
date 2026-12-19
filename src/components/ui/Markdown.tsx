import { useEffect, useMemo, useState } from 'react';
import { parseMarkdown } from '../../engine/markdown';

export function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    // The editor bundle is large, so it loads only when a code block appears.
    import('../../engine/monaco')
      .then((m) => m.colorize(code, lang))
      .then((h) => live && setHtml(h))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [code, lang]);
  return html ? (
    <pre className="codeblock" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <pre className="codeblock">{code}</pre>
  );
}

export function Markdown({ text, compact }: { text: string; compact?: boolean }) {
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  return (
    <div className={`md${compact ? ' md-compact' : ''}`}>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'h':
            return <h3 key={i} dangerouslySetInnerHTML={{ __html: b.html! }} />;
          case 'code':
            return <CodeBlock key={i} code={b.code!} lang={b.lang!} />;
          case 'ul':
            return (
              <ul key={i}>
                {b.items!.map((it, j) => (
                  <li key={j} dangerouslySetInnerHTML={{ __html: it }} />
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={i}>
                {b.items!.map((it, j) => (
                  <li key={j} dangerouslySetInnerHTML={{ __html: it }} />
                ))}
              </ol>
            );
          case 'tip':
            return <div key={i} className="tip" dangerouslySetInnerHTML={{ __html: b.html! }} />;
          default:
            return <p key={i} dangerouslySetInnerHTML={{ __html: b.html! }} />;
        }
      })}
    </div>
  );
}

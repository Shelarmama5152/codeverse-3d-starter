import { useLayoutEffect, useRef } from 'react';

const keywords = new Set(['static', 'int', 'return', 'for', 'void', 'class', 'new', 'if', 'null']);
const tokens = /(\b(?:static|int|return|for|void|class|new|if|null)\b|\b\d+\b|\b[A-Za-z_]\w*(?=\())/g;

export default function CodeEditor({ sample, line }: { sample: string; line: number }) {
  const viewport = useRef<HTMLDivElement>(null);
  const active = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const panel = viewport.current;
    const row = active.current;
    if (!panel || !row) return;
    const top = row.offsetTop;
    if (top < panel.scrollTop || top + row.offsetHeight > panel.scrollTop + panel.clientHeight) {
      panel.scrollTop = top - panel.clientHeight / 2 + row.offsetHeight / 2;
    }
  }, [line, sample]);
  return <div className="java-listing" ref={viewport} tabIndex={0} role="region" aria-label="Read-only Java example">
    {sample.split('\n').map((source, i) => <div key={i} ref={i + 1 === line ? active : undefined} className="source-line" aria-current={i + 1 === line ? 'step' : undefined}>
      <span className="line-no" aria-hidden="true">{i + 1}</span>
      <code>{source.split(tokens).map((part, j) => j % 2 ? <span key={j} className={/^\d/.test(part) ? 'syntax-number' : keywords.has(part) ? 'syntax-key' : 'syntax-call'}>{part}</span> : part)}</code>
    </div>)}
  </div>;
}

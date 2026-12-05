import { Fragment, type ReactNode } from 'react';

interface MarkdownMessageProps {
  content: string;
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded-md bg-surface-elevated px-1.5 py-0.5 font-mono text-xs text-accent"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-text">
          {token.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

function renderTextBlock(block: string, keyPrefix: string): ReactNode {
  const lines = block.split('\n');
  const nodes: ReactNode[] = [];
  let listItems: string[] = [];
  let orderedItems: string[] = [];

  const flushUnordered = (idx: number) => {
    if (listItems.length === 0) return;
    nodes.push(
      <ul key={`${keyPrefix}-ul-${idx}`} className="list-disc space-y-1 pl-5 text-sm text-text">
        {listItems.map((item, itemIdx) => (
          <li key={itemIdx} className="leading-relaxed">
            {renderInlineMarkdown(item)}
          </li>
        ))}
      </ul>,
    );
    listItems = [];
  };

  const flushOrdered = (idx: number) => {
    if (orderedItems.length === 0) return;
    nodes.push(
      <ol key={`${keyPrefix}-ol-${idx}`} className="list-decimal space-y-1 pl-5 text-sm text-text">
        {orderedItems.map((item, itemIdx) => (
          <li key={itemIdx} className="leading-relaxed">
            {renderInlineMarkdown(item)}
          </li>
        ))}
      </ol>,
    );
    orderedItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trimEnd();
    const bulletMatch = line.match(/^\s*[-*]\s+(.*)$/);
    const orderedMatch = line.match(/^\s*\d+\.\s+(.*)$/);
    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);

    if (bulletMatch) {
      flushOrdered(idx);
      listItems.push(bulletMatch[1]!);
      return;
    }

    if (orderedMatch) {
      flushUnordered(idx);
      orderedItems.push(orderedMatch[1]!);
      return;
    }

    flushUnordered(idx);
    flushOrdered(idx);

    if (!line.trim()) {
      return;
    }

    if (headingMatch) {
      const level = headingMatch[1]!.length;
      const headingText = headingMatch[2]!;
      if (level === 1) {
        nodes.push(
          <h3 key={`${keyPrefix}-h-${idx}`} className="text-base font-semibold text-text">
            {renderInlineMarkdown(headingText)}
          </h3>,
        );
      } else {
        nodes.push(
          <h4 key={`${keyPrefix}-h-${idx}`} className="text-sm font-semibold text-text">
            {renderInlineMarkdown(headingText)}
          </h4>,
        );
      }
      return;
    }

    nodes.push(
      <p key={`${keyPrefix}-p-${idx}`} className="text-sm leading-relaxed text-text">
        {renderInlineMarkdown(line)}
      </p>,
    );
  });

  flushUnordered(lines.length);
  flushOrdered(lines.length);

  return nodes;
}

export function MarkdownMessage({ content }: MarkdownMessageProps) {
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5">
      {segments.map((segment, idx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const lang = firstNewline !== -1 ? inner.slice(0, firstNewline).trim() : '';
          const code = firstNewline !== -1 ? inner.slice(firstNewline + 1) : inner;

          return (
            <div key={idx} className="overflow-hidden rounded-xl border border-border bg-bg">
              {lang ? (
                <div className="border-b border-border px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-text-muted uppercase">
                  {lang}
                </div>
              ) : null}
              <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-text">
                <code>{code.trimEnd()}</code>
              </pre>
            </div>
          );
        }

        if (!segment.trim()) {
          return null;
        }

        return <Fragment key={idx}>{renderTextBlock(segment, `seg-${idx}`)}</Fragment>;
      })}
    </div>
  );
}

import React from 'react';

/**
 * Small table primitives. The wrapper owns horizontal scrolling so wide
 * tables never make the page itself scroll sideways.
 */
export function Table({ children, minWidth = 640 }: { children: React.ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function THead({ children }: { children: React.ReactNode }) {
  return (
    <thead>
      <tr className="border-b border-surface-border bg-surface/60 text-xs font-bold uppercase tracking-[0.15em] text-muted">
        {children}
      </tr>
    </thead>
  );
}

export function Th({ children, className = '' }: { children?: React.ReactNode; className?: string }) {
  return <th className={`px-4 py-3 font-semibold ${className}`}>{children}</th>;
}

export function TBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-surface-border">{children}</tbody>;
}

export function Tr({
  children,
  onClick,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  // A clickable row opens a record: reachable by Tab and opened with Enter or
  // Space, like the link it stands in for.
  const interactive = onClick
    ? {
        tabIndex: 0,
        role: 'link',
        onKeyDown: (e: React.KeyboardEvent<HTMLTableRowElement>) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        },
      }
    : {};
  return (
    <tr
      onClick={onClick}
      {...interactive}
      className={`transition-colors hover:bg-surface/40 ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </tr>
  );
}

export function Td({ children, className = '' }: { children?: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 align-top ${className}`}>{children}</td>;
}

/** A single full-width row for "nothing here" or "loading" inside a table. */
export function TableMessage({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-14 text-center text-sm text-muted">
        {children}
      </td>
    </tr>
  );
}

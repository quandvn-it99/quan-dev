import type { ReactNode } from 'react';

export type RevealProps = {
  /** Element to render: a block, or a list item inside an existing <ul>/<ol>. */
  as?: 'div' | 'li';
  /** Position in a row of items (0 first): each step waits 80 ms more, so cards side by side appear one by one. */
  order?: number;
  className?: string;
  children: ReactNode;
};

/** Reveal start: transparent, 24px lower. Only opacity and transform change, so the layout never shifts (no CLS). */
export const REVEAL_HIDDEN_OFFSET_PX = 24;

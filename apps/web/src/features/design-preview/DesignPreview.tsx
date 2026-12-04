import { cn } from '../../lib/cn';

// Temporary preview of the design tokens in src/styles/index.css.
// The hero task (feat/p1-hero-section) removes this whole folder.
// Names below are technical identifiers (token and font names), not translatable copy.

const FONT_TOKENS = [
  { name: 'Be Vietnam Pro', className: 'font-sans font-semibold' },
  { name: 'JetBrains Mono', className: 'font-mono' },
] as const;

const COLOR_TOKENS = [
  { name: 'background', swatchClassName: 'bg-background' },
  { name: 'foreground', swatchClassName: 'bg-foreground' },
  { name: 'muted', swatchClassName: 'bg-muted' },
  { name: 'accent-teal', swatchClassName: 'bg-accent-teal' },
  { name: 'accent-violet', swatchClassName: 'bg-accent-violet' },
  { name: 'accent-amber', swatchClassName: 'bg-accent-amber' },
  { name: 'accent-green', swatchClassName: 'bg-accent-green' },
] as const;

export function DesignPreview() {
  return (
    <div className="flex flex-col gap-10">
      <ul className="flex flex-col gap-3">
        {FONT_TOKENS.map((font) => (
          <li key={font.name} className={cn('text-3xl sm:text-4xl', font.className)}>
            {font.name}
          </li>
        ))}
      </ul>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {COLOR_TOKENS.map((token) => (
          <li key={token.name} className="flex flex-col gap-2">
            <span
              aria-hidden="true"
              className={cn('h-16 rounded-xl ring-1 ring-foreground/15', token.swatchClassName)}
            />
            <code className="font-mono text-sm text-muted">{token.name}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

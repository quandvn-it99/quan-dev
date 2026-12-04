import { cn } from '../../lib/cn';

// Flag colours are part of the flag artwork, not the site theme, so they are written as hex here
// (documented exception in .claude/rules/frontend.md).

export type FlagCountry = 'us' | 'vn';

type FlagIconProps = {
  country: FlagCountry;
  className?: string;
};

export function FlagIcon({ country, className }: FlagIconProps) {
  const sharedProps = {
    width: 22,
    height: 15,
    'aria-hidden': true,
    focusable: false,
    className: cn('shrink-0 rounded-[3px]', className),
  } as const;

  if (country === 'us') {
    return (
      <svg {...sharedProps} viewBox="0 0 22 15">
        <rect width="22" height="15" fill="#B22234" />
        <path
          d="M0 1.73h22M0 4.04h22M0 6.35h22M0 8.65h22M0 10.96h22M0 13.27h22"
          stroke="#FFFFFF"
          strokeWidth="1.15"
        />
        <rect width="9.5" height="8.1" fill="#3C3B6E" />
      </svg>
    );
  }

  return (
    <svg {...sharedProps} viewBox="0 0 30 20">
      <rect width="30" height="20" fill="#DA251D" />
      <polygon
        points="15,3.5 16.76,8.93 22.47,8.93 17.85,12.29 19.61,17.71 15,14.36 10.39,17.71 12.15,12.29 7.53,8.93 13.24,8.93"
        fill="#FFFF00"
      />
    </svg>
  );
}

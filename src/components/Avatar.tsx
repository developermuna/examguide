import { memo } from 'react';
import { getInitials } from '../lib/storage';

interface AvatarProps {
  name: string;
  color: string;
  url?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  online?: boolean;
  rounded?: 'xl' | 'full';
}

const SIZE_MAP = {
  xs: 'h-6 w-6 text-[9.5px]',
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-11 w-11 text-xs',
  lg: 'h-14 w-14 text-base',
};

export const Avatar = memo(function Avatar({
  name,
  color,
  url,
  size = 'md',
  online,
  rounded = 'xl',
}: AvatarProps) {
  const radiusClass = rounded === 'full' ? 'rounded-full' : 'rounded-xl';
  return (
    <div className={`relative shrink-0 ${SIZE_MAP[size]}`}>
      {url ? (
        <img
          src={url}
          alt={name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`h-full w-full ${radiusClass} object-cover border border-[var(--border-hairline)]`}
        />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center ${radiusClass} font-semibold text-white tracking-tight select-none`}
          style={{ backgroundColor: color || '#6647f0' }}
          aria-label={name}
        >
          {getInitials(name)}
        </div>
      )}
      {online && (
        <span
          className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[var(--emerald)] ring-2 ring-[var(--bg-surface)]"
          title="Online"
          aria-label="Online"
        />
      )}
    </div>
  );
});

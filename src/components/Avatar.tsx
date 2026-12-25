import React from 'react';

interface AvatarProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'pitch' | 'neutral' | 'ink';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-9 h-9 text-xs',
  lg: 'w-11 h-11 text-sm',
  xl: 'w-16 h-16 text-lg',
};

const TONES = [
  'bg-[#18261F] text-[#86D3A8] border-[#294034]',
  'bg-[#23231F] text-[#D8D6CE] border-[#383831]',
  'bg-[#18242C] text-[#93C0D8] border-[#293B47]',
  'bg-[#292118] text-[#DFB887] border-[#423526]',
  'bg-[#241E29] text-[#C8AAD8] border-[#3A3042]',
];

function getInitials(name: string): string {
  const cleaned = name
    .replace(/\(.*?\)/g, '')
    .replace(/".*?"/g, '')
    .replace(/^(Coach|Official)\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getToneIndex(name: string): number {
  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }
  return sum % TONES.length;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  size = 'md',
  tone,
  className = '',
}) => {
  const toneClass =
    tone === 'pitch'
      ? 'bg-[#2F855A] text-white border-[#3EA170]'
      : tone === 'ink'
      ? 'bg-[#F2F1EC] text-[#141413] border-[#F2F1EC]'
      : tone === 'neutral'
      ? 'bg-[#1F201C] text-[#A8A79F] border-[#2C2D28]'
      : TONES[getToneIndex(name)];

  return (
    <div
      aria-label={name}
      className={`${SIZE_CLASSES[size]} ${toneClass} rounded-md border font-semibold inline-flex items-center justify-center shrink-0 select-none tracking-tight ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};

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
  'bg-[#E7EDE9] text-[#14532D] border-[#C9D8CE]',
  'bg-[#EBEAE4] text-[#292826] border-[#D6D4CC]',
  'bg-[#E6ECEF] text-[#1E3A4C] border-[#C8D5DC]',
  'bg-[#F2ECE2] text-[#6B4423] border-[#E0D4C0]',
  'bg-[#ECE8EE] text-[#43334B] border-[#D5CDDA]',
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
      ? 'bg-[#14532D] text-white border-[#14532D]'
      : tone === 'ink'
      ? 'bg-[#141413] text-white border-[#141413]'
      : tone === 'neutral'
      ? 'bg-[#EFEFE9] text-[#575652] border-[#E2E1DB]'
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

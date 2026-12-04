import React from 'react';

interface UserAvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

const GRADIENTS = [
  'from-indigo-500 via-purple-500 to-pink-500',
  'from-emerald-400 via-teal-500 to-cyan-500',
  'from-amber-400 via-orange-500 to-pink-500',
  'from-cyan-400 via-blue-500 to-indigo-600',
  'from-fuchsia-500 via-rose-500 to-amber-500',
];

export default function UserAvatar({ name, size = 'md' }: UserAvatarProps) {
  const cleanName = (name || 'Usuario').trim();
  const initials = cleanName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const charSum = cleanName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const gradient = GRADIENTS[charSum % GRADIENTS.length];

  const sizeClasses = {
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm',
  }[size];

  return (
    <div
      className={`${sizeClasses} rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center font-extrabold text-white shadow-md shrink-0 select-none`}
    >
      {initials}
    </div>
  );
}
import React from 'react';
import { User } from 'lucide-react';

interface ProfileAvatarProps {
  profileImage?: string | null;
  firstName?: string;
  lastName?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'custom';
  className?: string;
}

export default function ProfileAvatar({
  profileImage,
  firstName = '',
  lastName = '',
  size = 'md',
  className = '',
}: ProfileAvatarProps) {
  // Size styles dictionary for easy layout reuse
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-lg',
    xl: 'w-24 h-24 text-2xl',
    custom: '',
  };

  const selectedSizeClass = sizeClasses[size] || sizeClasses.md;

  // 1. User Image Mode (highest priority)
  if (profileImage) {
    return (
      <img
        src={profileImage}
        alt={`${firstName} ${lastName}`}
        className={`rounded-full object-cover shrink-0 select-none ${selectedSizeClass} ${className}`}
        referrerPolicy="no-referrer"
      />
    );
  }

  // Generate initials (trimmed, uppercase)
  const fInitial = firstName?.trim()?.substring(0, 1)?.toUpperCase() || '';
  const lInitial = lastName?.trim()?.substring(0, 1)?.toUpperCase() || '';
  const initials = `${fInitial}${lInitial}`;

  // 2. Initials Mode (second priority)
  if (initials) {
    // Generate a beautiful, stable, dark-theme modern gradient based on user initials
    const colors = [
      'from-cyan-500/20 to-blue-500/20 border-cyan-500/30 text-cyan-400',
      'from-purple-500/20 to-pink-500/20 border-purple-500/30 text-purple-400',
      'from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-400',
      'from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-400',
    ];
    const charCodeSum = initials.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const selectedColor = colors[charCodeSum % colors.length];

    return (
      <div
        className={`rounded-full border bg-gradient-to-tr ${selectedColor} flex items-center justify-center font-bold tracking-wider shrink-0 select-none ${selectedSizeClass} ${className}`}
      >
        {initials}
      </div>
    );
  }

  // 3. Generic Icon Mode (placeholder fallback)
  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12',
    custom: 'w-1/2 h-1/2',
  };
  const iconSizeClass = iconSizes[size] || iconSizes.md;

  return (
    <div
      className={`rounded-full border border-white/10 bg-slate-800 text-slate-400 flex items-center justify-center shrink-0 select-none ${selectedSizeClass} ${className}`}
    >
      <User className={iconSizeClass} />
    </div>
  );
}

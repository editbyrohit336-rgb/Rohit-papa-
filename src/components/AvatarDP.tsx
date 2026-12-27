import { useState } from 'react';
import { Shield } from 'lucide-react';

interface AvatarDPProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-11 h-11 rounded-xl',
  md: 'w-28 h-28 rounded-3xl',
  lg: 'w-36 h-36 lg:w-44 lg:h-44 rounded-3xl',
};

export function AvatarDP({ size = 'lg', className = '' }: AvatarDPProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-[#161920] ring-1 ring-white/10 shadow-[0_12px_36px_-10px_rgba(225,29,72,0.28)] ${SIZE_CLASSES[size]} ${className}`}
    >
      {!failed ? (
        <img
          src="/src/assets/images/dark_anime_dp_1798361254038.jpg"
          alt="—͟͞͞𝐑 ᴏ ʜ - ا ᴛ »- 𝐏ᴀᴘᴀ ডার্ক এনিমে ক্যারেক্টার প্রোফাইল ছবি"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center select-none"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1C1217] via-[#13161B] to-[#0B0D10] text-rose-400">
          <Shield className={size === 'sm' ? 'h-5 w-5' : 'h-10 w-10'} strokeWidth={1.75} />
        </div>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10"
      />
    </div>
  );
}

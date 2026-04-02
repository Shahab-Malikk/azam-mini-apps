import Link from 'next/link';
import { formatTZS } from '@/lib/utils';

type GameCardProps = {
  title: string;
  subtitle: string;
  emoji: string;
  href: string;
  gradient: string;
  entryFee?: number;
  isFree?: boolean;
  badge?: string;
};

export default function GameCard({
  title,
  subtitle,
  emoji,
  href,
  gradient,
  entryFee,
  isFree,
  badge,
}: GameCardProps) {
  return (
    <Link
      href={href}
      className="relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 active:scale-95 transition-transform min-h-[160px]"
      style={{ background: gradient }}
    >
      {/* Badge */}
      {badge && (
        <span className="absolute right-3 top-3 rounded-full bg-[#FFD700] px-2 py-0.5 text-[10px] font-bold uppercase text-[#100020]">
          {badge}
        </span>
      )}

      {/* Emoji icon */}
      <span className="text-4xl leading-none">{emoji}</span>

      {/* Text */}
      <div className="mt-3">
        <p className="font-display text-base font-bold text-white leading-tight">{title}</p>
        <p className="mt-0.5 text-xs text-white/70">{subtitle}</p>
        <div className="mt-2">
          {isFree ? (
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white">
              Free to Play
            </span>
          ) : entryFee !== undefined ? (
            <span className="inline-block rounded-full bg-black/30 px-3 py-1 text-xs font-semibold text-white">
              Entry: {formatTZS(entryFee)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

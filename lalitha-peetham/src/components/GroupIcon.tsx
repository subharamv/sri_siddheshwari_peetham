// One icon per seva category, shared by the Sevas page and the Counter / Booking seva picker.
import type { ReactNode } from 'react';
import { Flame, Flower2, Heart, Milk, Sparkles, Star, Users, Wheat } from 'lucide-react';

export const GROUP_ICON: Record<string, ReactNode> = {
  'Poojas & Abhishekams': <Flower2 size={22} />, Gurus: <Users size={22} />, Homams: <Flame size={22} />, 'Kalyanams & Vratams': <Heart size={22} />,
  'Anna Prasadam': <Wheat size={22} />, 'Go Seva': <Milk size={22} />, 'Special Sevas': <Sparkles size={22} />,
};

/** Round gold badge holding the category's icon. */
export function GroupIconBadge({ group, className = '' }: { group: string; className?: string }) {
  return (
    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-spiritual-gold/15 text-[#8a6d12] [&>svg]:h-4 [&>svg]:w-4 ${className}`}>
      {GROUP_ICON[group] ?? <Star size={16} />}
    </span>
  );
}

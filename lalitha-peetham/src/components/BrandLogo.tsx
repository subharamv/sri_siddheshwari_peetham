// The temple logo as shown in the site header: the deity in a gold-ringed medallion.
import logoImg from '../assets/header-logo.webp';

export default function BrandLogo({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <span className={`relative grid place-items-center shrink-0 ${className}`}>
      <span aria-hidden className="absolute inset-0 rounded-full bg-gradient-to-br from-[#f6dd8a] via-spiritual-gold to-[#8a6d12]" />
      <img src={logoImg} alt="" className="relative w-[calc(100%-4px)] h-[calc(100%-4px)] rounded-full object-cover object-[50%_35%] border-2 border-[#fffdf8]" />
    </span>
  );
}

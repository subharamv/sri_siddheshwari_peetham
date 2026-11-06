import { useLayoutEffect, useRef, useState, useEffect, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ArrowUpRight, AlignJustify } from 'lucide-react';
import './CardNav.css';

interface CardNavLink {
  label: string;
  href?: string;
  ariaLabel?: string;
  onClick?: () => void;
}

interface CardNavItem {
  label: string;
  bgColor: string;
  grad?: string;
  textColor: string;
  links?: CardNavLink[];
  icon?: string;
  iconAlt?: string;
}

interface CardNavProps {
  logo?: string;
  logoAlt?: string;
  logoTitle?: string;
  items: CardNavItem[];
  className?: string;
  ease?: string;
  baseColor?: string;
  menuColor?: string;
  buttonBgColor?: string;
  buttonTextColor?: string;
  ctaLabel?: string;
  ctaHref?: string;
  donateLabel?: string;
  donateHref?: string;
  onDonate?: () => void;
  onCtaClick?: () => void;
  onStyleToggle?: () => void;
  onHomeClick?: () => void;
  closeSignal?: number;
  languageSwitcher?: ReactNode;
}

const CardNav = ({
  logo,
  logoAlt = 'Logo',
  logoTitle,
  items,
  className = '',
  ease = 'power3.out',
  baseColor = '#FDFBF7',
  menuColor = '#A02D23',
  buttonBgColor = '#A02D23',
  buttonTextColor = '#FDFBF7',
  ctaLabel = 'Contact',
  ctaHref = '/contact',
  donateLabel,
  donateHref = '/donate',
  onDonate,
  onCtaClick,
  onStyleToggle,
  onHomeClick,
  closeSignal,
  languageSwitcher,
}: CardNavProps) => {
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const calculateHeight = () => {
    const navEl = navRef.current;
    if (!navEl) return 300;

    // Fixed height for single-row desktop layout (≥1200px, 5 cards in one row)
    if (window.matchMedia('(min-width: 1200px)').matches) return 280;

    // Mobile (stacked) and tablet/small-laptop (2-row wrap): measure actual content height
    const contentEl = navEl.querySelector('.card-nav-content') as HTMLElement;
    if (contentEl) {
      const wasVisibility = contentEl.style.visibility;
      const wasPointerEvents = contentEl.style.pointerEvents;
      const wasPosition = contentEl.style.position;
      const wasHeight = contentEl.style.height;

      contentEl.style.visibility = 'visible';
      contentEl.style.pointerEvents = 'auto';
      contentEl.style.position = 'static';
      contentEl.style.height = 'auto';
      contentEl.offsetHeight;

      const contentHeight = contentEl.scrollHeight;

      contentEl.style.visibility = wasVisibility;
      contentEl.style.pointerEvents = wasPointerEvents;
      contentEl.style.position = wasPosition;
      contentEl.style.height = wasHeight;

      return 60 + contentHeight + 16;
    }
    return 300;
  };

  // Source of truth for the *intended* state. `isExpanded` stays true until the
  // close animation finishes, so toggling off it made clicks during the reverse
  // animation do nothing (menu "stuck" closing / not reopening).
  const openRef = useRef(false);

  const openMenu = () => {
    const tl = tlRef.current;
    if (!tl) return;
    openRef.current = true;
    setIsHamburgerOpen(true);
    setIsExpanded(true);
    tl.play();
  };

  const closeMenu = () => {
    const tl = tlRef.current;
    if (!tl || !openRef.current) return;
    openRef.current = false;
    setIsHamburgerOpen(false);
    tl.reverse();
  };

  const toggleMenu = () => (openRef.current ? closeMenu() : openMenu());

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const navEl = navRef.current;
      if (!navEl) return;

      const cards = navEl.querySelectorAll<HTMLElement>('.nav-card');

      gsap.set(navEl, { height: 60, overflow: 'hidden' });
      gsap.set(cards, { y: 50, opacity: 0 });

      const tl = gsap.timeline({ 
        paused: true,
        onReverseComplete: () => {
          if (openRef.current) return;
          setIsExpanded(false);
          setIsHamburgerOpen(false);
        }
      });

      tl.to(navEl, { 
        height: calculateHeight, 
        duration: 0.45, 
        ease 
      });
      tl.to(cards, { 
        y: 0, 
        opacity: 1, 
        duration: 0.4, 
        ease, 
        stagger: 0.08 
      }, '-=0.1');

      tlRef.current = tl;

      if (openRef.current) {
        tl.progress(1);
      }
    }, navRef);

    return () => ctx.revert();
    // Parent passes a fresh `items` array every render; rebuilding the timeline
    // on identity changes killed in-flight close animations, so key on count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, ease]);

  useLayoutEffect(() => {
    const handleResize = () => {
      const tl = tlRef.current;
      if (!tl || tl.isActive()) return;
      if (openRef.current) {
        gsap.set(navRef.current, { height: calculateHeight() });
        tl.invalidate().progress(1);
      } else {
        tl.invalidate().progress(0);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handlePointerDownOutside = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) closeMenu();
    };

    window.addEventListener('hashchange', closeMenu);
    window.addEventListener('popstate', closeMenu);
    document.addEventListener('pointerdown', handlePointerDownOutside);

    return () => {
      window.removeEventListener('hashchange', closeMenu);
      window.removeEventListener('popstate', closeMenu);
      document.removeEventListener('pointerdown', handlePointerDownOutside);
    };
    // closeMenu only touches refs and state setters, so it is safe to bind once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (closeSignal) closeMenu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closeSignal]);

  return (
    <div className={`card-nav-container ${className}`}>
      <nav
        ref={navRef}
        className={`card-nav ${isExpanded ? 'open' : ''}`}
        style={{ backgroundColor: baseColor }}
      >
        <div className="card-nav-top">
          {/* Left: hamburger + optional style-toggle (desktop only) */}
          <div className="card-nav-start">
            <button
              className={`hamburger-menu ${isHamburgerOpen ? 'open' : ''}`}
              onClick={toggleMenu}
              aria-label={isExpanded ? 'Close menu' : 'Open menu'}
              aria-expanded={isExpanded}
              style={{ color: menuColor }}
            >
              <span className="hamburger-line" />
              <span className="hamburger-line" />
            </button>

            {onStyleToggle && (
              <button
                className="card-nav-style-toggle"
                onClick={onStyleToggle}
                title="Switch to classic navigation"
                aria-label="Switch to classic navigation"
                style={{ color: menuColor, borderColor: `${menuColor}44` }}
              >
                <AlignJustify size={13} />
                <span className="card-nav-toggle-label">Old</span>
              </button>
            )}
          </div>

          {/* Center: brand — absolute on desktop, static (left) on mobile */}
          <button
            type="button"
            className="card-nav-brand"
            onClick={e => { e.preventDefault(); onHomeClick?.(); }}
          >
            {logo && <img src={logo} alt={logoAlt} loading="lazy" className="card-nav-logo" />}
            {logoTitle && <span className="card-nav-logo-title">{logoTitle}</span>}
          </button>

          {/* Right: CTA + optional Donate (hidden on mobile) */}
          <div className="card-nav-end">
            {languageSwitcher && <span className="card-nav-lang">{languageSwitcher}</span>}
            {donateLabel && (
              onDonate ? (
                <button
                  type="button"
                  className="card-nav-donate-button"
                  style={{ borderColor: buttonBgColor }}
                  onClick={onDonate}
                >
                  {donateLabel}
                </button>
              ) : (
                <a
                  href={donateHref}
                  className="card-nav-donate-button"
                  style={{ borderColor: buttonBgColor }}
                >
                  {donateLabel}
                </a>
              )
            )}
            <a
              href={ctaHref}
              className="card-nav-cta-button"
              style={{ backgroundColor: buttonBgColor, color: buttonTextColor }}
              onClick={(e) => { if (onCtaClick) { e.preventDefault(); onCtaClick(); } }}
            >
              {ctaLabel}
            </a>
          </div>
        </div>

        <div className="card-nav-content" aria-hidden={!isExpanded}>
          {items.slice(0, 5).map((item, idx) => (
            <div
              key={`${item.label}-${idx}`}
              className="nav-card"
              style={{ background: item.grad || item.bgColor, color: item.textColor }}
            >
              {/* Dot pattern overlay — mirrors deity card */}
              <div className="nav-card-dot-overlay" />
              {item.icon ? (
                <img
                  src={item.icon}
                  alt={item.iconAlt || item.label}
                  loading="lazy"
                  className="nav-card-icon"
                />
              ) : (
                /* OM watermark */
                <span className="nav-card-om" style={{ color: item.textColor }}>ॐ</span>
              )}
              <div className="nav-card-label">{item.label}</div>
              <div className="nav-card-links">
                {item.links?.map((lnk, i) => (
                  <a
                    key={`${lnk.label}-${i}`}
                    className="nav-card-link"
                    href={lnk.onClick ? undefined : (lnk.href || '#')}
                    aria-label={lnk.ariaLabel}
                    style={{ color: item.textColor }}
                    onClick={(e) => {
                      closeMenu();
                      if (lnk.onClick) {
                        e.preventDefault();
                        lnk.onClick();
                      }
                    }}
                  >
                    <ArrowUpRight className="nav-card-link-icon" aria-hidden="true" size={15} />
                    {lnk.label}
                  </a>
                ))}
              </div>
            </div>
          ))}

          {/* Mobile-only action row */}
          <div className="nav-mobile-actions">
              {languageSwitcher}
              <a
                href={ctaHref}
                className="nav-mobile-btn nav-mobile-btn--filled"
                style={{ backgroundColor: buttonBgColor, color: buttonTextColor }}
                onClick={(e) => { closeMenu(); if (onCtaClick) { e.preventDefault(); onCtaClick(); } }}
              >
                {ctaLabel}
              </a>
            {donateLabel && (
              onDonate ? (
                <button
                  type="button"
                  className="nav-mobile-btn nav-mobile-btn--outline"
                  style={{ borderColor: buttonBgColor, color: buttonBgColor }}
                  onClick={() => { closeMenu(); onDonate(); }}
                >
                  {donateLabel}
                </button>
              ) : (
                <a
                  href={donateHref}
                  className="nav-mobile-btn nav-mobile-btn--outline"
                  style={{ borderColor: buttonBgColor, color: buttonBgColor }}
                  onClick={closeMenu}
                >
                  {donateLabel}
                </a>
              )
            )}
          </div>
        </div>
      </nav>
    </div>
  );
};

export default CardNav;

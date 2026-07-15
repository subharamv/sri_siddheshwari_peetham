"""Remove gsap-hero-item and gsap-chapter-card classes to avoid dual-animation conflicts.
GSAP will handle: overlay entrance, close-btn fly-in, search bar, reading view transitions.
Framer-motion will continue handling hero items and chapter cards (already working)."""

with open('src/components/GitaMagazine.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Remove gsap-hero-item from all elements (restore original classNames)
content = content.replace('gsap-hero-item ', '')
print("1. Removed all gsap-hero-item classes")

# Remove gsap-chapter-card from chapter cards
content = content.replace('gsap-chapter-card ', '')
print("2. Removed all gsap-chapter-card classes")

# Also update the GSAP animation code: the heroChildren query will find 0 elements,
# which is fine — the code already checks `if (heroChildren.length > 0)`.
# Same for chapter cards.

with open('src/components/GitaMagazine.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("\nDone — GSAP now only handles overlay/close-btn/search/reading-view without conflicts.")

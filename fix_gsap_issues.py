# Fix two issues from the GSAP animation script:
# 1. Duplicate className on the motion.button (chapter cards)
# 2. Missing gsap-hero-item on the Om span

with open('src/components/GitaMagazine.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix 1: Duplicate className on chapter cards
# Find the duplicate pattern and remove the second className
old_card = """                    className="gsap-chapter-card group relative text-left rounded-2xl border border-warm-cream/8 overflow-hidden hover:border-spiritual-gold/30 transition-all duration-300 bg-neutral-900/50"
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.03, 0.5) }}
                    onClick={() => selectChapter(ch)}
                    className="group relative text-left rounded-2xl border border-warm-cream/8 overflow-hidden hover:border-spiritual-gold/30 transition-all duration-300 bg-neutral-900/50"
                  >"""

new_card = """                    className="gsap-chapter-card group relative text-left rounded-2xl border border-warm-cream/8 overflow-hidden hover:border-spiritual-gold/30 transition-all duration-300 bg-neutral-900/50"
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.03, 0.5) }}
                    onClick={() => selectChapter(ch)}
                  >"""

if old_card in content:
    content = content.replace(old_card, new_card)
    print("1. Fixed duplicate className on chapter cards")
else:
    print("1. Duplicate className pattern not found — may need manual check")

# Fix 2: Add gsap-hero-item to Om span
old_om = """                <motion.span
                  className="text-spiritual-gold/30 text-5xl md:text-7xl font-serif inline-block"
                  animate={{ opacity: [0.25, 0.4, 0.25] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
                >"""

new_om = """                <motion.span
                  className="gsap-hero-item text-spiritual-gold/30 text-5xl md:text-7xl font-serif inline-block"
                  animate={{ opacity: [0.25, 0.4, 0.25] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
                >"""

if old_om in content:
    content = content.replace(old_om, new_om, 1)
    print("2. Added gsap-hero-item to Om span")
else:
    print("2. Om span pattern not found — checking Hex/Unicode match")
    # Try finding just the className part
    if 'text-spiritual-gold/30 text-5xl md:text-7xl font-serif inline-block' in content:
        content = content.replace(
            'className="text-spiritual-gold/30 text-5xl md:text-7xl font-serif inline-block"',
            'className="gsap-hero-item text-spiritual-gold/30 text-5xl md:text-7xl font-serif inline-block"',
            1
        )
        print("2b. Added gsap-hero-item to Om span (alternate match)")
    else:
        print("2b. Om span pattern not found by either method")

with open('src/components/GitaMagazine.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("\nDone!")

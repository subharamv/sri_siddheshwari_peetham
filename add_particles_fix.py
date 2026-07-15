import re

# ── 1) Fix Particles in App.tsx ──────────────────────────────────────────────
with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

old_particles = '''/* --- Particles --- */
function Particles() {
  const smallDots = Array.from({ length: 30 }, (_, i) => ({
    id: i, x: Math.random() * 100, delay: i * 0.1,
    size: 2 + Math.random() * 4, duration: 4 + Math.random() * 5,
  }));
  const largeDots = Array.from({ length: 10 }, (_, i) => ({
    id: 100 + i, x: Math.random() * 100, delay: i * 0.2,
    size: 6 + Math.random() * 6, duration: 8 + Math.random() * 6,
  }));
  const allDots = [...smallDots, ...largeDots];'''

new_particles = '''/* --- Particles --- */
function Particles() {
  const allDots = useMemo(() => {
    const smallDots = Array.from({ length: 30 }, (_, i) => ({
      id: i, x: Math.random() * 100, delay: i * 0.1,
      size: 2 + Math.random() * 4, duration: 4 + Math.random() * 5,
    }));
    const largeDots = Array.from({ length: 10 }, (_, i) => ({
      id: 100 + i, x: Math.random() * 100, delay: i * 0.2,
      size: 6 + Math.random() * 6, duration: 8 + Math.random() * 6,
    }));
    return [...smallDots, ...largeDots];
  }, []);'''

count = content.count(old_particles)
print(f"App.tsx - 'function Particles' matches: {count}")
if count > 0:
    content = content.replace(old_particles, new_particles, 1)
    with open('src/App.tsx', 'w', encoding='utf-8') as f:
        f.write(content)
    print("✓ Particles component fixed (useMemo added)")
else:
    print("✗ Could not find Particles component in App.tsx")

# ── 2) Add global scrollbar to index.css ──────────────────────────────────────
with open('src/index.css', 'r', encoding='utf-8') as f:
    css = f.read()

scrollbar_css = '''
  /* Global scrollbar — sacred red #A02D23 */
  html {
    scrollbar-color: #A02D23 transparent;
    scrollbar-width: thin;
  }

  html::-webkit-scrollbar {
    width: 6px;
  }

  html::-webkit-scrollbar-track {
    background: transparent;
  }

  html::-webkit-scrollbar-thumb {
    background: #A02D23;
    border-radius: 3px;
  }

  html::-webkit-scrollbar-thumb:hover {
    background: #8a271f;
  }

'''

# Insert after the `body` styles inside `@layer base`
insert_marker = '  @apply font-serif;\n  }\n}\n\n.glass-nav'
replacement = f'  @apply font-serif;\n  }}\n}}\n{scrollbar_css}.glass-nav'

if 'html::-webkit-scrollbar' not in css:
    if insert_marker in css:
        css = css.replace(insert_marker, replacement, 1)
        with open('src/index.css', 'w', encoding='utf-8') as f:
            f.write(css)
        print("✓ Global scrollbar (#A02D23) added to index.css")
    else:
        print("✗ Could not find insertion point in index.css")
else:
    print("→ Global scrollbar already exists in index.css")

print("\nDone.")

import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add Particles component before CustomCursor
old1 = '// --- Components ---\n\nconst CustomCursor ='

new1 = '''// --- Components ---

/* --- Particles --- */
function Particles() {
  const smallDots = Array.from({ length: 30 }, (_, i) => ({
    id: i, x: Math.random() * 100, delay: i * 0.1,
    size: 2 + Math.random() * 4, duration: 4 + Math.random() * 5,
  }));
  const largeDots = Array.from({ length: 10 }, (_, i) => ({
    id: 100 + i, x: Math.random() * 100, delay: i * 0.2,
    size: 6 + Math.random() * 6, duration: 8 + Math.random() * 6,
  }));
  const allDots = [...smallDots, ...largeDots];
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Glow aura */}
      <motion.div
        className="absolute inset-0 opacity-30"
        animate={{ opacity: [0.15, 0.35, 0.15] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.2) 0%, transparent 60%)' }}
      />
      {allDots.map(p => (
        <motion.div
          key={p.id} className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            width: p.size, height: p.size,
            background: `radial-gradient(circle, rgba(212,175,55,${p.size > 6 ? 0.8 : 0.4}), transparent)`,
            boxShadow: p.size > 6 ? '0 0 14px rgba(212,175,55,0.6), 0 0 40px rgba(212,175,55,0.2)' : undefined,
          }}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: ['0%', '115vh'], opacity: [0, 0.9, 0.5, 1, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}

const CustomCursor ='''

count1 = content.count(old1)
print(f'Edit 1: Found {count1} occurrences')
if count1 == 1:
    content = content.replace(old1, new1, 1)
    print('Edit 1: Applied')
else:
    print('Edit 1: FAILED')

# 2. Insert Particles into hero-secondary between vignette and main content
old2 = '''                  <div className="absolute inset-0 z-[1] bg-black/60 pointer-events-none" />

                  {/* Main content */}
                  <div className="relative z-20 text-center px-4 max-w-4xl drop-shadow-2xl">'''

new2 = '''                  <div className="absolute inset-0 z-[1] bg-black/60 pointer-events-none" />

                  {/* Falling sacred particles */}
                  <div className="absolute inset-0 z-[2] pointer-events-none">
                    <Particles />
                  </div>

                  {/* Main content */}
                  <div className="relative z-20 text-center px-4 max-w-4xl drop-shadow-2xl">'''

count2 = content.count(old2)
print(f'Edit 2: Found {count2} occurrences')
if count2 == 1:
    content = content.replace(old2, new2, 1)
    print('Edit 2: Applied')
elif count2 == 0:
    # Try with different whitespace
    old2_alt = """                  <div className=\"absolute inset-0 z-[1] bg-black/60 pointer-events-none\" />

                  {/* Main content */}
                  <div className=\"relative z-20 text-center px-4 max-w-4xl drop-shadow-2xl\">"""
    count2_alt = content.count(old2_alt)
    print(f'Edit 2 alt: Found {count2_alt} occurrences')
    if count2_alt == 1:
        content = content.replace(old2_alt, new2, 1)
        print('Edit 2: Applied via alt')
    else:
        print('Edit 2: FAILED completely')
else:
    print('Edit 2: FAILED - multiple matches')

# Write back
with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('Done')

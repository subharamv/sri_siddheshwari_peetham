import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# The hero section mousePos is followed by handleHeroMouse on the next line.
# Change y: 50 to y: 15 only when the next line has handleHeroMouse.
old = 'const [mousePos, setMousePos] = useState({ x: 50, y: 50 });\n  const handleHeroMouse = useCallback((e: React.MouseEvent) => {'
new = 'const [mousePos, setMousePos] = useState({ x: 50, y: 15 });\n  const handleHeroMouse = useCallback((e: React.MouseEvent) => {'

count = content.count(old)
print(f'Found {count} occurrence(s) of hero mousePos')

if count > 0:
    content = content.replace(old, new, 1)
    with open('src/App.tsx', 'w', encoding='utf-8') as f:
        f.write(content)
    print('✅ Updated hero-secondary light position to y: 15 (near top, centered)')
else:
    print('❌ Could not find the target string — checking for partial match...')
    # Try a simpler match
    idx = content.find('mousePos, setMousePos')
    if idx >= 0:
        print(f'Found mousePos, setMousePos at index {idx}')
        print(f'Context: {repr(content[idx:idx+80])}')
        print(f'After: {repr(content[idx+80:idx+160])}')

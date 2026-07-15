with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

old = """            transition={{ duration: 0.6, delay: 0.2 }}
            className=\"mt-5 px-8 py-3 rounded-full bg-gradient-to-r from-spiritual-gold/15 to-sacred-red/15 border border-spiritual-gold/25 text-spiritual-gold font-ui text-[11px] tracking-widest uppercase font-semibold hover:from-spiritual-gold/25 hover:to-sacred-red/25 hover:border-spiritual-gold/50 hover:shadow-lg hover:shadow-spiritual-gold/10 transition-all duration-300 group\"
          >
            <BookOpen size={15} className=\"inline mr-2 -mt-0.5 group-hover:scale-110 transition-transform\" />
            Gita - Maha Granth"""

new = """            transition={{ duration: 0.6, delay: 0.2, boxShadow: { duration: 2, repeat: Infinity, ease: 'easeInOut' } }}
            className=\"mt-5 px-8 py-3 rounded-full bg-gradient-to-r from-spiritual-gold/15 to-sacred-red/15 border border-spiritual-gold/25 text-spiritual-gold font-ui text-[11px] tracking-widest uppercase font-semibold hover:from-spiritual-gold/25 hover:to-sacred-red/25 hover:border-spiritual-gold/50 hover:shadow-lg hover:shadow-spiritual-gold/10 transition-all duration-300 group\"
          >
            <BookOpen size={15} className=\"inline mr-2 -mt-0.5 group-hover:scale-110 transition-transform\" />
            Gita - Maha Granth"""

count = content.count(old)
print(f"Found {count} occurrence(s)")
if count > 0:
    content = content.replace(old, new)
    with open('src/App.tsx', 'w', encoding='utf-8') as f:
        f.write(content)
    print("Applied successfully")
else:
    print("Pattern not found!")

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the split calls - change .split('\\n') to .split('\n')
# In Python, '\\n' is backslash+n, which writes '\n' to the file (TypeScript newline escape)
# But the current file has .split('\\n') which is looking for literal backslash-n

old_split = ".split('\\\\n')"
new_split = ".split('\\n')"

count = content.count(old_split)
print(f'Found {count} occurrences of {repr(old_split)}')

if count > 0:
    content = content.replace(old_split, new_split)
    print('Fixed split calls')

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('Done!')

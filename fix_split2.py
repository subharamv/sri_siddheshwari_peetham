"""Fix the .split() calls in the shlokas JSX to use newline character."""
import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# The file has: .split('\\n') where \\n is literal backslash-backslash-n
# We want: .split('\n') where \n is the TypeScript newline escape

# In Python, to match the literal string '.split(' + backslash + backslash + n + ')':
old_sanskrit = ".split('\\n')"  # '.' 's' 'p' 'l' 'i' 't' '(' "'" \ \ n "'" ")"

# But wait, Python interprets '\\n' as backslash + n (2 chars)
# So old_sanskrit = ".split('\n')" where \n is backslash + n
# But the file has ".split('\n')" where \n is... 

# Let me just search for what's actually in the file
# The repr showed: "sanskrit.split('\\\\n');"
# In repr, \\\\ is two actual backslash characters
# So the file has: sanskrit.split('\\n')  where \\ is two backslash chars

# In Python string, to match two backslashes + n, I use:
# '\\\\n' → each \\ is one escaped backslash, so \\\\ = \\ (two backslashes)
# Then n = n
# So '\\\\n' = '\\n' which matches the file content

old1 = "sanskrit.split('\\n')"  # .split(' + backslash + backslash + n + ')
# Actually, in Python, '\\' is a single backslash (escape). So '\\n' is backslash + n.
# To get two backslashes, I use '\\\\n' → each \\ gives one \, so \\\\ = \\\
# Wait: '\\\\' = \ + \ = two backslash chars. '\\\\n' = \\n = backslash + backslash + n.

# Let me just be explicit and use raw strings
# r"sanskrit.split('\\n')" → the raw string contains: \ + \ + n literally
# That's two backslashes + n

old1 = r"sanskrit.split('\n')"  # raw string: .split('\ + \ + n')
new1 = ".split('\n')"  # In TypeScript, '\n' is newline escape

# Actually, let me just check by looking at the raw bytes
idx = content.find('sanskrit.split')
if idx >= 0:
    snippet = content[idx:idx+30]
    print(f'Found at {idx}: {repr(snippet)}')
    
    # The raw content has backslash characters. Let me find the exact pattern.
    # If repr shows '\\\\n', the content has \\n (two backslashes then n)
    # In Python: '\\\\n' means: \\ (escaped backslash) = \, \\ (escaped backslash) = \, then n
    # So '\\\\n' = \\n (two backslashes + n) which is what repr shows
    
    pattern = b"split('\\\\n')".decode('utf-8')
    # Wait, b"split('\\\\n')" is bytes. Each \\ in bytes is one backslash.
    # So b"\\\\n" = \\n (two backslashes + n) in bytes.
    # That decodes to the string \\n (two backslashes + n).
    
    # Let me construct the pattern differently
    two_backslashes_n = chr(92) + chr(92) + 'n'  # \ + \ + n
    pattern = f"sanskrit.split('{two_backslashes_n}')"
    
    print(f'Looking for pattern: {repr(pattern)}')
    
    if pattern in content:
        new_pattern = f"sanskrit.split('\n')"  # \ + n (TypeScript newline escape)
        # In Python, '\n' is the newline char. But we want to write the literal \n 
        # (backslash + n) to the file, which TypeScript interprets as newline.
        # So we need: chr(92) + 'n' = \n (backslash + n)
        new_pattern = f"sanskrit.split('{chr(92)}n')"  # writes '\n' to file
        
        content = content.replace(pattern, new_pattern)
        print('Fixed sanskrit.split')
    else:
        print('Pattern not found')
        
        # Try with single backslash
        one_backslash_n = chr(92) + 'n'
        pattern2 = f"sanskrit.split('{one_backslash_n}')"
        print(f'  Trying: {repr(pattern2)}')
        if pattern2 in content:
            print('  Found with single backslash pattern!')
else:
    print('sanskrit.split not found at all!')

# Same for transliteration
idx2 = content.find('transliteration.split')
if idx2 >= 0:
    snippet2 = content[idx2:idx2+35]
    print(f'Found transliteration at {idx2}: {repr(snippet2)}')
    
    two_backslashes_n = chr(92) + chr(92) + 'n'
    pattern2 = f"transliteration.split('{two_backslashes_n}')"
    
    if pattern2 in content:
        new_pattern2 = f"transliteration.split('{chr(92)}n')"
        content = content.replace(pattern2, new_pattern2)
        print('Fixed transliteration.split')

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('Done!')

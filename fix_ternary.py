with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Problem: Line 1511 has  `)}>`  which should be  `)}`
# The issue is that `)}>` in JSX is invalid. We need `)}` to close the playingMedia ternary.

# Find and fix
old = '      )}>\n        </div>\n      ) : ('
new = '      )}\n        </div>\n      ) : ('

if old in content:
    content = content.replace(old, new)
    print('Fixed ternary structure!')
else:
    print('Pattern not found')
    # Debug: find )}>
    idx = content.find(')}>')
    if idx >= 0:
        start = max(0, idx - 10)
        end = min(len(content), idx + 40)
        print('Found )}> at', idx)
        print('Context:', repr(content[start:end]))

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('Done!')

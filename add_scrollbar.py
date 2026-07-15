with open('src/index.css', 'r', encoding='utf-8') as f:
    css = f.read()

scrollbar_block = '''  }

  /* Global scrollbar -- sacred red #A02D23 */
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

if 'html::-webkit-scrollbar' in css:
    print('already exists')
else:
    marker = '  @apply font-serif;\n  }\n}\n\n.glass-nav'
    if marker in css:
        replacement = '  @apply font-serif;\n  }\n}\n' + scrollbar_block + '.glass-nav'
        css = css.replace(marker, replacement, 1)
        with open('src/index.css', 'w', encoding='utf-8') as f:
            f.write(css)
        print('applied')
    else:
        print('marker not found')

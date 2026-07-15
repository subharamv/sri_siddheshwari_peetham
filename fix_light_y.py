with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

old = "const [mousePos, setMousePos] = useState({ x: 50, y: 15 });"
new = "const [mousePos, setMousePos] = useState({ x: 50, y: 22 });"

count = content.count(old)
print(f"Found {count} occurrence(s)")
if count > 0:
    content = content.replace(old, new)
    with open('src/App.tsx', 'w', encoding='utf-8') as f:
        f.write(content)
    print("Applied successfully")
else:
    print("Pattern not found!")

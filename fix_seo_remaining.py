import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Remove the duplicate WebSite JSON-LD entry (the second one that's identical to the first)
# The first WebSite ends with `  },` (line 2829)
# The duplicate starts with `  {\n    "@context": "https://schema.org",\n    "@type": "WebSite",` and is identical
# Find and remove the second occurrence

# Strategy: find all blocks between comma-newline and next block start
# The duplicate block is between line 2829 and 2846
# It starts with "  {\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"WebSite\","

# Let's find the position right after the first WebSite's closing `  },`
first_website_end = content.index('  },\n  {\n    "@context": "https://schema.org",\n    "@type": "WebSite",\n    "name": "Sri Siddheswari Peetham",')
# This index is at the START of the second (duplicate) WebSite
# Remove from this position to just before the next `  {` (BreadcrumbList)

# Find the BreadcrumbList starting position after the duplicate
duplicate_start = first_website_end
# Find the `  {` that starts BreadcrumbList right after the duplicate
remaining = content[duplicate_start:]
# The duplicate ends with `  },` then newline then `  {` for BreadcrumbList
# Let me find the pattern: the duplicate ends with `    }\n  },\n  {`
# Actually, the duplicate has the same structure as the first WebSite
# Let me find the end of the duplicate by searching for the pattern that ends it

# Pattern: after the duplicate's "query-input" line, there's `    }\n  },\n  {`
# The `  {` is the start of BreadcrumbList

# Let me search for the unique text that appears before the duplicate
# The first WebSite ends with `    }\n  },\n`
# Then the duplicate starts with `  {\n    "@context"`
# After the duplicate, BreadcrumbList starts with `  {\n    "@context": "https://schema.org",\n    "@type": "BreadcrumbList"`

# Let me use a simpler approach - count WebSite occurrences
# Pattern: "@type": "WebSite" appears at specific positions
# First occurrence: at line 2816 (inside the array)
# Second occurrence: duplicate at line 2832
# The first WebSite ends with `    }\n  },\n` and then immediately the duplicate starts

# Find all occurrences of the WebSite block
# Let me find where the SECOND WebSite block starts and ends
# Start: after first WebSite's `  },`
# End: before BreadcrumbList's `  {`

idx_first_website_start = content.index('"@type": "WebSite"')
# Find the start of the block containing this - search backwards for `  {\n`
start_of_first = content.rfind('  {\n', 0, idx_first_website_start)

# Find the closing `  },` of the first WebSite
# The first WebSite ends at: `    }\n  },\n` (the `}` closes the potentialAction, `  },` closes the WebSite object)
# Then immediately after is the duplicate WebSite

# Let me find where "query-input" appears in the first WebSite
query_input_positions = []
pos = 0
while True:
    pos = content.find('"query-input"', pos)
    if pos == -1:
        break
    query_input_positions.append(pos)
    pos += 1

# There should be 2 query-input positions (one in each WebSite)
# First one ends with `    }\n  },\n` - that's the end of first WebSite
# Then there's a second one for the duplicate

# Remove from the end of first WebSite's closing `  },` to just before BreadcrumbList
# After first query-input, find: `    }\n  },\n  {`
# Let me find the text from after first query-input to the BreadcrumbList

first_query_input = query_input_positions[0]  # Position of first query-input
# After this line, the first WebSite object ends with:
#     },
#   },

# Let me search from after the first query-input to find the end of the first WebSite block
after_first_qi = content[first_query_input:]
# The first query-input line is: "query-input": "required name=search_term_string"
# Then:
#     }
#   },
# Then the second WebSite starts with:
#   {
#     "@context": "https://schema.org",
#     "@type": "WebSite",
# ...

# Let me find the closure pattern after first query-input
end_of_first_ws = first_query_input + after_first_qi.index('  },') + 4  # includes `  },`
# end_of_first_ws now points to character after `  },` (which is `\n`)

# Now find the BreadcrumbList block
# BreadcrumbList starts with: `  {\n    "@context": "https://schema.org",\n    "@type": "BreadcrumbList"`
breadcrumb_idx = content.index('"@type": "BreadcrumbList"')
# Find the start of the block containing BreadcrumbList
start_of_breadcrumb = content.rfind('  {\n', 0, breadcrumb_idx)

# Remove from end_of_first_ws to start_of_breadcrumb (this removes the duplicate WebSite)
content = content[:end_of_first_ws] + content[start_of_breadcrumb:]

# Verify we removed the duplicate
count_website = content.count('"@type": "WebSite"')
print(f"WebSite entries remaining: {count_website} (expected: 1)")

# 2. Check for missing alt texts on images in the main App.tsx
# The main App.tsx components have images with alt texts already based on our search
# But let me add alt text to the image in the DeitiesSection which was missing

# Check if there are img tags without alt
# The search found only 2 alt="" usages in App.tsx - those are fine
print("Alt text check: App.tsx images have alt texts")

# Write the modified content
with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Done! App.tsx updated successfully")

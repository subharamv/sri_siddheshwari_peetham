import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');
const EOL = '\r\n';
const results = [];

// The exact end of DiscoursesSection: `      )}\n    </section>\n  );\n};` (with CRLF)
const sectionEnd = [
  `      )}`,
  `    </section>`,
  `  );`,
  `};`,
].join(EOL);

const replacement = [
  `      )}`,
  `      {/* Gita Magazine Overlay */}`,
  `      <AnimatePresence>`,
  `        {showGitaMagazine && (`,
  `          <GitaMagazine onClose={() => setShowGitaMagazine(false)} />`,
  `        )}`,
  `      </AnimatePresence>`,
  `    </section>`,
  `  );`,
  `};`,
].join(EOL);

// Find the DiscoursesSection ending - it's the last occurrence of the section end pattern before InteractiveDarshan
const interactiveIdx = content.indexOf('const InteractiveDarshan = ');
const sectionBeforeInteractive = content.lastIndexOf(sectionEnd, interactiveIdx);

if (sectionBeforeInteractive !== -1 && !content.includes('Gita Magazine Overlay')) {
  content = content.substring(0, sectionBeforeInteractive) + replacement + content.substring(sectionBeforeInteractive + sectionEnd.length);
  results.push('✓ Added Gita Magazine overlay at DiscoursesSection end');
} else if (content.includes('Gita Magazine Overlay')) {
  results.push('→ Overlay already exists');
} else {
  results.push('⚠ Section end not found');
  // Debug
  const ctx = content.substring(interactiveIdx - 400, interactiveIdx);
  results.push(`Context ending hex: ${Buffer.from(ctx.slice(-200)).toString('hex')}`);
}

// Also check for the Gita Magazine button
if (content.includes('Open Gītā Magazine')) {
  results.push('→ Gita Magazine button already present ✓');
} else {
  results.push('⚠ Gita Magazine button NOT found');
}

// Normalize line endings
content = content.replace(/\r?\n/g, EOL);
fs.writeFileSync('src/App.tsx', content, 'utf-8');
results.push('✅ File saved');

console.log(results.join('\n'));

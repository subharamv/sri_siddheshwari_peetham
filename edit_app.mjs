import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');
let changed = false;
const EOL = '\r\n';
const results = [];

// ── 1. Add Gita Magazine button after the Gita Shlokas tab button ──
const tabEndPattern = [
  `              <BookOpen size={14} className="inline mr-2 -mt-0.5" /> Gita Shlokas</button>`,
  `          </div>`,
  `        </div>`,
  `      </div>`,
].join(EOL);

const btnHtml = [
  `              <BookOpen size={14} className="inline mr-2 -mt-0.5" /> Gita Shlokas</button>`,
  `          </div>`,
  `          {/* Gita Magazine Button */}`,
  `          <motion.button`,
  `            onClick={() => setShowGitaMagazine(true)}`,
  `            initial={{ opacity: 0, y: 10 }}`,
  `            animate={{ opacity: 1, y: 0 }}`,
  `            transition={{ duration: 0.6, delay: 0.2 }}`,
  `            className="mt-5 px-8 py-3 rounded-full bg-gradient-to-r from-spiritual-gold/15 to-sacred-red/15 border border-spiritual-gold/25 text-spiritual-gold font-ui text-[11px] tracking-widest uppercase font-semibold hover:from-spiritual-gold/25 hover:to-sacred-red/25 hover:border-spiritual-gold/50 hover:shadow-lg hover:shadow-spiritual-gold/10 transition-all duration-300 group"`,
  `          >`,
  `            <BookOpen size={15} className="inline mr-2 -mt-0.5 group-hover:scale-110 transition-transform" />`,
  `            Open Gītā Magazine`,
  `            <span className="ml-2 opacity-40 text-[9px]">📖</span>`,
  `          </motion.button>`,
  `        </div>`,
  `      </div>`,
].join(EOL);

if (content.includes(tabEndPattern) && !content.includes('Open Gītā Magazine')) {
  content = content.replace(tabEndPattern, btnHtml);
  changed = true;
  results.push('✓ Added Gita Magazine button');
} else if (content.includes('Open Gītā Magazine')) {
  results.push('→ Button already exists');
} else {
  results.push('⚠ Tab end pattern not found - checking raw...');
  // Debug
  const idx = content.indexOf('Gita Shlokas</button>');
  if (idx !== -1) {
    const raw = content.substring(idx, idx + 120);
    results.push(`Found at ${idx}: ${JSON.stringify(raw)}`);
  }
}

// ── 2. Add GitaMagazine overlay before end of DiscoursesSection ──
// Find the section ending: `    </section>` followed by `  );` followed by `};`
// We locate the DiscoursesSection's end by finding the last </section> before InteractiveDarshan
const interactiveIdx = content.indexOf('const InteractiveDarshan = ');
if (interactiveIdx !== -1) {
  // Look backwards from InteractiveDarshan for the DiscoursesSection closing
  const sectionBefore = content.lastIndexOf(`    </section>${EOL}  );${EOL};}`, interactiveIdx);
  
  if (sectionBefore !== -1 && !content.includes('Gita Magazine Overlay')) {
    const sectionEndActual = content.substring(sectionBefore, sectionBefore + `    </section>${EOL}  );${EOL};}`.length);
    const overlayHtml = [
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
    
    content = content.substring(0, sectionBefore) + overlayHtml + content.substring(sectionBefore + sectionEndActual.length);
    changed = true;
    results.push('✓ Added Gita Magazine overlay');
  } else if (content.includes('Gita Magazine Overlay')) {
    results.push('→ Overlay already exists');
  } else {
    results.push('⚠ Section end not found before InteractiveDarshan');
    const ctx = content.substring(interactiveIdx - 300, interactiveIdx);
    results.push(`Context before InteractiveDarshan: ${JSON.stringify(ctx.slice(-200))}`);
  }
}

if (changed) {
  // Normalize line endings to CRLF
  content = content.replace(/\r?\n/g, EOL);
  fs.writeFileSync('src/App.tsx', content, 'utf-8');
  results.push('✅ File updated successfully!');
} else {
  results.push('→ No changes needed.');
}

console.log(results.join('\n'));

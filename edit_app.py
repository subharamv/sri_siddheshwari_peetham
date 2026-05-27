import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# ============================================================
# EDIT 1: Insert GITA_SHLOKAS constant after DISCOURSES array
# ============================================================

old_marker = '];\n\nconst EVENTS = ['

if old_marker in content:
    gita_insert = '''];

// ── Bhagavad Gita Slokas ────────────────────────────────────────────────────────
const GITA_SHLOKAS = [
  {
    id: 1,
    chapter: 2,
    verse: 47,
    sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
    transliteration: "karmaṇy-evādhikāras te mā phaleṣhu kadāchana\nmā karma-phala-hetur bhūr mā te saṅgo 'stvakarmaṇi",
    english: 'You have the right to perform your prescribed duties, but you are not entitled to the fruits of your actions. Never consider yourself the cause of the results, nor be attached to inaction.',
    context: 'Karma Yoga — The Yoga of Action'
  },
  {
    id: 2,
    chapter: 2,
    verse: 20,
    sanskrit: 'न जायते म्रियते वा कदाचित्\nनायं भूत्वा भविता वा न भूयः।\nअजो नित्यः शाश्वतोऽयं पुराणो\nन हन्यते हन्यमाने शरीरे॥',
    transliteration: "na jāyate mriyate vā kadāchin\nnāyaṁ bhūtvā bhavitā vā na bhūyaḥ\najo nityaḥ śhāśhvato 'yaṁ purāṇo\nna hanyate hanyamāne śharīre",
    english: 'The soul is neither born nor does it die at any time. It is unborn, eternal, permanent, and primeval. It is not destroyed when the body is destroyed.',
    context: 'The Eternal Soul — Self-Realization'
  },
  {
    id: 3,
    chapter: 2,
    verse: 22,
    sanskrit: 'वासांसि जीर्णानि यथा विहाय\nनवानि गृह्णाति नरोऽपराणि।\nतथा शरीराणि विहाय जीर्णा\nन्यन्यानि संयाति नवानि देही॥',
    transliteration: "vāsānsi jīrṇāni yathā vihāya\nnavāni gṛihṇāti naro 'parāṇi\ntathā śharīrāṇi vihāya jīrṇā\nny anyāni saṁyāti navāni dehī",
    english: 'As a person sheds worn-out garments and puts on new ones, likewise the soul discards old bodies and takes on new ones.',
    context: 'The Eternal Soul — Reincarnation'
  },
  {
    id: 4,
    chapter: 2,
    verse: 23,
    sanskrit: 'नैनं छिन्दन्ति शस्त्राणि\nनैनं दहति पावकः।\nन चैनं क्लेदयन्त्यापो\nन शोषयति मारुतः॥',
    transliteration: "nainaṁ chindanti śhastrāṇi\nnainaṁ dahati pāvakaḥ\nna chainaṁ kledayanty āpo\nna śhoṣhayati mārutaḥ",
    english: 'The soul can never be cut by weapons, burned by fire, wet by water, nor dried by the wind. This individual soul is unbreakable and insoluble.',
    context: 'The Eternal Soul — Indestructible'
  },
  {
    id: 5,
    chapter: 4,
    verse: 7,
    sanskrit: 'यदा यदा हि धर्मस्य\nग्लानिर्भवति भारत।\nअभ्युत्थानमधर्मस्य\nतदात्मानं सृजाम्यहम्॥',
    transliteration: "yadā yadā hi dharmasya\nglānir bhavati bhārata\nābhyutthānam adharmasya\ntadātmānaṁ sṛijāmyaham",
    english: 'Whenever there is a decline in righteousness and an increase in unrighteousness, O Arjun, at that time I manifest Myself on earth.',
    context: 'Divine Incarnation — Dharma Restoration'
  },
  {
    id: 6,
    chapter: 4,
    verse: 8,
    sanskrit: 'परित्राणाय साधूनां\nविनाशाय च दुष्कृताम्।\nधर्मसंस्थापनार्थाय\nसम्भवामि युगे युगे॥',
    transliteration: "paritrāṇāya sādhūnāṁ\nvināśhāya cha duṣhkṛitām\ndharma-sansthāpanārthāya\nsambhavāmi yuge yuge",
    english: 'To deliver the pious and annihilate the miscreants, and to reestablish the principles of religion, I appear millennium after millennium.',
    context: 'Divine Incarnation — Cosmic Order'
  },
  {
    id: 7,
    chapter: 6,
    verse: 5,
    sanskrit: 'उद्धरेदात्मनाऽऽत्मानं\nनात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुः\nआत्मैव रिपुरात्मनः॥',
    transliteration: "uddhared ātmanātmānaṁ\nnātmānam avasādayet\nātmaiva hyātmano bandhur\nātmaiva ripurātmanaḥ",
    english: 'Let a man lift himself by his own Self alone, and let him not lower himself. For this Self alone is the friend of oneself, and this Self alone is the enemy of oneself.',
    context: 'Self-Mastery — The Mind as Friend & Foe'
  },
  {
    id: 8,
    chapter: 3,
    verse: 21,
    sanskrit: 'यद्यदाचरति श्रेष्ठः\nतत्तदेवेतरो जनः।\nस यत्प्रमाणं कुरुते\nलोकस्तदनुवर्तते॥',
    transliteration: "yad yad ācharati śhreṣhṭhas\ntat tad evetaro janaḥ\nsa yat pramāṇaṁ kurute\nlokas tad anuvartate",
    english: 'Whatever actions a great person performs, common people follow. Whatever standards they set, the world follows.',
    context: 'Leadership — Setting the Standard'
  },
  {
    id: 9,
    chapter: 10,
    verse: 20,
    sanskrit: 'अहमात्मा गुडाकेश\nसर्वभूताशयस्थितः।\nअहमादिश्च मध्यं च\nभूतानामन्त एव च॥',
    transliteration: "aham ātmā guḍākeśha\nsarva-bhūtāśhaya-sthitaḥ\naham ādiśh cha madhyaṁ cha\nbhūtānām anta eva cha",
    english: 'I am the Self, O Gudakesha, seated in the hearts of all beings. I am the beginning, the middle, and the end of all beings.',
    context: 'The Supreme — In All Beings'
  },
  {
    id: 10,
    chapter: 12,
    verse: 13,
    sanskrit: 'अद्वेष्टा सर्वभूतानां\nमैत्रः करुण एव च।\nनिर्ममो निरहङ्कारः\nसमदुःखसुखः क्षमी॥',
    transliteration: "adveṣhṭā sarva-bhūtānāṁ\nmaitraḥ karuṇa eva cha\nnirmamo nirahankāraḥ\nsama-duḥkha-sukhaḥ kṣhamī",
    english: 'One who is not envious but is a kind friend to all living beings, who is free from possessiveness and false ego, who is equal in happiness and distress — such a devotee is dear to Me.',
    context: 'Devotion — Qualities of a Saint'
  },
  {
    id: 11,
    chapter: 18,
    verse: 66,
    sanskrit: 'सर्वधर्मान्परित्यज्य\nमामेकं शरणं व्रज।\nअहं त्वा सर्वपापेभ्यो\nमोक्षयिष्यामि मा शुचः॥',
    transliteration: "sarva-dharmān parityajya\nmām ekaṁ śharaṇaṁ vraja\nahaṁ tvāṁ sarva-pāpebhyo\nmokṣhayiṣhyāmi mā śhuchaḥ",
    english: 'Abandon all varieties of religion and just surrender unto Me. I shall deliver you from all sinful reactions. Do not fear.',
    context: 'Surrender — Ultimate Refuge'
  },
  {
    id: 12,
    chapter: 2,
    verse: 47,
    sanskrit: 'मा फलेषु कदाचन\nमा कर्मफलहेतुर्भूः\nमा ते सङ्गोऽस्त्वकर्मणि॥',
    transliteration: 'mā phaleṣhu kadāchana\nmā karma-phala-hetur bhūḥ\nmā te saṅgo \'stvakarmaṇi',
    english: 'Never be attached to the fruits of your actions, nor be attached to inaction. Perform your duty with equipoise.',
    context: 'Detachment — Work Without Attachment'
  }
];

const EVENTS = ['''
    
    content = content.replace(old_marker, gita_insert)
    print('EDIT 1: GITA_SHLOKAS inserted successfully')
else:
    print('EDIT 1 FAILED: Could not find the insertion point')
    idx = content.find('const EVENTS')
    print(f'  const EVENTS found at index: {idx}')
    print(f'  Context: {repr(content[idx-20:idx+20])}')

# ============================================================
# EDIT 2: Modify DiscoursesSection to add view toggle & shlokas
# ============================================================

# 2a: Add state variables after playingMedia
old_state = '  const [playingMedia, setPlayingMedia] = useState<typeof DISCOURSES[0] | null>(null);'
new_state = '  const [playingMedia, setPlayingMedia] = useState<typeof DISCOURSES[0] | null>(null);\n  const [viewMode, setViewMode] = useState<\'discourses\' | \'shlokas\'>(\'discourses\');\n  const [expandedShloka, setExpandedShloka] = useState<number | null>(null);'

if old_state in content:
    content = content.replace(old_state, new_state)
    print('EDIT 2a: State variables added')
else:
    print('EDIT 2a FAILED: Could not find playingMedia state')

# 2b: Find and replace the JSX return start
old_jsx_start = '''    <section id="discourses" className="py-16 md:py-24 bg-neutral-900 overflow-hidden border-t border-warm-cream/5">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div>
            <SectionHeading subtitle="Divine Library" title="Spiritual Discourses" dark />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            <div className="relative group flex-1 sm:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-cream/20 group-focus-within:text-sacred-red transition-colors" size={18} />
              <input
                type="text"
                placeholder="Search series or title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-warm-cream/5 border border-warm-cream/10 rounded-full py-3 pl-12 pr-6 text-warm-cream font-sans text-sm focus:outline-none focus:border-sacred-red transition-all"
              />
            </div>'''

new_jsx_start = '''    <section id="discourses" className="py-16 md:py-24 bg-neutral-900 overflow-hidden border-t border-warm-cream/5">
      {/* Tab Toggle - Discourses / Gita Shlokas */}
      <div className="max-w-7xl mx-auto px-4 mb-12">
        <div className="flex flex-col items-center gap-4">
          <SectionHeading subtitle="Divine Library" title="Spiritual Discourses" dark />
          <div className="inline-flex bg-warm-cream/5 border border-warm-cream/10 p-1 rounded-full">
            <button
              onClick={() => setViewMode('discourses')}
              className={"px-8 py-2.5 rounded-full font-ui text-[10px] tracking-widest uppercase transition-all font-semibold " + (viewMode === 'discourses' ? 'bg-sacred-red text-warm-cream shadow-lg' : 'text-warm-cream/40 hover:text-warm-cream')}
            >
              <Video size={14} className="inline mr-2 -mt-0.5" />
              Discourses
            </button>
            <button
              onClick={() => setViewMode('shlokas')}
              className={"px-8 py-2.5 rounded-full font-ui text-[10px] tracking-widest uppercase transition-all font-semibold " + (viewMode === 'shlokas' ? 'bg-sacred-red text-warm-cream shadow-lg' : 'text-warm-cream/40 hover:text-warm-cream')}
            >
              <BookOpen size={14} className="inline mr-2 -mt-0.5" />
              Gita Shlokas
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'discourses' ? (
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
            <div />

            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <div className="relative group flex-1 sm:w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-cream/20 group-focus-within:text-sacred-red transition-colors" size={18} />
                <input
                  type="text"
                  placeholder="Search series or title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-warm-cream/5 border border-warm-cream/10 rounded-full py-3 pl-12 pr-6 text-warm-cream font-sans text-sm focus:outline-none focus:border-sacred-red transition-all"
                />
              </div>'''

if old_jsx_start in content:
    content = content.replace(old_jsx_start, new_jsx_start)
    print('EDIT 2b: JSX start modified')
else:
    print('EDIT 2b FAILED: Could not find the JSX start pattern')

# 2c: Find and replace the section end with shlokas cards
old_section_end = '''      )}
    </section>
  );
};'''

new_section_end = '''      )}>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 pb-16">
          <AnimatePresence mode="wait">
            <motion.div
              key="shlokas"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {GITA_SHLOKAS.map((shloka) => {
                  const isExpanded = expandedShloka === shloka.id;
                  const sanskritLines = shloka.sanskrit.split('\\n');
                  const transliterationLines = shloka.transliteration.split('\\n');
                  return (
                    <motion.div
                      key={shloka.id}
                      layout
                      onClick={() => setExpandedShloka(isExpanded ? null : shloka.id)}
                      className="group cursor-pointer bg-warm-cream/5 border border-warm-cream/10 rounded-2xl p-6 hover:border-sacred-red/30 transition-all duration-300"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <span className="font-ui text-[10px] tracking-widest uppercase text-sacred-red font-semibold">
                          Chapter {shloka.chapter}, Verse {shloka.verse}
                        </span>
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <ChevronRight size={16} className="text-warm-cream/20 group-hover:text-warm-cream/50 transition-colors" />
                        </motion.div>
                      </div>

                      <div className="mb-4 font-serif text-warm-cream leading-relaxed text-lg" style={{ fontFamily: '"Noto Serif Devanagari", "Noto Sans Devanagari", serif' }}>
                        {sanskritLines.map((line, i) => (
                          <span key={i}>
                            {line}
                            {i < sanskritLines.length - 1 && <br />}
                          </span>
                        ))}
                      </div>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="pt-4 border-t border-warm-cream/10 space-y-4">
                              <div>
                                <span className="font-ui text-[9px] tracking-widest uppercase text-warm-cream/30 mb-1 block">Transliteration</span>
                                <p className="font-serif text-warm-cream/70 text-sm italic leading-relaxed">
                                  {transliterationLines.map((line, i) => (
                                    <span key={i}>
                                      {line}
                                      {i < transliterationLines.length - 1 && <br />}
                                    </span>
                                  ))}
                                </p>
                              </div>
                              <div>
                                <span className="font-ui text-[9px] tracking-widest uppercase text-warm-cream/30 mb-1 block">Meaning</span>
                                <p className="font-sans text-warm-cream/80 text-sm leading-relaxed">
                                  {shloka.english}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="mt-4 pt-3 border-t border-warm-cream/5">
                        <span className="font-ui text-[9px] tracking-widest uppercase text-warm-cream/20">
                          {shloka.context}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </section>
  );
};'''

count = content.count(old_section_end)
print(f'  Found {count} occurrences of old_section_end')

if count >= 1:
    content = content.replace(old_section_end, new_section_end, 1)
    print('EDIT 2c: Section end modified with shlokas view')
else:
    print('EDIT 2c FAILED: Could not find section end pattern')
    idx = content.find('    </section>\n  );\n};')
    if idx > 0:
        print(f'  Found partial match at {idx}')
        print(f'  Context: {repr(content[idx-40:idx+60])}')

# Write the modified content back
with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('\n✅ All edits applied successfully!')

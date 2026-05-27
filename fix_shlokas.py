import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Find the GITA_SHLOKAS section and fix string delimiters
# The issue: single-quoted strings with actual newlines are invalid in TypeScript
# Fix: replace the whole GITA_SHLOKAS constant with proper template literals

old_start = '// ── Bhagavad Gita Slokas ────────────────────────────────────────────────────────\nconst GITA_SHLOKAS = ['

if old_start not in content:
    # Try without the comment
    old_start = 'const GITA_SHLOKAS = ['

if old_start in content:
    # Find the end of this section
    start_idx = content.find(old_start)
    
    # Find the closing ]; of GITA_SHLOKAS
    # Search for the pattern:  }\n];\n\nconst EVENTS
    end_marker = '];\n\nconst EVENTS'
    end_idx = content.find(end_marker, start_idx)
    if end_idx == -1:
        # Try without double newline
        end_marker = '];\nconst EVENTS'
        end_idx = content.find(end_marker, start_idx)
    
    if end_idx > start_idx:
        old_gita_block = content[start_idx:end_idx + len(end_marker)]
        print(f'Found GITA_SHLOKAS block: {len(old_gita_block)} chars')
        
        # Create new GITA_SHLOKAS block with template literals and replaced shloka 12
        new_gita_block = '''// ── Bhagavad Gita Slokas ────────────────────────────────────────────────────────
const GITA_SHLOKAS = [
  {
    id: 1,
    chapter: 2,
    verse: 47,
    sanskrit: `कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।
मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥`,
    transliteration: `karmaṇy-evādhikāras te mā phaleṣhu kadāchana
mā karma-phala-hetur bhūr mā te saṅgo 'stvakarmaṇi`,
    english: 'You have the right to perform your prescribed duties, but you are not entitled to the fruits of your actions. Never consider yourself the cause of the results, nor be attached to inaction.',
    context: 'Karma Yoga — The Yoga of Action'
  },
  {
    id: 2,
    chapter: 2,
    verse: 20,
    sanskrit: `न जायते म्रियते वा कदाचित्
नायं भूत्वा भविता वा न भूयः।
अजो नित्यः शाश्वतोऽयं पुराणो
न हन्यते हन्यमाने शरीरे॥`,
    transliteration: `na jāyate mriyate vā kadāchin
nāyaṁ bhūtvā bhavitā vā na bhūyaḥ
ajo nityaḥ śhāśhvato 'yaṁ purāṇo
na hanyate hanyamāne śharīre`,
    english: 'The soul is neither born nor does it die at any time. It is unborn, eternal, permanent, and primeval. It is not destroyed when the body is destroyed.',
    context: 'The Eternal Soul — Self-Realization'
  },
  {
    id: 3,
    chapter: 2,
    verse: 22,
    sanskrit: `वासांसि जीर्णानि यथा विहाय
नवानि गृह्णाति नरोऽपराणि।
तथा शरीराणि विहाय जीर्णा
न्यन्यानि संयाति नवानि देही॥`,
    transliteration: `vāsānsi jīrṇāni yathā vihāya
navāni gṛihṇāti naro 'parāṇi
tathā śharīrāṇi vihāya jīrṇā
ny anyāni saṁyāti navāni dehī`,
    english: 'As a person sheds worn-out garments and puts on new ones, likewise the soul discards old bodies and takes on new ones.',
    context: 'The Eternal Soul — Reincarnation'
  },
  {
    id: 4,
    chapter: 2,
    verse: 23,
    sanskrit: `नैनं छिन्दन्ति शस्त्राणि
नैनं दहति पावकः।
न चैनं क्लेदयन्त्यापो
न शोषयति मारुतः॥`,
    transliteration: `nainaṁ chindanti śhastrāṇi
nainaṁ dahati pāvakaḥ
na chainaṁ kledayanty āpo
na śhoṣhayati mārutaḥ`,
    english: 'The soul can never be cut by weapons, burned by fire, wet by water, nor dried by the wind. This individual soul is unbreakable and insoluble.',
    context: 'The Eternal Soul — Indestructible'
  },
  {
    id: 5,
    chapter: 4,
    verse: 7,
    sanskrit: `यदा यदा हि धर्मस्य
ग्लानिर्भवति भारत।
अभ्युत्थानमधर्मस्य
तदात्मानं सृजाम्यहम्॥`,
    transliteration: `yadā yadā hi dharmasya
glānir bhavati bhārata
ābhyutthānam adharmasya
tadātmānaṁ sṛijāmyaham`,
    english: 'Whenever there is a decline in righteousness and an increase in unrighteousness, O Arjun, at that time I manifest Myself on earth.',
    context: 'Divine Incarnation — Dharma Restoration'
  },
  {
    id: 6,
    chapter: 4,
    verse: 8,
    sanskrit: `परित्राणाय साधूनां
विनाशाय च दुष्कृताम्।
धर्मसंस्थापनार्थाय
सम्भवामि युगे युगे॥`,
    transliteration: `paritrāṇāya sādhūnāṁ
vināśhāya cha duṣhkṛitām
dharma-sansthāpanārthāya
sambhavāmi yuge yuge`,
    english: 'To deliver the pious and annihilate the miscreants, and to reestablish the principles of religion, I appear millennium after millennium.',
    context: 'Divine Incarnation — Cosmic Order'
  },
  {
    id: 7,
    chapter: 6,
    verse: 5,
    sanskrit: `उद्धरेदात्मनाऽऽत्मानं
नात्मानमवसादयेत्।
आत्मैव ह्यात्मनो बन्धुः
आत्मैव रिपुरात्मनः॥`,
    transliteration: `uddhared ātmanātmānaṁ
nātmānam avasādayet
ātmaiva hyātmano bandhur
ātmaiva ripurātmanaḥ`,
    english: 'Let a man lift himself by his own Self alone, and let him not lower himself. For this Self alone is the friend of oneself, and this Self alone is the enemy of oneself.',
    context: 'Self-Mastery — The Mind as Friend & Foe'
  },
  {
    id: 8,
    chapter: 3,
    verse: 21,
    sanskrit: `यद्यदाचरति श्रेष्ठः
तत्तदेवेतरो जनः।
स यत्प्रमाणं कुरुते
लोकस्तदनुवर्तते॥`,
    transliteration: `yad yad ācharati śhreṣhṭhas
tat tad evetaro janaḥ
sa yat pramāṇaṁ kurute
lokas tad anuvartate`,
    english: 'Whatever actions a great person performs, common people follow. Whatever standards they set, the world follows.',
    context: 'Leadership — Setting the Standard'
  },
  {
    id: 9,
    chapter: 10,
    verse: 20,
    sanskrit: `अहमात्मा गुडाकेश
सर्वभूताशयस्थितः।
अहमादिश्च मध्यं च
भूतानामन्त एव च॥`,
    transliteration: `aham ātmā guḍākeśha
sarva-bhūtāśhaya-sthitaḥ
aham ādiśh cha madhyaṁ cha
bhūtānām anta eva cha`,
    english: 'I am the Self, O Gudakesha, seated in the hearts of all beings. I am the beginning, the middle, and the end of all beings.',
    context: 'The Supreme — In All Beings'
  },
  {
    id: 10,
    chapter: 12,
    verse: 13,
    sanskrit: `अद्वेष्टा सर्वभूतानां
मैत्रः करुण एव च।
निर्ममो निरहङ्कारः
समदुःखसुखः क्षमी॥`,
    transliteration: `adveṣhṭā sarva-bhūtānāṁ
maitraḥ karuṇa eva cha
nirmamo nirahankāraḥ
sama-duḥkha-sukhaḥ kṣhamī`,
    english: 'One who is not envious but is a kind friend to all living beings, who is free from possessiveness and false ego, who is equal in happiness and distress — such a devotee is dear to Me.',
    context: 'Devotion — Qualities of a Saint'
  },
  {
    id: 11,
    chapter: 18,
    verse: 66,
    sanskrit: `सर्वधर्मान्परित्यज्य
मामेकं शरणं व्रज।
अहं त्वा सर्वपापेभ्यो
मोक्षयिष्यामि मा शुचः॥`,
    transliteration: `sarva-dharmān parityajya
mām ekaṁ śharaṇaṁ vraja
ahaṁ tvāṁ sarva-pāpebhyo
mokṣhayiṣhyāmi mā śhuchaḥ`,
    english: 'Abandon all varieties of religion and just surrender unto Me. I shall deliver you from all sinful reactions. Do not fear.',
    context: 'Surrender — Ultimate Refuge'
  },
  {
    id: 12,
    chapter: 9,
    verse: 22,
    sanskrit: `अनन्याश्चिन्तयन्तो मां
ये जनाः पर्युपासते।
तेषां नित्याभियुक्तानां
योगक्षेमं वहाम्यहम्॥`,
    transliteration: `ananyāśh chintayanto māṁ
ye janāḥ paryupāsate
teṣhāṁ nityābhiyuktānāṁ
yogakṣhemaṁ vahāmyaham`,
    english: 'To those who are constantly devoted and worship Me with love, I provide what they lack and preserve what they have.',
    context: 'Divine Grace — Yoga of Protection'
  }
];

const EVENTS'''

        # Replace in content
        content = content[:start_idx] + new_gita_block + content[start_idx + len(old_gita_block):]
        
        with open('src/App.tsx', 'w', encoding='utf-8') as f:
            f.write(content)
        
        print('GITA_SHLOKAS fixed with template literals and shloka 12 replaced!')
    else:
        print('Could not find end of GITA_SHLOKAS block')
else:
    print('Could not find GITA_SHLOKAS start')

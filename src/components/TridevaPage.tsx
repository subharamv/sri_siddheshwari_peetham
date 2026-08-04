import { motion } from 'motion/react';
import { ChevronLeft, Flame, Waves, Wind, Sparkles, Circle, Infinity as InfinityIcon, ArrowDown, Mountain, Droplets, Orbit, Landmark } from 'lucide-react';
import ScrollVelocity from './ScrollVelocity';
import tridevaLogo from '../assets/shared/trideva-logo.png?format=webp&quality=80';
import omSymbol from '../assets/trideva/om-symbol.png';
import trimurtiElephanta from '../assets/trideva/trimurti-elephanta-caves.jpg?format=webp&quality=80';
import trimurtiHoysaleswara from '../assets/trideva/trimurti-hoysaleswara-temple.jpg?format=webp&quality=80';
import brahmaImg from '../assets/trideva/brahma-aihole-temple.jpg?format=webp&quality=80';
import vishnuImg from '../assets/trideva/vishnu.jpg?format=webp&quality=80';
import shivaImg from '../assets/trideva/shiva-bangalore.jpg?format=webp&quality=80';
import dashavataraImg from '../assets/trideva/dashavatara-19th-century.jpg?format=webp&quality=80';

interface TridevaPageProps {
    onBack?: () => void;
}

const DEITY_DETAILS = [
    {
        name: 'Brahma',
        title: 'The Creator',
        omSyllable: 'A',
        image: brahmaImg,
        color: '#A9711E',
        accent: 'text-amber-400',
        consort: 'Saraswati, Goddess of Knowledge',
        mount: 'Hamsa (the celestial swan)',
        symbol: 'Four heads facing the cardinal directions, representing the four Vedas',
        description:
            'Brahma is the primal creator of the Trimurti, the divine force through whom the universe is brought into being at the dawn of every cosmic cycle (kalpa). Seated upon a lotus said to have emerged from the navel of Vishnu, Brahma embodies the intellect and creative impulse that gives form to the unmanifest. His four heads recite the four Vedas in every direction, and his four hands hold a water pot (kamandalu), a rosary (akshamala) for measuring time, the Vedas themselves, and often a ladle used in yajna.',
        history:
            'Though revered as the source of creation, Brahma is rarely the focus of independent temple worship today — only a handful of shrines to him remain across India, the most famous at Pushkar in Rajasthan. Puranic literature explains this scarcity through various legends, most describing a curse. Philosophically, Brahma\'s diminished cult reflects a shift in devotional Hinduism: creation is understood as a continuous, already-accomplished act, while preservation (Vishnu) and transformation (Maheswara) remain the living concerns of daily worship.',
    },
    {
        name: 'Vishnu',
        title: 'The Preserver',
        omSyllable: 'U',
        image: vishnuImg,
        color: '#2A4E8B',
        accent: 'text-blue-300',
        consort: 'Lakshmi, Goddess of Prosperity',
        mount: 'Garuda (the celestial eagle)',
        symbol: 'The Shankha (conch), Chakra (discus), Gada (mace), and Padma (lotus)',
        description:
            'Vishnu sustains cosmic order (dharma) and protects creation from chaos. He is most often depicted reclining upon the serpent Adishesha, floating on the causal ocean, radiating the calm of a universe held in perfect balance. Whenever dharma weakens and adharma threatens to overwhelm the world, Vishnu descends to earth in one of his avatars — divine incarnations that restore righteousness.',
        history:
            'Vaishnavism, the devotional tradition centered on Vishnu, is among the oldest and most widespread schools of Hindu thought, tracing its roots to the Vedic solar deity Vishnu and the Puranic doctrine of avatara. The ten principal incarnations, the Dashavatara, chart a symbolic ascent from aquatic life to full human and divine consciousness — a narrative many later commentators have compared to the unfolding of evolution itself.',
    },
    {
        name: 'Maheswara',
        title: 'The Destroyer & Transformer',
        omSyllable: 'M',
        image: shivaImg,
        color: '#5B4B8A',
        accent: 'text-violet-300',
        consort: 'Parvati, the Divine Mother',
        mount: 'Nandi (the sacred bull)',
        symbol: 'The Trishula (trident), Damaru (drum), third eye, and crescent moon',
        description:
            'Maheswara presides over dissolution — not as annihilation, but as the necessary clearing away of the old that makes renewal possible. As Nataraja, Lord of the Cosmic Dance, he destroys the universe at the close of each age only to set creation in motion once more, holding fire in one hand and the drum of creation in another. His ash-smeared form, matted locks bearing the river Ganga, and eyes closed in perpetual meditation express his mastery over time, desire, and death itself.',
        history:
            'Shaivism regards Maheswara not merely as the third of the Trimurti but as the supreme, all-encompassing reality who assumes the roles of creator, preserver, and destroyer through his own forms — Sadyojata, Vamadeva, and Aghora. This vision reaches its most powerful artistic expression in the great Trimurti Sadashiva sculpture of the Elephanta Caves near Mumbai, where three serene, meditative faces of Maheswara rise from a single body as a monumental statement of unity within apparent multiplicity.',
    },
];

const AVATARS = [
    { name: 'Matsya', form: 'The Fish', note: 'Saved Manu and the seed of all life from the great deluge.' },
    { name: 'Kurma', form: 'The Tortoise', note: 'Supported Mount Mandara during the churning of the cosmic ocean.' },
    { name: 'Varaha', form: 'The Boar', note: 'Lifted the earth goddess Bhudevi from the cosmic waters.' },
    { name: 'Narasimha', form: 'The Man-Lion', note: 'Destroyed the tyrant Hiranyakashipu to protect devotee Prahlada.' },
    { name: 'Vamana', form: 'The Dwarf', note: 'Subdued the proud king Mahabali with three cosmic strides.' },
    { name: 'Parashurama', form: 'The Warrior Sage', note: 'Restored balance by curbing corrupt and tyrannical rulers.' },
    { name: 'Rama', form: 'The Ideal King', note: 'Embodied dharma and righteous rule, hero of the Ramayana.' },
    { name: 'Krishna', form: 'The Divine Statesman', note: 'Guided humanity through the Bhagavad Gita and the Mahabharata.' },
    { name: 'Venkateswara', form: 'The Lord of the Seven Hills', note: 'Worshipped at Tirumala as the presiding deity of Kali Yuga, granting refuge to devotees.' },
    { name: 'Kalki', form: 'The Rider Yet to Come', note: 'Prophesied to end this age of decline and begin a new cycle.' },
];

const TRADITIONS = [
    { school: 'Advaita Vedanta', view: 'Parabrahman is the impersonal, formless Absolute — everything that exists is ultimately Brahman itself.' },
    { school: 'Vaishnavism', view: 'Vishnu, in his form as Krishna, is worshipped as Parabrahman, the source from which the Trimurti arises.' },
    { school: 'Shaivism', view: 'Maheswara (Shiva) is regarded as Parabrahman, the supreme reality assuming the roles of creator, preserver, and destroyer.' },
    { school: 'Shaktism', view: 'Devi, the Divine Mother, is revered as Parabrahman, the primal energy (Shakti) animating all three functions.' },
];

const PANCHABHUTAS = [
    { name: 'Prithvi', element: 'Earth', icon: Mountain, desc: 'Stability, strength, and nourishment — the ground upon which all form rests.', syllable: 'Bha', syllableTerm: 'Bhoomi', sanskrit: 'धरती' },
    { name: 'Akasha', element: 'Space / Ether', icon: Orbit, desc: 'Consciousness, sound, and the field within which everything exists and unfolds.', syllable: 'Ga', syllableTerm: 'Gagan (Akasha)', sanskrit: 'आकाश' },
    { name: 'Vayu', element: 'Air', icon: Wind, desc: 'Movement, life-force (Prana), and communication — the breath that animates every being.', syllable: 'Wa', syllableTerm: 'Vayu', sanskrit: 'वायु' },
    { name: 'Agni', element: 'Fire', icon: Flame, desc: 'Energy, transformation, and knowledge — the spark of will and illumination.', syllable: 'A', syllableTerm: 'Agni', sanskrit: 'अग्नि' },
    { name: 'Apas', element: 'Water', icon: Droplets, desc: 'Flow, purity, and adaptability — the source of life, feeling, and sustenance.', syllable: 'N', syllableTerm: 'Neer (Jala)', sanskrit: 'जल' },
];

const BHUTA_LINGAS = [
    { temple: 'Ekambareswarar Temple', place: 'Kanchipuram, Tamil Nadu', element: 'Earth — Prithvi' },
    { temple: 'Jambukeswarar Temple', place: 'Thiruvanaikaval, Tamil Nadu', element: 'Water — Apas' },
    { temple: 'Arunachaleswarar Temple', place: 'Tiruvannamalai, Tamil Nadu', element: 'Fire — Agni' },
    { temple: 'Sri Kalahasteeswara Temple', place: 'Srikalahasti, Andhra Pradesh', element: 'Air — Vayu' },
    { temple: 'Thillai Nataraja Temple', place: 'Chidambaram, Tamil Nadu', element: 'Space — Akasha' },
];

const COSMIC_LINK = [
    {
        deity: 'Brahma',
        fn: 'Creation',
        elements: 'Earth (Prithvi) & Water (Jala)',
        desc: 'These two dense elements provide the physical foundation and material substance required to create life, form, and shape in the universe.',
    },
    {
        deity: 'Vishnu',
        fn: 'Preservation',
        elements: 'Water (Jala) & Air (Vayu)',
        desc: 'These elements represent the flow of life, breath (prana), and sustenance, allowing life to be maintained, nourished, and propagated.',
    },
    {
        deity: 'Maheswara',
        fn: 'Transformation',
        elements: 'Fire (Agni) & Space (Akasha)',
        desc: 'Fire represents the energy of transformation and destruction, while Space signifies formlessness and the ultimate state of dissolution.',
    },
];

const TridevaPage = ({ onBack }: TridevaPageProps) => {
    return (
        <section className="relative z-10 bg-neutral-950 text-warm-cream">
            {onBack && (
                <button
                    type="button"
                    onClick={onBack}
                    aria-label="Back to Home"
                    className="hidden lg:flex fixed top-9 left-8 z-[100] items-center gap-2 rounded-full bg-neutral-950/80 backdrop-blur-sm border border-white/10 text-warm-cream/70 hover:text-warm-cream hover:border-white/30 hover:bg-[#A02d23] transition-all shadow-lg px-4 py-2"
                >
                    <ChevronLeft size={16} />
                    <span className="font-ui text-[10px] tracking-[0.2em] uppercase">Home</span>
                </button>
            )}

            {/* Hero */}
            <div className="relative overflow-hidden pt-28 pb-20 px-4">
                <div
                    className="absolute inset-0 z-0 bg-cover bg-center opacity-45"
                    style={{ backgroundImage: `url(${trimurtiElephanta})` }}
                />
                <div className="absolute inset-0 z-0 bg-gradient-to-b from-neutral-950/85 via-neutral-950/40 to-neutral-950/85" />

                <div className="relative z-10 max-w-5xl mx-auto text-center">
                    <motion.img
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        src={tridevaLogo}
                        alt="Trideva emblem — Brahma, Vishnu, and Maheswara united"
                        loading="lazy"
                        className="w-32 h-32 md:w-44 md:h-44 mx-auto mb-8 drop-shadow-2xl"
                    />
                    <motion.span
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="font-ui text-[10px] tracking-[0.35em] uppercase text-sacred-red/80 mb-3 block"
                    >
                        Trideva — त्रिदेव
                    </motion.span>
                    <motion.h1
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.1 }}
                        className="font-serif text-5xl md:text-7xl font-bold tracking-tight leading-tight"
                    >
                        Unity of the Divine
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="mt-6 text-base md:text-lg text-warm-cream/70 max-w-2xl mx-auto leading-relaxed"
                    >
                        Brahma, Vishnu, and Maheswara — the Trimurti — form the sacred trinity of Sanatana Dharma:
                        one supreme reality expressing itself as creation, preservation, and dissolution,
                        an eternal cycle through which the cosmos is forever renewed.
                    </motion.p>
                </div>
            </div>

            {/* Parabrahman — the Supreme Absolute Reality */}
            <div className="max-w-6xl mx-auto px-4 py-16 space-y-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="rounded-[36px] border border-warm-cream/10 bg-neutral-900 p-8 md:p-14 shadow-2xl"
                >
                    <div className="flex items-center gap-3 text-sacred-red mb-4">
                        <InfinityIcon size={20} />
                        <p className="text-xs tracking-[0.35em] uppercase">The Source Beyond the Trimurti</p>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
                        Parabrahman — The Supreme Absolute Reality
                    </h2>
                    <div className="grid lg:grid-cols-[1.3fr_1fr] gap-10">
                        <div className="space-y-5 text-warm-cream/70 leading-relaxed">
                            <p>
                                <span className="text-warm-cream font-semibold">Parabrahman</span> (परब्रह्म) means the
                                Supreme Absolute Reality — the infinite, eternal, formless source from which everything
                                that exists arises. <span className="italic">Para</span> means "supreme, beyond,
                                transcendent," and <span className="italic">Brahman</span> means "the infinite, absolute
                                reality." Parabrahman is not one deity among many; it is the ultimate ground from which
                                the Trimurti, the universe, time, space, and all life originate.
                            </p>
                            <p>
                                The Upanishads describe Parabrahman as eternal, formless (Nirakara), and beyond all
                                attributes (Nirguna) — yet capable of manifesting with attributes (Saguna) as the
                                personal deities devotees worship. It is held to be omnipresent, omniscient, and
                                omnipotent: the source, sustainer, and ultimate destination of all creation.
                            </p>
                            <div className="rounded-2xl border border-sacred-red/20 bg-neutral-950 p-6">
                                <p className="font-serif text-xl italic text-warm-cream mb-2">
                                    "Satyam Jñānam Anantam Brahma"
                                </p>
                                <p className="text-sm text-warm-cream/50">
                                    "Brahman is Truth, Knowledge, and Infinity." — Taittiriya Upanishad
                                </p>
                            </div>
                        </div>

                        {/* Flow diagram: Parabrahman → Trimurti → Panchabhutas → Universe */}
                        <div className="rounded-2xl border border-warm-cream/10 bg-neutral-950 p-8 flex flex-col items-center text-center gap-2">
                            <p className="font-serif text-lg text-warm-cream">Parabrahman</p>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-warm-cream/40 mb-1">Supreme Absolute Reality</p>
                            <ArrowDown size={16} className="text-sacred-red/60" />
                            <p className="text-xs uppercase tracking-[0.2em] text-warm-cream/50 mb-1">Manifests as</p>
                            <div className="grid grid-cols-3 gap-2 w-full mb-1">
                                {[
                                    { label: 'Brahma', sub: 'Create', color: '#A9711E' },
                                    { label: 'Vishnu', sub: 'Preserve', color: '#2A4E8B' },
                                    { label: 'Maheswara', sub: 'Transform', color: '#5B4B8A' },
                                ].map((d) => (
                                    <div key={d.label} className="rounded-xl p-2" style={{ backgroundColor: `${d.color}22`, border: `1px solid ${d.color}55` }}>
                                        <p className="text-xs font-semibold text-warm-cream">{d.label}</p>
                                        <p className="text-[9px] uppercase tracking-wider text-warm-cream/50">{d.sub}</p>
                                    </div>
                                ))}
                            </div>
                            <ArrowDown size={16} className="text-sacred-red/60" />
                            <p className="font-serif text-lg text-warm-cream">Panchabhutas</p>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-warm-cream/40 mb-1">The Five Elements</p>
                            <ArrowDown size={16} className="text-sacred-red/60" />
                            <p className="font-serif text-lg text-warm-cream">Universe &amp; All Life</p>
                        </div>
                    </div>
                </motion.div>

                {/* Traditions */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                >
                    <p className="text-warm-cream/60 leading-relaxed mb-6 max-w-3xl">
                        Different Hindu traditions describe Parabrahman in different ways. Although the names and
                        forms differ, each school affirms the existence of one ultimate, supreme reality underlying
                        the Trimurti.
                    </p>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {TRADITIONS.map((t) => (
                            <div key={t.school} className="rounded-2xl border border-warm-cream/10 bg-neutral-900 p-6">
                                <p className="text-xs uppercase tracking-[0.25em] text-sacred-red/70 mb-2">{t.school}</p>
                                <p className="text-sm text-warm-cream/70 leading-relaxed">{t.view}</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 rounded-2xl border border-warm-cream/10 bg-neutral-900 p-6">
                        <p className="font-serif text-xl italic text-warm-cream mb-2">
                            "Brahmaṇo hi pratiṣṭhāham"
                        </p>
                        <p className="text-sm text-warm-cream/50">
                            "I am the foundation of the Absolute (Brahman)." — Bhagavad Gita 14.27
                        </p>
                    </div>
                </motion.div>
            </div>

            {/* Om A-U-M Symbolism */}
            <div className="max-w-6xl mx-auto px-4 py-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="rounded-[36px] border border-warm-cream/10 bg-neutral-900 p-8 md:p-14 shadow-2xl grid md:grid-cols-[auto_1fr] gap-10 items-center"
                >
                    <img
                        src={omSymbol}
                        alt="The sacred Om (Aum) symbol"
                        loading="lazy"
                        className="w-32 h-32 md:w-40 md:h-40 mx-auto opacity-90"
                    />
                    <div>
                        <div className="flex items-center gap-3 text-sacred-red mb-4">
                            <Sparkles size={20} />
                            <p className="text-xs tracking-[0.35em] uppercase">The Sacred Syllable</p>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
                            Om Embodies the Trinity
                        </h2>
                        <p className="text-warm-cream/70 leading-relaxed mb-8">
                            The pranava mantra Om (ॐ) is considered the primordial sound of the universe, and its
                            three phonemes are said to directly mirror the Trimurti — a single syllable containing
                            the entire cosmic cycle of birth, sustenance, and dissolution.
                        </p>
                        <div className="grid sm:grid-cols-3 gap-4">
                            {[
                                { letter: 'A', deity: 'Brahma', role: 'Creation', color: '#A9711E' },
                                { letter: 'U', deity: 'Vishnu', role: 'Preservation', color: '#2A4E8B' },
                                { letter: 'M', deity: 'Maheswara', role: 'Destruction', color: '#5B4B8A' },
                            ].map((s) => (
                                <div key={s.letter} className="rounded-2xl border border-warm-cream/10 bg-neutral-950 p-5 text-center">
                                    <div
                                        className="text-4xl font-serif font-bold mb-2"
                                        style={{ color: s.color }}
                                    >
                                        {s.letter}
                                    </div>
                                    <p className="text-sm font-semibold text-warm-cream">{s.deity}</p>
                                    <p className="text-xs text-warm-cream/50 uppercase tracking-wider mt-1">{s.role}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Trimurti History */}
            <div className="max-w-6xl mx-auto px-4 pb-16">
                <div className="grid gap-10 lg:grid-cols-2 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                    >
                        <div className="flex items-center gap-3 text-sacred-red mb-4">
                            <Circle size={18} />
                            <p className="text-xs tracking-[0.35em] uppercase">Origins &amp; History</p>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
                            The Trimurti Through the Ages
                        </h2>
                        <div className="space-y-5 text-warm-cream/70 leading-relaxed">
                            <p>
                                The concept of the Trimurti crystallized during the Puranic period, roughly the
                                4th to the 12th century CE, as an attempt to harmonize the many currents of Hindu
                                thought into a single vision: one supreme reality manifesting in three great
                                cosmic functions. Brahma creates, Vishnu preserves, and Maheswara dissolves — an
                                eternal wheel of birth, sustenance, and transformation that never truly ends.
                            </p>
                            <p>
                                This unifying vision was never a rigid doctrine. Shaivism holds that Maheswara alone
                                performs all three functions through his own forms; Vaishnavism centers devotion
                                on Vishnu and his avatars; and Shaktism reveres the divine feminine — Mahasaraswati,
                                Mahalakshmi, and Mahakali — as the Tridevi who parallel the Trimurti's roles.
                                Each school offers a different lens on the same essential truth: the divine is
                                one, appearing as many.
                            </p>
                            <p>
                                Few artistic works express this as powerfully as the Trimurti Sadashiva of the
                                Elephanta Caves, where three colossal, serene faces rise from a single form — a
                                sculptural meditation on unity within apparent multiplicity that has drawn
                                pilgrims and scholars alike for over a thousand years.
                            </p>
                        </div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="rounded-[32px] overflow-hidden border border-warm-cream/10 shadow-2xl"
                    >
                        <img
                            src={trimurtiHoysaleswara}
                            alt="Trimurti relief carving at the Hoysaleswara Temple, Halebidu"
                            loading="lazy"
                            className="w-full h-auto object-cover"
                        />
                        <p className="text-xs text-warm-cream/40 px-5 py-3 bg-neutral-900">
                            Trimurti relief at the Hoysaleswara Temple, Halebidu, Karnataka
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Scroll Text */}
            <div className="bg-neutral-900 overflow-hidden py-10 border-y border-warm-cream/5">
                <ScrollVelocity
                    texts={['Brahma • Vishnu • Maheswara • Trimurti • Unity of the Divine • Om Aum • ']}
                    velocity={28}
                    className="font-serif text-2xl italic text-warm-cream/20 mx-24 tracking-widest"
                    numCopies={4}
                />
            </div>

            {/* Individual Deities */}
            <div className="max-w-6xl mx-auto px-4 py-16 space-y-14">
                {DEITY_DETAILS.map((deity, idx) => (
                    <motion.div
                        key={deity.name}
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className={`grid gap-8 lg:grid-cols-[1fr_1.3fr] rounded-[36px] border border-warm-cream/10 bg-neutral-900 overflow-hidden shadow-2xl ${idx % 2 === 1 ? 'lg:[direction:rtl]' : ''}`}
                    >
                        <div className="relative h-72 lg:h-full [direction:ltr]">
                            <img
                                src={deity.image}
                                alt={`${deity.name}, the ${deity.title}`}
                                loading="lazy"
                                className="w-full h-full object-cover"
                            />
                            <div
                                className="absolute top-5 left-5 w-14 h-14 rounded-2xl flex items-center justify-center font-serif text-2xl font-bold shadow-xl"
                                style={{ backgroundColor: deity.color, color: '#FDFBF7' }}
                            >
                                {deity.omSyllable}
                            </div>
                        </div>
                        <div className="p-8 md:p-10 [direction:ltr]">
                            <div className="flex items-center gap-3 mb-3" style={{ color: deity.color }}>
                                {idx === 0 ? <Sparkles size={18} /> : idx === 1 ? <Waves size={18} /> : <Flame size={18} />}
                                <p className="text-xs tracking-[0.35em] uppercase">{deity.title}</p>
                            </div>
                            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-5">{deity.name}</h2>
                            <p className="text-warm-cream/70 leading-relaxed mb-6">{deity.description}</p>
                            <p className="text-warm-cream/60 leading-relaxed text-sm mb-6">{deity.history}</p>
                            <div className="grid sm:grid-cols-3 gap-4 text-sm">
                                <div className="rounded-2xl border border-warm-cream/10 bg-neutral-950 p-4">
                                    <p className="text-[10px] uppercase tracking-[0.25em] text-warm-cream/40 mb-1">Consort</p>
                                    <p className="text-warm-cream/80">{deity.consort}</p>
                                </div>
                                <div className="rounded-2xl border border-warm-cream/10 bg-neutral-950 p-4">
                                    <p className="text-[10px] uppercase tracking-[0.25em] text-warm-cream/40 mb-1">Vahana</p>
                                    <p className="text-warm-cream/80">{deity.mount}</p>
                                </div>
                                <div className="rounded-2xl border border-warm-cream/10 bg-neutral-950 p-4">
                                    <p className="text-[10px] uppercase tracking-[0.25em] text-warm-cream/40 mb-1">Symbols</p>
                                    <p className="text-warm-cream/80">{deity.symbol}</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Panchabhutas — The Five Elements */}
            <div className="max-w-6xl mx-auto px-4 pb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="rounded-[36px] border border-warm-cream/10 bg-neutral-900 p-8 md:p-14 shadow-2xl"
                >
                    <div className="flex items-center gap-3 text-sacred-red mb-4">
                        <Orbit size={18} />
                        <p className="text-xs tracking-[0.35em] uppercase">Panchabhutas</p>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
                        The Five Great Elements
                    </h2>
                    <p className="text-warm-cream/70 leading-relaxed max-w-3xl mb-10">
                        The entire universe, including the human body, is held to be composed of five fundamental
                        elements — the Panchabhutas. The Trimurti governs their existence and transformation: Brahma
                        creates the five elements, Vishnu sustains harmony among them, and Maheswara dissolves them
                        back into subtle form during cosmic dissolution (Pralaya). Thus the Trimurti oversees the
                        entire cosmic cycle through the Panchabhutas.
                    </p>

                    {/* Bhagavān — why the Panchabhutas are created */}
                    <div className="mb-8">
                        <h3 className="text-xl font-serif font-bold text-warm-cream mb-3">
                            Bhagavān — Encoded in the Five Elements
                        </h3>
                        <p className="text-sm text-warm-cream/70 leading-relaxed">
                            In Sanskrit, <span className="italic">Bhagavān</span> (भगवान) literally means "the possessor
                            of divine fortune or bliss" — from <span className="italic">bhaga</span> (prosperity,
                            majesty, fortune) and <span className="italic">vān</span> (one who possesses). While
                            etymologically unrelated to the five elements, a popular poetic interpretation reads the
                            five syllables of Bha‑ga‑wa‑n as the Pancha Bhoota themselves — the very elements the
                            Supreme brings into being through the Trimurti.
                        </p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                        {PANCHABHUTAS.map((bhuta) => (
                            <div key={bhuta.name} className="rounded-2xl border border-warm-cream/10 bg-neutral-950 p-5">
                                <div className="flex items-center justify-between mb-3">
                                    <bhuta.icon size={20} className="text-sacred-red" />
                                    <span className="text-xl font-serif font-bold text-sacred-red">{bhuta.syllable}</span>
                                </div>
                                <h3 className="font-serif text-xl text-warm-cream mb-1">{bhuta.name}</h3>
                                <p className="text-[10px] uppercase tracking-[0.2em] text-warm-cream/40 mb-2">{bhuta.element}</p>
                                <p className="text-xs text-warm-cream/60 leading-relaxed mb-3">{bhuta.desc}</p>
                                <p className="text-[10px] text-warm-cream/40 border-t border-warm-cream/10 pt-2">
                                    Bha·ga·wa·n — {bhuta.syllableTerm} <span className="text-warm-cream/30">({bhuta.sanskrit})</span>
                                </p>
                            </div>
                        ))}
                    </div>

                    <p className="text-xs text-warm-cream/50 leading-relaxed mb-12 max-w-3xl">
                        This is why the Panchabhutas are understood as created by Bhagavān himself — manifesting
                        through his own Trimurti, whose three functions of creation, preservation, and dissolution
                        bring the five elements, and through them the entire universe, into being.
                    </p>

                    <div className="grid lg:grid-cols-2 gap-10">
                        <div>
                            <h3 className="text-xl font-serif font-bold text-warm-cream mb-4">
                                The Cosmic Link — Creation, Preservation, Dissolution
                            </h3>
                            <p className="text-sm text-warm-cream/60 leading-relaxed mb-5">
                                The Trimurti governs the five elements through the processes of cosmic creation,
                                maintenance, and eventual dissolution — each deity paired with the two elements
                                closest to their function.
                            </p>
                            <div className="space-y-3">
                                {COSMIC_LINK.map((row) => (
                                    <div key={row.deity} className="rounded-2xl border border-warm-cream/10 bg-neutral-950 p-4">
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-2">
                                            <p className="text-sm font-semibold text-warm-cream">{row.deity}</p>
                                            <p className="text-[10px] uppercase tracking-[0.2em] text-sacred-red/70">{row.fn}</p>
                                            <p className="text-xs text-warm-cream/50">{row.elements}</p>
                                        </div>
                                        <p className="text-xs text-warm-cream/60 leading-relaxed">{row.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <Landmark size={18} className="text-sacred-red" />
                                <h3 className="text-xl font-serif font-bold text-warm-cream">The Pancha Bhuta Lingas</h3>
                            </div>
                            <p className="text-sm text-warm-cream/60 leading-relaxed mb-5">
                                Among the Trimurti, Maheswara holds the strongest direct association with the
                                Panchabhutas — worshipped in five great South Indian temples, each embodying one
                                element.
                            </p>
                            <div className="space-y-3">
                                {BHUTA_LINGAS.map((linga) => (
                                    <div key={linga.temple} className="rounded-2xl border border-warm-cream/10 bg-neutral-950 p-4">
                                        <p className="text-sm font-semibold text-warm-cream">{linga.temple}</p>
                                        <p className="text-xs text-warm-cream/50 mb-1">{linga.place}</p>
                                        <p className="text-[10px] uppercase tracking-[0.2em] text-sacred-red/70">{linga.element}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <p className="mt-12 text-center font-serif italic text-lg text-warm-cream/60 max-w-2xl mx-auto">
                        Parabrahman → Trimurti → Panchabhutas → the Universe and every living being — one reality,
                        unfolding in ever more manifest form.
                    </p>
                </motion.div>
            </div>

            {/* Incarnations — Dashavatara */}
            <div className="max-w-6xl mx-auto px-4 pb-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="rounded-[36px] border border-warm-cream/10 bg-neutral-900 p-8 md:p-14 shadow-2xl"
                >
                    <div className="flex items-center gap-3 text-sacred-red mb-4">
                        <Wind size={18} />
                        <p className="text-xs tracking-[0.35em] uppercase">Divine Incarnations</p>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
                        The Dashavatara — Vishnu's Ten Avatars
                    </h2>
                    <p className="text-warm-cream/70 leading-relaxed max-w-3xl mb-10">
                        Whenever dharma is threatened, Vishnu the Preserver descends into the world in a chosen
                        form to restore balance. The ten principal avatars, the Dashavatara, trace a symbolic
                        unfolding — from primal aquatic life, through beast and half-beast forms, to the fully
                        realized human and divine incarnations of Rama and Krishna.
                    </p>

                    <div className="mb-10 rounded-3xl overflow-hidden border border-warm-cream/10">
                        <img
                            src={dashavataraImg}
                            alt="19th-century painting depicting the ten avatars of Vishnu, the Dashavatara"
                            loading="lazy"
                            className="w-full h-auto object-cover"
                        />
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {AVATARS.map((avatar, i) => (
                            <motion.div
                                key={avatar.name}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: i * 0.04 }}
                                className="rounded-2xl border border-warm-cream/10 bg-neutral-950 p-5"
                            >
                                <p className="text-[10px] uppercase tracking-[0.25em] text-sacred-red/70 mb-2">
                                    {i + 1}. {avatar.form}
                                </p>
                                <h3 className="font-serif text-xl text-warm-cream mb-2">{avatar.name}</h3>
                                <p className="text-xs text-warm-cream/60 leading-relaxed">{avatar.note}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Closing */}
            <div className="max-w-4xl mx-auto px-4 pb-24 text-center">
                <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="font-serif text-2xl md:text-3xl italic text-warm-cream/70 leading-relaxed"
                >
                    "Creation, preservation, and dissolution are not three separate acts, but three faces
                    of the one eternal reality — as Om itself declares in a single breath."
                </motion.p>
            </div>
        </section>
    );
};

export default TridevaPage;

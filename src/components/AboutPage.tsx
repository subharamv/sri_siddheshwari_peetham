import { motion } from 'motion/react';
import { ArrowRight, BookOpen, ChevronLeft, Heart, Leaf, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import React from 'react';
import ScrollVelocity from './ScrollVelocity';
import mounaSwamiTapasImg from '../assets/guru-lineage/mouna-swami-tapas.jpg';
import siddheswaranandaBharatiImg from '../assets/guru-lineage/siddheswarananda-bharati-current.jpg';
import courtallomTempleImg from '../assets/shared/courtallam-temple-gopuram-and-peetham-campus.webp';
import annadanamSevaImg from '../assets/shared/annadanam-seva-peetham.jpg';
import sriRajaRajeswariImg from '../assets/deities/sri-raja-rajeswari-exact.png?format=webp&quality=80';

interface AboutPageProps {
    onBack?: () => void;
}

const FEATURES = [
    {
        title: 'Sacred Location',
        description: 'Nestled in Courtallam, Tirunelveli district, Tamil Nadu, revered as "Agasthya Kshethram"—the sacred abode of the great sage Agasthya, alongside his consort Lopamudra.',
        icon: <MapPin size={20} className="text-sacred-red" />,
    },
    {
        title: 'Sri Vidya Tradition',
        description: 'Following the ancient Sri Vidya upasana, the Peetham preserves the teachings of Sri Raja Rajeswari Devi and the Dattatreya-Shankara Sampradaya.',
        icon: <BookOpen size={20} className="text-sacred-red" />,
    },
    {
        title: 'Natural Healing',
        description: "Courtallam's majestic waterfalls and medicinal springs complement the spiritual practices, offering both physical and divine healing.",
        icon: < Leaf size={20} className="text-sacred-red" />,
    },
];

const GURU_PARAMAPARA = [
    {
        name: 'H.H. Sri Sivachidananda Saraswati Swamy (Mounaswamy)',
        role: 'Founder',
        years: '1916 - 1943',
    },
    {
        name: 'H.H. Sri Vimalananda Bharathi Swamy',
        role: 'First Peethadhipathi',
        years: '1944 – 1950',
    },
    {
        name: 'H.H. Sri Trivikramaramananda Bharathi Swamy',
        role: 'Second Peethadhipathi',
        years: '1950 – 1991',
    },
    {
        name: 'H.H. Sri Sivachidananda Bharathi Swamy',
        role: 'Third Peethadhipathi',
        years: '1991 – 2002',
    },
    {
        name: 'H.H. Sri Siddheswarananda Bharati Swamy',
        role: 'Fourth Peethadhipathi',
        years: '2002 – Present',
    },
    {
        name: 'Sri Datteshwarananda Bharati',
        role: 'Uttaradhikari',
        years: 'Successor',
    },
];

const GALLERY_IMAGES = [
    {
        src: mounaSwamiTapasImg,
        caption: 'H.H. Sri Mouna Swamy — Founder',
    },
    {
        src: siddheswaranandaBharatiImg,
        caption: 'H.H. Sri Siddheswarananda Bharati Swamy — Current Peethadhipathi',
    },
    {
        src: courtallomTempleImg,
        caption: 'Courtallam Temple Gopuram — Sri Siddheswari Peetham Campus',
    },
    {
        src: annadanamSevaImg,
        caption: 'Raja Rajeswari Annadaana Samaajam — Sacred Annadanam Seva',
    },
];

const AboutPage = ({ onBack }: AboutPageProps) => {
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
            <div className="max-w-7xl mx-auto px-4 py-24">
                <div className="flex flex-col gap-10 md:flex-row md:items-center md:gap-16 mb-14">
                    <div className="flex-1 max-w-3xl">
                        <motion.span
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                            className="font-ui text-[10px] tracking-[0.35em] uppercase text-sacred-red/80 mb-3 block"
                        >
                            About Sri Siddheswari Peetham
                        </motion.span>
                        <motion.h1
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.1 }}
                            className="font-serif text-5xl md:text-6xl font-bold tracking-tight leading-tight"
                        >
                            A sacred lineage since 1916, preserving Sri Vidya and Agasthya's grace.
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="mt-6 text-base md:text-lg text-warm-cream/70 max-w-2xl leading-relaxed"
                        >
                            Established in 1916, Sri Siddheswari Peetham is a revered spiritual institution dedicated to preserving the timeless wisdom of the Sankara tradition and the eternal principles of Sanatana Dharma. Founded by His Holiness Sri Sivachidananda Saraswati Swamy, affectionately known as Mouna Swamy, the Peetham is devoted to the worship of Sri Raja Rajeswari Devi, the Divine Mother.
                            Situated in the sacred land of Agasthya Kshethram, Sri Siddheswari Peetham has, for more than a century, nurtured the spiritual aspirations of countless devotees through worship, meditation, scriptural learning, and selfless service.
                            Guided by the blessings of Sri Raja Rajeswari Devi and inspired by the spiritual legacy of its founder, the Peetham continues to serve as a sanctuary where seekers cultivate devotion, inner peace, self-knowledge, and a life rooted in Dharma.
                        </motion.p>
                    </div>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="flex-shrink-0 w-full md:w-[400px] lg:w-[480px]"
                    >
                        <div className="overflow-hidden rounded-[32px] border border-warm-cream/10 bg-neutral-900 shadow-2xl">
                            <img
                                src={courtallomTempleImg}
                                alt="Sri Siddheswari Peetham temple gopuram and campus at Courtallam"
                                loading="lazy"
                                className="w-full h-auto object-cover"
                                referrerPolicy="no-referrer"
                            />
                        </div>
                    </motion.div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3 mb-14">
                    {FEATURES.map((feature) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.65 }}
                            className="rounded-[32px] border border-warm-cream/10 bg-neutral-900 p-8 shadow-2xl"
                        >
                            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-sacred-red/10 text-sacred-red mb-6">
                                {feature.icon}
                            </div>
                            <h2 className="text-2xl font-serif text-warm-cream mb-3">{feature.title}</h2>
                            <p className="text-sm leading-relaxed text-warm-cream/65">{feature.description}</p>
                        </motion.div>
                    ))}
                </div>

                <div className="grid gap-10 xl:grid-cols-[1.4fr_1fr] mb-14">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="rounded-[36px] border border-warm-cream/10 bg-neutral-900 p-10 shadow-2xl"
                    >
                        <div className="flex items-center gap-3 text-sacred-red mb-6">
                            <Sparkles size={20} />
                            <p className="text-xs tracking-[0.35em] uppercase">Sacred Foundation</p>
                        </div>
                        <h2 className="text-4xl font-serif font-bold mb-6">Sacred Location & Sanatana Dharma</h2>
                        <div className="space-y-6 text-warm-cream/70 leading-relaxed text-base">
                            <div>
                                <h3 className="text-lg font-semibold text-warm-cream mb-2">Sacred Location</h3>
                                <p>
                                    Sri Siddheswari Peetham is located in the serene town of Courtallam, in the historic Tirunelveli region of Tamil Nadu, a land sanctified by the presence of the great sage Agasthya and his divine consort Lopamudra. Revered as Agasthya Kshethram, this sacred region has long been associated with meditation, tapas, and spiritual realization. Surrounded by the verdant Western Ghats and the renowned Courtallam waterfalls, the Peetham offers a tranquil setting where nature and spirituality come together, providing an ideal environment for worship, contemplation, and inner transformation.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-warm-cream mb-2">Sanatana Dharma</h3>
                                <p>
                                    Sanatana Dharma, often translated as the "Eternal Dharma," indeed represents a timeless spiritual and moral framework that guides individuals toward living harmoniously with the universe. It emphasizes principles such as:
                                </p>
                                <ul className="mt-4 space-y-2 list-disc list-inside">
                                    <li>Righteous living (Dharma)</li>
                                    <li>Self-discipline and control over desires</li>
                                    <li>Compassion and kindness toward all beings</li>
                                    <li>Devotion and surrender to the Divine</li>
                                    <li>Pursuit of truth and ethical values</li>
                                    <li>Striving for self-realization and ultimate liberation (Moksha)</li>
                                </ul>
                                <p className="mt-4">
                                    Sanatana Dharma is not just a religion but a comprehensive way of life that has evolved over millennia, rooted in ancient scriptures like the Vedas and enriched by the teachings of countless sages and saints.
                                </p>
                            </div>
                        </div>
                        <div className="mt-10 space-y-6">
                            <div className="rounded-3xl border border-warm-cream/10 bg-neutral-950 p-6">
                                <p className="text-sm leading-relaxed text-warm-cream/70 mb-4">
                                    Institutions like Sri Siddheswari Peetham dedicate themselves to preserving these profound teachings, ensuring that they remain accessible and relevant to people on their spiritual journeys. They focus on practical application of these eternal principles to bring about spiritual upliftment and overall well-being in society.
                                </p>
                                <p className="text-xs uppercase tracking-[0.35em] text-sacred-red/70 mb-3">Parivara Deities</p>
                                <div className="space-y-3 text-sm">
                                    <div>
                                        <span className="font-medium text-warm-cream">Shakteya:</span>
                                        <span className="text-warm-cream/70 ml-2">Meru Sri Chakram, Sri Kali, Sri Varahi, Sri Patala Pratyangira Devi</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-warm-cream">Shaiva:</span>
                                        <span className="text-warm-cream/70 ml-2">Sri Kameswara Swamy, Sri Kala Bhairava Swamy</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-warm-cream">Vaishnava:</span>
                                        <span className="text-warm-cream/70 ml-2">Sri Sita-Rama, Sri Yoga Narasimha, Sri Santana Venu Gopala Swamy, Sri Radha-Krishna, Sri Sanjeevaraya Hanuman</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-warm-cream">Ganapatya:</span>
                                        <span className="text-warm-cream/70 ml-2">Sri Nadi Ganapathi</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-warm-cream">Soura:</span>
                                        <span className="text-warm-cream/70 ml-2">Sri Navagraha</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-warm-cream">Kaumara:</span>
                                        <span className="text-warm-cream/70 ml-2">Sri Valli Devasena Sametha Subramanya Swamy, Sri Dandayudhapani, Sri Nagadevatha</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-warm-cream">Guru Parampara:</span>
                                        <span className="text-warm-cream/70 ml-2">Sri Dattatreya, Sri Dakshinamurthy, Sri Adi Shankaracharya, Sri Guru Brindavanam</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-warm-cream">Other Deities:</span>
                                        <span className="text-warm-cream/70 ml-2">Sri Shirdi Sai Baba, Dharma Shastha, Sri Ayyappa Swamy</span>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-3xl border border-warm-cream/10 bg-neutral-950 p-6">
                                <p className="text-xs uppercase tracking-[0.35em] text-sacred-red/70 mb-2">Spiritual Significance</p>
                                <p className="text-sm leading-relaxed text-warm-cream/70">
                                    Sri Vidya tradition, Dattatreya-Shankara Sampradaya, Chakra Meru worship, and Agasthya connection
                                </p>
                            </div>
                        </div>

                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                        className="rounded-[36px] border border-warm-cream/10 bg-neutral-900 p-10 shadow-2xl"
                    >
                        <div className="flex items-center gap-3 text-sacred-red mb-6">
                            <ShieldCheck size={20} />
                            <p className="text-xs tracking-[0.35em] uppercase">Presiding Deity</p>
                        </div>
                        <h3 className="text-3xl font-serif font-bold mb-6">Sri Raja Rajeswari Devi</h3>
                        <div className="mb-8 overflow-hidden rounded-2xl border border-warm-cream/10 bg-neutral-950 shadow-2xl">
                            <img
                                src={sriRajaRajeswariImg}
                                alt="Sri Raja Rajeswari Devi"
                                loading="lazy"
                                className="w-full h-auto object-cover"
                                referrerPolicy="no-referrer"
                            />
                        </div>
                        <p className="text-sm leading-relaxed text-warm-cream/70">
                            Sri Raja Rajeswari Devi, venerated as Sri Siddeshwari Devi, embodies the cosmic power of creation and is worshipped for material and spiritual abundance. Installed on October 3, 1916, she represents the Sri Vidya tradition and divine grace that guides devotees toward inner peace and spiritual enlightenment.
                        </p>
                        <div className="rounded-3xl border border-warm-cream/10 bg-neutral-950 p-6">
                            <p className="text-xs uppercase tracking-[0.35em] text-sacred-red/70 mb-3">Main Deity</p>
                            <p className="font-semibold text-warm-cream">Sri Raja Rajeswari Devi</p>
                        </div>
                        <div className="rounded-3xl mt-5 border border-warm-cream/10 bg-neutral-950 p-6">
                            <p className="text-xs uppercase tracking-[0.35em] text-sacred-red/70 mb-3">Core Deities</p>
                            <p className="font-semibold text-warm-cream">Sri Kameswara Swamy, Sri Dandayudhapani</p>
                        </div>
                        <div className="rounded-3xl mt-5 border border-warm-cream/10 bg-neutral-950 p-6">
                            <p className="text-xs uppercase tracking-[0.35em] text-sacred-red/70 mb-2">Location</p>
                            <p className="font-semibold text-warm-cream">Courtallam, Tamil Nadu</p>
                        </div>
                        <a href="mailto:feedback@srisiddheshwaripeetham.com" className="inline-flex items-center mt-5 justify-between gap-3 rounded-3xl border border-sacred-red/30 bg-sacred-red/10 px-6 py-4 text-sm text-warm-cream hover:bg-sacred-red/20 transition-colors">
                            <span>Contact the Peetham</span>
                            <ArrowRight size={18} />
                        </a>
                    </motion.div>
                </div>

                <div className="grid gap-10 xl:grid-cols-[1.35fr_0.95fr] mb-14">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="rounded-[36px] border border-warm-cream/10 bg-neutral-900 p-10 shadow-2xl"
                    >
                        <div className="flex items-center gap-3 text-sacred-red mb-6">
                            <Sparkles size={20} />
                            <p className="text-xs tracking-[0.35em] uppercase">Guru Parampara</p>
                        </div>
                        <h2 className="text-4xl font-serif font-bold mb-6">A living lineage of masters.</h2>
                        <div className="space-y-5 text-warm-cream/70">
                            {GURU_PARAMAPARA.map((guru) => (
                                <div key={guru.name} className="rounded-3xl border border-warm-cream/10 bg-neutral-950 p-6">
                                    <div className="flex items-center justify-between gap-4 mb-3">
                                        <span className="text-sm uppercase tracking-[0.35em] text-sacred-red/70">{guru.years}</span>
                                        <span className="text-sm font-semibold text-warm-cream/80">{guru.role}</span>
                                    </div>
                                    <p className="text-lg font-semibold text-warm-cream">{guru.name}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                        className="rounded-[36px] border border-warm-cream/10 bg-neutral-900 p-10 shadow-2xl"
                    >
                        <div className="flex items-center gap-3 text-sacred-red mb-6">
                            <Heart size={20} />
                            <p className="text-xs tracking-[0.35em] uppercase">Healing & Seva</p>
                        </div>
                        <h3 className="text-3xl font-serif font-bold mb-6">Nature, devotion, and community care.</h3>
                        <p className="text-sm leading-relaxed text-warm-cream/70">
                            The Peetham blends the healing energy of Courtallam with daily seva, annadanam, and devotional practice. Visitors experience both physical restoration and spiritual renewal.
                        </p>
                        <div className="mt-10 grid gap-4">
                            <div className="rounded-3xl border border-warm-cream/10 bg-neutral-950 p-6">
                                <p className="text-xs uppercase tracking-[0.35em] text-sacred-red/70 mb-2">Daily Seva</p>
                                <p className="font-semibold text-warm-cream">Annadanam, rituals, and temple care</p>
                            </div>
                            <div className="rounded-3xl border border-warm-cream/10 bg-neutral-950 p-6">
                                <p className="text-xs uppercase tracking-[0.35em] text-sacred-red/70 mb-2">Retreat</p>
                                <p className="font-semibold text-warm-cream">Quiet meditation and Vedic learning</p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="rounded-[36px] border border-warm-cream/10 bg-neutral-900 p-10 shadow-2xl"
                >
                    <div className="flex items-center gap-3 text-sacred-red mb-6">
                        <MapPin size={20} />
                        <p className="text-xs tracking-[0.35em] uppercase">Gallery</p>
                    </div>
                    <h2 className="text-4xl font-serif font-bold mb-6">Moments from the Peetham.</h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {GALLERY_IMAGES.map((item) => (
                            <div key={item.caption} className="overflow-hidden rounded-[28px] bg-neutral-950 border border-warm-cream/10 shadow-2xl">
                                <img
                                    src={item.src}
                                    alt={item.caption}
                                    loading="lazy"
                                    className="h-48 w-full object-cover object-top transition-transform duration-700 hover:scale-105"
                                    referrerPolicy="no-referrer"
                                />
                                <div className="p-4 text-sm text-warm-cream/80">{item.caption}</div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div >

            <div className="bg-neutral-900 overflow-hidden py-14 border-b border-warm-cream/5 mt-10">
                <ScrollVelocity
                    texts={['Sri Siddheswari Peetham • Courtallam • Silence is Peace • Mouna Swamy Mutt • Sanatana Dharma • ']}
                    velocity={30}
                    className="font-serif text-3xl italic text-warm-cream/20 mx-24 tracking-widest"
                    numCopies={4}
                />
            </div>
        </section >
    );
};

export default AboutPage;

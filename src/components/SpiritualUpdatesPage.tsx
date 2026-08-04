import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, BookOpen, ChevronLeft, Calendar, ChevronRight, Download, ExternalLink, FileText, Globe, Image, MapPin, Maximize, Minus, Newspaper, Plus, Rss, Search, Tag, X } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import ScrollVelocity from './ScrollVelocity';
import FlipBookViewer from './FlipBookViewer';
import MagazineOpenAnimation from './MagazineOpenAnimation';
import PanchangViewer from './PanchangViewer';
import sriRajaRajeswariImg from '../assets/deities/sri-raja-rajeswari-exact.png?format=webp&quality=80';
import courtallomTempleImg from '../assets/shared/courtallam-temple-gopuram-and-peetham-campus.webp';
import annadanamSevaImg from '../assets/shared/annadanam-seva-peetham.jpg';
import mounaSwamiTapasImg from '../assets/guru-lineage/mouna-swami-tapas.jpg';
import nearbyWaterfallsImg from '../assets/shared/nearby-courtallam-waterfalls-and-sites.png?format=webp&quality=80';
import pathalingaCavesImg from '../assets/shared/pathalinga_caves.jpg';
import howToReachImg from '../assets/shared/how-to-reach.jpg';
import deitiesShrinesCardImg from '../assets/shared/deities-shrines-card.webp';
import peethadhipathiImg from '../assets/guru-lineage/peethadhipathi-updated.webp';
import waterfallImg from '../assets/spiritual-updates/waterfall-medicinal.jpg';
import meditationNatureImg from '../assets/spiritual-updates/meditation-nature.jpg';
import tamilTempleImg from '../assets/spiritual-updates/tamil-temple.jpg';
import sunsetMountainsImg from '../assets/spiritual-updates/sunset-mountains.jpg';
import lotusMeditationImg from '../assets/spiritual-updates/lotus-meditation.jpg';
import courtallamBestPlacesImg from '../assets/spiritual-updates/courtallam-best-places.jpg?format=webp&quality=80';
import courtallamMainFallsSpaImg from '../assets/spiritual-updates/courtallam-main-falls-spa.jpg';
import courtallamItineraryImg from '../assets/spiritual-updates/courtallam-itinerary.jpg';
import courtallamMonsoonDestinationsImg from '../assets/spiritual-updates/courtallam-monsoon-destinations.jpg';
import swamiCurrentImg from '../assets/guru-lineage/siddheswarananda-bharati-current.jpg';
import peethamHomamImg from '../assets/spiritual-updates/peetham-homam.jpg';
import sriSiddheswariDeviImg from '../assets/spiritual-updates/sri-siddheswari-devi-wiki.jpg';
import mounaSwamiThiruparankundramImg from '../assets/spiritual-updates/mouna-swami-thiruparankundram.jpg';
import hanumanJayantiFlyer from '../assets/spiritual-updates/hanuman-jayanti-flyer.jpg';
import narasimhaJayantiFlyer from '../assets/spiritual-updates/narasimha-jayanti-flyer.jpg';

interface SpiritualUpdatesPageProps {
  onBack?: () => void;
}

type Tab = 'updates' | 'magazines' | 'calendars' | 'flyers';

interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  category: string;
  image: string;
  readTime: string;
  content: string;
}

interface Magazine {
  id: number;
  title: string;
  description: string;
  issue: string;
  date: string;
  cover: string;
  pdfUrl: string;
}

interface CalendarItem {
  id: number;
  title: string;
  description: string;
  type: 'Panchang' | 'Festival' | 'Muhurtham' | 'Yearly';
  year: string;
  image: string;
  downloadUrl: string;
  language: string;
}

interface Flyer {
  id: number;
  title: string;
  subtitle: string;
  eventDate: string;
  description: string;
  image: string;
  type: 'Event' | 'Program' | 'Workshop' | 'Festival';
}

const BLOG_POSTS: BlogPost[] = [
  {
    id: 1,
    title: 'Best Places to Visit in Courtallam During Monsoon',
    excerpt: 'Discover the best places to visit in Courtallam during the monsoon season — from the famous Courtallam waterfalls to the serene Sri Siddheswari Peetham. A complete guide to spiritual destinations near Courtallam.',
    date: '2026-05-15',
    author: 'Peetham Editorial Team',
    category: 'Tourism',
    image: courtallamBestPlacesImg,
    readTime: '8 min read',
    content: `Courtallam, often called the "Spa of South India," transforms into a breathtaking paradise during the monsoon season. If you are searching for the best places to visit in Courtallam, you will find that this region offers an unmatched blend of natural beauty and spiritual tranquility.

## Best Time to Visit Courtallam

The monsoon months from June to September are ideal for experiencing Courtallam waterfalls at their fullest glory. The Western Ghats come alive with lush greenery, and the medicinal waterfalls flow with renewed vigor.

## Top Places to Visit in Courtallam

### 1. Main Falls (Peraruvi) [MAP:https://maps.app.goo.gl/xSKtka4Tc6PkzxcR7]
The main waterfall of Courtallam cascades from a height of over 100 feet into a natural pool. The water is believed to have medicinal properties due to the herbal plants it passes through on the hills.

### 2. Five Falls (Aintharuvi) [MAP:https://maps.app.goo.gl/YcPJVqsjvq9LMTHA6]
Located a short distance from the main falls, the Five Falls offers a more serene experience with five distinct streams of water cascading down the rocks.

### 3. Sri Siddheswari Peetham [MAP:https://maps.app.goo.gl/rQih6sQptrawdxBM9]
Nestled in the spiritual heart of Courtallam, Sri Siddheswari Peetham is a must-visit for those seeking spiritual places near Courtallam. The Peetham houses Sri Raja Rajeswari Devi and offers a peaceful meditation environment amidst the monsoon atmosphere.

### 4. Kutralanathar Temple [MAP:https://maps.app.goo.gl/idQvvUuin4MUKEhF8]
This ancient temple dedicated to Lord Shiva is one of the most important Courtallam temples. The temple's architecture reflects the region's rich cultural heritage.

### 5. Shenbaga Devi Temple [MAP:https://maps.app.goo.gl/zUJYknK9bpsoSyjj8]
Perched on a hilltop, this temple offers panoramic views of the surrounding Western Ghats and is particularly beautiful during the monsoon.

## Spiritual Retreat Near Courtallam Falls

After visiting the waterfalls, many travelers seek peaceful spiritual places for meditation and divine blessings. Sri Siddheswari Peetham provides the perfect setting for a spiritual retreat near Courtallam falls, with daily pujas, meditation sessions, and the serene presence of the Divine Mother.

## Nearby Attractions

- **Agasthiyar Falls** [MAP:https://maps.app.goo.gl/3ZnDf6YipiGVnMid6]: Named after the sage Agasthya, this waterfall has deep spiritual significance

## Travel Tips for Courtallam Monsoon Visit

- Carry rain gear and comfortable footwear
- Check waterfall timings before visiting
- Visit the Peetham for meditation and spiritual rejuvenation
- Try local herbal food available near the falls

Courtallam is truly a hidden gem in Tamil Nadu, offering both natural beauty and spiritual depth. Whether you are visiting the Courtallam waterfalls or seeking divine blessings at the Peetham, this monsoon destination will leave you refreshed and inspired.`,
  },
  {
    id: 2,
    title: 'Why Courtallam is Called the Spa of South India',
    excerpt: 'Courtallam is known as the Spa of South India for its medicinal waterfalls, spiritual healing traditions, and ancient temples. Explore why this monsoon destination offers the perfect wellness retreat.',
    date: '2026-05-10',
    author: 'Sri Siddheswarananda Bharati Swamy',
    category: 'Tourism',
    image: courtallamMainFallsSpaImg,
    readTime: '7 min read',
    content: `Courtallam has earned the well-deserved title "Spa of South India" for its unique combination of medicinal waterfalls, spiritual healing traditions, and serene natural environment. Nestled in the Western Ghats of Tamil Nadu, this monsoon destination offers visitors a holistic wellness experience that rejuvenates body, mind, and spirit.

## Why Courtallam is a Natural Spa

The Courtallam waterfalls are famous for their medicinal properties. The water flows through herbal plants and mineral-rich rocks, acquiring therapeutic qualities that are believed to cure various ailments. Taking a bath in these falls during the monsoon season is considered highly beneficial for health.

## Spiritual Healing at Sri Siddheswari Peetham

Beyond the physical healing of the waterfalls, Courtallam offers profound spiritual healing. Sri Siddheswari Peetham, located in the heart of this spiritual region known as Agasthya Kshethram, provides an ideal setting for yoga and meditation. The Peetham's serene atmosphere, combined with the gentle sound of distant waterfalls, creates the perfect environment for inner healing.

## Medicinal Waterfalls of Courtallam

The region is blessed with several waterfalls, each with its unique character:

- **Peraruvi (Main Falls)**: The most popular waterfall, ideal for bathing
- **Aintharuvi (Five Falls)**: A quieter spot for meditation and relaxation
- **Puli Aruvi**: Located amidst dense forest, offering complete solitude
- **Pazhaya Courtallam**: An ancient waterfall with historical significance

## Agasthya Kshethram and Spiritual Significance

Courtallam is considered a sacred land blessed by Sage Agasthya, one of the most revered sages of Sanatana Dharma. The sage is believed to have meditated in these hills, making the region an important spiritual destination.

## Wellness Activities in Courtallam

- **Waterfall Bath**: The primary attraction for health seekers
- **Meditation Retreats**: Available at Sri Siddheswari Peetham
- **Nature Walks**: Explore the lush Western Ghats
- **Herbal Food**: Local cuisine with medicinal ingredients
- **Temple Visits**: Experience the spiritual energy of ancient temples

## Best Time for a Wellness Visit

The monsoon season (June to September) is the ideal time to visit Courtallam for its wellness benefits. The waterfalls are at their peak, the air is fresh and clean, and the entire region is enveloped in a refreshing green blanket.

Courtallam truly lives up to its reputation as the Spa of South India, offering natural healing and spiritual rejuvenation in equal measure.`,
  },
  {
    id: 3,
    title: 'Hidden Spiritual Gems Near Courtallam Falls',
    excerpt: 'Discover hidden temples and spiritual places near Courtallam falls and Tenkasi. From the ancient Pathalinga Caves to the divine Sri Raja Rajeswari temple, explore the sacred side of Courtallam.',
    date: '2026-05-05',
    author: 'Swami Datteshwarananda Bharati',
    category: 'Philosophy',
    image: pathalingaCavesImg,
    readTime: '9 min read',
    content: `Beyond the famous Courtallam waterfalls lies a treasure trove of hidden spiritual gems waiting to be discovered. These lesser-known temples and sacred sites near Courtallam offer profound spiritual experiences away from the tourist crowds.

## Hidden Temples in Courtallam

### Sri Raja Rajeswari Devi Temple at Sri Siddheswari Peetham
One of the most powerful spiritual places near Courtallam, the Sri Siddheswari Peetham houses Sri Raja Rajeswari Devi along with several other deities including Paathala Pratyangira Devi, Naadi Ganapathi, and the sacred Sri Chakra Maha Meru. The Peetham follows the ancient Sri Vidya tradition of Devi worship.

### Pathalinga Caves
These ancient caves, located in the hills around Courtallam, are associated with Sage Pathalinga and offer a powerful meditation atmosphere. The caves are surrounded by dense forest and provide complete solitude for spiritual seekers.

### Shenbaga Devi Temple
Perched on a hilltop, this temple is dedicated to the goddess Shenbaga (a form of Devi) and offers stunning views of the surrounding Western Ghats. The temple is particularly serene during the monsoon season.

## Spiritual Places Near Tenkasi

The region around Tenkasi, just 30 kilometers from Courtallam, is dotted with important temples:

- **Kasi Viswanathar Temple, Tenkasi**: An ancient Shiva temple with beautiful architecture
- **Kutralanathar Temple**: The main temple of Courtallam, dedicated to Lord Shiva
- **Agasthiyar Temple**: Dedicated to Sage Agasthya, located near Papanasam

## Sri Vidya and Sri Chakra Worship

What makes Sri Siddheswari Peetham unique is its emphasis on Sri Vidya and Sri Chakra Maha Meru worship. The Peetham is one of the few places in Tamil Nadu where this esoteric tradition is practiced and taught. Devotees visit to participate in Sri Chakra puja and receive blessings from Sri Raja Rajeswari Devi.

## Naadi Ganapathi and Pratyangira Devi

Two unique deities at the Peetham deserve special mention:
- **Naadi Ganapathi**: A form of Lord Ganesha associated with intuitive wisdom
- **Paathala Pratyangira Devi**: A powerful form of the Divine Mother worshipped for protection

## Planning Your Spiritual Visit

To explore these hidden spiritual gems, plan at least two days in Courtallam. Start with a morning visit to the waterfalls, spend the afternoon at Sri Siddheswari Peetham, and explore the caves and hill temples the next day. The monsoon season enhances the spiritual atmosphere of these sacred places.`,
  },
  {
    id: 4,
    title: 'Why Monsoon is the Best Time to Visit Sri Siddheswari Peetham',
    excerpt: 'The monsoon season transforms Courtallam into a divine paradise. Discover why June to September is the ideal time for a spiritual retreat at Sri Siddheswari Peetham, amidst the beauty of Courtallam waterfalls.',
    date: '2026-04-28',
    author: 'Peetham Editorial Team',
    category: 'Tourism',
    image: swamiCurrentImg,
    readTime: '7 min read',
    content: `The monsoon season, from June to September, is widely regarded as the best time to visit Sri Siddheswari Peetham and experience the full glory of Courtallam. Here is why a monsoon temple visit to Courtallam is an experience like no other.

## The Monsoon Atmosphere

When the monsoon arrives in Courtallam, the entire region transforms. The Western Ghats are carpeted in lush green, waterfalls cascade with full force, and the air becomes cool and refreshing. This natural setting creates the perfect atmosphere for spiritual practice and meditation.

## Medicinal Benefits of Monsoon Courtallam

The Courtallam waterfalls are believed to have enhanced medicinal properties during the monsoon season. The water carries herbal essences from the mountain plants, making it ideal for therapeutic baths. Many visitors combine their spiritual retreat at the Peetham with a healing bath at the falls.

## Spiritual Activities at the Peetham

During the monsoon season, the Peetham conducts special pujas and spiritual programs:

- **Daily Abhishekam**: Special rituals for Sri Raja Rajeswari Devi
- **Sri Chakra Puja**: Ancient Devi worship ceremonies
- **Meditation Sessions**: Guided meditation in the serene temple atmosphere
- **Vedic Chanting**: Experience the power of ancient mantras

## Rainy Season Travel to Courtallam

Traveling to Courtallam during the rainy season requires some planning but is well worth the effort:

- **Accessibility**: Courtallam is well-connected by road from Tenkasi and Tirunelveli
- **Accommodation**: The Peetham welcomes devotees for visits and darshan
- **What to Bring**: Umbrella, comfortable clothing, and a spiritual mindset

## Spiritual Monsoon Retreat Experience

A visit to Sri Siddheswari Peetham during the monsoon offers a unique combination of natural beauty and spiritual depth. The sound of rain, the fragrance of wet earth, and the peaceful temple atmosphere create an ideal environment for inner transformation.

The Peetham, located in the spiritually significant Agasthya Kshethram, has been a beacon of Sanatana Dharma for generations. A monsoon visit allows you to experience this sacred place at its most beautiful and spiritually potent time.`,
  },
  {
    id: 5,
    title: '1 Day Spiritual Itinerary in Courtallam: Waterfalls, Temples & Meditation',
    excerpt: 'Plan the perfect one day trip to Courtallam with this spiritual itinerary. Visit Courtallam waterfalls, the ancient Kutralanathar Temple, and meditate at Sri Siddheswari Peetham.',
    date: '2026-04-20',
    author: 'Peetham Editorial Team',
    category: 'Tourism',
    image: courtallamItineraryImg,
    readTime: '6 min read',
    content: `Planning a one day trip to Courtallam? This spiritual itinerary will help you experience the best of Courtallam tourism, from the famous waterfalls to the sacred temples and meditation centers.

## Morning: Waterfall Bath and Temple Visit

**6:00 AM - 8:00 AM: Arrival and Waterfall Bath**
Arrive early in Courtallam and head to the Main Falls (Peraruvi) for a refreshing bath in the medicinal waters. The morning light filtering through the trees creates a magical atmosphere.

**8:00 AM - 9:30 AM: Kutralanathar Temple**
Visit the historic Kutralanathar Temple, one of the most important Courtallam temples. The temple is dedicated to Lord Shiva and features beautiful architecture.

## Mid-Morning: Meditation at Sri Siddheswari Peetham

**10:00 AM - 12:00 PM: Sri Siddheswari Peetham**
Head to Sri Siddheswari Peetham for darshan of Sri Raja Rajeswari Devi. Participate in the morning puja and spend time in meditation in the peaceful temple surroundings. The Peetham is a highlight of any temple tour in Courtallam.

## Lunch

**12:00 PM - 1:30 PM: Herbal Food**
Enjoy traditional South Indian cuisine at a local restaurant. Courtallam is known for its herbal food prepared with locally sourced ingredients.

## Afternoon: Explore Hidden Gems

**2:00 PM - 3:30 PM: Five Falls (Aintharuvi)**
Visit the Five Falls for a quieter waterfall experience. The five distinct streams create a beautiful natural setting.

**4:00 PM - 5:00 PM: Shenbaga Devi Temple**
Take a short hike to this hilltop temple for panoramic views of the Western Ghats.

## Evening: Spiritual Conclusion

**5:30 PM - 6:30 PM: Evening Deeparadhana**
Return to Sri Siddheswari Peetham for the evening Deeparadhana (lamp offering). The sight of lamps being waved before the deity is a deeply moving spiritual experience.

**7:00 PM: Departure**
Conclude your Courtallam trip with a heart full of divine blessings and peaceful memories.

This itinerary offers a perfect blend of Courtallam tourism, spiritual experiences, and natural beauty, making your one day trip to Courtallam truly unforgettable.`,
  },
  {
    id: 6,
    title: 'Best Monsoon Destinations in South India for Spiritual Retreat',
    excerpt: 'Looking for a monsoon spiritual retreat in India? Explore the best destinations including Courtallam, where you can combine waterfall bathing with meditation and Devi worship at Sri Siddheswari Peetham.',
    date: '2026-04-12',
    author: 'Sri Siddheswarananda Bharati Swamy',
    category: 'Tourism',
    image: courtallamMonsoonDestinationsImg,
    readTime: '10 min read',
    content: `The monsoon season in South India transforms the landscape into a lush green paradise, making it the perfect time for a spiritual retreat. Among the best monsoon destinations in South India, Courtallam stands out for its unique combination of medicinal waterfalls, ancient temples, and spiritual traditions.

## Why Choose Courtallam for a Monsoon Spiritual Retreat

Courtallam, nestled in the Western Ghats, offers a unique spiritual experience during the monsoon. The region, known as Agasthya Kshethram, has been a center of spiritual activity for centuries. Sri Siddheswari Peetham, with its serene atmosphere and powerful deities, provides the perfect setting for a monsoon meditation retreat.

## Top Monsoon Spiritual Destinations in South India

### 1. Courtallam, Tamil Nadu
- **Best for**: Temple visits, waterfall meditation, Devi worship
- **Key attraction**: Sri Siddheswari Peetham, Courtallam waterfalls
- **Ideal time**: June to September

### 2. Agasthyarkoodam, Kerala
- **Best for**: Trekking, nature meditation
- **Key attraction**: The peak associated with Sage Agasthya

### 3. Tiruvannamalai, Tamil Nadu
- **Best for**: Meditation, spiritual retreats
- **Key attraction**: Arunachaleswara Temple, Ramana Ashram

### 4. Rishikesh, North India
- **Best for**: Yoga, meditation, Ganga aarti

### 5. Coorg, Karnataka
- **Best for**: Nature retreats, coffee plantation stays

## Courtallam: A Peaceful Monsoon Meditation Destination

What makes Courtallam special is its accessibility and the presence of Sri Siddheswari Peetham, which welcomes spiritual seekers throughout the monsoon season. The Peetham offers:

- Daily pujas and abhishekams
- Sri Chakra worship ceremonies
- Peaceful meditation spaces
- Spiritual guidance from experienced teachers

## Why Choose a Monsoon Temple Visit

The monsoon season adds a unique dimension to temple visits. The cool weather, the sound of rain, and the fresh atmosphere enhance the spiritual experience. The Courtallam waterfalls, flowing at their peak during monsoon, provide a natural setting for contemplation and inner healing.

For those seeking a monsoon spiritual retreat in India, Courtallam and Sri Siddheswari Peetham offer an experience that nurtures both the soul and the body.`,
  },
  {
    id: 7,
    title: 'Top Devi Temples to Visit During Navaratri in Tamil Nadu',
    excerpt: 'Discover the most powerful Devi temples in Tamil Nadu for Navaratri. From Sri Raja Rajeswari Devi at Courtallam to the famous Meenakshi Temple, explore the best places for Sri Vidya worship.',
    date: '2026-04-05',
    author: 'Swami Datteshwarananda Bharati',
    category: 'Festivals',
    image: sriRajaRajeswariImg,
    readTime: '8 min read',
    content: `Navaratri, the nine-night festival dedicated to the Divine Mother, is the most auspicious time to visit Devi temples in Tamil Nadu. The state is home to some of the most powerful Shakti temples in India, each with its unique tradition and spiritual significance.

## Sri Raja Rajeswari Devi at Sri Siddheswari Peetham, Courtallam

The presiding deity of Sri Siddheswari Peetham is Sri Raja Rajeswari Devi, the supreme goddess of the Sri Vidya tradition. During Navaratri, the Peetham conducts elaborate celebrations with:

- **Daily Alankarams**: The goddess is adorned in different forms each day
- **Sri Chakra Puja**: Special worship of the Sri Chakra Maha Meru
- **Lalita Parayanam**: Recitation of the Lalita Sahasranamam
- **Homas**: Sacred fire ceremonies for divine blessings
- **Garuda Seva**: The spectacular finale of the celebrations

## Other Important Devi Temples in Tamil Nadu

### Meenakshi Temple, Madurai
One of the most famous Devi temples in Tamil Nadu, dedicated to Goddess Meenakshi. The Navaratri celebrations here are grand and attract thousands of devotees.

### Akilandeswari Temple, Thiruvanaikaval
An ancient temple dedicated to Goddess Akilandeswari, one of the 51 Shakti Peethas.

### Kamakshi Temple, Kanchipuram
Dedicated to Goddess Kamakshi, this temple is a major center for Sri Vidya worship.

### Sri Vidya Tradition at Courtallam

What makes Sri Siddheswari Peetham unique is its emphasis on the Sri Vidya tradition, an esoteric system of Devi worship centered on the Sri Chakra. The Peetham is one of the few places where this tradition is preserved and practiced authentically.

## Visiting During Navaratri

If you are planning Navaratri temple visits in Tamil Nadu, include Sri Siddheswari Peetham in your itinerary. The combination of the powerful Sri Raja Rajeswari Devi, the sacred Sri Chakra worship, and the serene Courtallam atmosphere makes for an unforgettable spiritual experience.`,
  },
  {
    id: 8,
    title: 'Powerful Homams and Pujas at Sri Siddheswari Peetham',
    excerpt: 'Sri Siddheswari Peetham performs powerful homams including Pratyangira Homam, Ganapathi Homam, and Rahu Kala Pooja. Discover the benefits of these sacred fire rituals and how they can transform your life.',
    date: '2026-03-25',
    author: 'Sri Siddheswarananda Bharati Swamy',
    category: 'Spirituality',
    image: peethamHomamImg,
    readTime: '7 min read',
    content: `Homams, or sacred fire rituals, are among the most powerful spiritual practices in Sanatana Dharma. Sri Siddheswari Peetham performs several specialized homams that attract devotees seeking spiritual solutions and divine blessings.

## Pratyangira Homam

One of the most powerful homams performed at the Peetham, the Pratyangira Homam is dedicated to Goddess Pratyangira Devi, a fierce form of the Divine Mother. This homam is particularly recommended for:

- Protection from negative energies
- Overcoming obstacles
- Removing planetary afflictions
- Spiritual protection

The Pratyangira Homam is performed during Amavasya (New Moon) days with special rituals and offerings.

## Ganapathi Homam

Lord Ganesha, the remover of obstacles, is worshipped through the Ganapathi Homam. This homam is performed for:

- Success in new ventures
- Removal of obstacles
- Academic and professional success
- Auspicious beginnings

## Rahu Kala Pooja

The Peetham conducts special Rahu Kala Poojas that are unique to its tradition. Rahu Kala is considered an inauspicious period in Vedic astrology, but the poojas performed during this time are believed to mitigate negative influences.

## Sri Chakra Maha Meru Puja

The worship of the Sri Chakra Maha Meru at Sri Siddheswari Peetham is a profound spiritual practice. This three-dimensional representation of the Sri Chakra is worshipped with elaborate rituals that activate its spiritual energy.

## Benefits of Participating in Homams

Devotees who participate in these homams at the Peetham report:

- Peace of mind and reduced stress
- Removal of obstacles in personal and professional life
- Improved spiritual awareness
- Protection from negative influences
- Blessings of the Divine Mother

## How to Participate

Devotees can participate in these homams by visiting the Peetham on the specified dates. The Peetham also allows devotees to sponsor homams for specific purposes. Contact the Peetham for the schedule of upcoming homams and pujas.`,
  },
  {
    id: 9,
    title: 'Ancient Devi Worship Traditions at Sri Siddheswari Peetham',
    excerpt: 'Explore the ancient Devi worship traditions preserved at Sri Siddheswari Peetham in Courtallam. From Sri Vidya to Sri Chakra Maha Meru, discover the living heritage of the Divine Mother.',
    date: '2026-03-15',
    author: 'Swami Datteshwarananda Bharati',
    category: 'Philosophy',
    image: sriSiddheswariDeviImg,
    readTime: '8 min read',
    content: `Sri Siddheswari Peetham in Courtallam is a living repository of ancient Devi worship traditions that have been preserved and practiced for generations. The Peetham's emphasis on Sri Vidya, Sri Chakra worship, and the adoration of Sri Raja Rajeswari Devi makes it a unique spiritual destination in Tamil Nadu.

## The Sri Vidya Tradition

Sri Vidya is one of the most profound and esoteric traditions of Devi worship in Sanatana Dharma. It centers on the worship of the Divine Mother as the supreme cosmic energy (Shakti) and uses the Sri Chakra as its primary tool for meditation and worship. At Sri Siddheswari Peetham, this tradition is kept alive through daily rituals, special pujas, and spiritual instruction.

## Sri Raja Rajeswari Devi: The Supreme Goddess

The presiding deity of the Peetham is Sri Raja Rajeswari Devi, the queen of all goddesses in the Sri Vidya tradition. She represents the complete manifestation of divine feminine energy. Devotees visit from far and wide to seek Her blessings for spiritual growth, prosperity, and protection.

## Sri Chakra Maha Meru Worship

One of the most sacred objects at the Peetham is the Sri Chakra Maha Meru, a three-dimensional representation of the Sri Chakra. This powerful yantra is worshipped with elaborate rituals that activate its spiritual energy. The worship of the Maha Meru is believed to bring immense spiritual benefits to devotees.

## Other Deities at the Peetham

- **Paathala Pratyangira Devi**: Worshipped for protection and removal of obstacles
- **Naadi Ganapathi**: A unique form of Lord Ganesha
- **Kala Bhairava**: The guardian deity of the Peetham
- **Navagrahas**: The nine planets worshipped for astrological benefits

## Daily Worship Practices

The Peetham follows a strict daily schedule of worship:
- **Suprabhatam**: Early morning awakening of the deity
- **Abhishekam**: Ritual bathing of the deities
- **Archana**: Offering of flowers with mantras
- **Maha Nivedana**: Grand food offering
- **Deeparadhana**: Evening lamp offering

## Preserving Ancient Traditions

In a rapidly changing world, Sri Siddheswari Peetham stands as a guardian of ancient spiritual traditions. The Peetham continues to perform rituals exactly as prescribed in the scriptures, maintaining the purity and power of these practices for future generations.`,
  },
  {
    id: 10,
    title: 'Mouna: The Path of Sacred Silence',
    excerpt: 'In a world of constant noise, the practice of Mouna (silence) offers a transformative path to inner stillness. Learn how the Peetham\'s founder attained liberation through the vow of silence.',
    date: '2026-03-01',
    author: 'Swami Datteshwarananda Bharati',
    category: 'Spirituality',
    image: mounaSwamiThiruparankundramImg,
    readTime: '6 min read',
    content: `Mouna, or sacred silence, is one of the most powerful spiritual practices in Sanatana Dharma. In a world filled with constant noise and distraction, the practice of silence offers a direct path to inner stillness and self-realization. Sri Siddheswari Peetham has a deep connection with this ancient practice through its founder, Sri Mouna Swami.

## The Power of Silence

Silence is not merely the absence of sound — it is a positive state of being where the mind becomes still and the inner self can be experienced. The practice of Mouna helps in:

- Reducing mental chatter
- Deepening meditation
- Developing inner awareness
- Conserving spiritual energy
- Experiencing peace beyond words

## Sri Mouna Swami: The Silent Saint

The founder of Sri Siddheswari Peetham, Sri Mouna Swami, took a vow of silence and attained liberation through this powerful practice. His life demonstrates that silence is not a retreat from the world but a profound spiritual discipline that leads to the highest realization.

## Practicing Mouna at Courtallam

The serene atmosphere of Courtallam, with its gentle waterfalls and peaceful temples, provides an ideal setting for practicing Mouna. Sri Siddheswari Peetham offers guidance for those interested in exploring the path of sacred silence.

## Mouna Retreat at the Peetham

The Peetham conducts periodic Mouna retreats where participants practice silence under the guidance of experienced teachers. These retreats include:

- Guided silent meditation sessions
- Walking meditation by the Courtallam waterfalls
- Teachings on the philosophy of silence
- Group silence practice

## Incorporating Silence into Daily Life

You do not need to go to a retreat to benefit from Mouna. Start with a few minutes of silence each day, gradually increasing the duration. The Courtallam environment, with its natural tranquility, makes it easier to experience the profound benefits of sacred silence.`,
  },
  {
    id: 11,
    title: 'Annadanam: The Highest Form of Charity',
    excerpt: 'Sri Siddheswari Peetham serves free meals daily through the Raja Rajeswari Annadaana Samaajam. Discover the spiritual significance of feeding the hungry as a sacred offering to the Divine Mother.',
    date: '2026-02-15',
    author: 'Peetham Editorial Team',
    category: 'Seva',
    image: annadanamSevaImg,
    readTime: '5 min read',
    content: `Annadanam, the offering of food, is considered the highest form of charity in Sanatana Dharma. Sri Siddheswari Peetham runs the Raja Rajeswari Annadaana Samaajam, which serves free meals to all visitors daily, embodying the principle that feeding the hungry is serving the Divine.

## The Spiritual Significance of Annadanam

In the Hindu tradition, food is considered sacred — a manifestation of the Divine Mother. Offering food to others is therefore considered a direct offering to the goddess. The scriptures declare that Annadanam is superior to all other forms of charity because it sustains life itself.

## Raja Rajeswari Annadaana Samaajam

Named after the presiding deity of the Peetham, this food service program has been running for years, serving thousands of meals to devotees, pilgrims, and visitors. The kitchen operates with the utmost attention to purity and quality, preparing meals in a sanctified environment.

## Who Benefits from Annadanam

- Pilgrims visiting Courtallam waterfalls and temples
- Devotees attending pujas and homams at the Peetham
- Local community members in need
- Students of the Veda Patashala

## How You Can Participate

Devotees can support the Annadanam program by:

- Making a donation specifically for Annadanam
- Sponsoring meals on special occasions
- Volunteering in the kitchen
- Contributing ingredients for meal preparation

## The Blessings of Annadanam

Those who participate in Annadanam, whether by giving or receiving, are blessed with:

- Accumulation of spiritual merit (punya)
- Removal of obstacles
- Prosperity and abundance
- Peace of mind
- Divine blessings of Sri Raja Rajeswari Devi

The Annadanam program at Sri Siddheswari Peetham is a living example of the ancient tradition of selfless service, demonstrating that true spirituality is expressed through compassion and generosity.`,
  },
  {
    id: 12,
    title: 'The Teachings of Sri Siddheswarananda Bharati: Meditation and Self-Inquiry',
    excerpt: 'A compilation of key teachings from the current Peethadhipathi on meditation, self-inquiry, and living a life of dharma in the modern world, amidst the spiritual atmosphere of Courtallam.',
    date: '2026-01-20',
    author: 'Sri Siddheswarananda Bharati Swamy',
    category: 'Swamiji',
    image: peethadhipathiImg,
    readTime: '10 min read',
    content: `Sri Siddheswarananda Bharati Swamy, the current Peethadhipathi of Sri Siddheswari Peetham, offers profound spiritual guidance for seekers navigating the challenges of modern life. His teachings blend the ancient wisdom of Sanatana Dharma with practical advice for daily living.

## On Meditation

"Meditation is not about achieving something — it is about discovering what you already are. In the silence of your own being, you will find the peace that the world cannot give."

Sri Swamiji teaches that meditation should be a natural part of daily life, not just a practice reserved for retreats. He recommends starting with simple breath awareness and gradually deepening the practice.

## On Self-Inquiry

The Peethadhipathi emphasizes the importance of self-inquiry (atma vichara) as the path to self-realization. He encourages seekers to ask:

- Who am I?
- What is the nature of reality?
- What is the purpose of life?

## On Dharma in Modern Life

Living a life of dharma (righteousness) in the modern world requires balance and discrimination. Sri Swamiji teaches that:

- Spiritual practice should be integrated with daily responsibilities
- Honesty and integrity are the foundations of spiritual life
- Service to others is an essential part of spiritual growth
- Regular practice, even if brief, is better than sporadic intense practice

## On the Guru-Shishya Tradition

"The Guru is not a teacher who gives information — the Guru is a living embodiment of the truth that you seek. The relationship between Guru and disciple is a sacred transmission that awakens the disciple's own inner wisdom."

## Visiting the Peetham for Guidance

Sri Siddheswarananda Bharati Swamy welcomes sincere seekers to the Peetham in Courtallam for personal guidance. The serene atmosphere of the Peetham, combined with the Swamiji's wisdom, provides an ideal setting for spiritual growth and transformation.

## Key Teachings at a Glance

- Meditate daily, even if for a few minutes
- Practice selfless service without attachment
- Cultivate discrimination between the permanent and the temporary
- Seek the company of the wise (satsang)
- Remember the Divine in all activities
- Maintain silence regularly

The teachings of Sri Siddheswarananda Bharati Swamy offer a practical path to spiritual fulfillment amidst the challenges of contemporary life, making the ancient wisdom of Sanatana Dharma accessible to all.`,
  },
];

const MAGAZINES: Magazine[] = [
  {
    id: 1,
    title: 'Sri Vidya Deepika',
    description: 'A comprehensive quarterly magazine exploring Sri Vidya philosophy, rituals, and the teachings of the Guru Parampara. Features articles on Devi upasana, mantra shastra, and spiritual practice.',
    issue: 'Vol. 12, Issue 1',
    date: 'January 2026',
    cover: sriRajaRajeswariImg,
    pdfUrl: '#',
  },
  {
    id: 2,
    title: 'Mouna Sandesham',
    description: 'The Peetham\'s flagship spiritual journal dedicated to the path of silence (Mouna), featuring discourses by Swamiji, devotee experiences, and Vedic wisdom articles.',
    issue: 'Vol. 8, Issue 4',
    date: 'October 2025',
    cover: courtallomTempleImg,
    pdfUrl: '#',
  },
  {
    id: 3,
    title: 'Dharma Prakasha',
    description: 'A biannual publication focusing on Sanatana Dharma, its relevance in contemporary life, and the Peetham\'s charitable activities including Annadanam, Go Seva, and Vedic education.',
    issue: 'Vol. 5, Issue 2',
    date: 'July 2025',
    cover: annadanamSevaImg,
    pdfUrl: '#',
  },
  {
    id: 4,
    title: 'Agasthya Tarangini',
    description: 'Named after the sacred Agasthya Kshethram (Courtallam), this magazine covers the spiritual heritage of the region, including articles on the sage Agasthya, Courtallam waterfalls, temple traditions, and local lore. An essential read for visitors exploring places to visit in Courtallam.',
    issue: 'Vol. 3, Issue 1',
    date: 'March 2025',
    cover: courtallomTempleImg,
    pdfUrl: '#',
  },
  {
    id: 5,
    title: 'Sri Chakra Upasana',
    description: 'An in-depth exploration of Sri Chakra worship, its geometric symbolism, and the esoteric practices associated with the worship of the Divine Mother in Her highest form.',
    issue: 'Vol. 11, Issue 3',
    date: 'October 2025',
    cover: sriRajaRajeswariImg,
    pdfUrl: '#',
  },
  {
    id: 6,
    title: 'Annadaana Mahima',
    description: 'A special issue dedicated to the glory of food charity (Annadaana), featuring stories from the Peetham\'s daily meal service, recipes of sacred prasadam, and the scriptural basis for this great seva.',
    issue: 'Vol. 11, Issue 2',
    date: 'July 2025',
    cover: annadanamSevaImg,
    pdfUrl: '#',
  },
  {
    id: 7,
    title: 'Guru Tattva',
    description: 'Exploring the principle of the Guru in spiritual life. This issue features discourses on guru bhakti, the Guru-Shishya parampara, and the lives of the great masters of the Peetham lineage.',
    issue: 'Vol. 11, Issue 1',
    date: 'April 2025',
    cover: mounaSwamiTapasImg,
    pdfUrl: '#',
  },
  {
    id: 8,
    title: 'Veda Rahasya',
    description: 'Unveiling the secrets of the Vedas — their structure, chanting traditions, and the profound spiritual truths hidden within the ancient hymns preserved by the rishis.',
    issue: 'Vol. 10, Issue 4',
    date: 'January 2025',
    cover: courtallomTempleImg,
    pdfUrl: '#',
  },
  {
    id: 9,
    title: 'Kumbhabhishekam Souvenir',
    description: 'A commemorative volume celebrating the recent Kumbhabhishekam of Sri Siddheswari Peetham temple, featuring photos, articles, and the spiritual significance of temple consecration.',
    issue: 'Special Edition',
    date: 'December 2024',
    cover: courtallomTempleImg,
    pdfUrl: '#',
  },
  {
    id: 10,
    title: 'Bhakti Sudha',
    description: 'A journal of devotional experiences, poems, and articles contributed by devotees of Sri Siddheswari Peetham from around the world. A testament to the power of faith and devotion.',
    issue: 'Vol. 10, Issue 3',
    date: 'October 2024',
    cover: sriRajaRajeswariImg,
    pdfUrl: '#',
  },
  {
    id: 11,
    title: 'Cosmic Puja',
    description: 'A detailed guide to the Panchayatana Puja and the worship of the five primary deities of Sanatana Dharma as practiced at Sri Siddheswari Peetham, with mantra transliterations.',
    issue: 'Vol. 10, Issue 2',
    date: 'July 2024',
    cover: courtallomTempleImg,
    pdfUrl: '#',
  },
  {
    id: 12,
    title: 'Mantra Shastra',
    description: 'An authoritative publication on the science of mantras — their origin, proper pronunciation, effects on consciousness, and the role of mantra diksha in spiritual evolution.',
    issue: 'Vol. 10, Issue 1',
    date: 'April 2024',
    cover: annadanamSevaImg,
    pdfUrl: '#',
  },
];

const CALENDARS: CalendarItem[] = [
  {
    id: 1,
    title: 'Panchang 2026-27',
    description: 'Complete Hindu calendar with tithi, nakshatra, yoga, and karana details for daily reference. Includes auspicious timings for puja and homam.',
    type: 'Panchang',
    year: '2026-27',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English & Telugu',
  },
  {
    id: 2,
    title: 'Festival Calendar 2026',
    description: 'All major Hindu festivals, vratas, and auspicious days for 2026 with detailed timings and significance. Includes Peetham-specific celebration dates.',
    type: 'Festival',
    year: '2026',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English',
  },
  {
    id: 3,
    title: 'Muhurtham Dates 2026',
    description: 'Auspicious dates for weddings, griha pravesham, upanayanam, and other important ceremonies. Carefully calculated per Vedic astrology principles.',
    type: 'Muhurtham',
    year: '2026',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English & Telugu',
  },
  {
    id: 4,
    title: 'Ekadashi & Pradosham Calendar',
    description: 'Complete list of Ekadashi and Pradosham dates with breaking times (Parana) and special rituals observed at the Peetham on these sacred days.',
    type: 'Yearly',
    year: '2026',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English',
  },
  {
    id: 5,
    title: 'Rahu Kalam & Yamagandam Timings',
    description: 'Daily inauspicious time periods for 2026 with precise calculations. Essential for planning important events, travel, and new beginnings according to Vedic astrology.',
    type: 'Panchang',
    year: '2026',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English',
  },
  {
    id: 6,
    title: 'Amavasya & Pournami Calendar',
    description: 'Complete list of New Moon and Full Moon days with their spiritual significance, recommended rituals, and the special pujas conducted at the Peetham on these sacred days.',
    type: 'Festival',
    year: '2026',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English & Telugu',
  },
  {
    id: 7,
    title: 'Daily Puja Timings',
    description: 'Detailed schedule of daily puja timings at Sri Siddheswari Peetham including Suprabhatam, Abhishekam, Archana, Maha Nivedana, and Deeparadhana with seasonal variations.',
    type: 'Yearly',
    year: '2026',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English',
  },
  {
    id: 8,
    title: 'Sankranti & Grahana Calendar',
    description: 'Astronomically significant days including solar and lunar eclipses, Sankranti (solar ingress) dates, and their spiritual significance for fasting, charity, and meditation practices.',
    type: 'Panchang',
    year: '2026',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English',
  },
  {
    id: 9,
    title: 'Navaratri Celebrations 2026',
    description: 'Detailed day-by-day schedule of the nine-night Navaratri Brahmotsavam with alankarams, homam timings, cultural programs, and the grand Garuda Seva on the final day.',
    type: 'Festival',
    year: '2026',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English & Telugu',
  },
  {
    id: 10,
    title: 'Vratas & Upavasas 2027',
    description: 'A comprehensive guide to all fasting days, vratas, and sacred observances for the coming year with their procedural guidelines and the spiritual benefits of each observance.',
    type: 'Festival',
    year: '2027',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English',
  },
  {
    id: 11,
    title: 'Muhurtham Dates 2027',
    description: 'Auspicious wedding dates, griha pravesham, upanayanam, and other ceremonial opportunities for 2027, calculated according to traditional Vedic astrological principles.',
    type: 'Muhurtham',
    year: '2027',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English & Telugu',
  },
  {
    id: 12,
    title: 'Panchang 2027-28',
    description: 'The complete Hindu almanac for the coming year with tithi, nakshatra, yoga, karana, and all panchanga elements for daily reference and ritual planning.',
    type: 'Panchang',
    year: '2027-28',
    image: courtallomTempleImg,
    downloadUrl: '#',
    language: 'English & Telugu',
  },
];

const FLYERS: Flyer[] = [
  {
    id: 1,
    title: 'Navaratri Brahmotsavam 2026',
    subtitle: 'Nine Nights of Divine Grace',
    eventDate: 'October 12-20, 2026',
    description: 'Grand celebrations with daily alankarams, Vedic homas, cultural programs, and the spectacular Garuda Seva. All are welcome to participate.',
    image: courtallomTempleImg,
    type: 'Festival',
  },
  {
    id: 2,
    title: 'Vedic Homa Workshop',
    subtitle: 'Learn the Science of Sacred Fire Rituals',
    eventDate: 'August 15-16, 2026',
    description: 'A two-day intensive workshop on Vedic homa procedures, mantra chanting, and the spiritual significance of Agni. Conducted by trained priests of the Peetham.',
    image: annadanamSevaImg,
    type: 'Workshop',
  },
  {
    id: 3,
    title: 'Guru Purnima Celebrations',
    subtitle: 'Honoring the Sacred Teacher',
    eventDate: 'July 29, 2026',
    description: 'Special abhishekam, Guru puja, and spiritual discourses by Sri Siddheswarananda Bharati Swamy on the auspicious occasion of Guru Purnima.',
    image: courtallomTempleImg,
    type: 'Event',
  },
  {
    id: 4,
    title: 'Vedic Chanting Intensive',
    subtitle: 'Weekend Retreat at Courtallam',
    eventDate: 'June 5-7, 2026',
    description: 'Immerse yourself in the sacred vibrations of Vedic mantras. Learn proper pronunciation, rhythm, and the meditative aspects of Vedic chanting.',
    image: courtallomTempleImg,
    type: 'Workshop',
  },
  {
    id: 5,
    title: 'Sri Rama Navami',
    subtitle: 'Celebrating the Birth of Lord Rama',
    eventDate: 'March 16, 2027',
    description: 'Sitarama Kalyanam (celestial wedding ceremony), special pujas, and distribution of Panakam. Join us in celebrating the birth of Maryada Purushottama.',
    image: courtallomTempleImg,
    type: 'Festival',
  },
  {
    id: 6,
    title: 'Mouna Retreat: The Sound of Silence',
    subtitle: 'A Three-Day Silent Meditation Retreat',
    eventDate: 'May 22-24, 2026',
    description: 'Guided silent meditation sessions, walking meditation by the famous Courtallam waterfalls, and teachings on the practice of Mouna by experienced guides. The perfect monsoon spiritual retreat in Tamil Nadu.',
    image: courtallomTempleImg,
    type: 'Program',
  },
  {
    id: 7,
    title: 'Deepotsavam: Festival of Lights',
    subtitle: 'Grand Diwali Celebrations at the Peetham',
    eventDate: 'October 30, 2026',
    description: 'Join us for a spectacular Deepotsavam with thousands of oil lamps, special abhishekam, fireworks, and distribution of sweets. Experience the victory of light over darkness.',
    image: courtallomTempleImg,
    type: 'Festival',
  },
  {
    id: 8,
    title: 'Sankalpa & Resolutions Workshop',
    subtitle: 'Setting Intentions for the New Year',
    eventDate: 'January 1-2, 2027',
    description: 'A two-day workshop on the power of Sankalpa (sacred resolve). Learn how to set aligned intentions, perform sankalpa puja, and begin the new year with spiritual clarity.',
    image: annadanamSevaImg,
    type: 'Workshop',
  },
  {
    id: 9,
    title: 'Rudra Ekadashi Abhishekam',
    subtitle: 'Special Lord Shiva Worship',
    eventDate: 'December 13, 2026',
    description: 'Participate in the powerful Rudra Ekadashi Abhishekam with Laghu Rudram chanting, kumkumarchana, and offering of bilva leaves to Lord Shiva for peace and prosperity.',
    image: courtallomTempleImg,
    type: 'Event',
  },
  {
    id: 10,
    title: 'Bhajan Sandhya',
    subtitle: 'Evening of Devotional Music',
    eventDate: 'Every Saturday, 6 PM',
    description: 'Weekly bhajan singing session at the Peetham temple hall. Join devotees in melodious kirtans, bhajans, and devotional songs led by experienced musicians.',
    image: annadanamSevaImg,
    type: 'Program',
  },
  {
    id: 11,
    title: 'Sanskrit for Beginners',
    subtitle: 'Learn the Language of the Gods',
    eventDate: 'January 10 - March 28, 2027',
    description: 'A 12-week introductory Sanskrit course covering Devanagari script, basic grammar, common mantras, and simple conversational Sanskrit. Open to all age groups.',
    image: courtallomTempleImg,
    type: 'Workshop',
  },
  {
    id: 12,
    title: 'Maha Sivaratri All-Night Vigil',
    subtitle: 'Jagaran & Abhishekam Through the Night',
    eventDate: 'February 15, 2027',
    description: 'Stay awake through the night with continuous Rudra Abhishekam, mantra chanting, spiritual discourses, and the sacred moment of Lingodbhava Puja at midnight.',
    image: courtallomTempleImg,
    type: 'Festival',
  },
  {
    id: 13,
    title: 'Sri Hanuman Jayanti Celebrations',
    subtitle: 'Divine Blessings on Hanuman Jayanti',
    eventDate: 'May 12, 2026',
    description: 'భక్తులందరికీ శ్రీ హనుమజ్జయంతి దివ్యాశీస్సులు. Join us in celebrating the birth of Lord Hanuman with special pujas, Hanuman Chalisa recitation, and the distribution of sacred prasadam at Sri Siddheswari Peetham.',
    image: hanumanJayantiFlyer,
    type: 'Festival',
  },
  {
    id: 14,
    title: 'Sri Narasimha Jayanti & Sri Chinnamasta Jayanti',
    subtitle: 'Twin Auspicious Celebrations',
    eventDate: 'April 30, 2026',
    description: 'భక్తులందరికీ శ్రీ నృసింహ జయంతి మరియు శ్రీ చిన్నమస్తా జయంతి దివ్యాశీస్సులు. Special homams, abhishekams, and pujas dedicated to Sri Narasimha Swami and Goddess Chinnamasta Devi at the Peetham.',
    image: narasimhaJayantiFlyer,
    type: 'Festival',
  },
];

const TAB_CONFIG: { key: Tab; label: string; icon: React.ReactNode; description: string }[] = [
  {
    key: 'updates',
    label: 'Updates',
    icon: <Rss size={16} />,
    description: 'Spiritual articles, reflections, and teachings',
  },
  {
    key: 'magazines',
    label: 'Magazines',
    icon: <BookOpen size={16} />,
    description: 'Quarterly journals and publications',
  },
  {
    key: 'calendars',
    label: 'Calendars',
    icon: <Calendar size={16} />,
    description: 'Panchangs, festivals & muhurthams',
  },
  {
    key: 'flyers',
    label: 'Flyers',
    icon: <Image size={16} />,
    description: 'Events, programs & workshops',
  },
];

const TAB_COLORS: Record<Tab, string> = {
  updates: 'from-sacred-red/20 to-sacred-red/5 border-sacred-red/20',
  magazines: 'from-spiritual-gold/20 to-spiritual-gold/5 border-spiritual-gold/20',
  calendars: 'from-blue-500/20 to-blue-500/5 border-blue-500/20',
  flyers: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20',
};

const ITEMS_PER_PAGE = 6;

const SpiritualUpdatesPage = ({ onBack }: SpiritualUpdatesPageProps) => {
  const [activeTab, setActiveTab] = useState<Tab>('updates');
  const [selectedItem, setSelectedItem] = useState<BlogPost | Magazine | CalendarItem | Flyer | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [flipbookMagazine, setFlipbookMagazine] = useState<Magazine | null>(null);
  const [animatingMagazine, setAnimatingMagazine] = useState<Magazine | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateSort, setDateSort] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);
  const [showPanchang, setShowPanchang] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const [lightboxPan, setLightboxPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setPage(1);
  }, [activeTab, searchQuery, categoryFilter]);

  const FILTER_OPTIONS = ['All', 'Seva', 'Deity', 'Spirituality', 'Swamiji', 'Philosophy', 'Festivals', 'Vedas', 'Tourism'];

  const filteredUpdates = useMemo(() => {
    let result = BLOG_POSTS;
    const q = searchQuery.toLowerCase();
    if (searchQuery) {
      result = result.filter(
        b => b.title.toLowerCase().includes(q) || b.excerpt.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== 'All') {
      result = result.filter(b => b.category.toLowerCase() === categoryFilter.toLowerCase());
    }
    result = [...result].sort((a, b) => {
      const diff = new Date(b.date).getTime() - new Date(a.date).getTime();
      return dateSort === 'newest' ? diff : -diff;
    });
    return result;
  }, [searchQuery, categoryFilter, dateSort]);

  const filteredMagazines = useMemo(() => {
    let result = MAGAZINES;
    const q = searchQuery.toLowerCase();
    if (searchQuery) {
      result = result.filter(
        m => m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== 'All') {
      result = result.filter(m => m.title.toLowerCase().includes(categoryFilter.toLowerCase()) || m.description.toLowerCase().includes(categoryFilter.toLowerCase()));
    }
    result = [...result].sort((a, b) => {
      const diff = new Date('1 ' + b.date.replace(' ',' ')).getTime() - new Date('1 ' + a.date.replace(' ',' ')).getTime();
      return dateSort === 'newest' ? diff : -diff;
    });
    return result;
  }, [searchQuery, categoryFilter, dateSort]);

  const filteredCalendars = useMemo(() => {
    let result = CALENDARS;
    const q = searchQuery.toLowerCase();
    if (searchQuery) {
      result = result.filter(
        c => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.type.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== 'All') {
      result = result.filter(c => c.type.toLowerCase() === categoryFilter.toLowerCase() || c.title.toLowerCase().includes(categoryFilter.toLowerCase()));
    }
    return result;
  }, [searchQuery, categoryFilter]);

  const filteredFlyers = useMemo(() => {
    let result = FLYERS;
    const q = searchQuery.toLowerCase();
    if (searchQuery) {
      result = result.filter(
        f => f.title.toLowerCase().includes(q) || f.description.toLowerCase().includes(q) || f.type.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== 'All') {
      result = result.filter(f => f.type.toLowerCase() === categoryFilter.toLowerCase() || f.title.toLowerCase().includes(categoryFilter.toLowerCase()) || f.description.toLowerCase().includes(categoryFilter.toLowerCase()));
    }
    return result;
  }, [searchQuery, categoryFilter]);

  const renderPagination = (total: number) => {
    const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
    if (totalPages <= 1) return null;
    return (
      <div className="flex items-center justify-center gap-3 mt-10 pb-4">
        <button
          type="button"
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page <= 1}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-neutral-900 border border-warm-cream/10 text-warm-cream/40 hover:text-warm-cream hover:border-warm-cream/25 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft size={16} />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
          <button
            key={p}
            type="button"
            onClick={() => setPage(p)}
            className={`w-10 h-10 rounded-xl text-xs font-ui tracking-wider transition-all ${
              p === page
                ? 'bg-sacred-red text-neutral-900 font-bold shadow-lg'
                : 'bg-neutral-900 border border-warm-cream/10 text-warm-cream/40 hover:text-warm-cream hover:border-warm-cream/25'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-neutral-900 border border-warm-cream/10 text-warm-cream/40 hover:text-warm-cream hover:border-warm-cream/25 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    );
  };

  const renderUpdates = () => {
    const total = filteredUpdates.length;
    const paginated = filteredUpdates.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
    return (
    <motion.div
      key="updates"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {paginated.map((blog, index) => (
          <motion.div
            key={blog.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.35) }}
            onClick={() => setSelectedItem(blog)}
            className="group rounded-[28px] border border-warm-cream/8 bg-neutral-900 overflow-hidden cursor-pointer hover:border-sacred-red/30 hover:bg-neutral-800/60 transition-all shadow-xl flex flex-col"
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src={blog.image}
                alt={blog.title}
                loading="lazy"
                className={`w-full h-full transition-transform duration-700 group-hover:scale-105 ${blog.title === 'Powerful Homams and Pujas at Sri Siddheswari Peetham' ? 'object-contain bg-neutral-950' : 'object-cover object-top'}`}
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 via-transparent to-transparent" />
              <span className="absolute top-4 left-4 px-3 py-1 bg-sacred-red/90 backdrop-blur-sm rounded-full text-[10px] font-ui tracking-wider uppercase text-white">
                {blog.category}
              </span>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-3 text-[10px] font-ui tracking-wider text-warm-cream/40 mb-3">
                <span>{blog.date}</span>
                <span className="w-1 h-1 rounded-full bg-warm-cream/20" />
                <span>{blog.readTime}</span>
              </div>
              <h3 className="font-serif text-lg font-semibold text-warm-cream leading-snug mb-3 group-hover:text-spiritual-gold transition-colors line-clamp-2">
                {blog.title}
              </h3>
              <p className="text-sm text-warm-cream/50 leading-relaxed line-clamp-3 flex-1">
                {blog.excerpt}
              </p>
              <div className="mt-4 pt-4 border-t border-warm-cream/5 flex items-center justify-between">
                <span className="text-[10px] font-ui tracking-wider text-warm-cream/30">{blog.author}</span>
                <ArrowRight size={14} className="text-warm-cream/20 group-hover:text-sacred-red transition-colors" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      {paginated.length === 0 && (
        <div className="text-center py-24 text-warm-cream/30">
          <Rss size={40} className="mx-auto mb-4 opacity-30" />
          <p className="text-sm tracking-[0.2em] uppercase">No updates found</p>
        </div>
      )}
      {renderPagination(total)}
    </motion.div>
    );
  };

  const renderMagazines = () => {
    const total = filteredMagazines.length;
    const paginated = filteredMagazines.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
    return (
    <motion.div
      key="magazines"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="grid gap-6 sm:grid-cols-2">
        {paginated.map((mag, index) => (
          <motion.div
            key={mag.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: Math.min(index * 0.08, 0.3) }}
            onClick={() => setSelectedItem(mag)}
            className="group rounded-[28px] border border-warm-cream/8 bg-neutral-900 overflow-hidden cursor-pointer hover:border-spiritual-gold/30 hover:bg-neutral-800/60 transition-all shadow-xl flex flex-col"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-neutral-950">
              <img
                src={mag.cover}
                alt={mag.title}
                loading="lazy"
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/90 via-neutral-900/30 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <span className="inline-block px-3 py-1 bg-spiritual-gold/20 text-spiritual-gold border border-spiritual-gold/30 rounded-full text-[10px] font-ui tracking-wider uppercase mb-2">
                  {mag.issue}
                </span>
                <h3 className="font-serif text-xl font-bold text-warm-cream drop-shadow-lg">{mag.title}</h3>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-sm text-warm-cream/50 leading-relaxed line-clamp-3 flex-1 mb-4">
                {mag.description}
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-warm-cream/5">
                <span className="text-[10px] font-ui tracking-wider text-warm-cream/30">{mag.date}</span>
                <button
                  type="button"
                  onClick={e => { e.stopPropagation(); window.open(mag.pdfUrl, '_blank', 'noopener,noreferrer'); }}
                  className="flex items-center gap-1.5 text-[10px] font-ui tracking-widest uppercase text-spiritual-gold/70 hover:text-spiritual-gold transition-colors"
                >
                  <Download size={12} /> PDF
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      {paginated.length === 0 && (
        <div className="text-center py-24 text-warm-cream/30">
          <BookOpen size={40} className="mx-auto mb-4 opacity-30" />
          <p className="text-sm tracking-[0.2em] uppercase">No magazines found</p>
        </div>
      )}
      {renderPagination(total)}
    </motion.div>
    );
  };

  const renderCalendars = () => {
    const total = filteredCalendars.length;
    const paginated = filteredCalendars.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
    return (
    <motion.div
      key="calendars"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {paginated.map((cal, index) => (
          <motion.div
            key={cal.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: Math.min(index * 0.08, 0.3) }}
            onClick={() => cal.title === 'Panchang 2026-27' ? setShowPanchang(true) : {}}
            className={`group rounded-[28px] border border-warm-cream/8 bg-neutral-900 overflow-hidden cursor-default hover:border-blue-500/30 hover:bg-neutral-800/60 transition-all shadow-xl flex flex-col ${cal.title === 'Panchang 2026-27' ? 'cursor-pointer' : ''}`}
          >
            <div className="relative aspect-[16/12] overflow-hidden bg-neutral-950">
              <img
                src={cal.image}
                alt={cal.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 via-transparent to-transparent" />
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="px-2.5 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full text-[9px] font-ui tracking-wider uppercase">
                  {cal.type}
                </span>
                <span className="px-2.5 py-1 bg-neutral-900/60 backdrop-blur-sm text-warm-cream/60 border border-warm-cream/10 rounded-full text-[9px] font-ui tracking-wider uppercase">
                  {cal.year}
                </span>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <h3 className="font-serif text-lg font-semibold text-warm-cream mb-2">{cal.title}</h3>
              <p className="text-sm text-warm-cream/50 leading-relaxed line-clamp-2 flex-1 mb-4">
                {cal.description}
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-warm-cream/5">
                <span className="text-[10px] font-ui tracking-wider text-warm-cream/30">{cal.language}</span>
                {cal.title === 'Panchang 2026-27' ? (
                  <button
                    type="button"
                    onClick={() => setShowPanchang(true)}
                    className="flex items-center gap-1.5 text-[10px] font-ui tracking-widest uppercase text-blue-400/70 hover:text-blue-400 transition-colors"
                  >
                    <Calendar size={12} /> View Panchang
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => window.open(cal.downloadUrl, '_blank', 'noopener,noreferrer')}
                    className="flex items-center gap-1.5 text-[10px] font-ui tracking-widest uppercase text-blue-400/70 hover:text-blue-400 transition-colors"
                  >
                    <Download size={12} /> Download
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      {paginated.length === 0 && (
        <div className="text-center py-24 text-warm-cream/30">
          <Calendar size={40} className="mx-auto mb-4 opacity-30" />
          <p className="text-sm tracking-[0.2em] uppercase">No calendars found</p>
        </div>
      )}
      {renderPagination(total)}
    </motion.div>
    );
  };

  const renderFlyers = () => {
    const total = filteredFlyers.length;
    const paginated = filteredFlyers.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
    return (
    <motion.div
      key="flyers"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {paginated.map((flyer, index) => (
          <motion.div
            key={flyer.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.35) }}
            onClick={() => setSelectedItem(flyer)}
            className="group rounded-[28px] border border-warm-cream/8 bg-neutral-900 overflow-hidden cursor-pointer hover:border-emerald-500/30 hover:bg-neutral-800/60 transition-all shadow-xl flex flex-col"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-neutral-950">
              <img
                src={flyer.image}
                alt={flyer.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/85 via-transparent to-transparent" />
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-[9px] font-ui tracking-wider uppercase">
                  {flyer.type}
                </span>
              </div>
              <div className="absolute bottom-5 left-5 right-5">
                <p className="text-[11px] font-ui tracking-wider text-warm-cream/60 mb-1">{flyer.eventDate}</p>
                <h3 className="font-serif text-lg font-bold text-warm-cream drop-shadow-lg">{flyer.title}</h3>
                <p className="text-sm text-warm-cream/70 font-medium">{flyer.subtitle}</p>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-sm text-warm-cream/50 leading-relaxed line-clamp-2 flex-1">
                {flyer.description}
              </p>
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-warm-cream/5">
                <ExternalLink size={12} className="text-warm-cream/20 group-hover:text-emerald-400 transition-colors" />
                <span className="text-[10px] font-ui tracking-wider text-warm-cream/30 group-hover:text-warm-cream/60 transition-colors">
                  View Details
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      {paginated.length === 0 && (
        <div className="text-center py-24 text-warm-cream/30">
          <Image size={40} className="mx-auto mb-4 opacity-30" />
          <p className="text-sm tracking-[0.2em] uppercase">No flyers found</p>
        </div>
      )}
      {renderPagination(total)}
    </motion.div>
    );
  };

  const getTabContent = () => {
    switch (activeTab) {
      case 'updates': return renderUpdates();
      case 'magazines': return renderMagazines();
      case 'calendars': return renderCalendars();
      case 'flyers': return renderFlyers();
    }
  };

  const closeModal = () => setSelectedItem(null);

  return (
    <section className="relative z-10 bg-neutral-950 text-warm-cream min-h-screen">
      {/* Back button */}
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
        {/* Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-12">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.3, rotate: -6, y: -10 }}
              animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="mb-4"
            >
              <motion.span
                className="text-spiritual-gold/30 text-5xl font-serif inline-block"
                animate={{ opacity: [0.25, 0.45, 0.25] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
                style={{ textShadow: '0 0 30px rgba(212,175,55,0.15)' }}
              >
                ॐ
              </motion.span>
            </motion.div>
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="font-ui text-[10px] tracking-[0.35em] uppercase text-sacred-red/80 mb-3 block"
            >
              Divine Updates
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="font-serif text-5xl md:text-6xl font-bold tracking-tight leading-tight"
            >
              Courtallam Travel Guide: Spiritual Tourism at Sri Siddheswari Peetham
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-6 text-base md:text-lg text-warm-cream/70 max-w-2xl leading-relaxed"
            >
              Discover the best places to visit in Courtallam, a top monsoon destination in South India. Explore Courtallam waterfalls, hidden temples, and spiritual retreats near Tenkasi. Your guide to Sri Siddheswari Peetham — a sacred meditation center amidst the Western Ghats.
            </motion.p>
          </div>
        </div>

        {/* Search bar + Tabs (combined row on desktop) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mb-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-cream/30" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-warm-cream/10 bg-neutral-900 pl-11 pr-10 py-3 text-sm text-warm-cream placeholder-warm-cream/30 outline-none focus:border-sacred-red/50 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-warm-cream/30 hover:text-warm-cream/70"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              {TAB_CONFIG.map(tab => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => { setActiveTab(tab.key); setSearchQuery(''); }}
                  className={`group flex items-center gap-2.5 px-5 py-3 rounded-2xl border text-xs font-ui tracking-widest uppercase transition-all ${
                    activeTab === tab.key
                      ? 'bg-sacred-red border-sacred-red text-neutral-900 font-bold shadow-lg'
                      : 'border-warm-cream/10 text-warm-cream/50 hover:border-warm-cream/30 hover:text-warm-cream/80 bg-neutral-900/50'
                  }`}
                >
                  <span className={activeTab === tab.key ? 'text-neutral-900' : 'text-warm-cream/30 group-hover:text-warm-cream/60 transition-colors'}>
                    {tab.icon}
                  </span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Category Filter Chips + Date Sort */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-wrap items-center gap-2 mb-10"
        >
          <div className="flex flex-wrap gap-1.5">
            {FILTER_OPTIONS.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full border text-[9px] font-ui tracking-widest uppercase transition-all ${
                  categoryFilter === cat
                    ? 'bg-sacred-red/20 border-sacred-red/40 text-sacred-red/90'
                    : 'border-warm-cream/8 text-warm-cream/30 hover:border-warm-cream/25 hover:text-warm-cream/60 bg-neutral-900/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="w-px h-5 bg-warm-cream/10 mx-1 hidden sm:block" />
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-ui tracking-wider text-warm-cream/30">Sort:</span>
            <button
              type="button"
              onClick={() => setDateSort(dateSort === 'newest' ? 'oldest' : 'newest')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-warm-cream/10 text-[9px] font-ui tracking-widest uppercase text-warm-cream/40 hover:text-warm-cream/70 hover:border-warm-cream/25 transition-all bg-neutral-900/30"
            >
              {dateSort === 'newest' ? 'Newest' : 'Oldest'}
            </button>
          </div>
        </motion.div>

        {/* Content area */}
        <AnimatePresence mode="wait">
          {getTabContent()}
        </AnimatePresence>
      </div>

      {/* ScrollVelocity footer */}
      <div className="bg-neutral-900 overflow-hidden py-14 border-b border-warm-cream/5 mt-10">
        <ScrollVelocity
          texts={['Sri Siddheswari Peetham • Courtallam Travel Guide • Best Places to Visit in Courtallam • Courtallam Waterfalls • Spiritual Retreat Tamil Nadu • Monsoon Destination South India • ']}
          velocity={30}
          className="font-serif text-3xl italic text-warm-cream/20 mx-24 tracking-widest"
          numCopies={4}
        />
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            key="detail-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-3 pt-[100px] pb-4 md:p-8 md:pt-[100px]"
            style={{ background: 'rgba(10,10,10,0.92)', backdropFilter: 'blur(12px)' }}
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 24 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-2xl rounded-[28px] bg-neutral-900 border border-warm-cream/10 shadow-2xl overflow-hidden"
              style={{ maxHeight: 'calc(100dvh - 5.5rem)' }}
              onClick={e => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={closeModal}
                className="absolute top-3 right-3 z-20 w-9 h-9 flex items-center justify-center rounded-full bg-neutral-950/80 border border-warm-cream/15 text-warm-cream/60 hover:text-warm-cream hover:bg-[#A02d23] transition-all shadow-xl backdrop-blur-sm"
              >
                <X size={16} />
              </button>

              <div className="overflow-y-auto max-h-[calc(100dvh-6rem)] [&::-webkit-scrollbar]:w-[2px] [&::-webkit-scrollbar-thumb]:bg-[#A02D23] [&::-webkit-scrollbar-track]:bg-transparent">
                {'author' in selectedItem ? (
                  /* Blog detail */
                  <div>
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <img
                        src={selectedItem.image}
                        alt={selectedItem.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 to-transparent" />
                      <div className="absolute bottom-5 left-6 right-6">
                        <span className="inline-block px-3 py-1 bg-sacred-red/90 rounded-full text-[10px] font-ui tracking-wider uppercase text-white mb-3">
                          {selectedItem.category}
                        </span>
                        <h2 className="font-serif text-2xl md:text-3xl font-bold text-warm-cream">{selectedItem.title}</h2>
                      </div>
                    </div>
                    <div className="p-6 md:p-8">
                      <div className="flex items-center gap-4 text-[10px] font-ui tracking-wider text-warm-cream/40 mb-6">
                        <span>{selectedItem.date}</span>
                        <span className="w-1 h-1 rounded-full bg-warm-cream/20" />
                        <span>{selectedItem.readTime}</span>
                        <span className="w-1 h-1 rounded-full bg-warm-cream/20" />
                        <span>{selectedItem.author}</span>
                      </div>
                      <p className="text-warm-cream/70 leading-relaxed text-sm md:text-base">
                        {selectedItem.excerpt}
                      </p>
                      <div className="text-warm-cream/70 leading-relaxed text-sm md:text-base mt-4 space-y-4">
                        {(() => {
                          const blog = selectedItem as BlogPost;
                          const renderInline = (text: string) => {
                            const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\[MAP:[^\]]+\])/g);
                            return parts.map((part, i) => {
                              if (part.startsWith('**') && part.endsWith('**')) {
                                return <strong key={i} className="text-spiritual-gold">{part.slice(2, -2)}</strong>;
                              }
                              const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
                              if (linkMatch) {
                                return <a key={i} href={linkMatch[2]} target="_blank" rel="noopener noreferrer" className="text-sacred-red underline underline-offset-2 hover:text-spiritual-gold transition-colors">{linkMatch[1]}</a>;
                              }
                              const mapPinMatch = part.match(/^\[MAP:([^\]]+)\]$/);
                              if (mapPinMatch) {
                                return <a key={i} href={mapPinMatch[1]} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="inline-flex items-center justify-center text-sacred-red hover:text-spiritual-gold transition-colors align-middle ml-1" title="Open in Google Maps"><MapPin size={14} /></a>;
                              }
                              return part;
                            });
                          };
                          const sections = blog.content.split('\n\n');
                          const elements: React.ReactNode[] = [];
                          let elIdx = 0;
                          const processLines = (lines: string[]) => {
                            const listItems = lines.filter(l => l.trim().startsWith('- '));
                            const otherLines = lines.filter(l => !l.trim().startsWith('- '));
                            otherLines.forEach(line => {
                              const t = line.trim();
                              if (!t) return;
                              if (t.startsWith('**')) {
                                elements.push(<p key={elIdx++} className="text-spiritual-gold font-medium">{renderInline(t)}</p>);
                              } else {
                                elements.push(<p key={elIdx++}>{renderInline(t)}</p>);
                              }
                            });
                            if (listItems.length > 0) {
                              elements.push(
                                <ul key={elIdx++} className="list-disc list-inside space-y-1.5 text-spiritual-gold/70 pl-1">
                                  {listItems.map((item, i) => (
                                    <li key={i}>{renderInline(item.trim().replace(/^-\s+/, ''))}</li>
                                  ))}
                                </ul>
                              );
                            }
                          };
                          sections.forEach(section => {
                            const trimmed = section.trim();
                            if (!trimmed) return;
                            const lines = trimmed.split('\n');
                            const firstLine = lines[0].trim();
                            if (firstLine.startsWith('## ')) {
                              elements.push(<h3 key={elIdx++} className="font-serif text-lg font-semibold text-spiritual-gold mt-6 mb-2">{firstLine.replace('## ', '')}</h3>);
                              if (lines.length > 1) processLines(lines.slice(1));
                            } else if (firstLine.startsWith('### ')) {
                              const headingText = firstLine.replace('### ', '');
                              const mapMatch = headingText.match(/\s*\[MAP:([^\]]+)\]\s*$/);
                              if (mapMatch) {
                                const cleanText = headingText.replace(/\s*\[MAP:[^\]]+\]\s*$/, '');
                                elements.push(
                                  <h4 key={elIdx++} className="font-serif text-base font-semibold text-warm-cream mt-4 mb-2 flex items-center gap-2">
                                    <span>{cleanText}</span>
                                    <a
                                      href={mapMatch[1]}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={e => e.stopPropagation()}
                                      className="inline-flex items-center justify-center text-sacred-red hover:text-spiritual-gold transition-colors"
                                      title="Open in Google Maps"
                                    >
                                      <MapPin size={16} />
                                    </a>
                                  </h4>
                                );
                              } else {
                                elements.push(<h4 key={elIdx++} className="font-serif text-base font-semibold text-warm-cream mt-4 mb-2">{headingText}</h4>);
                              }
                              if (lines.length > 1) processLines(lines.slice(1));
                            } else if (trimmed.startsWith('- ')) {
                              const items = trimmed.split('\n').filter(l => l.trim().startsWith('- ')).map(l => l.trim().replace(/^-\s+/, ''));
                              elements.push(
                                <ul key={elIdx++} className="list-disc list-inside space-y-1.5 text-spiritual-gold/70 pl-1">
                                  {items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}
                                </ul>
                              );
                            } else if (trimmed.startsWith('**')) {
                              elements.push(<p key={elIdx++} className="text-spiritual-gold font-medium">{renderInline(firstLine)}</p>);
                              if (lines.length > 1) processLines(lines.slice(1));
                            } else {
                              processLines(lines);
                            }
                          });
                          return elements;
                        })()}
                      </div>
                    </div>
                  </div>
                ) : 'issue' in selectedItem ? (
                  /* Magazine detail */
                  <div>
                    <div className="relative aspect-[4/3] overflow-hidden bg-neutral-950">
                      <img
                        src={selectedItem.cover}
                        alt={selectedItem.title}
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 to-transparent" />
                      <div className="absolute bottom-6 left-6 right-6">
                        <span className="inline-block px-3 py-1 bg-spiritual-gold/20 text-spiritual-gold border border-spiritual-gold/30 rounded-full text-[10px] font-ui tracking-wider uppercase mb-2">
                          {selectedItem.issue}
                        </span>
                        <h2 className="font-serif text-2xl md:text-3xl font-bold text-warm-cream">{selectedItem.title}</h2>
                      </div>
                    </div>
                    <div className="p-6 md:p-8">
                      <div className="flex items-center gap-3 text-[10px] font-ui tracking-wider text-warm-cream/40 mb-4">
                        <span>{selectedItem.date}</span>
                      </div>
                      <p className="text-warm-cream/70 leading-relaxed text-sm md:text-base mb-6">
                        {selectedItem.description}
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setAnimatingMagazine(selectedItem as Magazine);
                          }}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-spiritual-gold/10 border border-spiritual-gold/30 text-spiritual-gold text-xs font-ui tracking-widest uppercase hover:bg-spiritual-gold/20 transition-all"
                        >
                          <BookOpen size={14} /> Read Flipbook
                        </button>
                        <a
                          href={selectedItem.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-neutral-800 border border-warm-cream/15 text-warm-cream/60 text-xs font-ui tracking-widest uppercase hover:bg-neutral-700 hover:text-warm-cream transition-all"
                        >
                          <Download size={14} /> Download PDF
                        </a>
                      </div>
                    </div>
                  </div>
                ) : 'type' in selectedItem && !('eventDate' in selectedItem) ? (
                  /* Calendar detail */
                  <div className="p-6 md:p-8">
                    <span className="inline-block px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full text-[10px] font-ui tracking-wider uppercase mb-4">
                      {selectedItem.type}
                    </span>
                    <h2 className="font-serif text-2xl md:text-3xl font-bold text-warm-cream mb-2">{selectedItem.title}</h2>
                    <p className="text-sm font-ui tracking-wider text-warm-cream/40 mb-6">{selectedItem.year} &middot; {selectedItem.language}</p>
                    <p className="text-warm-cream/70 leading-relaxed text-sm md:text-base mb-6">
                      {selectedItem.description}
                    </p>
                    <a
                      href={selectedItem.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-ui tracking-widest uppercase hover:bg-blue-500/20 transition-all"
                    >
                      <Download size={14} /> Download Calendar
                    </a>
                  </div>
                ) : 'eventDate' in selectedItem ? (
                  /* Flyer detail */
                  <div>
                    <div className="relative bg-neutral-950">
                      <img
                        src={selectedItem.image}
                        alt={selectedItem.title}
                        loading="lazy"
                        className="w-full max-h-[70dvh] object-cover mx-auto"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() => { setLightboxImage(selectedItem.image); setLightboxZoom(1); setLightboxPan({ x: 0, y: 0 }); }}
                        className="absolute inset-0 z-10 flex items-center justify-center bg-black/0 hover:bg-black/30 transition-colors group cursor-pointer"
                      >
                        <div className="w-14 h-14 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Maximize size={22} className="text-white" />
                        </div>
                      </button>
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/90 to-transparent pointer-events-none" />
                      <div className="absolute bottom-6 left-6 right-6">
                        <span className="inline-block px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-[9px] font-ui tracking-wider uppercase mb-2">
                          {selectedItem.type}
                        </span>
                        <p className="text-[11px] font-ui tracking-wider text-warm-cream/60 mb-1">{selectedItem.eventDate}</p>
                        <h2 className="font-serif text-2xl md:text-3xl font-bold text-warm-cream">{selectedItem.title}</h2>
                        <p className="text-sm text-warm-cream/70 font-medium">{selectedItem.subtitle}</p>
                      </div>
                    </div>
                    <div className="p-6 md:p-8">
                      <p className="text-warm-cream/70 leading-relaxed text-sm md:text-base">
                        {selectedItem.description}
                      </p>
                      <div className="mt-6 pt-6 border-t border-warm-cream/10">
                        <p className="text-[10px] font-ui tracking-wider text-warm-cream/30 mb-1">Event Date</p>
                        <p className="text-warm-cream/70 font-semibold">{selectedItem.eventDate}</p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Magazine Open Animation */}
      <AnimatePresence>
        {animatingMagazine && (
          <MagazineOpenAnimation
            title={animatingMagazine.title}
            issue={animatingMagazine.issue}
            cover={animatingMagazine.cover}
            onComplete={() => {
              const mag = animatingMagazine;
              setAnimatingMagazine(null);
              setFlipbookMagazine(mag);
            }}
          />
        )}
      </AnimatePresence>

      {/* FlipBook Viewer */}
      <AnimatePresence>
        {flipbookMagazine && (
          <FlipBookViewer
            pdfUrl={flipbookMagazine.pdfUrl}
            cover={flipbookMagazine.cover}
            title={flipbookMagazine.title}
            issue={flipbookMagazine.issue}
            onClose={() => setFlipbookMagazine(null)}
          />
        )}
      </AnimatePresence>

      {/* Panchang Viewer Modal — centered popup */}
      <AnimatePresence>
        {showPanchang && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[200] flex items-start justify-center overflow-y-auto pt-20 pb-12"
            style={{ background: 'rgba(10,10,10,0.92)', backdropFilter: 'blur(12px)' }}
            onClick={() => setShowPanchang(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 24 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-5xl mx-4 rounded-[28px] overflow-hidden shadow-2xl border border-warm-cream/10"
              style={{ background: '#FDF6E3' }}
              onClick={e => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowPanchang(false)}
                className="fixed top-8 right-8 z-50 w-10 h-10 flex items-center justify-center rounded-full bg-black/50 border border-white/15 text-white/70 hover:text-white hover:bg-[#A02d23] transition-all shadow-xl backdrop-blur-sm"
              >
                <X size={20} />
              </button>
              <div className="max-h-[90dvh] overflow-y-auto [&::-webkit-scrollbar]:w-[1px] [&::-webkit-scrollbar-thumb]:bg-[#A02D23] [&::-webkit-scrollbar-track]:bg-transparent">
                <PanchangViewer />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flyer Image Lightbox */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center"
            onClick={() => setLightboxImage(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-6 right-6 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all"
            >
              <X size={20} />
            </button>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setLightboxZoom(z => Math.max(0.5, z - 0.5)); }}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all"
              >
                <Minus size={16} />
              </button>
              <span className="text-white/50 text-xs font-ui tracking-wider min-w-[3ch] text-center">{Math.round(lightboxZoom * 100)}%</span>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setLightboxZoom(z => Math.min(5, z + 0.5)); }}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all"
              >
                <Plus size={16} />
              </button>
            </div>
            <motion.img
              src={lightboxImage}
              alt=""
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="max-w-[95vw] max-h-[95vh] object-contain select-none cursor-grab active:cursor-grabbing"
              style={{
                transform: `scale(${lightboxZoom}) translate(${lightboxPan.x}px, ${lightboxPan.y}px)`,
              }}
              onClick={(e) => e.stopPropagation()}
              onWheel={(e) => {
                e.stopPropagation();
                const delta = e.deltaY > 0 ? -0.25 : 0.25;
                setLightboxZoom(z => Math.max(0.5, Math.min(5, z + delta)));
              }}
              onMouseDown={(e) => {
                if (lightboxZoom > 1) {
                  setIsPanning(true);
                  setPanStart({ x: e.clientX - lightboxPan.x, y: e.clientY - lightboxPan.y });
                }
              }}
              onMouseMove={(e) => {
                if (isPanning && lightboxZoom > 1) {
                  setLightboxPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
                }
              }}
              onMouseUp={() => setIsPanning(false)}
              onMouseLeave={() => setIsPanning(false)}
              draggable={false}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default SpiritualUpdatesPage;

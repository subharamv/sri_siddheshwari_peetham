import re
import os

# ── Step 1: Update main.tsx ──────────────────────────────────────────────
main_path = "src/main.tsx"
with open(main_path, "r", encoding="utf-8") as f:
    main_content = f.read()

main_content = main_content.replace("import {LanguageProvider} from './contexts/LanguageContext';\n", "")
main_content = main_content.replace("    <LanguageProvider>\n", "")
main_content = main_content.replace("    </LanguageProvider>\n", "")

with open(main_path, "w", encoding="utf-8") as f:
    f.write(main_content)

print("OK: main.tsx updated")

# ── Step 2: Update App.tsx ──────────────────────────────────────────────
app_path = "src/App.tsx"
with open(app_path, "r", encoding="utf-8") as f:
    content = f.read()

# Remove the imports
content = content.replace("import LanguageSelector from './components/LanguageSelector';\n", "")
content = content.replace("import LanguagePrompt from './components/LanguagePrompt';\n", "")
content = content.replace("import { useLanguage } from './contexts/LanguageContext';\n", "")

# Remove all const { t } = useLanguage(); lines (14 occurrences)
content = re.sub(r"  const \{ t \} = useLanguage\(\);\n", "", content)
# Also handle cases where it might have different indentation
content = re.sub(r"const \{ t \} = useLanguage\(\);\n", "", content)

# Translation key → English literal value mapping
translations = {
    # Nav
    "'nav.home'": "'Home'",
    "'nav.about'": "'About'",
    "'nav.swamiji'": "'Swamiji'",
    "'nav.teachings'": "'Teachings'",
    "'nav.discourses'": "'Discourses'",
    "'nav.calendar'": "'Calendar'",
    "'nav.activities'": "'Activities'",
    "'nav.peetham'": "'Peetham'",
    "'nav.dharma'": "'Dharma'",
    "'nav.sangha'": "'Sangha'",
    "'nav.spiritual'": "'Spiritual'",
    "'nav.visit'": "'Visit'",
    "'nav.publications'": "'Publications'",
    "'nav.bookings'": "'My Bookings'",
    "'nav.deities'": "'Deities'",
    "'nav.homam'": "'Homam'",
    "'nav.contact'": "'Contact'",
    "'nav.donate'": "'Donate'",
    "'nav.card'": "'Card'",
    "'nav.switchClassic'": "'Switch to classic navigation'",
    "'nav.switchCard'": "'Switch to card navigation'",
    # Hero
    "'hero.established'": "'Established 1910 • Courtallam, Agasthya Kshethram'",
    "'hero.silence'": "'Silence'",
    "'hero.is'": "'is'",
    "'hero.the'": "'the'",
    "'hero.greatest'": "'Greatest'",
    "'hero.speech'": "'Speech'",
    "'hero.description'": "'Founded by Sri Mounaswamy in Courtallam\\'s sacred Agasthya Kshethram, Sri Siddheswari Peetham preserves Sri Vidya tradition and the grace of Sri Raja Rajeswari Devi.'",
    "'hero.explore'": "'Explore Peetham'",
    "'hero.virtualTour'": "'Virtual Tour'",
    # About
    "'about.subtitle'": "'Rooted in Tradition'",
    "'about.title'": "'The Legacy of Silence'",
    "'about.para1'": "'Sri Siddheswari Peetham, located in the scenic town of Courtallam, was founded by the legendary Mouna Swamy. Known for his profound vow of silence, he established this Peetham as a sanctuary for those seeking spiritual solace.'",
    "'about.para2'": "'Our philosophy centers on the transformative power of Mouna (Silence), which allows the soul to hear the whisper of the divine and find peace amidst the chaos of the modern world.'",
    "'about.learnMore'": "'Learn about our history'",
    # Guru
    "'guru.subtitle'": "'Succession of Wisdom'",
    "'guru.title'": "'Guru Parampara'",
    "'guru.tradition'": "'The Living Tradition'",
    "'guru.readMore'": "'Read more about Swami'",
    # Teachings
    "'teachings.subtitle'": "'Spiritual Essence'",
    "'teachings.title'": "'Divine Reflections'",
    # Discourses
    "'discourses.subtitle'": "'Divine Library'",
    "'discourses.title'": "'Spiritual Discourses'",
    "'discourses.discourses'": "'Discourses'",
    "'discourses.gitaShlokas'": "'Gita Shlokas'",
    "'discourses.search'": "'Search series or title...'",
    "'discourses.all'": "'ALL'",
    "'discourses.chapter'": "'Chapter'",
    "'discourses.verse'": "'Verse'",
    "'discourses.meaning'": "'Meaning'",
    # Calendar
    "'calendar.subtitle'": "'Upcoming Events'",
    "'calendar.title'": "'Sacred Almanac'",
    "'calendar.register'": "'Register Participation'",
    "'calendar.selectPrompt'": "'Select an event date to view details'",
    # Darshan
    "'darshan.subtitle'": "'Inner Sanctum'",
    "'darshan.title'": "'Seek the Light Within'",
    "'darshan.hint'": "'Move your light across the darkness'",
    "'darshan2.subtitle'": "'Sacred Presence'",
    "'darshan2.title'": "'Feel the Divine'",
    # Deities
    "'deities.subtitle'": "'Sacred Worship'",
    "'deities.title'": "'Deities & Nithya Seva'",
    "'deities.description'": "'Experience divine darshan of our sacred deities, each with their unique spiritual significance and daily worship rituals preserved for generations.'",
    "'deities.sevas'": "'Sevas'",
    "'deities.schedule'": "'Schedule'",
    "'deities.bookSeva'": "'Book Seva'",
    "'deities.viewSchedule'": "'View Schedule'",
    "'deities.daily.subtitle'": "'Temple Timings'",
    "'deities.daily.title'": "'Daily Seva Schedule'",
    "'deities.daily.note'": "'Schedules are indicative and may vary on festival days. Please check Events for the latest timings and special celebrations.'",
    # Timeline
    "'timeline.subtitle'": "'Historical Journey'",
    "'timeline.title'": "'Timeline of Sri Siddheswari Peetham'",
    "'timeline.description'": "'From the birth of Sri Mounaswamy to the establishment of a living spiritual sanctuary, witness the divine unfoldment of our sacred lineage.'",
    # Miracles
    "'miracles.subtitle'": "'Divine Experiences'",
    "'miracles.title'": "'Miracles & Spiritual Phenomena'",
    "'miracles.description'": "'Witness the divine manifestations and miraculous events that have graced Sri Siddheswari Peetham through the grace of Sri Mounaswamy and our sacred deities.'",
    # Homam
    "'homam.subtitle'": "'Vedic Fire Ritual'",
    "'homam.title'": "'Homam'",
    "'homam.description'": "'Homam (Havan) is a sacred Vedic fire ritual performed for purification, protection, and fulfillment of noble intentions.'",
    "'homam.procedure'": "'Standard Homa Procedure (Overview)'",
    "'homam.download'": "'Download: Homa Procedure (PDF)'",
    "'homam.available'": "'Available Homams'",
    "'homam.offer'": "'Offer a Homam'",
    "'homam.bookSeva'": "'Book Seva'",
    "'homam.requestReceived'": "'Request Received'",
    "'homam.requestMessage'": "'Our team will contact you to confirm the schedule. May the divine blessings be upon you.'",
    "'homam.submit'": "'Submit Request'",
    "'homam.select'": "'Select a Homam'",
    "'homam.preferredDate'": "'Preferred Date'",
    "'homam.devoteeName'": "'Devotee Name'",
    "'homam.gotra'": "'Gotra'",
    "'homam.nakshatra'": "'Nakshatra'",
    "'homam.sankalpa'": "'Sankalpa / Notes'",
    "'homam.namePlaceholder'": "'Your full name'",
    "'homam.gotraPlaceholder'": "'Your gotra'",
    "'homam.nakshatraPlaceholder'": "'Your birth star'",
    "'homam.sankalpaPlaceholder'": "'Your intention or prayer...'",
    # Swami
    "'swami.back'": "'Home'",
    "'swami.parampara'": "'Parampara'",
    # Footer
    "'footer.rights'": "'All rights reserved.'",
    "'footer.quickLinks'": "'Quick Links'",
    "'footer.contact'": "'Contact'",
    "'footer.address'": "'Sri Siddheswari Peetham, Courtallam, Tenkasi District, Tamil Nadu 627802'",
    "'footer.phone'": "'+91 9443184738'",
    "'footer.email'": "'feedback@srisiddheshwaripeetham.com'",
    "'footer.devoted'": "'Devoted to Sanatana Dharma and the spiritual upliftment of all beings.'",
    # CTA
    "'cta.readMoreSwami'": "'Read more about Swami'",
    "'cta.discoursesTeachings'": "'Discourses & Teachings'",
    "'cta.readDetails'": "'Read Details'",
    # Activities
    "'activities.subtitle'": "'Our Efforts'",
    "'activities.title'": "'Compassion in Action'",
    # Donate
    "'donate.title'": "'Support the Mission'",
    "'donate.description'": "'Your contributions help us maintain the Peetham, run the Veda Patasala, and expand our social service activities. Become a part of this divine legacy.'",
    "'donate.button'": "'Make a Donation'",
    # Language
    "'language.select'": "'Select Language'",
    "'language.prompt'": "'Choose your preferred language'",
    # Audio
    "'audio.ambient'": "'Ambient Track'",
    "'audio.unmuted'": "'Unmuted off'",
    "'audio.playing'": "'Playing'",
    # Seva
    "'seva.book'": "'Book Seva'",
    "'seva.schedule'": "'View Schedule'",
    # Filter
    "'filter.topic'": "'topic'",
    "'filter.series'": "'series'",
    "'filter.type'": "'type'",
    "'filter.gita'": "'gita'",
    # Activities details
    "'mouna.title'": "'Mouna Vratam'",
    "'mouna.description'": "'The practice of silence (Mouna) as a path to inner peace and self-realization, as taught by Mouna Swamy.'",
    "'annadhanam.title'": "'Annadhanam'",
    "'annadhanam.description'": "'Serving the community through the sacred tradition of providing free meals to those in need.'",
    "'goseva.title'": "'Go Seva'",
    "'goseva.description'": "'Support cow protection and care. Cows are sacred in our tradition, and their welfare brings divine blessings and prosperity.'",
    "'veda.title'": "'Veda Patasala'",
    "'veda.description'": "'Nurturing the future of Sanatana Dharma by preserving and teaching ancient Vedic scriptures.'",
}

# Replace {t('...')} with literal text
# Need to be careful - some t() calls might be nested or use different quote styles
for key, val in translations.items():
    # Pattern: {t('key')}
    content = content.replace("{t(" + key + ")}", val)
    # Pattern: t('key') (without braces)
    content = content.replace("t(" + key + ")", val)

# Remove <LanguageSelector /> and <LanguagePrompt /> usages
content = content.replace("              <LanguageSelector />\n", "")
content = content.replace("        {page !== 'admin' && <LanguagePrompt />}\n", "")

# Clean up any remaining empty lines from removed code (double blank lines)
content = re.sub(r"\n{3,}", "\n\n", content)

with open(app_path, "w", encoding="utf-8") as f:
    f.write(content)

print("OK: App.tsx updated")

# ── Step 3: Delete translation files ────────────────────────────────────
files_to_delete = [
    "src/contexts/LanguageContext.tsx",
    "src/i18n/translations.ts",
    "src/components/LanguageSelector.tsx",
    "src/components/LanguagePrompt.tsx",
]

for fp in files_to_delete:
    if os.path.exists(fp):
        os.remove(fp)
        print(f"OK: Deleted {fp}")
    else:
        print(f"WARN: {fp} not found")

print("\n✓ Translation feature removed successfully!")

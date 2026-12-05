import { useTranslation } from 'react-i18next';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { PageBackground } from '../components/layout/PageBackground';
import { Section } from '../components/layout/Section';
import { NAV_ITEMS, SECTION_ID } from '../content/navigation';
import { HeroSection } from '../features/hero';
import { SkillsSection, TechMarquee } from '../features/skills';
import { ProfileProvider } from './ProfileProvider';

// Temporary placeholders so the menu has targets to scroll to.
// Tasks 8–11 replace each one with the real section (experience, projects, certifications, contact).
const PLACEHOLDER_SECTIONS = [
  ...NAV_ITEMS.filter((item) => item.sectionId !== SECTION_ID.skills),
  { sectionId: SECTION_ID.contact, labelKey: 'nav.contact' },
] as const;

export function App() {
  const { t } = useTranslation();

  return (
    // One profile load for the whole page; every section reads it with useProfile().
    <ProfileProvider>
      {/* min-h-dvh on the wrapper (not on <main>) + flex-1 on <main>: the footer sits at the bottom
          on short pages, and header + main + footer never add up to more than the screen for no reason.
          relative + isolate: the background (-z-10) is placed against this wrapper and stays behind the
          content, but above the page color of <html>. */}
      <div className="relative isolate flex min-h-dvh flex-col">
        <PageBackground />
        <Header />
        <main className="flex-1">
          <HeroSection />
          <TechMarquee />
          <SkillsSection />
          {PLACEHOLDER_SECTIONS.map((section) => (
            <Section
              key={section.sectionId}
              sectionId={section.sectionId}
              title={t(section.labelKey)}
              className="min-h-[60vh]"
            />
          ))}
        </main>
        <Footer />
      </div>
    </ProfileProvider>
  );
}

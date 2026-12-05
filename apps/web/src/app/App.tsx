import { useTranslation } from 'react-i18next';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { PageBackground } from '../components/layout/PageBackground';
import { Section } from '../components/layout/Section';
import { NAV_ITEMS, SECTION_ID } from '../content/navigation';
import { CertificationsSection } from '../features/certifications';
import { ExperienceSection } from '../features/experience';
import { HeroSection } from '../features/hero';
import { ProjectsSection } from '../features/projects';
import { SkillsSection, TechMarquee } from '../features/skills';
import { ProfileProvider } from './ProfileProvider';

/** Sections that already have their real component. */
const BUILT_SECTION_IDS: readonly string[] = [
  SECTION_ID.skills,
  SECTION_ID.experience,
  SECTION_ID.projects,
  SECTION_ID.certifications,
];

// Temporary placeholder so the header's Contact link has a target to scroll to.
// Task 11 replaces it with the real contact section.
const PLACEHOLDER_SECTIONS = [
  ...NAV_ITEMS.filter((item) => !BUILT_SECTION_IDS.includes(item.sectionId)),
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
          <ExperienceSection />
          <ProjectsSection />
          <CertificationsSection />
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

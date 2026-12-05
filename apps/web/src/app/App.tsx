import { useTranslation } from 'react-i18next';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { CONTACT_SECTION_ID, NAV_ITEMS } from '../content/navigation';
import { DesignPreview } from '../features/design-preview';
import { ProfileProvider } from './ProfileProvider';

// Temporary placeholders so the menu has targets to scroll to.
// Tasks 7–11 replace each one with the real section (skills, experience, projects, certifications, contact).
const PLACEHOLDER_SECTIONS = [
  ...NAV_ITEMS,
  { sectionId: CONTACT_SECTION_ID, labelKey: 'nav.contact' },
] as const;

export function App() {
  const { t } = useTranslation();

  return (
    // One profile load for the whole page; every section reads it with useProfile().
    <ProfileProvider>
      {/* min-h-dvh on the wrapper (not on <main>) + flex-1 on <main>: the footer sits at the bottom
          on short pages, and header + main + footer never add up to more than the screen for no reason. */}
      <div className="flex min-h-dvh flex-col">
        <Header />
        <main className="flex-1">
          <div className="mx-auto max-w-4xl px-6 py-16">
            <DesignPreview />
          </div>
          {PLACEHOLDER_SECTIONS.map((section) => (
            <section
              key={section.sectionId}
              id={section.sectionId}
              aria-labelledby={`${section.sectionId}-title`}
              className="mx-auto min-h-[60vh] max-w-7xl px-4 py-24 sm:px-6 xl:px-8"
            >
              <h2 id={`${section.sectionId}-title`} className="text-4xl font-bold tracking-tight">
                {t(section.labelKey)}
              </h2>
            </section>
          ))}
        </main>
        <Footer />
      </div>
    </ProfileProvider>
  );
}

import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { PageBackground } from '../components/layout/PageBackground';
import { CertificationsSection } from '../features/certifications';
import { ContactSection } from '../features/contact';
import { ExperienceSection } from '../features/experience';
import { HeroSection } from '../features/hero';
import { ProjectsSection } from '../features/projects';
import { SkillsSection, TechMarquee } from '../features/skills';
import { ProfileProvider } from './ProfileProvider';

export function App() {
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
          <ContactSection />
        </main>
        <Footer />
      </div>
    </ProfileProvider>
  );
}

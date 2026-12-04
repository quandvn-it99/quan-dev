import { LanguageSwitcher } from '../components/ui/LanguageSwitcher';
import { DesignPreview } from '../features/design-preview';

export function App() {
  return (
    <>
      {/* Temporary header: task 5 (feat/p1-header-footer) replaces it with <Header />. */}
      <header className="mx-auto flex max-w-4xl justify-end px-6 pt-6">
        <LanguageSwitcher />
      </header>
      <main className="mx-auto min-h-dvh max-w-4xl px-6 py-16">
        <DesignPreview />
      </main>
    </>
  );
}

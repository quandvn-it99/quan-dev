import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-foreground/6">
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-4 py-7 text-sm text-muted sm:px-6 xl:px-8">
        <p>{t('footer.copyright', { year })}</p>
        <p className="font-mono">{t('footer.builtWith')}</p>
      </div>
    </footer>
  );
}

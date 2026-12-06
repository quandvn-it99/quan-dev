import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-foreground/6">
      <div className="page-container flex flex-wrap justify-between gap-3 py-7 text-sm text-muted">
        <p>{t('footer.copyright', { year })}</p>
        <p className="font-mono">{t('footer.builtWith')}</p>
      </div>
    </footer>
  );
}

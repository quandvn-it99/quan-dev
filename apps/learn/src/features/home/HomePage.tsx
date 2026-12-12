import { useTranslation } from 'react-i18next';
import { PageIntro } from '../../components/layout/PageIntro';

/** Minimal home page (task 3): a title and a short description. The design of the prototype comes later. */
export function HomePage() {
  const { t } = useTranslation();

  return <PageIntro title={t('home.title')} description={t('home.description')} />;
}

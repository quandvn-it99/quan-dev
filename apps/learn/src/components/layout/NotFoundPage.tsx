import { useTranslation } from 'react-i18next';
import { BackHomeLink } from './BackHomeLink';
import { PageIntro } from './PageIntro';

/** Shown for any URL the router does not know (mistyped or old link), inside the normal header and tabs. */
export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <PageIntro title={t('notFound.title')} description={t('notFound.description')}>
      <BackHomeLink />
    </PageIntro>
  );
}

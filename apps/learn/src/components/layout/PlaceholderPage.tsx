import { useTranslation } from 'react-i18next';
import type { NavLabelKey } from '../../content/navigation';
import { BackHomeLink } from './BackHomeLink';
import { PageIntro } from './PageIntro';

type PlaceholderPageProps = {
  /** Label of the page's tab, reused as its heading. */
  titleKey: NavLabelKey;
};

/** Temporary page for a tab whose feature comes in a later task: the tab works, it just says "coming soon". */
export function PlaceholderPage({ titleKey }: PlaceholderPageProps) {
  const { t } = useTranslation();

  return (
    <PageIntro title={t(titleKey)} description={t('placeholder.description')}>
      <BackHomeLink />
    </PageIntro>
  );
}

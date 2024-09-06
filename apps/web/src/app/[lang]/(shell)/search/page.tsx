import { PageLayout } from '@/components/layouts/page-layout';
import { getI18nServer } from '@/i18n/server/i18n-server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import SearchResults from './components/search-results';

export default async function SearchPage(
  props: PageProps & {
    searchParams?: { query?: string; suggest?: string };
    params?: { lang?: string };
  }
) {
  const lang = props.params?.lang || 'en';
  await getI18nServer(lang);

  const searchTerm = props.searchParams?.query ?? '';
  const suggest = props.searchParams?.suggest === 'false' ? false : true;

  return (
    <PageLayout
      PageTitleProps={{
        title: <Trans id="search.title">search.title</Trans>
      }}
    >
      <SearchResults searchTerm={searchTerm} suggest={suggest} />
    </PageLayout>
  );
}

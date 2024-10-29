import { PageLayout } from '@/components/layouts/page-layout';
import { Trans } from '@lingui/macro';
import { PageProps } from '@/types';
import type { Metadata } from 'next';
import { getI18nServer } from '@/i18n/server';
import { CreateMeetupForm } from './components/create-meetup-form';

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const i18n = await getI18nServer(props.params.lang);

  return {
    title: i18n.t({
      id: 'meetups.create.metadata.title',
      message: 'Schedule Meetup'
    })
  };
}

/**
 * Component for creating a new meetup room
 */
const CreateMeetupRoom = async (props: PageProps) => {
  await getI18nServer(props.params.lang);
  return (
    <PageLayout
      PageTitleProps={{
        title: <Trans id={'meetups.create.title'}>Schedule Meetup</Trans>
      }}
      PageBreadcrumbsProps={{
        breadcrumbs: [
          {
            href: '/community/meetups',
            label: (
              <Trans id={'meetups.create.breadcrumb.meetups'}>Meetups</Trans>
            )
          }
        ]
      }}
    >
      <CreateMeetupForm />
    </PageLayout>
  );
};

export default CreateMeetupRoom;

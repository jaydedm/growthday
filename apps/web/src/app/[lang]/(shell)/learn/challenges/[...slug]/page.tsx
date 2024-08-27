import { listChallengeProgress } from '@/api/challenges/list-server';
import { getParentEntity } from '@/api/entities/get-server';
import { isChallengeComplete } from '@/app/[lang]/(shell)/learn/utils/challenge-utils';
import { ChallengeView } from '../../components/challenges/challenge-view';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EntitySidebar } from '../../components/entities/entity-sidebar';
import dynamic from 'next/dynamic';

const RestrictChallengeSidebar = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/restrict-challenge-sidebar'
    ).then((module) => module.RestrictChallengeSidebar),
  { ssr: false }
);

export async function generateMetadata(
  props: PageProps<{ slug: [string, string | undefined] }>
): Promise<Metadata> {
  const [challengeSlugId] = props.params.slug;
  const challenge = await getParentEntity({ slugId: challengeSlugId });
  if (challenge) {
    return generateEntityMetadata(challenge);
  }
  return {};
}

export default async function ChallengePage({
  params,
  searchParams
}: PageProps<{ slug: [string, string | undefined] }, { ref?: string }>) {
  const [challengeSlugId] = params.slug;
  const challenge = await getParentEntity({ slugId: challengeSlugId });

  if (!challenge) {
    return notFound();
  }

  const challengeProgressList = await listChallengeProgress();

  const activeProgressId = challengeProgressList.find(
    (item) =>
      item.entityId === challenge.slugId &&
      !isChallengeComplete(item).isComplete
  )?.id;

  const progressId = searchParams['ref'] || activeProgressId;

  const { title, description } = generateEntityMetadata(challenge);

  const isComplete = Boolean(
    progressId && activeProgressId && progressId !== activeProgressId
  );

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DrawerLayout
        PageBreadcrumbsProps={{
          breadcrumbs: [
            {
              label: <Trans id="learn.title">Learn</Trans>,
              href: '/learn'
            },
            {
              label: <Trans id="learn.challenges">Challenges</Trans>,
              href: `/learn/challenges/${isComplete ? 'completed' : 'active'}`
            }
          ]
        }}
        SocialShareButtonProps={{ title, description }}
        drawerContent={
          <RestrictChallengeSidebar
            challenge={challenge}
            progressId={progressId}
            activeProgressId={activeProgressId}
          >
            <EntitySidebar entity={challenge} />
          </RestrictChallengeSidebar>
        }
      >
        <ChallengeView
          entity={challenge}
          progressId={progressId}
          activeProgressId={activeProgressId}
        />
      </DrawerLayout>
    </HydrationBoundary>
  );
}

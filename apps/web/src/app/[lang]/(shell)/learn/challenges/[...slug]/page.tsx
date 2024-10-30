import { listChallengeProgress } from '@/api/challenges/list-server';
import { getParentEntity } from '@/api/entities/get-server';
import { isChallengeComplete } from '@/app/[lang]/(shell)/learn/utils/challenge-utils';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
import { ChallengeView } from '../../components/challenges/challenge-view';
import { EntitySidebar } from '../../components/entities/entity-sidebar';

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
  const challenge = await getParentEntity({ id: challengeSlugId });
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
  const challenge = await getParentEntity({ id: challengeSlugId });

  if (!challenge) {
    return notFound();
  }

  const challengeProgressList = await listChallengeProgress();

  const activeProgressId = challengeProgressList.find(
    (item) =>
      item.entityId === challenge.id && !isChallengeComplete(item).isComplete
  )?.id;

  const progressId = searchParams['ref'] || activeProgressId;

  const { title, description } = generateEntityMetadata(challenge);

  const isComplete = Boolean(progressId && progressId !== activeProgressId);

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
            <EntitySidebar entity={challenge} noteParentId={activeProgressId} />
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

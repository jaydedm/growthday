import { getI18nServer } from '@/i18n/server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import { DailyAndMonthlyAssessmentPage } from '../components/daily-and-monthly-assessment-page';
import { DailyAssessmentBottomSection } from '../components/daily-assessment-bottom-section';

export default async function DailyAssessmentPage(
  props: PageProps & {
    params?: { lang?: string };
  }
) {
  const lang = props.params?.lang || 'en';
  await getI18nServer(lang);

  return (
    <DailyAndMonthlyAssessmentPage
      HeaderTitle={
        <Trans id="life-scores.assessments.daily.title">Daily Habits</Trans>
      }
      AssessmentBottomSection={
        <DailyAssessmentBottomSection lifescoreType="daily" />
      }
      lifescoreType="daily"
    />
  );
}

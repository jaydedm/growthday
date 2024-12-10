import { v5 as uuidV5 } from 'uuid';
import { IDashboard, IFeaturedVideo } from '../strapi';
import { CreateDashboardItemCardInput, DailyFireEntry } from '../types';
import { UUID_NAMESPACE } from './uuid-namespace';

function getCardItemId(date: string, ...input: Array<string | number>) {
  return uuidV5('DASHBOARD_CARD_ITEM' + date + input.join(''), UUID_NAMESPACE);
}

export function buildDailyfireCardItem(
  entry: IDashboard
): CreateDashboardItemCardInput & {
  dailyFire: DailyFireEntry;
} {
  if (!entry.dailyFire) {
    throw new Error(`Dailyfire not found in dashboard entry: ${entry.id}`);
  }

  return {
    id: getCardItemId(entry.date, 'DAILYFIRE', entry.dailyFire.id),
    date: entry.date,
    type: 'ENTITY',
    order: 1,
    dailyFire: {
      id: entry.dailyFire.id,
      publish_at: entry.date,
      audioLink: entry.dailyFire.url,
      title: entry.dailyFire.title,
      subTitle: entry.dailyFire.description,
      entitlement: entry.dailyFire.entitlement
    }
  };
}

export function buildMorningReviewCardItem(
  entry: IDashboard
): CreateDashboardItemCardInput {
  if (!entry.morningReview) {
    throw new Error(`Morning Review not found in dashboard entry: ${entry.id}`);
  }

  return {
    id: getCardItemId(entry.date, 'JOURNAL', entry.morningReview.id),
    date: entry.date,
    type: 'JOURNAL',
    order: 2,
    image: entry.morningReview.image
      ? {
          height: entry.morningReview.image.height,
          width: entry.morningReview.image.width,
          url: entry.morningReview.image.url,
          cdnId: ''
        }
      : null,
    customPrompt: entry.morningReview.prompt
  };
}

export function buildChecklistCardItem(
  entry: IDashboard
): CreateDashboardItemCardInput {
  return {
    id: getCardItemId(entry.date, 'CHECKLIST'),
    date: entry.date,
    type: 'CHECKLIST',
    order: 3
  };
}

export function buildFeaturedVideoCardItem(
  entry: IDashboard
): CreateDashboardItemCardInput & {
  featuredVideo: IFeaturedVideo;
} {
  if (!entry.featuredVideo) {
    throw new Error(`Featured Video not found in dashboard entry: ${entry.id}`);
  }

  return {
    id: getCardItemId(entry.date, 'FEATURED_VIDEO', entry.featuredVideo.id),
    date: entry.date,
    type: 'ENTITY',
    order: 4,
    featuredVideo: {
      id: entry.featuredVideo.id,
      publish_at: entry.date,
      title: entry.featuredVideo.title,
      description: entry.featuredVideo.description,
      media: entry.featuredVideo.media,
      levels: [],
      entitlement: entry.featuredVideo.entitlement
    }
  };
}

export function buildEveningReviewCardItem(
  entry: IDashboard
): CreateDashboardItemCardInput {
  if (!entry.eveningReview) {
    throw new Error(`Evening Review not found in dashboard entry: ${entry.id}`);
  }

  return {
    id: getCardItemId(entry.date, 'LIFESCORE', entry.eveningReview.id),
    date: entry.date,
    type: 'LIFESCORE',
    order: 5,
    image: entry.eveningReview.image
      ? {
          height: entry.eveningReview.image.height,
          width: entry.eveningReview.image.width,
          url: entry.eveningReview.image.url,
          cdnId: ''
        }
      : null,
    customPrompt: entry.eveningReview.prompt,
    assessmentType: entry.eveningReview.assessment || 'DAILY'
  };
}

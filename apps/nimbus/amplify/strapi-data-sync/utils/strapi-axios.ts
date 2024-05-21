import axios from "axios";
import { plural, singular } from "pluralize";
import {
  StrapiEventData,
  StrapiEventEnum,
} from "../functions/sqs-sync-processor/types";
import { coerceArray } from "../../utils/coerce-array";

const { STRAPI_URL = "", STRAPI_API_KEY = "" } = process.env;

const strapiAxios = axios.create({
  baseURL: `${STRAPI_URL}/api`,
  headers: {
    Authorization: `Bearer ${STRAPI_API_KEY}`,
  },
});

export const strapiModelMap = {
  collection: [
    "achievement",
    "agenda-template",
    "assessment-category",
    "audit-log",
    "author",
    "banner-event",
    "cancel-flow-modal",
    "cancel-flow-scenario",
    "cancelled-membership",
    "challenge",
    "content-tag",
    "course",
    "course-bucket",
    "course-chapter",
    "course-lesson",
    "daily-fire",
    "daily-growth-prompt",
    "daily-journal-message",
    "dashboard-daily",
    "dashboard-monthly",
    "dashboard-promotion",
    "dashboard-prompt",
    "event",
    "featured-video",
    "growth-group-package",
    "hero-carousel",
    "improvement-recommendation",
    "in-product-notification",
    "intent-category",
    "intent-list",
    "keynote",
    "keynote-moderator",
    "life-score-history-message",
    "marketing-campaign",
    "no-membership-message",
    "notification-template",
    "offer",
    "onboard-flow",
    "onboard-modal",
    "onboarding-modal",
    "prompt",
    "prompts-category",
    "recommended-resource",
    "shareable-card",
    "signup-component",
    "signup-flow",
    "subscription-plan",
    "token",
    "user-analytic",
    "workshop",
    "workshop-host",
  ],
  single: [
    "empty-state-message",
    "enterprise-content",
    "enterprise-scorecard",
    "gift-subscription",
    "growth-coin",
    "growth-group-content",
    "mobile-app-version",
    "partner-content",
    "push-notification-primer",
    "referral-content",
    "reset-password",
    "share",
    "signup-page",
    "team-content",
    "upsell",
  ],
};

export const strapiModels = [
  ...strapiModelMap.collection,
  ...strapiModelMap.single,
];

export function isSingleCollectionType(model: string) {
  return strapiModelMap.single.includes(model);
}

strapiAxios.interceptors.request.use((config) => {
  console.log(`Fetching data from Strapi at ${config.url}`);
  return config;
});

strapiAxios.interceptors.response.use(undefined, (error) => {
  console.error(`Error fetching data from Strapi: ${error}`);
  return Promise.reject(Error(`Failed to fetch from Strapi: ${error}`));
});

export function createStrapiEvent(
  entry: any,
  model: string,
  eventType: StrapiEventEnum = StrapiEventEnum.UPDATE,
): StrapiEventData {
  let event = [
    StrapiEventEnum.CREATE,
    StrapiEventEnum.UPDATE,
    StrapiEventEnum.DELETE,
    StrapiEventEnum.PUBLISH,
    StrapiEventEnum.UNPUBLISH,
  ].includes(eventType)
    ? eventType
    : StrapiEventEnum.UPDATE;
  return {
    event,
    model,
    entry,
  };
}

async function fetchPaginatedStrapiItems(
  url: string,
  page = 1,
): Promise<any[]> {
  const { data } = await strapiAxios.get(url, {
    params: {
      populate: 0,
      "fields[0]": "id",
      "pagination[pageSize]": 500,
      "pagination[page]": page,
    },
  });

  if (data.count && page < data.count) {
    return [...data.data, ...(await fetchPaginatedStrapiItems(url, page + 1))];
  }

  return data.data;
}

async function fetchSingleStrapiItem(url: string): Promise<any> {
  const { data } = await strapiAxios.get(url, {
    params: {
      populate: "deep,4",
    },
  });
  return data.data;
}

export async function getStrapiEvents(
  model: string,
  id?: string,
  eventType?: StrapiEventEnum,
): Promise<StrapiEventData[]> {
  const isSingleType = isSingleCollectionType(model);

  if (id) {
    return [createStrapiEvent({ id }, model, eventType)];
  }

  if (isSingleType) {
    return [createStrapiEvent({}, model, eventType)];
  }

  const data = await fetchPaginatedStrapiItems(plural(model));

  return coerceArray(data).map((entry: any) =>
    createStrapiEvent(entry, model, eventType),
  );
}

export async function getStrapiItem(model: string, id: string | number) {
  const isSingleType = isSingleCollectionType(model);
  const url = isSingleType ? singular(model) : `${plural(model)}/${id}`;
  return fetchSingleStrapiItem(url);
}

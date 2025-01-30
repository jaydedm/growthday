import { Logger } from '@aws-lambda-powertools/logger';
import { runGraphqlQuery } from './run-graphql-query';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
dayjs.extend(timezone);

export function isLibsynAsset(locator: string) {
  return locator.includes('traffic.libsyn.com');
}

const createCdnAudioGraphqlQuery = /* GraphQL */ `
  mutation createCdnAudio(
    $filename: String!
    $partitionId: String!
    $url: String!
  ) {
    createCdnAudio(filename: $filename, partitionId: $partitionId, url: $url) {
      id
      cdnUrl
    }
  }
`;

export async function transformLibsynAsset(
  { locator, fileName }: { locator: string; fileName: string },
  logger: Logger
) {
  const apiKey = process.env.APPSYNC_API_KEY;
  if (!apiKey) {
    logger.warn(
      'API_KEY not found in environment, skipping transforming libsyn asset to cdn'
    );
    return locator;
  }
  const partitionId = `audio-assets-${dayjs.utc().format('YYYY-MM')}`;
  const result = await runGraphqlQuery(
    createCdnAudioGraphqlQuery,
    logger,
    {
      partitionId,
      filename: fileName,
      url: locator
    },
    'apiKey'
  );
  return result.createCdnAudio.cdnUrl;
}

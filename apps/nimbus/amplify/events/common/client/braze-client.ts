import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import axios from 'axios';
import { BrazeTrackRequest } from '../types/types-braze';
import { getSSMParameter } from '../utils/ssm-utils';
import { sendBrazeEventsToRudderStack } from './rudderstack-client';

const logger = new Logger({
  serviceName: 'BrazeClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

export async function postBrazeUserTrack(request: BrazeTrackRequest) {
  if (
    !request?.attributes?.length &&
    !request?.events?.length &&
    !request?.purchases?.length
  ) {
    logger.info('Empty Braze request, skipping');
    return null;
  }

  const brazeUrl = await getSSMParameter(`/shared/braze/url`);
  const brazeApiKey = await getSSMParameter(`/shared/braze/api-key`);
  const url = `${brazeUrl}/users/track`;

  logger.info(`POST ${url}`, {
    payload: JSON.stringify(toLogPayload(request), null, 2)
  });
  logger.debug('Braze request payload', { payload: request });

  const response = await axios.post(url, request, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${brazeApiKey}`
    }
  });

  logger.info(`Braze response status: ${response?.status}`);
  logger.debug('Braze response', response?.data);

  await sendBrazeEventsToRudderStack(request);

  return response;
}

function toLogPayload(request: BrazeTrackRequest): any {
  return {
    attributes: request.attributes?.map((it) => {
      return {
        external_id: it.external_id,
        active_entitlement_ids: it.active_entitlement_ids,
        gd_membership_status: it.gd_membership_status
      };
    }),
    events: request.events,
    purchases: request.purchases
  };
}

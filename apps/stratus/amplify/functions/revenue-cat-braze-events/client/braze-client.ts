import { BrazeTrackRequest } from '../types-braze';
import axios from 'axios';
import { getSSMParameter } from '../utils';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';

const logger = new Logger({
  serviceName: 'BrazeClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

export async function postBrazeUserTrack(request: BrazeTrackRequest) {
  const brazeUrl = await getSSMParameter(`/shared/braze/url`);
  const brazeApiKey = await getSSMParameter(`/shared/braze/api-key`);
  const url = `${brazeUrl}/users/track`;

  logger.info(`POST ${url}`, {
    payload: toLogPayload(request)
  });
  logger.debug('Braze request payload', request as any);

  const response = await axios.post(url, request, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${brazeApiKey}`
    }
  });

  logger.info(`Braze response status: ${response?.status}`);
  logger.debug('Braze response', response?.data);

  return response;
}

function toLogPayload(request: BrazeTrackRequest): any {
  return {
    attributes: request.attributes?.map((it) => {
      return {
        external_id: it.external_id,
        entitlement_ids: it.entitlement_ids,
        subscription_status: it.subscription_status
      };
    }),
    events: request.events?.map((it) => {
      return {
        name: it.name,
        external_id: it.external_id
      };
    }),
    purchases: request.purchases?.map((it) => {
      return {
        external_id: it.external_id,
        price: it.price,
        product_id: it.product_id,
        quantity: it.quantity
      };
    })
  };
}

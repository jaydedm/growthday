import { BrazeTrackRequest } from '@/common/types/types-braze';
import axios from 'axios';
import { writeLog } from './logger';

export async function postTrackToBraze(
  trackRequest: BrazeTrackRequest,
  config: {
    BRAZE_API_ENDPOINT: string;
    BRAZE_API_KEY: string;
  }
) {
  try {
    const response = await axios.post(
      `${config.BRAZE_API_ENDPOINT}/users/track`,
      trackRequest,
      {
        headers: {
          Authorization: `Bearer ${config.BRAZE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.message !== 'success') {
      throw new Error(`Braze API returned: ${response.data.message}`);
    }

    return response.data;
  } catch (error: any) {
    console.error(`Error sending to Braze: ${error.message}`);
    throw error;
  }
}

export async function postCampaignTriggerToBraze<T>(
  brazeRequest: T,
  config: {
    brazeHost: string;
    brazeApiKey: string;
  }
) {
  try {
    const url = `${config.brazeHost}/campaigns/trigger/send`;
    writeLog(`POST: ${url}`);

    const response = await axios.post(url, brazeRequest, {
      headers: {
        Authorization: `Bearer ${config.brazeApiKey}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.data.message !== 'success') {
      throw new Error(`Braze API returned: ${response.data.message}`);
    }

    return response.data;
  } catch (error: any) {
    console.error(`Error sending to Braze: ${error.message}`);
    throw error;
  }
}

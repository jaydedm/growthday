import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import axios, { AxiosError } from 'axios';

let revenueCatApiKey: string | undefined;
const revenueCatApiBaseUrl = 'https://api.revenuecat.com/v1/';

/**
 * Retrieves the RevenueCat API key from AWS Parameter Store.
 * @returns A Promise that resolves to the RevenueCat API key.
 * @throws Error if the API key cannot be retrieved.
 */
async function getRevenueCatApiKey(): Promise<string> {
  if (!revenueCatApiKey) {
    revenueCatApiKey = await getParameter(
      '/amplify/nimbus/function/prod/revenuecat/api-key'
    );
    if (!revenueCatApiKey) {
      throw new Error('Failed to retrieve RevenueCat API key');
    }
  }
  return revenueCatApiKey;
}

/**
 * Retrieves customer information from RevenueCat.
 * @param customerUuid - The UUID of the customer to retrieve information for.
 * @returns A Promise that resolves to the customer information object.
 * @throws Error if the API request fails.
 */
export async function getCustomerInfo(customerUuid: string): Promise<any> {
  const apiKey = await getRevenueCatApiKey();
  try {
    const response = await axios.get(
      `${revenueCatApiBaseUrl}subscribers/${customerUuid}`,
      {
        headers: { Authorization: `Bearer ${apiKey}` }
      }
    );
    return {
      requestDate: response.data.request_date,
      subscriber: {
        entitlements: response.data.subscriber.entitlements,
        firstSeen: response.data.subscriber.first_seen,
        managementUrl: response.data.subscriber.management_url,
        nonSubscriptions: response.data.subscriber.non_subscriptions,
        originalAppUserId: response.data.subscriber.original_app_user_id,
        originalApplicationVersion:
          response.data.subscriber.original_application_version,
        originalPurchase_date: response.data.subscriber.original_purchase_date,
        otherPurchases: response.data.subscriber.other_purchases,
        subscriptions: response.data.subscriber.subscriptions
      }
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      // This is an Axios error
      const axiosError = error as AxiosError;
      throw new Error(
        `Failed to retrieve customer info: ${axiosError.message}`
      );
    } else {
      // This is an unknown error
      throw new Error('Failed to retrieve customer info: Unknown error');
    }
  }
}

/**
 * Updates a receipt in RevenueCat.
 * @param customerUuid - The UUID of the customer associated with the receipt.
 * @param receiptInfo - The receipt information (stripe subscription Id) to update.
 * @throws Error if the API request fails.
 */
export async function updateRevenueCatReceipt(
  customerUuid: string,
  receiptInfo: string
): Promise<void> {
  const apiKey = await getRevenueCatApiKey();
  try {
    await axios.post(
      `${revenueCatApiBaseUrl}receipts`,
      {
        app_user_id: customerUuid,
        fetch_token: receiptInfo
      },
      {
        headers: { Authorization: `Bearer ${apiKey}` }
      }
    );
  } catch (error) {
    if (axios.isAxiosError(error)) {
      // This is an Axios error
      const axiosError = error as AxiosError;
      throw new Error(
        `Failed to update RevenueCat receipt: ${axiosError.message}`
      );
    } else {
      // This is an unknown error
      throw new Error('Failed to update RevenueCat receipt: Unknown error');
    }
  }
}

/**
 * Retrieves entitlement information for a specific offer from RevenueCat.
 * @param customerUuid - The UUID of the customer.
 * @param offerId - The ID of the offer to retrieve entitlement for.
 * @returns A Promise that resolves to the entitlement information.
 * @throws Error if the entitlement is not found or if the API request fails.
 */
export async function getEntitlement(
  customerUuid: string,
  offerId: string
): Promise<any> {
  const customerInfo = await getCustomerInfo(customerUuid);
  const entitlement = customerInfo.entitlements[offerId];
  if (!entitlement) {
    throw new Error(`Entitlement not found for offer: ${offerId}`);
  }
  return entitlement;
}

export async function createUserAndGrantEntitlement(
  customerUuid: string,
  email: string,
  name: string,
  entitlementId: string,
  endTimeMs: number
): Promise<any> {
  // create or get customer
  await getCustomerInfo(customerUuid);

  let attributes: Record<
    RevenueCatAttributes | string,
    RevenueCatAttribute | null
  > = {};

  if (name) {
    attributes[RevenueCatAttributes.DISPLAY_NAME] = { value: name };
  }

  if (email) {
    attributes[RevenueCatAttributes.EMAIL] = { value: email };
  }

  // Update the RC user with new attributes
  const res = await updateSubscriberAttributes(customerUuid, attributes);

  // grant the entitlement
  await grantEntitlement(customerUuid, entitlementId, endTimeMs);
}

/**
 * Grants an entitlement to a user in RevenueCat
 *
 * @param userId - The user's identifier
 * @param entitlementId - The entitlement identifier to grant
 * @param endTimeMs - End time in milliseconds
 */
export async function grantEntitlement(
  userId: string,
  entitlementId: string,
  endTimeMs: number
): Promise<void> {
  try {
    await getCustomerInfo(userId);

    await axios.post(
      `${revenueCatApiBaseUrl}subscribers/${userId}/entitlements/${entitlementId}/promotional`,
      {
        end_time_ms: endTimeMs
      },
      {
        headers: {
          Authorization: `Bearer ${await getRevenueCatApiKey()}`,
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        `RevenueCat API Error: ${error.response?.data?.message || error.message}`
      );
    }

    throw new Error('Failed to grant entitlement');
  }
}

// Enum for RevenueCat standard attributes with documentation links
// https://www.revenuecat.com/docs/customers/customer-attributes
export enum RevenueCatAttributes {
  EMAIL = '$email',
  DISPLAY_NAME = '$displayName',
  PHONE_NUMBER = '$phoneNumber',
  CAMPAIGN = '$campaign'
}
export type RevenueCatAttribute = {
  value: string | null;
  updated_at_ms?: number;
};

/**
 * Updates subscriber attributes in RevenueCat.
 * @param customerUuid - The UUID of the customer to update.
 * @param attributes - A record of attributes to update (key-value pairs).
 * @returns A Promise that resolves when the update is successful.
 * @throws Error if the API request fails.
 */
export async function updateSubscriberAttributes(
  customerUuid: string,
  attributes: Record<RevenueCatAttributes | string, RevenueCatAttribute | null>
): Promise<void> {
  const apiKey = await getRevenueCatApiKey();
  try {
    console.log(`updating attributes for ${customerUuid}`);
    console.log(`attributes: ${attributes}`);

    const response = await axios.post(
      `${revenueCatApiBaseUrl}subscribers/${customerUuid}/attributes`,
      { attributes },
      {
        headers: { Authorization: `Bearer ${apiKey}` }
      }
    );
    console.log('Subscriber attributes updated successfully:', response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      throw new Error(
        `Failed to update subscriber attributes: ${axiosError.message}`
      );
    } else {
      throw new Error('Failed to update subscriber attributes: Unknown error');
    }
  }
}

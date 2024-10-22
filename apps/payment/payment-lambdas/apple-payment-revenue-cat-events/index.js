const {
  AppStoreServerAPIClient,
  Environment
} = require('@apple/app-store-server-library');
const { SSMClient, GetParametersCommand } = require('@aws-sdk/client-ssm');
const axios = require('axios');
const ssmClient = new SSMClient();

// RevenueCat API endpoints
const REVENUECAT_RECEIPTS_URL = 'https://api.revenuecat.com/v1/receipts';
const REVENUECAT_SUBSCRIBERS_URL = 'https://api.revenuecat.com/v1/subscribers';

// GrowthDay API endpoints
const GET_USER_PROFILE_URL =
  'https://api.growthday.com/users/getUserProfileForRevenueCatWebhook/APPLE?externalId=';

// SSM Parameter paths
const SSM_PARAMS = {
  APPLE_ISSUER_ID: '/config/growthday_prod/apple.issuer.id',
  APPLE_KEY_ID: '/config/growthday_prod/apple.key.id',
  APPLE_BUNDLE_ID: '/config/growthday_prod/apple.bundle.id',
  APPLE_KEY: '/config/growthday_prod/apple.key',
  REVENUECAT_APPLE_API_KEY: '/config/growthday_prod/revenuecat.apple.api.key',
  REVENUECAT_GENERAL_API_KEY: '/config/growthday_prod/revenuecat.stripe.key',
  USER_PROFILE_API_KEY: '/config/growthday_prod/user.profile.api.key'
};

// Start date for transaction history (January 1, 2021)
const TRANSACTION_HISTORY_START_DATE = 1609498800;

exports.handler = async (event) => {
  console.log('Received event:', JSON.stringify(event, null, 2));

  try {
    // Parse the original event from SQS message
    const originalEvent = JSON.parse(event.Records[0].body).detail.properties;

    // Extract original transaction ID from receipt info
    let originalTransactionId;
    if (
      originalEvent.unified_receipt.latest_receipt_info &&
      originalEvent.unified_receipt.latest_receipt_info.length > 0
    ) {
      originalTransactionId =
        originalEvent.unified_receipt.latest_receipt_info[0]
          .original_transaction_id;
    }

    const userProfile = await getUserProfile(originalTransactionId);
    if (userProfile) {
      // Get all required parameters from SSM
      const [
        issuerId,
        keyId,
        bundleId,
        encodedKey,
        revenueCatAppleApiKey,
        revenueCatGeneralApiKey
      ] = await Promise.all([
        getSSMParameter(SSM_PARAMS.APPLE_ISSUER_ID),
        getSSMParameter(SSM_PARAMS.APPLE_KEY_ID),
        getSSMParameter(SSM_PARAMS.APPLE_BUNDLE_ID),
        getSSMParameter(SSM_PARAMS.APPLE_KEY),
        getSSMParameter(SSM_PARAMS.REVENUECAT_APPLE_API_KEY),
        getSSMParameter(SSM_PARAMS.REVENUECAT_GENERAL_API_KEY)
      ]);

      // Initialize AppStoreServerAPIClient
      const client = new AppStoreServerAPIClient(
        encodedKey,
        keyId,
        issuerId,
        bundleId,
        Environment.PRODUCTION
      );

      // Get transaction history from Apple
      console.log(
        'Fetching transaction history from Apple for ID:',
        originalTransactionId
      );
      const appleResponse = await client.getTransactionHistory(
        originalTransactionId,
        null,
        { startDate: TRANSACTION_HISTORY_START_DATE }
      );

      if (
        !appleResponse.signedTransactions ||
        appleResponse.signedTransactions.length === 0
      ) {
        throw new Error('No transaction data found from Apple API');
      }

      const transactionData = appleResponse.signedTransactions[0];
      console.log('Apple transaction data received:', transactionData);

      // Call RevenueCat receipts endpoint to validate and store the receipt
      const receiptResponse = await axios.post(
        REVENUECAT_RECEIPTS_URL,
        {
          app_user_id: userProfile.uuid,
          fetch_token: transactionData // Using the Apple transaction data instead of original event
        },
        {
          headers: {
            'X-Platform': 'ios',
            Authorization: `Bearer ${revenueCatAppleApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('RevenueCat receipt response:', receiptResponse.data);

      // Update subscriber attributes in RevenueCat
      const attributesResponse = await axios.post(
        `${REVENUECAT_SUBSCRIBERS_URL}/${userProfile.uuid}/attributes`,
        {
          attributes: {
            $displayName: { value: userProfile.fullName },
            $email: { value: userProfile.email },
            $phoneNumber: { value: userProfile.phoneNumber }
          }
        },
        {
          headers: {
            Authorization: `Bearer ${revenueCatGeneralApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('RevenueCat attributes response:', attributesResponse.data);
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Processing completed successfully' })
    };
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
};

/**
 * Fetches user profile from GrowthDay API using apple transaction ID
 * @param {string} transactionId - The customer's original transaction ID
 * @returns {Promise<Object|null>} The user profile data or null if not found
 */
async function getUserProfile(transactionId) {
  try {
    const apiKey = await getSSMParameter(SSM_PARAMS.USER_PROFILE_API_KEY);
    const response = await fetch(GET_USER_PROFILE_URL + transactionId, {
      method: 'GET',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      return Object.keys(data).length ? data : null;
    } else {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
  } catch (error) {
    console.error(
      'Error calling getUserProfileForRevenueCatWebhook API:',
      error
    );
    throw error;
  }
}

/**
 * Retrieves a parameter from AWS Systems Manager Parameter Store
 * @param {string} parameterName - The name/path of the parameter to retrieve
 * @returns {Promise<string>} The parameter value
 * @throws {Error} If the parameter is not found
 */
async function getSSMParameter(parameterName) {
  const getParametersCommand = new GetParametersCommand({
    Names: [parameterName],
    WithDecryption: true
  });
  const ssmResponse = await ssmClient.send(getParametersCommand);
  if (ssmResponse.Parameters && ssmResponse.Parameters.length) {
    return ssmResponse.Parameters[0].Value;
  } else {
    throw new Error(`SSM Parameter ${parameterName} is not set.`);
  }
}

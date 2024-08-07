const { SSMClient, GetParametersCommand } = require("@aws-sdk/client-ssm");
const ssmClient = new SSMClient();

const REVENUECAT_APPLE_WEBHOOK_URL = "https://api.revenuecat.com/v1/incoming-webhooks/apple-server-to-server-notification/EKykeDdsKsTwFIoxDXzetfqULKzmSNjQ";
const REVENUECAT_CUSTOMER_API_URL = "https://api.revenuecat.com/v1/subscribers/";
const GET_USER_PROFILE_URL = "https://api.growthday.com/users/getUserProfileForRevenueCatWebhook/APPLE?externalId=";

exports.handler = async (event) => {
  console.log('Received event:', JSON.stringify(event, null, 2));

  try {
    const originalEvent = JSON.parse(event.Records[0].body).detail.properties;

    let originalTransactionId;
    if (originalEvent.unified_receipt.latest_receipt_info && originalEvent.unified_receipt.latest_receipt_info.length > 0) {
      originalTransactionId = originalEvent.unified_receipt.latest_receipt_info[0].original_transaction_id;
    }

    const userProfile = await getUserProfile(originalTransactionId);
    if (userProfile) {
      const revenueCatAuthKey = await getSSMParameter('/config/growthday_prod/revenuecat.stripe.key');
      await updateRevenueCatCustomer(revenueCatAuthKey, userProfile);
    }
    const apiResponse = await forwardToRevenueCat(originalEvent);
    console.log('RevenueCat Webhook API response:', apiResponse);

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Processing completed successfully' }),
    };
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
};

async function getUserProfile(customerId) {
  try {
    const apiKey = await getSSMParameter('/config/growthday_prod/user.profile.api.key');
    const response = await fetch(GET_USER_PROFILE_URL + customerId, {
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
    console.error('Error calling getUserProfileForRevenueCatWebhook API:', error);
    throw error;
  }
}

async function updateRevenueCatCustomer(authKey, userProfile) {
  const { uuid, fullName, email, phoneNumber } = userProfile;

  try {

    // Call the GET endpoint
    await fetch(`${REVENUECAT_CUSTOMER_API_URL}${uuid}`, {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + authKey,
        'Content-Type': 'application/json'
      }
    });

    const response = await fetch(`${REVENUECAT_CUSTOMER_API_URL}${uuid}/attributes`, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + authKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        attributes: {
          "$displayName": { "value": fullName },
          "$email": { "value": email },
          "$phoneNumber": { "value": phoneNumber }
        }
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating RevenueCat customer:', error);
    throw error;
  }
}

async function forwardToRevenueCat(event) {
  try {
    const response = await fetch(REVENUECAT_APPLE_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(event)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error forwarding to RevenueCat:', error);
    throw error;
  }
}

async function getSSMParameter(parameterName) {
  const getParametersCommand = new GetParametersCommand({
    Names: [parameterName],
    WithDecryption: true,
  });
  const ssmResponse = await ssmClient.send(getParametersCommand);
  if (ssmResponse.Parameters && ssmResponse.Parameters.length) {
    return ssmResponse.Parameters[0].Value;
  } else {
    throw new Error(`SSM Parameter ${parameterName} is not set.`);
  }
}

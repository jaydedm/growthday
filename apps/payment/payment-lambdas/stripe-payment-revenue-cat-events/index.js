const { SSMClient, GetParametersCommand } = require("@aws-sdk/client-ssm");
const ssmClient = new SSMClient();

const REVENUECAT_INVOICE_API_URL = "https://api.revenuecat.com/v1/receipts";
const REVENUECAT_CUSTOMER_API_URL = "https://api.revenuecat.com/v1/subscribers/";
const GET_USER_PROFILE_URL = "https://api.growthday.com/users/getUserProfileForRevenueCatWebhook/STRIPE?externalId=";

exports.handler = async (event) => {
  console.log('Received event:', JSON.stringify(event, null, 2));

  try {
    const originalEvent = JSON.parse(event.Records[0].body).detail.properties;

    if (!isValidEventObject(originalEvent.type)) {
      return;
    }

    const customerId = originalEvent.data.object.customer;
    const userProfile = await getUserProfile(customerId);

    if (userProfile) {
      const revenueCatAuthKey = await getSSMParameter('/config/growthday_prod/revenuecat.stripe.key');
      const apiResponse = await createRevenueCatInvoice(revenueCatAuthKey, userProfile.uuid, originalEvent);
      await updateRevenueCatCustomer(revenueCatAuthKey, userProfile);
      console.log('RevenueCat Invoice API response:', apiResponse);
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Processing completed successfully' }),
    };
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
};

function isValidEventObject(object) {
  return ['customer.subscription.created', 'checkout.session.completed'].includes(object);
}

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

async function createRevenueCatInvoice(authKey, userId, event) {
  if (!event.data.object.id) {
    return;
  }

  try {
    const response = await fetch(REVENUECAT_INVOICE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Platform': 'stripe',
        'Authorization': 'Bearer ' + authKey,
      },
      body: JSON.stringify({
        app_user_id: userId,
        fetch_token: event.data.object.id
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating RevenueCat invoice:', error);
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

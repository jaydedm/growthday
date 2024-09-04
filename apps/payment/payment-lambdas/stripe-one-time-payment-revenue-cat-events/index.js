const { SSMClient, GetParametersCommand } = require('@aws-sdk/client-ssm');
const axios = require('axios');

const ssmClient = new SSMClient();
const REVENUECAT_CUSTOMER_API_URL =
  'https://api.revenuecat.com/v1/subscribers/';
const GET_USER_PROFILE_URL =
  'https://api.growthday.com/users/getUserProfileForRevenueCatWebhook/STRIPE?externalId=';
const EXTERNAL_PURCHASE_API_URL =
  'https://api.revenuecat.com/v1/receipts/external';

exports.handler = async (event) => {
  console.log('Received event:', JSON.stringify(event, null, 2));

  try {
    const stripeEvent = JSON.parse(event.Records[0].body).detail.properties;
    const invoice = stripeEvent.data.object;

    if (invoice.billing_reason !== 'manual' || invoice.status !== 'paid') {
      console.log('Invoice is not for one time paid offer so skip it');
      return;
    }

    const customerId = invoice.customer;
    const userProfile = await getUserProfile(customerId);

    if (userProfile) {
      await callExternalPurchaseAPI(invoice, userProfile.uuid);
      const revenueCatAuthKey = await getSSMParameter(
        '/config/growthday_prod/revenuecat.stripe.key'
      );
      await updateRevenueCatCustomer(revenueCatAuthKey, userProfile);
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

async function getUserProfile(customerId) {
  try {
    const apiKey = await getSSMParameter(
      '/config/growthday_prod/user.profile.api.key'
    );
    const response = await axios.get(GET_USER_PROFILE_URL + customerId, {
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json'
      }
    });

    return response.data && Object.keys(response.data).length
      ? response.data
      : null;
  } catch (error) {
    console.error(
      'Error calling getUserProfileForRevenueCatWebhook API:',
      error
    );
    throw error;
  }
}

async function callExternalPurchaseAPI(invoice, uuid) {
  const apiKey = await getSSMParameter(
    '/config/growthday_prod/revenuecat.external.key'
  );
  const data = {
    purchase: {
      object: 'external_purchase',
      customer_id: uuid,
      source_purchase_identifier: invoice.lines.data[0].id,
      source_product_identifier: invoice.lines.data[0].price.id,
      updated_at: new Date(
        invoice.status_transitions.paid_at * 1000
      ).toISOString(),
      status: 'owned',
      environment: 'production'
    },
    payment: {
      object: 'external_purchase_payment',
      source_purchase_identifier: invoice.lines.data[0].id,
      payment_identifier: invoice.lines.data[0].id,
      processed_at: new Date(
        invoice.status_transitions.paid_at * 1000
      ).toISOString(),
      amount_in_local_currency: {
        currency: invoice.currency.toUpperCase(),
        gross: parseFloat((invoice.total / 100).toFixed(2))
      },
      amount_in_usd: {
        gross: parseFloat((invoice.total / 100).toFixed(2))
      }
    }
  };

  await axios.post(EXTERNAL_PURCHASE_API_URL, data, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    }
  });
}

async function updateRevenueCatCustomer(authKey, userProfile) {
  const { uuid, fullName, email, phoneNumber } = userProfile;

  try {
    await axios.post(
      `${REVENUECAT_CUSTOMER_API_URL}${uuid}/attributes`,
      {
        attributes: {
          $displayName: { value: fullName },
          $email: { value: email },
          $phoneNumber: { value: phoneNumber }
        }
      },
      {
        headers: {
          Authorization: `Bearer ${authKey}`,
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    console.error('Error updating RevenueCat customer:', error);
    throw error;
  }
}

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

const APPLE_WEBHOOK_URL = 'https://api.growthday.com/appleIap/webhook';

exports.handler = async (event) => {
  console.log('Received event:', JSON.stringify(event, null, 2));

  try {
    const originalEvent = JSON.parse(event.Records[0].body).detail.properties;
    await processAppleWebhook(originalEvent);
    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Processing completed successfully' })
    };
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
};

async function processAppleWebhook(eventData) {
  try {
    const response = await fetch(APPLE_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(eventData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error calling Apple webhook API:', error);
    throw error;
  }
}

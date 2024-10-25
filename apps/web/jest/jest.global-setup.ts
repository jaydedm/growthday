module.exports = () => {
  process.env.APP_URL = process.env.NEXT_PUBLIC_APP_URL =
    'http://localhost:3000';
  process.env.NEXT_PUBLIC_RUDDERSTACK_WRITE_KEY = 'random-rudderstack-key';
  process.env.NEXT_PUBLIC_RUDDERSTACK_DATA_PLANE_URL = 'https://example.com';
  process.env.NEXT_PUBLIC_BRAZE_API_KEY = 'random-braze-key';
  process.env.NEXT_PUBLIC_BRAZE_SDK_ENDPOINT = 'https://example.com';
};

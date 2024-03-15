module.exports = () => {
  process.env.APP_URL = 'http://localhost:3000';
  process.env.RUDDERSTACK_DATA_PLANE_URL = 'https://example.com';
  process.env.RUDDERSTACK_WRITE_KEY = 'random-key';
};

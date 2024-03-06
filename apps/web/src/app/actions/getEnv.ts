'use server';

/**
 * A utility function to selectively provide server env variables to the client.
 */
export async function getEnv() {
  return {
    rudderStack: {
      writeKey: process.env.RUDDERSTACK_WRITE_KEY!,
      dataPlaneURL: process.env.RUDDERSTACK_DATA_PLANE_URL!
    }
  }
}

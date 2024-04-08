// Function to encode a string to base64
export function encodeBase64(data: string): string {
  // Check if Buffer is available for Node.js environment
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(data).toString('base64');
  } else {
    // Use btoa for browser environment
    return window.btoa(data);
  }
}

// Function to decode a base64 string
export function decodeBase64(data: string): string {
  // Check if Buffer is available for Node.js environment
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(data, 'base64').toString('ascii');
  } else {
    // Use atob for browser environment
    return window.atob(data);
  }
}

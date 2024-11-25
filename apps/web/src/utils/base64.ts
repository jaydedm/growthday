import { Buffer } from 'buffer/';

// Function to encode a string to base64
export function encodeBase64(data: string): string {
  return Buffer.from(data).toString('base64');
}

// Function to decode a base64 string
export function decodeBase64(data: string): string {
  return Buffer.from(data, 'base64').toString();
}

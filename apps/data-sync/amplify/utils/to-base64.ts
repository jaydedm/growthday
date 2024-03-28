export function toBase64(input: string) {
  return Buffer.from(input).toString("base64");
}

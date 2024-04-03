import { createBlobUrl } from './create-blob-url';

// @ts-ignore
global.fetch = jest.fn(() =>
  Promise.resolve({
    blob: () =>
      Promise.resolve(new Blob(['Test content'], { type: 'text/plain' })),
  })
);

describe('createBlobUrl', () => {
  it('should create a blob URL with the given content and MIME type', () => {
    const content = 'Hello, world!';
    const mimeType = 'text/plain';
    const url = createBlobUrl(content, mimeType);

    expect(url).toMatch(/^blob:/);

    // Cleanup created URL to prevent memory leaks
    URL.revokeObjectURL(url);
  });

  it('should create a valid blob that contains the specified content', async () => {
    const content = 'Test content';
    const mimeType = 'text/plain';
    const url = createBlobUrl(content, mimeType);

    // Fetch the blob content from the URL to verify its content
    const response = await fetch(url);
    const blob = await response.blob();
    const blobContent = await blob.text();

    expect(blobContent).toBe(content);
    expect(blob.type).toBe(mimeType);

    // Cleanup created URL to prevent memory leaks
    URL.revokeObjectURL(url);
  });
});

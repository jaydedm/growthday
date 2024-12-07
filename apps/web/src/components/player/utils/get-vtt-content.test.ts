import { ThumbPreview } from '@/__generated__/API';
import { getVttContent } from './get-vtt-content';

describe('getVttContent', () => {
  it('should generate valid VTT content for a given ThumbPreview input', () => {
    const thumbPreview: ThumbPreview = {
      __typename: 'ThumbPreview',
      url: 'path/to/sprite.png',
      frameHeight: 90,
      width: 1920,
      height: 1080,
      frameWidth: 160,
      frameCount: 100,
      duration: 200
    };
    const vttContent = getVttContent(thumbPreview);
    expect(vttContent).toBeDefined();
    expect(vttContent).toContain('WEBVTT');
    expect(vttContent).toMatch(/00:00:00.000 --> 00:00:02.000/); // Check for a specific timestamp format
  });

  it('should return undefined if the input is undefined', () => {
    const vttContent = getVttContent(undefined);
    expect(vttContent).toBeUndefined();
  });

  it('should return undefined if the input is null', () => {
    const vttContent = getVttContent(null);
    expect(vttContent).toBeUndefined();
  });

  // Additional test case to verify the details of the generated VTT content
  it('should correctly calculate frame positions and timings in the VTT content', () => {
    const thumbPreview: ThumbPreview = {
      __typename: 'ThumbPreview',
      url: 'path/to/sprite.png',
      frameHeight: 90,
      width: 320,
      height: 240,
      frameWidth: 160,
      frameCount: 4,
      duration: 4
    };
    const vttContent = getVttContent(thumbPreview);
    expect(vttContent).toContain('WEBVTT');
    expect(vttContent).toContain(
      '00:00:00.000 --> 00:00:01.000\npath/to/sprite.png#xywh=0,0,160,90'
    );
    expect(vttContent).toContain(
      '00:00:01.000 --> 00:00:02.000\npath/to/sprite.png#xywh=160,0,160,90'
    );
    expect(vttContent).toContain(
      '00:00:02.000 --> 00:00:03.000\npath/to/sprite.png#xywh=0,90,160,90'
    );
    expect(vttContent).toContain(
      '00:00:03.000 --> 00:00:04.000\npath/to/sprite.png#xywh=160,90,160,90'
    );
  });
});

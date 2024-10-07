import { AssetsBuilder } from './asset-builder';

describe('AssetsBuilder', () => {
  it('builds array of assets from entry', () => {
    const entry = {
      media: {
        wistiaId: 'wistia-id',
        vimeoId: 'vimeo-id',
        file: { url: 'file-url', ext: 'mp3' },
        url: 'file-url'
      },
      audioContents: [
        {
          url: 'audio-url-1'
        },
        {
          url: 'audio-url-2'
        },
        {
          url: 'file-url'
        }
      ],
      mp3Content: {
        url: 'file-url'
      },
      mp3Link: 'file-url.mp3',
      wistiaId: 'wistia-id-old'
    };
    const slugId = 'slug-id';

    const assets = new AssetsBuilder(entry, slugId)
      .transform()
      .transformOldAudioAssets()
      .transformOldWistiaAssets()
      .build();

    expect(assets).toEqual([
      {
        wistiaId: 'wistia-id',
        parentId: 'slug-id'
      },
      {
        vimeoId: 'vimeo-id',
        parentId: 'slug-id'
      },
      {
        url: 'file-url',
        ext: 'mp3',
        parentId: 'slug-id'
      },
      {
        url: 'audio-url-1',
        parentId: 'slug-id'
      },
      {
        url: 'audio-url-2',
        parentId: 'slug-id'
      },
      {
        url: 'file-url.mp3',
        parentId: 'slug-id'
      },
      {
        wistiaId: 'wistia-id-old',
        parentId: 'slug-id'
      }
    ]);
  });
});

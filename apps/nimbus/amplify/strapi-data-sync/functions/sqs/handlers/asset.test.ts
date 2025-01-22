import { AssetHandler } from './asset';

jest.mock('../../../../functions/utils/appsync-client', () => ({
  runGraphqlQuery: jest.fn().mockResolvedValue({ data: {} }),
  appsyncClient: {
    graphql: jest.fn().mockResolvedValue({
      data: {} // You can adjust this to match what you expect the query to return
    })
  }
}));

describe('AssetHandler', () => {
  let handler: AssetHandler;

  const EXAMPLE_VIDEO_URL = 'http://example.com/video.mp4';
  const EXAMPLE_TITLE = 'Example Video';
  const EXAMPLE_VIDEO_MIME = 'video/mp4';
  const EXAMPLE_PARENT_ID = 'parent123';
  const EXAMPLE_WISTIA_ID = 'f912jadfz';
  const EXAMPLE_VIMEO_ID = 'fake-vimeo-id';
  const EXAMPLE_FILE_URL = 'file://somewhere/fake-image-id.png';
  const EXAMPLE_FILE_MIME = 'image/png';
  const EXAMPLE_DESCRIPTION = 'An example description';
  const EXAMPLE_AUDIO_URL =
    'https://traffic.libsyn.com/Transformation_Week_Day_1_for_2020y.mp3';
  const EXAMPLE_AUDIO_PARENT_ID = 'transformation-week-day-1-clarity';
  const EXAMPLE_AUDIO_ENTRY_TYPE = 'AUDIO_URL';
  const EXAMPLE_AUDIO_TITLE = 'Transformation_Week_Day_1_for_2020y.mp3';

  beforeEach(() => {
    handler = new AssetHandler();
    jest.clearAllMocks();
  });

  it('should correctly transform entry with VIDEO_URL type', () => {
    const result = handler.transform({
      url: 'https://fast.wistia.com/embed/medias/ogillb4d9f.m3u8',
      parentId: 'secrets-to-happiness-285',
      type: 'VIDEO_URL'
    });

    expect(result).toEqual({
      assetType: 'VIDEO_URL',
      description: '',
      id: '95149ab1-2018-5191-919d-5a8ae0e75e90',
      locator: 'https://fast.wistia.com/embed/medias/ogillb4d9f.m3u8',
      title: 'ogillb4d9f.m3u8'
    });
  });

  it('should correctly transform entry with URL, title, and description', () => {
    const result = handler.transform({
      url: EXAMPLE_VIDEO_URL,
      title: EXAMPLE_TITLE,
      description: EXAMPLE_DESCRIPTION,
      mime: EXAMPLE_VIDEO_MIME,
      parentId: EXAMPLE_PARENT_ID
    });

    expect(result).toEqual({
      id: 'e3cfef11-b72c-59b0-a5bd-91d2b43f1baa',
      locator: EXAMPLE_VIDEO_URL,
      title: EXAMPLE_TITLE,
      assetType: 'VIDEO_URL',
      description: EXAMPLE_DESCRIPTION
    });
  });

  it('should correctly transform entry with WistiaId, title, and description', () => {
    const result = handler.transform({
      wistiaId: EXAMPLE_WISTIA_ID,
      title: EXAMPLE_TITLE,
      description: EXAMPLE_DESCRIPTION
    });

    expect(result).toEqual({
      id: 'aff1e777-7ea5-5c6d-a4ef-d07ca07f1e30',
      locator: EXAMPLE_WISTIA_ID,
      title: EXAMPLE_TITLE,
      assetType: 'WISTIA_ID',
      description: EXAMPLE_DESCRIPTION
    });
  });

  it('should correctly transform entry with VIMEO_ID, title, and description', () => {
    const result = handler.transform({
      vimeoId: EXAMPLE_VIMEO_ID,
      title: EXAMPLE_TITLE,
      description: EXAMPLE_DESCRIPTION
    });

    expect(result).toEqual({
      id: 'f63db411-35a9-5bdc-845f-617ab178049d',
      locator: EXAMPLE_VIMEO_ID,
      title: EXAMPLE_TITLE,
      assetType: 'VIMEO_ID',
      description: EXAMPLE_DESCRIPTION
    });
  });

  it('should correctly transform entry with a file, title, and description', () => {
    const result = handler.transform({
      file: {
        url: EXAMPLE_FILE_URL
      },
      mime: EXAMPLE_FILE_MIME,
      title: EXAMPLE_TITLE,
      description: EXAMPLE_DESCRIPTION
    });

    expect(result).toEqual({
      id: '48231874-facc-5942-af0a-876618e5cb83',
      locator: EXAMPLE_FILE_URL,
      title: EXAMPLE_TITLE,
      assetType: 'IMAGE_URL',
      description: EXAMPLE_DESCRIPTION
    });
  });

  it('should correctly transform entry audio URL with a parent', () => {
    const result = handler.transform({
      url: EXAMPLE_AUDIO_URL,
      parentId: EXAMPLE_AUDIO_PARENT_ID,
      entryType: EXAMPLE_AUDIO_ENTRY_TYPE
    });

    expect(result).toEqual({
      id: 'ed99b06a-c1d5-5df0-9da6-998d797729f0',
      locator: EXAMPLE_AUDIO_URL,
      assetType: 'AUDIO_URL',
      description: '',
      title: EXAMPLE_AUDIO_TITLE
    });
  });

  it('should correctly transform entry audio URL with extra whitespace and a parent', () => {
    const result = handler.transform({
      url: `${EXAMPLE_AUDIO_URL}  `, // Trailing whitespace
      parentId: EXAMPLE_AUDIO_PARENT_ID,
      entryType: EXAMPLE_AUDIO_ENTRY_TYPE
    });

    expect(result).toEqual({
      id: 'ed99b06a-c1d5-5df0-9da6-998d797729f0',
      locator: EXAMPLE_AUDIO_URL,
      assetType: 'AUDIO_URL',
      description: '',
      title: EXAMPLE_AUDIO_TITLE
    });
  });

  it('should correctly set the title to name if no title provided', () => {
    const result = handler.transform({
      vimeoId: EXAMPLE_VIMEO_ID,
      name: EXAMPLE_TITLE,
      description: EXAMPLE_DESCRIPTION
    });

    expect(result).toEqual({
      id: 'f63db411-35a9-5bdc-845f-617ab178049d',
      locator: EXAMPLE_VIMEO_ID,
      title: EXAMPLE_TITLE,
      assetType: 'VIMEO_ID',
      description: EXAMPLE_DESCRIPTION
    });
  });

  it('should correctly set the title to path.basename if no title or name provided', () => {
    const result = handler.transform({
      url: EXAMPLE_AUDIO_URL
    });

    expect(result).toEqual({
      id: '5234b241-3086-55d2-a46a-dfec42ead6a8',
      locator: EXAMPLE_AUDIO_URL,
      title: EXAMPLE_AUDIO_TITLE,
      assetType: 'AUDIO_URL',
      description: ''
    });
  });

  it('should correctly set the title to empty with default AssetType if we have no other options', () => {
    const result = handler.transform({
      description: EXAMPLE_DESCRIPTION
    });

    expect(result).toEqual({
      id: '40bbb333-711e-5ca6-834d-d515f4d78a0e',
      title: '',
      locator: '',
      assetType: 'VIDEO_URL',
      description: EXAMPLE_DESCRIPTION
    });
  });
});

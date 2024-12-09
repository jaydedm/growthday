import dayjs from 'dayjs';
import fs from 'fs';
import path from 'path';
import {
  EnumImprovementRecommendationsImprovementType,
  IImprovementRecommendations
} from '../strapi';
import { WistiaResponse } from '../utils/wistia-types';
import { ImprovementRecommendationHandler } from './improvement-recommendation';

export function loadRecommendationFromJSON(
  filename: string
): IImprovementRecommendations {
  const filePath = path.join(__dirname, 'test-data', filename);
  const rawData = fs.readFileSync(filePath, 'utf-8');
  const parsedData = JSON.parse(rawData);

  return parsedData as IImprovementRecommendations;
}

const mockLogger = {
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
};

jest.mock('@aws-lambda-powertools/logger', () => {
  return {
    Logger: jest.fn(() => mockLogger)
  };
});

jest.mock('../../../../functions/utils/appsync-client', () => {
  return {
    runGraphqlQuery: jest.fn().mockResolvedValue({ data: {} }),
    appsyncClient: {
      graphql: jest.fn().mockResolvedValue({
        data: {} // You can adjust this to match what you expect the query to return
      })
    }
  };
});

describe('ImprovementRecommendationHandler', () => {
  let handler: ImprovementRecommendationHandler;

  beforeEach(() => {
    handler = new ImprovementRecommendationHandler();
    jest.clearAllMocks();
  });

  it('should correctly handle raw entry transformation', async () => {
    const sampleRecommendation: IImprovementRecommendations =
      loadRecommendationFromJSON('improvement-recommendation.json');
    handler.fetchWistiaData = jest.fn().mockResolvedValue({
      hlsUrls: ['http://wistia.com/hls1'],
      images: ['image1.jpg', 'image2.jpg'],
      duration: 120,
      stats: { views: 100 }
    });

    const transformedEntry =
      await handler.transformRawEntry(sampleRecommendation);

    expect(transformedEntry.assets).toBeDefined();
    expect(transformedEntry.assets.length).toBe(2);

    const entityInput = handler.transform(transformedEntry);
    expect(entityInput.id).toBe('secrets-to-happiness-285');
    expect(entityInput.entityType).toBe('GROWTH_REC');
    expect(entityInput.visibility).toBe('PUBLIC');
    expect(entityInput.title).toBe('Secrets to Happiness');
    expect(entityInput.images).toBeDefined();
    expect(entityInput.images?.length).toBe(2);
    expect(entityInput.duration).toBe(120);
    expect(entityInput.publishAt).toBe(dayjs().format('YYYY-MM-DD'));
  });
});

describe('ImprovementReconnendationHadler - getSlugId', () => {
  let handler: ImprovementRecommendationHandler;

  beforeEach(() => {
    handler = new ImprovementRecommendationHandler();
    jest.clearAllMocks();
  });

  it('should generate a valid slug for an entry', () => {
    const entry: IImprovementRecommendations = {
      id: 1,
      improvementTitle: 'Sleep Better: My Evening Routine',
      improvementType: EnumImprovementRecommendationsImprovementType.Video
    };
    const result = handler.getSlugId(entry);
    expect(result).toBe('sleep-better-my-evening-routine-1');
  });

  it('should send be a UUID slug if no improvementTitle and don improvementDescription', () => {
    const entry: IImprovementRecommendations = {
      id: 1,
      improvementType: EnumImprovementRecommendationsImprovementType.Video
    };
    const result = handler.getSlugId(entry);
    expect(result).toBe('3183d869-c25e-5e2d-a94e-229160a40f73');
  });

  it('should use the description if there is not title to generate the slug and title', () => {
    const entry: IImprovementRecommendations = {
      id: 697,
      improvementTypeOrder: 1,
      improvementType: EnumImprovementRecommendationsImprovementType.Video,
      improvementTypeLink: 'https://www.youtube.com/watch?v=uLBYm01P2J8',
      improvementDescription: 'My Event Routines (and Recovery!)'
    };
    const result = handler.getSlugId(entry);
    expect(result).toBe('my-event-routines-and-r-697');
  });
});

describe('ImprovementRecommendationHandler - getMediaAssets', () => {
  let handler: ImprovementRecommendationHandler;

  beforeEach(() => {
    handler = new ImprovementRecommendationHandler();
  });

  it('should add Wistia asset to the assets array when wistiaLink is present', () => {
    const entry: IImprovementRecommendations = {
      id: 1,
      wistiaLink: 'tb3okmo461'
    };
    const assets: any[] = [];
    const images: { url: string; width: number; height: number }[] = [];
    const entityId = 'test-slug-id';

    handler.getMediaAssets(entry, assets, images, entityId);

    expect(assets).toHaveLength(1);
    expect(assets[0]).toEqual({
      wistiaId: 'tb3okmo461',
      parentId: entityId
    });
  });

  it('should add video URL asset to the assets array when improvementType is Video', () => {
    const entry: IImprovementRecommendations = {
      id: 1,
      improvementType: EnumImprovementRecommendationsImprovementType.Video,
      improvementTypeLink: 'http://example.com/video.mp4'
    };
    const assets: any[] = [];
    const images: { url: string; width: number; height: number }[] = [];
    const entityId = 'test-slug-id';

    handler.getMediaAssets(entry, assets, images, entityId);

    expect(assets).toHaveLength(1);
    expect(assets[0]).toEqual({
      url: 'http://example.com/video.mp4',
      parentId: entityId,
      entryType: 'VIDEO_URL'
    });
  });

  it('should add audio URL asset to the assets array when improvementType is Audio', () => {
    const entry: IImprovementRecommendations = {
      id: 1,
      improvementType: EnumImprovementRecommendationsImprovementType.Audio,
      improvementTypeLink: 'http://example.com/audio.mp3'
    };
    const assets: any[] = [];
    const images: { url: string; width: number; height: number }[] = [];
    const entityId = 'test-slug-id';

    handler.getMediaAssets(entry, assets, images, entityId);

    expect(assets).toHaveLength(1);
    expect(assets[0]).toEqual({
      url: 'http://example.com/audio.mp3',
      parentId: entityId,
      entryType: 'AUDIO_URL'
    });
  });

  it('should add both Wistia and improvementTypeLink assets when both are present', () => {
    const entry: IImprovementRecommendations = {
      id: 1,
      wistiaLink: 'tb3okmo461',
      improvementType: EnumImprovementRecommendationsImprovementType.Video,
      improvementTypeLink: 'http://example.com/video.mp4'
    };
    const assets: any[] = [];
    const images: { url: string; width: number; height: number }[] = [];
    const entityId = 'test-slug-id';

    handler.getMediaAssets(entry, assets, images, entityId);

    expect(assets).toHaveLength(2);
    expect(assets[0]).toEqual({
      wistiaId: 'tb3okmo461',
      parentId: entityId
    });
    expect(assets[1]).toEqual({
      url: 'http://example.com/video.mp4',
      parentId: entityId,
      entryType: 'VIDEO_URL'
    });
  });

  it('should not add any assets if neither wistiaLink nor improvementTypeLink are present', () => {
    const entry: IImprovementRecommendations = {
      id: 1
    };
    const assets: any[] = [];
    const images: { url: string; width: number; height: number }[] = [];
    const entityId = 'test-slug-id';

    handler.getMediaAssets(entry, assets, images, entityId);

    expect(assets).toHaveLength(0);
  });
});
describe('ImprovementRecommendationHandler - transform', () => {
  let handler: ImprovementRecommendationHandler;

  beforeEach(() => {
    handler = new ImprovementRecommendationHandler();
  });

  it('should have a valid CreateEntityInput when no title is sent', async () => {
    const entry: IImprovementRecommendations = {
      id: 697,
      improvementTypeOrder: 1,
      improvementType: EnumImprovementRecommendationsImprovementType.Video,
      improvementTypeLink: 'https://www.youtube.com/watch?v=uLBYm01P2J8',
      improvementDescription: 'My Event Routines (and Recovery!)'
    };

    const result = await handler.transform(entry);
    expect(result.title).toBe('My Event Routines (and Recovery!)');
    expect(mockLogger.info).toHaveBeenCalled();
  });

  it('should have a valid CreateEntityInput when no title is sent', async () => {
    const entry: IImprovementRecommendations = {
      id: 697,
      improvementTypeOrder: 1,
      improvementType: EnumImprovementRecommendationsImprovementType.Video,
      improvementTypeLink: 'https://www.youtube.com/watch?v=uLBYm01P2J8'
    };

    const result = await handler.transform(entry);
    expect(result.title).toBe('Untitled');
    expect(mockLogger.info).toHaveBeenCalled();
  });
});

describe('ImprovementRecommendationHandler - extractMediaData', () => {
  // Sample Wistia JSON response
  const sampleResponse: WistiaResponse = {
    media: {
      assets: [
        {
          type: 'still_image',
          ext: 'jpg',
          url: 'https://embed-ssl.wistia.com/deliveries/484f26d6586d3ff0eaeb891cc480abdba0855b64.bin',
          width: 1920,
          height: 1080
        },
        {
          type: 'mp4_video',
          ext: 'mp4',
          url: 'https://embed-ssl.wistia.com/deliveries/57e3c0c09fec9855f2df876291364c35f86f6365.bin',
          width: 1280,
          height: 720,
          bitrate: 1316
        }
      ],
      seoDescription: 'a Kajabi Site 10 video',
      duration: 539.749,
      hashedId: '7iqjvc4k79',
      stats: {
        loadCount: 7367,
        playCount: 7566,
        uniqueLoadCount: 4730,
        uniquePlayCount: 4977,
        averageEngagement: 0.542397
      }
    }
  };

  let handler: ImprovementRecommendationHandler;

  beforeEach(() => {
    handler = new ImprovementRecommendationHandler();
  });
  it('should extract the correct media description and duration', () => {
    const result = handler.extractMediaData(sampleResponse);

    expect(result.description).toBe('a Kajabi Site 10 video');
    expect(result.duration).toBe(539.749);
  });

  it('should extract the correct still image data', () => {
    const result = handler.extractMediaData(sampleResponse);

    expect(result.images).toEqual([
      {
        ext: 'jpg',
        url: 'https://embed-ssl.wistia.com/deliveries/484f26d6586d3ff0eaeb891cc480abdba0855b64.bin',
        width: 1920,
        height: 1080
      }
    ]);
  });

  it('should extract the correct MP4 URL data', () => {
    const result = handler.extractMediaData(sampleResponse);

    expect(result.mp4Urls).toEqual([
      {
        url: 'https://embed-ssl.wistia.com/deliveries/57e3c0c09fec9855f2df876291364c35f86f6365.bin',
        width: 1280,
        height: 720,
        bitrate: 1316
      }
    ]);
  });

  it('should extract the correct HLS URL', () => {
    const result = handler.extractMediaData(sampleResponse);

    expect(result.hlsUrls).toEqual([
      'https://fast.wistia.com/embed/medias/7iqjvc4k79.m3u8'
    ]);
  });

  it('should extract the correct stats data', () => {
    const result = handler.extractMediaData(sampleResponse);

    expect(result.stats).toEqual({
      loadCount: 7367,
      playCount: 7566,
      uniqueLoadCount: 4730,
      uniquePlayCount: 4977,
      averageEngagement: 0.542397
    });
  });

  it('should return empty arrays for images and mp4Urls if none exist', () => {
    const emptyResponse = {
      media: {
        assets: [],
        seoDescription: 'No media',
        duration: 0,
        hashedId: 'emptyHashedId',
        stats: {
          loadCount: 0,
          playCount: 0,
          uniqueLoadCount: 0,
          uniquePlayCount: 0,
          averageEngagement: 0
        }
      }
    };

    const result = handler.extractMediaData(emptyResponse);

    expect(result.images).toEqual([]);
    expect(result.mp4Urls).toEqual([]);
    expect(result.hlsUrls).toEqual([
      'https://fast.wistia.com/embed/medias/emptyHashedId.m3u8'
    ]);
  });

  it('should return undefined duration & description when undefined', () => {
    const emptyResponse = {
      media: {
        hashedId: 'emptyHashedId'
      }
    };

    const result = handler.extractMediaData(emptyResponse);

    expect(result.duration).toBeUndefined();
    expect(result.description).toBeUndefined();
  });
});

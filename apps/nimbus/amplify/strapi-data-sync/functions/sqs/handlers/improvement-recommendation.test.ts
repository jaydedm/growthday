import fs from 'fs';
import path from 'path';
import {
  EnumImprovementRecommendationsImprovementType,
  IImprovementRecommendations
} from '../strapi';
import { ImprovementRecommendationHandler } from './improvement-recommendation';
import dayjs from 'dayjs';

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

  it('should correctly handle raw entry transformation', () => {
    const sampleRecommendation: IImprovementRecommendations =
      loadRecommendationFromJSON('improvement-recommendation.json');

    const transformedEntry = handler.transformRawEntry(sampleRecommendation);

    expect(transformedEntry.assets).toBeDefined();
    expect(transformedEntry.assets.length).toBe(1);

    const entityInput = handler.transform(sampleRecommendation);
    expect(entityInput.slugId).toBe('secrets-to-happiness-285');
    expect(entityInput.entityType).toBe('GROWTH_REC');
    expect(entityInput.visibility).toBe('PUBLIC');
    expect(entityInput.title).toBe('Secrets to Happiness');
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
    const slugId = 'test-slug-id';

    handler.getMediaAssets(entry, assets, slugId);

    expect(assets).toHaveLength(1);
    expect(assets[0]).toEqual({
      wistiaId: 'tb3okmo461',
      parentId: slugId
    });
  });

  it('should add video URL asset to the assets array when improvementType is Video', () => {
    const entry: IImprovementRecommendations = {
      id: 1,
      improvementType: EnumImprovementRecommendationsImprovementType.Video,
      improvementTypeLink: 'http://example.com/video.mp4'
    };
    const assets: any[] = [];
    const slugId = 'test-slug-id';

    handler.getMediaAssets(entry, assets, slugId);

    expect(assets).toHaveLength(1);
    expect(assets[0]).toEqual({
      url: 'http://example.com/video.mp4',
      parentId: slugId,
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
    const slugId = 'test-slug-id';

    handler.getMediaAssets(entry, assets, slugId);

    expect(assets).toHaveLength(1);
    expect(assets[0]).toEqual({
      url: 'http://example.com/audio.mp3',
      parentId: slugId,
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
    const slugId = 'test-slug-id';

    handler.getMediaAssets(entry, assets, slugId);

    expect(assets).toHaveLength(2);
    expect(assets[0]).toEqual({
      wistiaId: 'tb3okmo461',
      parentId: slugId
    });
    expect(assets[1]).toEqual({
      url: 'http://example.com/video.mp4',
      parentId: slugId,
      entryType: 'VIDEO_URL'
    });
  });

  it('should not add any assets if neither wistiaLink nor improvementTypeLink are present', () => {
    const entry: IImprovementRecommendations = {
      id: 1
    };
    const assets: any[] = [];
    const slugId = 'test-slug-id';

    handler.getMediaAssets(entry, assets, slugId);

    expect(assets).toHaveLength(0);
  });

  describe('ImprovementRecommendationHandler - transform', () => {
    let handler: ImprovementRecommendationHandler;

    beforeEach(() => {
      handler = new ImprovementRecommendationHandler();
    });

    it('should have a valid CreateEntityInput when no title is sent', () => {
      const entry: IImprovementRecommendations = {
        id: 697,
        improvementTypeOrder: 1,
        improvementType: EnumImprovementRecommendationsImprovementType.Video,
        improvementTypeLink: 'https://www.youtube.com/watch?v=uLBYm01P2J8',
        improvementDescription: 'My Event Routines (and Recovery!)'
      };

      const result = handler.transform(entry);
      expect(result.title).toBe('My Event Routines (and Recovery!)');
      expect(mockLogger.info).toHaveBeenCalled();
    });

    it('should have a valid CreateEntityInput when no title is sent', () => {
      const entry: IImprovementRecommendations = {
        id: 697,
        improvementTypeOrder: 1,
        improvementType: EnumImprovementRecommendationsImprovementType.Video,
        improvementTypeLink: 'https://www.youtube.com/watch?v=uLBYm01P2J8'
      };

      const result = handler.transform(entry);
      expect(result.title).toBe('Untitled');
      expect(mockLogger.info).toHaveBeenCalled();
    });
  });
});

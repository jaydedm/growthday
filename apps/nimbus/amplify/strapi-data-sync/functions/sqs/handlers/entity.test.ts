import { EntityHandler } from './entity';
import { IEntity } from '../strapi/entity';
import path from 'path';
import fs from 'fs';

export function loadEntityFromJSON(filename: string): IEntity {
  const filePath = path.join(__dirname, 'test-data', filename);
  const rawData = fs.readFileSync(filePath, 'utf-8');
  const parsedData = JSON.parse(rawData);

  return parsedData as IEntity;
}

describe('EntityHandler', () => {
  let handler: EntityHandler;

  beforeEach(() => {
    handler = new EntityHandler();
  });

  describe('validateEntityType', () => {
    test.each(['DAILYFIRE', 'REPLAY', 'FEATURED_VIDEO', 'GROWTH_REC'])(
      'should not throw for valid entity type',
      (entityType: string) => {
        expect(() => {
          handler.validateEntityType(entityType);
        }).not.toThrow();
      }
    );

    test.each(['COURSE', 'COURSE_LESSON', 'CHALLENGE', 'EVENT'])(
      'should throw for invalid entity type',
      (entityType: string) => {
        expect(() => {
          handler.validateEntityType(entityType);
        }).toThrow(`Unsupported entity type: ${entityType}`);
      }
    );
  });

  describe('validateVisibility', () => {
    test.each(['PRIVATE', 'PUBLIC', 'UNLISTED'])(
      'should not throw for valid visibility type',
      (entityType: string) => {
        expect(() => {
          handler.validateVisibility(entityType);
        }).not.toThrow();
      }
    );

    test.each(['HIDDEN', 'UNKNOWN'])(
      'should throw for invalid visibility',
      (visibility: string) => {
        expect(() => {
          handler.validateVisibility(visibility);
        }).toThrow(`Unsupported visibility: ${visibility}`);
      }
    );
  });

  describe('transform', () => {
    it('handles raw entry transformation', async () => {
      const sampleEntity: IEntity = loadEntityFromJSON('entity-ultra.json');

      const transformedEntry = await handler.transformRawEntry(sampleEntity);

      expect(transformedEntry.assets).toBeDefined();
      expect(transformedEntry.assets.length).toBe(3);

      const entityInput = handler.transform(transformedEntry);

      expect(entityInput.slugId).toBe('entity-ultra');
      expect(entityInput.entityType).toBe('REPLAY');
      expect(entityInput.title).toBe('Entity Ultra');
      expect(entityInput.description).toBe(
        '<p><strong>ULTRA</strong> entity description.</p>\n'
      );
      expect(entityInput.validUntil).toBe('2024-10-31T23:00:00.000Z');
      expect(entityInput.duration).toBe(5);
      expect(entityInput.visibility).toBe('PUBLIC');
      expect(entityInput?.shareContent?.title).toBe('Share content title');
      expect(entityInput?.shareContent?.description).toBe(
        '<p>Share content description</p>\n'
      );
      expect(entityInput?.shareContent?.images).toBeDefined();
      expect(entityInput?.shareContent?.images?.length).toBe(2);
      expect(entityInput.images).toBeDefined();
      expect(entityInput.images?.map((it) => it?.imageType)).toEqual([
        'BACKGROUND',
        'BANNER'
      ]);
      expect(entityInput.keywords).toEqual([
        'mental health',
        'stress',
        'well-being'
      ]);
      expect(entityInput.publishAt).toBe('2024-10-04');
    });
  });
});

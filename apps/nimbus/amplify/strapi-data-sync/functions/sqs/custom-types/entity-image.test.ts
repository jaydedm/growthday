import { IFile } from '../strapi/file';
import { EntityImageType, EntityImageInput } from '../types';
import { toEntityImage } from './entity-image';

describe('toEntityImage', () => {
  it('should map the properties correctly from IFile to EntityImageInput', () => {
    const file: IFile = {
      id: 1,
      name: 'example.jpg',
      width: 800,
      height: 600,
      url: 'http://example.com/example.jpg',
      hash: 'examplehash',
      mime: 'image/jpeg',
      size: 12345,
      provider: 'local',
      folderPath: '/uploads'
    };

    const result = toEntityImage(file, 'BANNER');

    const expected: EntityImageInput = {
      width: 800,
      height: 600,
      url: 'http://example.com/example.jpg',
      imageType: 'BANNER'
    };

    expect(result).toEqual(expected);
  });

  it('should handle optional properties correctly', () => {
    const file: IFile = {
      id: 2,
      name: 'example2.jpg',
      url: 'http://example.com/example2.jpg',
      hash: 'examplehash2',
      mime: 'image/jpeg',
      size: 67890,
      provider: 'local',
      folderPath: '/uploads',
      height: undefined,
      width: undefined
    };

    const result = toEntityImage(file, 'THUMBNAIL');

    const expected: EntityImageInput = {
      width: undefined,
      height: undefined,
      url: 'http://example.com/example2.jpg',
      imageType: 'THUMBNAIL'
    };

    expect(result).toEqual(expected);
  });

  it('should thow an Error if a required property is missing', () => {
    const file: Partial<IFile> = {
      id: 3,
      name: 'example3.jpg',
      hash: 'examplehash3',
      mime: 'image/jpeg',
      size: 54321,
      provider: 'local',
      folderPath: '/uploads'
      // Missing URL that is required.
    };

    expect(() => toEntityImage(file as IFile, 'ENDED_BANNER')).toThrow(Error);
  });
});

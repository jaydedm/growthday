import { EntityImageType, EntityType } from '@/__generated__/API';
import { ParentEntityItem } from '@/api/entities/types';
import { findEntityImages } from '@/utils/find-entity';
import {
  isChallengeComplete,
  getChallengePath,
  calculateChallengeStartTime,
  getChallengeImage,
  calculateChallengeCounts,
  challengeUtils
} from './challenge-utils';
import { ChallengeProgress, ListChallengeItem } from '@/api/challenges/types';

import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import dayjs from 'dayjs';

dayjs.extend(timezone);
dayjs.extend(utc);

dayjs.tz.setDefault('UTC');

describe('Challenge Utils', () => {
  describe('isChallengeComplete', () => {
    it('should return not complete when no progress is provided', () => {
      expect(isChallengeComplete()).toEqual({
        isComplete: false,
        completionTime: null
      });
    });

    it('should return complete when completeTime is provided', () => {
      const progress: ChallengeProgress = {
        completeTime: '2023-01-01T00:00:00Z'
      } as ChallengeProgress;
      expect(isChallengeComplete(progress)).toEqual({
        isComplete: true,
        completionTime: '2023-01-01T00:00:00Z'
      });
    });

    it('should return complete when endTime has passed', () => {
      const progress: ChallengeProgress = {
        endTime: dayjs().subtract(1, 'day').toISOString()
      } as ChallengeProgress;
      const result = isChallengeComplete(progress);
      expect(result.isComplete).toBe(true);
      expect(result.completionTime).toBeDefined();
    });
  });

  describe('getChallengePath', () => {
    // Helper function to create a mock entity
    const createMockEntity = (
      props: Partial<ListChallengeItem | ParentEntityItem> = {}
    ): ListChallengeItem | ParentEntityItem =>
      ({
        entityType: EntityType.CHALLENGE,
        slugId: 'mock-challenge',
        ...props
      }) as ListChallengeItem | ParentEntityItem;

    it('should return undefined href when entity is not provided', () => {
      expect(getChallengePath(null as any)).toEqual({ href: undefined });
    });

    it('should return correct path for a challenge without progress', () => {
      const mockEntity = createMockEntity();
      const result = getChallengePath(mockEntity);
      expect(result).toEqual({ href: '/learn/challenges/mock-challenge' });
    });

    it('should return correct path for a challenge with progress', () => {
      const mockEntity = createMockEntity();
      const mockProgress: ChallengeProgress = {
        id: 'progress-123'
      } as ChallengeProgress;
      const result = getChallengePath(mockEntity, mockProgress);
      expect(result).toEqual({
        href: '/learn/challenges/mock-challenge?ref=progress-123'
      });
    });

    it('should handle challenge day entity type', () => {
      const mockEntity = createMockEntity({
        entityType: EntityType.CHALLENGE_DAY,
        rootSlugId: 'parent-challenge',
        slugId: 'day-1'
      });
      const result = getChallengePath(mockEntity);
      expect(result).toEqual({
        href: '/learn/challenges/parent-challenge/day-1'
      });
    });

    it('should handle challenge task item entity type', () => {
      const mockEntity = createMockEntity({
        entityType: EntityType.CHALLENGE_TASK_ITEM,
        rootSlugId: 'parent-challenge',
        slugId: 'task-1'
      });
      const result = getChallengePath(mockEntity);
      expect(result).toEqual({
        href: '/learn/challenges/parent-challenge/task-1'
      });
    });

    it('should handle entity without rootSlugId', () => {
      const mockEntity = createMockEntity({
        rootSlugId: undefined
      });
      const result = getChallengePath(mockEntity);
      expect(result).toEqual({ href: '/learn/challenges/mock-challenge' });
    });

    it('should handle entity with rootSlugId same as slugId', () => {
      const mockEntity = createMockEntity({
        rootSlugId: 'mock-challenge',
        slugId: 'mock-challenge'
      });
      const result = getChallengePath(mockEntity);
      expect(result).toEqual({ href: '/learn/challenges/mock-challenge' });
    });

    it('should handle entity with different rootSlugId and slugId', () => {
      const mockEntity = createMockEntity({
        rootSlugId: 'parent-challenge',
        slugId: 'child-challenge'
      });
      const result = getChallengePath(mockEntity);
      expect(result).toEqual({
        href: '/learn/challenges/parent-challenge/child-challenge'
      });
    });
  });

  describe('calculateChallengeStartTime', () => {
    it('should calculate time to start correctly', () => {
      const entity = {
        startTime: dayjs().add(1, 'hour').toISOString()
      } as ListChallengeItem;
      const result = calculateChallengeStartTime(entity);
      expect(result.isInFuture).toBe(true);
      expect(result.secondsToStart).toBeGreaterThan(3500);
      expect(result.secondsToStart).toBeLessThan(3700);
    });
  });

  describe('getChallengeImage', () => {
    // Helper function to create a mock entity with images
    const createEntityWithImages = (
      images: any[]
    ): ListChallengeItem | ParentEntityItem =>
      ({ images }) as ListChallengeItem | ParentEntityItem;

    it('should return undefined when entity.images is not an array', () => {
      const entity = createEntityWithImages(null as any);
      const result = getChallengeImage(entity);
      expect(result.image).toBeUndefined();
    });

    it('should return undefined when entity.images is an empty array', () => {
      const entity = createEntityWithImages([]);
      const result = getChallengeImage(entity);
      expect(result.image).toBeUndefined();
    });

    it('should return the first image when no images match the specified types', () => {
      const entity = createEntityWithImages([
        { imageType: 'OTHER' as EntityImageType, url: 'other.jpg' },
        { imageType: 'ANOTHER' as EntityImageType, url: 'another.jpg' }
      ]);
      expect(getChallengeImage(entity)).toEqual({
        image: { imageType: 'OTHER', url: 'other.jpg' }
      });
    });

    it('should return the first matching image based on the priority order', () => {
      const entity = createEntityWithImages([
        { imageType: EntityImageType.THUMBNAIL, url: 'thumbnail.jpg' },
        { imageType: EntityImageType.PORTRAIT, url: 'portrait.jpg' },
        { imageType: EntityImageType.LANDSCAPE, url: 'landscape.jpg' }
      ]);
      expect(getChallengeImage(entity)).toEqual({
        image: { imageType: EntityImageType.PORTRAIT, url: 'portrait.jpg' }
      });
    });

    it('should handle case when images array contains non-object elements', () => {
      const entity = createEntityWithImages([
        'string1',
        'string2',
        { imageType: EntityImageType.PORTRAIT, url: 'portrait.jpg' }
      ]);
      expect(getChallengeImage(entity)).toEqual({
        image: { imageType: EntityImageType.PORTRAIT, url: 'portrait.jpg' }
      });
    });

    it('should return the correct image when multiple matching types exist', () => {
      const entity = createEntityWithImages([
        { imageType: EntityImageType.BACKGROUND, url: 'background.jpg' },
        { imageType: EntityImageType.TITLE, url: 'title.jpg' },
        { imageType: EntityImageType.PORTRAIT, url: 'portrait.jpg' },
        { imageType: EntityImageType.LANDSCAPE, url: 'landscape.jpg' }
      ]);
      expect(getChallengeImage(entity)).toEqual({
        image: { imageType: EntityImageType.PORTRAIT, url: 'portrait.jpg' }
      });
    });

    it('should handle case when images have missing imageType', () => {
      const entity = createEntityWithImages([
        { url: 'no-type.jpg' },
        { imageType: EntityImageType.THUMBNAIL, url: 'thumbnail.jpg' }
      ]);
      expect(getChallengeImage(entity)).toEqual({
        image: { imageType: EntityImageType.THUMBNAIL, url: 'thumbnail.jpg' }
      });
    });

    it('should return null when all images are filtered out due to compact', () => {
      const entity = createEntityWithImages([null, undefined, '' as any]);
      expect(getChallengeImage(entity)).toEqual({ image: null });
    });

    it('should correctly use the findEntityImages function', () => {
      const entity = createEntityWithImages([
        { imageType: EntityImageType.BACKGROUND, url: 'background.jpg' },
        { imageType: EntityImageType.PORTRAIT, url: 'portrait.jpg' },
        { imageType: EntityImageType.LANDSCAPE, url: 'landscape.jpg' }
      ]);

      const result = getChallengeImage(entity);
      const expectedImage = findEntityImages(
        entity,
        EntityImageType.PORTRAIT,
        EntityImageType.TITLE,
        EntityImageType.LANDSCAPE,
        EntityImageType.THUMBNAIL,
        EntityImageType.BACKGROUND
      )[0];

      expect(result).toEqual({ image: expectedImage });
    });
  });

  describe('calculateChallengeCounts', () => {
    it('should calculate counts correctly', () => {
      const entity = {
        children: { entities: [{}, {}] }
      } as unknown as ListChallengeItem;
      const progress = {
        children: [
          { children: [{ completeTime: '2023-01-01' }, {}] },
          { children: [{ completeTime: '2023-01-02' }] }
        ]
      } as unknown as ChallengeProgress;

      expect(calculateChallengeCounts(entity, progress)).toEqual({
        totalDaysCount: 2,
        progressDays: progress.children,
        progressTasks: [
          { completeTime: '2023-01-01' },
          {},
          { completeTime: '2023-01-02' }
        ],
        completedTasksCount: 2,
        totalTasksCount: 3
      });
    });
  });

  describe('challengeUtils', () => {
    // Helper function to create a mock entity
    const createMockEntity = (props: any = {}): ListChallengeItem =>
      ({
        entityType: EntityType.CHALLENGE,
        slugId: 'mock-challenge',
        startTime: dayjs().add(1, 'day').toISOString(),
        images: [],
        children: { entities: [] },
        ...props
      }) as ListChallengeItem;

    // Helper function to create mock progress
    const createMockProgress = (props: any = {}): ChallengeProgress =>
      ({
        id: 'progress-id',
        children: [],
        ...props
      }) as ChallengeProgress;

    it('should return correct properties for a future challenge without progress', () => {
      const entity = createMockEntity({
        images: [
          {
            imageType: EntityImageType.PORTRAIT,
            url: 'portrait.jpg'
          }
        ]
      });

      const result = challengeUtils(entity);

      expect(result).toEqual(
        expect.objectContaining({
          totalDaysCount: 0,
          progressDays: [],
          progressTasks: [],
          completedTasksCount: 0,
          totalTasksCount: 0,
          image: { imageType: EntityImageType.PORTRAIT, url: 'portrait.jpg' },
          secondsToStart: expect.any(Number),
          isInFuture: true,
          href: '/learn/challenges/mock-challenge',
          isComplete: false,
          completionTime: null
        })
      );
      expect(result.secondsToStart).toBeGreaterThan(0);
    });

    it('should return correct properties for an ongoing challenge with progress', () => {
      const entity = createMockEntity({
        startTime: dayjs().subtract(1, 'day').toISOString(),
        children: { entities: [{ id: 'day1' }, { id: 'day2' }] }
      });
      const progress = createMockProgress({
        children: [
          {
            id: 'day1',
            children: [{ id: 'task1', completeTime: dayjs().toISOString() }]
          },
          { id: 'day2', children: [{ id: 'task2' }] }
        ]
      });

      const result = challengeUtils(entity, progress);

      expect(result).toEqual(
        expect.objectContaining({
          totalDaysCount: 2,
          progressDays: expect.arrayContaining([
            expect.objectContaining({ id: 'day1' }),
            expect.objectContaining({ id: 'day2' })
          ]),
          progressTasks: expect.arrayContaining([
            expect.objectContaining({
              id: 'task1',
              completeTime: expect.any(String)
            }),
            expect.objectContaining({ id: 'task2' })
          ]),
          completedTasksCount: 1,
          totalTasksCount: 2,
          image: undefined,
          secondsToStart: expect.any(Number),
          isInFuture: false,
          href: '/learn/challenges/mock-challenge?ref=progress-id',
          isComplete: false,
          completionTime: null
        })
      );
      expect(result.secondsToStart).toBeLessThan(0);
    });

    it('should handle a completed challenge', () => {
      const completionTime = dayjs().subtract(1, 'hour').toISOString();
      const entity = createMockEntity({
        startTime: dayjs().subtract(2, 'days').toISOString()
      });
      const progress = createMockProgress({
        completeTime: completionTime
      });

      const result = challengeUtils(entity, progress);

      expect(result).toEqual(
        expect.objectContaining({
          isComplete: true,
          completionTime: completionTime,
          href: '/learn/challenges/mock-challenge?ref=progress-id'
        })
      );
    });

    it('should handle challenges with different image types', () => {
      const entity = createMockEntity({
        images: [
          { imageType: EntityImageType.THUMBNAIL, url: 'thumbnail.jpg' },
          { imageType: EntityImageType.PORTRAIT, url: 'portrait.jpg' },
          { imageType: EntityImageType.LANDSCAPE, url: 'landscape.jpg' }
        ]
      });

      const result = challengeUtils(entity);

      expect(result.image).toEqual({
        imageType: EntityImageType.PORTRAIT,
        url: 'portrait.jpg'
      });
    });

    it('should handle challenges without images', () => {
      const entity = createMockEntity({ images: [] });

      const result = challengeUtils(entity);

      expect(result.image).toBeUndefined();
    });

    it('should handle challenges with nested tasks', () => {
      const entity = createMockEntity({
        children: { entities: [{ id: 'day1' }, { id: 'day2' }] }
      });
      const progress = createMockProgress({
        children: [
          {
            id: 'day1',
            children: [
              { id: 'task1', completeTime: dayjs().toISOString() },
              { id: 'task2' }
            ]
          },
          { id: 'day2', children: [{ id: 'task3' }] }
        ]
      });

      const result = challengeUtils(entity, progress);

      expect(result).toEqual(
        expect.objectContaining({
          totalDaysCount: 2,
          completedTasksCount: 1,
          totalTasksCount: 3
        })
      );
    });
  });
});

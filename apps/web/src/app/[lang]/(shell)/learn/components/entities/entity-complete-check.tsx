'use client'

import { useCallback, useEffect, useMemo } from 'react';
import { EntityType } from '@/__generated__/API';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { useGetRecentlyPlayed } from '../../api/recently-played/get';
import { useUpdateRecentlyPlayed } from '../../api/recently-played/update';
import { filterEntityRelationship } from '@/utils/filter-entity-relationship';

export type EntityCompleteCheckProps = {
  entity: EntityItem | ParentEntityItem;
  parentEntity?: ParentEntityItem;
}

export function EntityCompleteCheck({ entity, parentEntity }: EntityCompleteCheckProps) {
  
  const childrenEntityIds = useMemo(
    () =>
      filterEntityRelationship(parentEntity, {
        withoutChildren: true
      }).map((item) => item.id),
    [parentEntity]
  );

  const { recentPlayed, isLoading } = useGetRecentlyPlayed({
    parentEntityId: entity.rootEntityId,
    entityId: entity.id
  });

  const { mutateAsync: updateProgress } = useUpdateRecentlyPlayed({
    entityId: entity.id,
    parentEntityId: parentEntity?.id,
    childrenEntityIds,
    entityType: EntityType.COURSE_LESSON,
    images: entity.images
  });
  
  const checkForTextLessonCompletion = useCallback(async () => {
    const isTextLesson = entity.entityType === EntityType.COURSE_LESSON 
      && entity.assets.length === 0;
    const isCompleted = recentPlayed?.playbackPercentage === 100;
    const hasBeenRecentlyPlayed = recentPlayed?.playbackPercentage
      && recentPlayed.playbackPercentage > 0;
    if (!isLoading && !hasBeenRecentlyPlayed && isTextLesson && !isCompleted) {
      // mark text course lesson complete on first view
      await updateProgress(100);
    }
  }, [recentPlayed, isLoading, entity, updateProgress]);

  useEffect(() => {
    checkForTextLessonCompletion();
  }, [recentPlayed, isLoading, entity, checkForTextLessonCompletion]);

  return null;
}

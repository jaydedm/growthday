import { I18n } from '@lingui/core';
import { EntityType, NoteParentType } from '@/__generated__/API';

/**
 * Returns translated text for an entity type.
 */
export function getNoteEntityTypeText(
  i18n: I18n,
  entityType: EntityType | undefined | null,
  parentType: NoteParentType | undefined | null
) {
  if (parentType === NoteParentType.MEETUP) {
    return i18n.t({ id: 'notes.meetup', message: 'Meetup' });
  }

  if (parentType === NoteParentType.ENTITY && !!entityType) {
    const isCourseCategory = [
      EntityType.COURSE,
      EntityType.COURSE_CHAPTER
    ].includes(entityType);
    if (isCourseCategory) {
      return i18n.t({ id: 'notes.course', message: 'Course' });
    }

    const isLessonCategory = [
      EntityType.COURSE_LESSON,
      EntityType.FEATURED_VIDEO,
      EntityType.REPLAY,
      EntityType.GROWTH_REC
    ].includes(entityType);
    if (isLessonCategory) {
      return i18n.t({ id: 'notes.lesson', message: 'Lesson' });
    }

    const isChallengeCategory = [
      EntityType.CHALLENGE,
      EntityType.CHALLENGE_DAY,
      EntityType.CHALLENGE_TASK_ITEM,
      EntityType.CHALLENGE_TASK_JOURNAL,
      EntityType.CHALLENGE_TASK_SHARE
    ].includes(entityType);
    if (isChallengeCategory) {
      return i18n.t({ id: 'notes.challenge', message: 'Challenge' });
    }

    if (entityType === EntityType.DAILYFIRE) {
      return i18n.t({ id: 'notes.daily-fire', message: 'Daily Fire' });
    }

    if (entityType === EntityType.EVENT) {
      return i18n.t({ id: 'notes.event', message: 'Event' });
    }
  }

  return '';
}

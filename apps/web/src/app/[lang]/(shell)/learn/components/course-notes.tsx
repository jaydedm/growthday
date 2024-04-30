'use client';

import { useListNoteQuery } from '../api/notes';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Box from '@mui/material/Box';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { NoteEditor } from './note-editor';
import { GetEntityParentItem } from '../types';
import { EntityType, Note } from '@/API';

export type CourseNotesProps = {
  entityId: string;
  parentReferenceId?: string;
  course?: GetEntityParentItem;
};

export default function CourseNotes({
  entityId,
  parentReferenceId,
  course
}: CourseNotesProps) {
  const { data: notes } = useListNoteQuery(entityId, parentReferenceId);

  const courseLevelLessons = course?.children?.items
    .filter((entity) => entity?.entityType === EntityType.CourseLesson)
    .sort((a, b) => {
      if (a!.order > b!.order) {
        return 1;
      } else if (a!.order < b!.order) {
        return -1;
      } else {
        return 0;
      }
    })
    .map((entity) => {
      const entityNotes = notes?.filter((note) => note.entityId === entity!.id);
      return { ...entity, notes: entityNotes };
    });

  const chapters = course?.children?.items
    .filter((entity) => entity?.entityType === EntityType.CourseChapter)
    .sort((a, b) => {
      if (a!.order > b!.order) {
        return 1;
      } else if (a!.order < b!.order) {
        return -1;
      } else {
        return 0;
      }
    })
    .map((chapter) => {
      const lessons = chapter?.children?.items
        .filter((entity) => entity?.entityType === EntityType.CourseLesson)
        .sort((a, b) => {
          if (a!.order > b!.order) {
            return 1;
          } else if (a!.order < b!.order) {
            return -1;
          } else {
            return 0;
          }
        })
        .map((entity) => {
          const entityNotes = notes?.filter((note) => note.entityId === entity!.id);
          return { ...entity, notes: entityNotes };
        });
      chapter!.children!.items = lessons as any[];
      return chapter;
    });

  const courseLevelLessonElements = (courseLevelLessons ?? [])
    .filter((lesson) => {
      const lessonNotes = (lesson as any).notes ?? [];
      return lessonNotes.length > 0;
    })
    .map((lesson) => {
      const noteElements = (lesson as any).notes.map((note: Note) => {
        return (
          <NoteEditor
            note={note}
            key={note.id}
            entityId={entityId}
            parentReferenceId={parentReferenceId}
            mode="view"
          />
        )
      })
      return (
        <Accordion key={lesson.id}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            {lesson!.title}
          </AccordionSummary>
          <AccordionDetails>
            {noteElements}
          </AccordionDetails>
        </Accordion>
      )
    });

  const chapterElements = (chapters ?? [])
    .filter((chapter) => {
      const chapterHasNotes = chapter?.children?.items.some((lesson) => {
        const lessonNotes = (lesson as any).notes ?? [];
        return lessonNotes.length > 0;
      });
      return chapterHasNotes;
    })
    .map((chapter) => {
      const lessonElements = chapter?.children?.items
        .filter((lesson) => {
          const lessonHasNotes = (lesson as any).notes.length > 0;
          return lessonHasNotes;
        })
        .map((lesson) => {
          const noteElements = (lesson as any).notes.map((note: Note) => {
            return (
              <NoteEditor
                note={note}
                key={note.id}
                entityId={entityId}
                parentReferenceId={parentReferenceId}
                mode="view"
              />
            )
          })
          return (
            <Accordion key={lesson!.id}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                {lesson!.title}
              </AccordionSummary>
              <AccordionDetails>
                {noteElements}
              </AccordionDetails>
            </Accordion>
          )
        });
      return (
        <Box key={chapter!.id} sx={{ mt: 2 }}>
          <Box sx={{ p: 2 }}>{chapter?.title}</Box>
          {lessonElements}
        </Box>
      );
    });

  return (
    <Box sx={{ p: 3 }}>
      <NoteEditor entityId={entityId} parentReferenceId={parentReferenceId} />
      {courseLevelLessonElements}
      {chapterElements}
    </Box>
  );
}

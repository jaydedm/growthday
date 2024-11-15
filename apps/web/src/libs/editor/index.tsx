'use client';

import { TOOLBAR_HEIGHT, EXTRA_PADDING, LINE_HEIGHT } from './styled';
import { absoluteFill } from '@/utils/styles';
import Box, { BoxProps } from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import dynamic from 'next/dynamic';
import { forwardRef } from 'react';
import { EditorProps, EditorRef } from './types';

const InitializeEditor = dynamic(
  () => import('./editor').then((mod) => mod.InitializeEditor),
  {
    ssr: false,
    loading: () => (
      <Skeleton variant="rounded" sx={[absoluteFill, { opacity: 0.5 }]} />
    )
  }
);

export function calculateEditorHeight(rows?: number, expand?: boolean) {
  return rows
    ? (expand ? 0 : TOOLBAR_HEIGHT) + EXTRA_PADDING * 2 + rows * LINE_HEIGHT
    : undefined;
}

/**
 * Represents the editor instance. Use the following helpers to interact with the editor:
 * - `setEditorContent(editor, content)`: To set content while preserving state.
 * - `getEditorContent(editor)`: To get sanitized content.
 * 
 * @see setEditorContent
 * @see getEditorContent
 */
export const Editor = forwardRef<
  EditorRef,
  EditorProps & {
    minRows?: number;
    maxRows?: number;
    ContainerProps?: BoxProps<'div'>;
    onImageAdd?(): void;
  }
>(({ minRows = 2, maxRows = 0, ContainerProps, ...props }, ref) => (
  <Box
    component="div"
    position="relative"
    minHeight={calculateEditorHeight(minRows, props.autoExpandToolbar)}
    maxHeight={calculateEditorHeight(maxRows)}
    {...ContainerProps}
    sx={[
      (theme) => ({
        transition: theme.transitions.create(['min-height', 'max-height'], {
          duration: theme.transitions.duration.shortest
        })
      }),
      minRows
        ? {
            '& .tiptap.ProseMirror': {
              minHeight: minRows * LINE_HEIGHT
            }
          }
        : {},
      ...(Array.isArray(ContainerProps?.sx)
        ? ContainerProps?.sx
        : [ContainerProps?.sx])
    ]}
  >
    <InitializeEditor editorRef={ref} {...props} />
  </Box>
));

Editor.displayName = 'Editor';

'use client';

import { absoluteFill } from '@/utils/styles';
import Box, { BoxProps } from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import dynamic from 'next/dynamic';
import { forwardRef } from 'react';
import { EditorProps, EditorRef } from './types';
import { calculateEditorHeight } from './editor';

const InitializeEditor = dynamic(
  () => import('./editor').then((mod) => mod.InitializeEditor),
  {
    ssr: false,
    loading: () => (
      <Skeleton variant="rounded" sx={[absoluteFill, { opacity: 0.5 }]} />
    )
  }
);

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
    ContainerProps?: BoxProps<'div'>;
    onImageAdd?(): void;
  }
>(({ ContainerProps, ...props }, ref) => (
  <Box
    component="div"
    position="relative"
    minHeight={calculateEditorHeight(props.minRows, props.autoExpandToolbar)}
    {...ContainerProps}
    sx={[
      ...(Array.isArray(ContainerProps?.sx)
        ? ContainerProps?.sx
        : [ContainerProps?.sx])
    ]}
  >
    <InitializeEditor editorRef={ref} {...props} />
  </Box>
));

Editor.displayName = 'Editor';

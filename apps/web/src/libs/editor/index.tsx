'use client';

import { Loading } from '@/components/loading';
import Box, { BoxProps } from '@mui/material/Box';
import dynamic from 'next/dynamic';
import { forwardRef } from 'react';
import { EditorProps, EditorRef } from './types';

const InitializeEditor = dynamic(
  () => import('./editor').then((mod) => mod.InitializeEditor),
  {
    ssr: false,
    loading: () => <Loading fill />
  }
);

const LINE_HEIGHT = 24;
const TOOLBAR_HEIGHT = 46;
const EXTRA_PADDING = 12 * 2;

export const Editor = forwardRef<
  EditorRef,
  EditorProps & {
    minRows?: number;
    maxRows?: number;
    ContainerProps?: BoxProps<'div'>;
  }
>(({ minRows = 2, maxRows = 0, ContainerProps, ...props }, ref) => (
  <Box
    component="div"
    position="relative"
    minHeight={minRows ? TOOLBAR_HEIGHT + EXTRA_PADDING + minRows * LINE_HEIGHT : undefined }
    maxHeight={maxRows ? TOOLBAR_HEIGHT + EXTRA_PADDING + maxRows * LINE_HEIGHT : undefined}
    {...ContainerProps}
  >
    <InitializeEditor editorRef={ref} {...props} />
  </Box>
));

Editor.displayName = 'Editor';

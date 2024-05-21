'use client';

import { Loading } from '@/components/loading';
import { MDXEditorMethods, MDXEditorProps } from '@mdxeditor/editor';
import Box from '@mui/material/Box';
import dynamic from 'next/dynamic';
import { forwardRef } from 'react';

const InitializedMDXEditor = dynamic(
  () => import('./mdx-editor').then((mod) => mod.InitializedMDXEditor),
  {
    ssr: false,
    loading: (loadingProps) => {
      return (
        <Box position="relative" minHeight={166.5}>
          <Loading fill />
        </Box>
      );
    },
  }
);

export const MarkdownEditor = forwardRef<MDXEditorMethods, MDXEditorProps>(
  (props, ref) => <InitializedMDXEditor {...props} editorRef={ref} />
);

MarkdownEditor.displayName = 'MarkdownEditor';

import { Editor } from '@/libs/editor';
import { Box, FormControl, FormHelperText, InputLabel } from '@mui/material';
import { ReactNode, useRef, useState } from 'react';
import { Controller } from 'react-hook-form-mui';
import { EditorProps, EditorRef } from '@/libs/editor/types';
import { setEditorContent } from '@/libs/editor/utils';
import useStableCallback from '@/hooks/use-stable-callback';

export type EditorWrapperProps = EditorProps &
  Pick<RichTextElementProps, 'editorControls'>;

export function EditorWrapper({
  editorControls,
  ...props
}: EditorWrapperProps) {
  const ref = useRef<EditorRef | null>(null);

  const setContent = useStableCallback((content: string) => {
    const editor = ref.current?.editor;

    if (editor) {
      setEditorContent(editor, content);
      props.onChange?.(content, editor);
    }
  });

  return (
    <Box>
      <Editor
        immediatelyRender={false}
        minRows={4}
        maxRows={10}
        {...props}
        ref={ref}
      />
      {editorControls?.(setContent)}
    </Box>
  );
}

export type RichTextElementProps = {
  label?: ReactNode;
  placeholder?: string;
  helperText?: ReactNode;
  name: string;
  editorControls?: (setContent: (content: string) => void) => ReactNode;
};

export function RichTextElement({
  placeholder,
  helperText,
  label,
  name,
  editorControls
}: RichTextElementProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <Controller
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message;
        return (
          <FormControl sx={{ pt: label ? 1.5 : 0 }}>
            {Boolean(label) && (
              <InputLabel
                focused={isFocused}
                shrink={true}
                error={Boolean(error)}
              >
                {label}
              </InputLabel>
            )}
            <EditorWrapper
              error={error}
              content={field.value}
              onChange={field.onChange}
              onFocus={() => {
                setIsFocused(true);
              }}
              onBlur={() => {
                setIsFocused(false);
                field.onBlur();
              }}
              placeholder={placeholder}
              editorControls={editorControls}
            />
            {!error && helperText && (
              <FormHelperText>{helperText}</FormHelperText>
            )}
          </FormControl>
        );
      }}
      name={name}
    />
  );
}

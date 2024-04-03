'use client';

import { ButtonProps, useColorScheme } from '@mui/material';
import Button from '@mui/material/Button';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import jsCookie from 'js-cookie';
import { MouseEvent } from 'react';

type ColorModeToggleProps = ButtonProps & {
  initialColorMode: 'light' | 'dark';
};

export function ColorModeToggle({
  initialColorMode,
  ...props
}: ColorModeToggleProps) {
  const { mode: currentColorMode, setMode } = useColorScheme();

  const colorMode = currentColorMode || initialColorMode;

  const isDark = colorMode === 'dark';

  const Icon = isDark ? DarkModeOutlinedIcon : LightModeOutlinedIcon;

  const changeMode = (event: MouseEvent<HTMLButtonElement>) => {
    analytics.track('Click', {
      element_id: 'color-mode-toggle',
      type: 'BUTTON',
    });
    const newMode = isDark ? 'light' : 'dark';
    setMode(newMode);
    jsCookie.set('mui-color-mode', newMode, {
      path: '/',
      expires: 365,
    });
    props.onClick?.(event);
  };

  return (
    <Button
      id="color-mode-toggle"
      variant="outlined"
      size="large"
      color="inherit"
      {...props}
      onClick={changeMode}
      sx={{
        minWidth: 0,
        p: 0.5,
        borderWidth: 2,
        shadow: 1,
        borderRadius: 1.5,
        borderColor: 'grey.200',
        ...props.sx,
      }}
    >
      <Icon />
    </Button>
  );
}

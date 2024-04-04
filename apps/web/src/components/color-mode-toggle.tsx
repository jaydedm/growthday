'use client';

import { appStore } from '@/stores/app-store';
import { ButtonProps, useColorScheme } from '@mui/material';
import Button from '@mui/material/Button';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import { MouseEvent } from 'react';

type ColorModeToggleProps = ButtonProps;

export function ColorModeToggle(props: ColorModeToggleProps) {
  const { setMode } = useColorScheme();

  const isDarkMode = appStore.useTracked.isDarkMode();

  const Icon = isDarkMode ? DarkModeOutlinedIcon : LightModeOutlinedIcon;

  const changeMode = async (event: MouseEvent<HTMLButtonElement>) => {
    analytics.track('Click', {
      element_id: 'color-mode-toggle',
      type: 'BUTTON',
    });
    const newMode = isDarkMode ? 'light' : 'dark';
    setMode(newMode);
    await appStore.set.setServerColorMode(newMode);
    props.onClick?.(event);
  };

  return (
    <Button
      id="color-mode-toggle"
      variant="text"
      size="large"
      color="inherit"
      {...props}
      onClick={changeMode}
      sx={{
        minWidth: 0,
        p: 0.5,
        shadow: 1,
        ...props.sx,
      }}
    >
      <Icon />
    </Button>
  );
}

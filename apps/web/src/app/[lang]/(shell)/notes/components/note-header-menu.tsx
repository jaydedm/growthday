import { MouseEvent } from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { IconButton, Stack, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/MoreVert';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import { NotePinnedState } from '@/__generated__/API';
import { NoteItem } from '@/api/notes/types';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
dayjs.extend(timezone);

export type NoteHeaderMenuProps = {
  note: NoteItem;
  onPinnedClick: () => void;
  onMenuClick: (event: MouseEvent<HTMLElement>) => void;
};

export function NoteHeaderMenu({
  note,
  onPinnedClick,
  onMenuClick
}: NoteHeaderMenuProps) {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const handlePinnedClick = () => {
    onPinnedClick();
  };

  const handleMenuClick = (event: MouseEvent<HTMLElement>) => {
    onMenuClick(event);
  };

  return (
    <Stack spacing={2}>
      {!isSmallScreen && (
        <Typography
          component="span"
          sx={{ fontSize: '12px', lineHeight: '16px' }}
        >
          {dayjs
            .utc(note?.createdAt as any)
            .tz()
            .format('MMMM D, YYYY')}
        </Typography>
      )}
      <IconButton
        data-testid="notes-pin-note-button"
        id="notes-pin-note-button"
        sx={{ height: 20, width: 20 }}
        onClick={handlePinnedClick}
      >
        {note.pinnedState == NotePinnedState.PINNED ? (
          <PushPinIcon sx={{ height: 20, width: 20 }} />
        ) : (
          <PushPinOutlinedIcon sx={{ height: 20, width: 20 }} />
        )}
      </IconButton>
      <IconButton
        data-testid="notes-note-menu-button"
        id="notes-note-menu-button"
        sx={{ height: 20, width: 20 }}
        onClick={handleMenuClick}
      >
        <MenuIcon sx={{ height: 20, width: 20 }} />
      </IconButton>
    </Stack>
  );
}

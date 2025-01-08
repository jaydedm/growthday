import { MouseEvent, useState } from 'react';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { Trans } from '@lingui/macro';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import BorderColorOutlinedIcon from '@mui/icons-material/BorderColorOutlined';

interface FeedPostMenuFooter {
  setMode: (action: string) => void;
  mode: string;
  isOwner: boolean;
}

export function FeedPostMenu({ setMode, mode, isOwner = false }: FeedPostMenuFooter) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };


  const handleAction = (action: string = "") => {
    setMode(action);
    handleClose();
  };

  return (
    <div>
      <IconButton
        id="feed-post-menu"
        aria-controls={open ? 'feed-post-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        onClick={handleClick}
      >
        <MoreHorizIcon fontSize="small" />
      </IconButton>
      <Menu
        id="feed-post-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'feed-post-menu',
        }}
      >
        {mode !== 'edit' && isOwner &&
          <MenuItem onClick={() => handleAction('edit')}>
            <BorderColorOutlinedIcon fontSize="small" sx={{ mr: '8px' }} />
            <Trans id="entity-comment.edit">Edit</Trans>
          </MenuItem>
        }
        <MenuItem onClick={() => handleAction('delete')}>
          <DeleteOutlinedIcon fontSize="small" sx={{ mr: '8px' }} />
          <Trans id="entity-comment.delete">Delete</Trans>
        </MenuItem>
      </Menu>
    </div>
  );
}

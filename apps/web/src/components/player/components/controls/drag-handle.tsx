import { OpenWithOutlined } from '@mui/icons-material';
import IconButton from '@mui/material/IconButton';

export function DragHandle() {
  return (
    <IconButton
      color="inherit"
      size="small"
      className="mini-player-handle-button"
    >
      <OpenWithOutlined />
    </IconButton>
  );
}

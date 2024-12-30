import { useAuthStore } from '@/stores/auth-store-provider';
import { chatStore } from '@/stores/chat-store';
import { MoreHoriz, PushPinOutlined } from '@mui/icons-material';
import {
  Box,
  Fade,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem
} from '@mui/material';
import { useState } from 'react';
import {
  isUserAdminOrContentModerator,
  useGetRoomId
} from '../event-chat-helpers';
import { useEditMessageMutation } from '../event-chat-hooks/event-chat-async-hooks';
import { EventChatMessage, PinnedState } from '../types';
import { Trans } from '@lingui/react';

interface ChatMessageEditMenuProps {
  message: EventChatMessage;
  hover: boolean;
  setHover: any;
}

function PinnedChatMessageEditMenu({
  message,
  hover,
  setHover
}: ChatMessageEditMenuProps) {
  const authStore = useAuthStore();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const user = authStore.get.user();
  const roomId = useGetRoomId();
  const isChatMod = isUserAdminOrContentModerator(user);
  const messageListRef = chatStore.useTracked.messageListRef();

  const { mutate: editMutate } = useEditMessageMutation(
    messageListRef!,
    roomId
  );

  const handleMenuClick = (event: React.MouseEvent<SVGSVGElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setAnchorEl(event.currentTarget as unknown as HTMLElement);
  };

  const handleClose = () => {
    setHover(false);
    setAnchorEl(null);
  };

  const handlePin = (e: React.MouseEvent) => {
    e.stopPropagation();
    const pinnedMessage: EventChatMessage = {
      ...message,
      pinnedState:
        message.pinnedState === PinnedState.PINNED
          ? PinnedState.UNPINNED
          : PinnedState.PINNED
    };
    editMutate({ messageToUpdate: pinnedMessage, isOnlyPinning: true });
    handleClose();
  };

  return (
    <Fade in={hover} timeout={300}>
      <Box>
        <MoreHoriz
          sx={{
            ':hover': {
              cursor: 'pointer'
            }
          }}
          onClick={handleMenuClick}
        />
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
        >
          {isChatMod && (
            <MenuItem onClick={handlePin}>
              <ListItemIcon>
                <PushPinOutlined fontSize="small" />
              </ListItemIcon>
              <ListItemText>
                {message.pinnedState === PinnedState.PINNED ? (
                  <Trans id="chat.menu-labels.unpin">Unpin</Trans>
                ) : (
                  <Trans id="chat.menu-labels.pin">Pin</Trans>
                )}
              </ListItemText>
            </MenuItem>
          )}
        </Menu>
      </Box>
    </Fade>
  );
}

export default PinnedChatMessageEditMenu;

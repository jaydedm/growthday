import { authStore } from '@/stores/auth-store';
import { chatStore } from '@/stores/chat-store';
import {
  DeleteOutline,
  EditOutlined,
  MoreHoriz,
  PushPinOutlined,
  WarningAmberOutlined
} from '@mui/icons-material';
import {
  Box,
  Button,
  Fade,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Modal,
  Typography,
  useTheme
} from '@mui/material';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { RefObject, useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  isUserAdminOrContentModerator,
  useGetChatRoomBannedUsers,
  useGetPinnedChatQueryKey,
  useGetRoomId
} from '../event-chat-helpers';
import {
  useBanUserMutation,
  useDeleteMessageMutation,
  useEditMessageMutation
} from '../event-chat-hooks/event-chat-async-hooks';
import { EventChatMessage, PinnedState } from '../types';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';

interface ChatMessageEditMenuProps {
  message: EventChatMessage;
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>;
  hover: boolean;
  setHover: any;
}

function ChatMessageEditMenu({
  message,
  messageListRef,
  hover,
  setHover
}: ChatMessageEditMenuProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [currentMessage, setCurrentMessage] = useState(message);
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const user = authStore.get.user();
  const roomId = useGetRoomId();
  const isChatMod = isUserAdminOrContentModerator(user);
  const pinnedChatQueryKey = useGetPinnedChatQueryKey();
  const theme = useTheme();

  const { mutate } = useDeleteMessageMutation(messageListRef, roomId);
  const { mutate: editMutate } = useEditMessageMutation(messageListRef, roomId);
  const { mutate: banMutate } = useBanUserMutation(roomId);

  const handleMenuClick = (event: React.MouseEvent<SVGSVGElement>) => {
    setAnchorEl(event.currentTarget as unknown as HTMLElement);
  };

  const handleClose = () => {
    setHover(false);
    setAnchorEl(null);
  };

  function handleCloseModal() {
    setOpen(false);
  }

  const currentBannedUsers = useGetChatRoomBannedUsers();
  function handleBan() {
    const newBannedUsers = [...currentBannedUsers, message.owner];
    banMutate(newBannedUsers as string[]);
    handleCloseModal();
    handleClose();
  }

  const handleEdit = () => {
    chatStore.set.isEditing(message.id as string);
    chatStore.set.messageToEdit(message);
    if (message.pinnedState === 'PINNED') {
      chatStore.set.pin(true);
    }
    handleClose();
    chatStore.set.chatInput(message?.content);
  };

  const handleDelete = () => {
    mutate(message, {
      onSettled(data, error, variables, context) {
        handleClose();
      }
    });
  };

  const handlePin = () => {
    const currentPinnedChatsLength = queryClient.getQueryData<{
      items: EventChatMessage[];
    }>(pinnedChatQueryKey)?.items?.length;
    if (
      currentPinnedChatsLength === 5 &&
      currentMessage.pinnedState !== 'PINNED'
    ) {
      snackbarStore.set.create(
        'warning',
        <Trans id="You have reached the maximum amount of Pinned Chats.">
          You have reached the maximum amount of Pinned Chats.
        </Trans>
      );
      return;
    }
    const pinnedMessage: EventChatMessage = {
      ...message,
      pinnedState:
        currentMessage.pinnedState === PinnedState.PINNED
          ? PinnedState.UNPINNED
          : PinnedState.PINNED
    };
    editMutate({ messageToUpdate: pinnedMessage, isOnlyPinning: true });
    handleClose();
  };

  useEffect(() => {
    const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
      if (
        event?.type === 'updated' &&
        event?.query.queryKey[0] === 'chatRoomMessages'
      ) {
        const updatedMessage = queryClient
          .getQueryData<{ pages: { items: EventChatMessage[] }[] }>([
            'chatRoomMessages',
            roomId
          ])
          ?.pages.flatMap((page: any) => page.items)
          .find((msg: EventChatMessage) => msg.id === message.id);
        if (updatedMessage) {
          setCurrentMessage(updatedMessage);
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [message.id, queryClient, roomId]);

  return (
    <>
      <Modal
        open={open}
        onClose={handleCloseModal}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '33vw',
            bgcolor: 'background.paper',
            borderRadius: '5px',
            boxShadow: 24,
            p: 4
          }}
        >
          <Typography id="modal-modal-title" variant="h6" component="h2">
            <Trans id="chat.modal.ban-title">Ban participant from chat</Trans>
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2 }}>
            <Trans id='chat.modal.ban-description'>
              Are you sure you want to ban this participant from chat? This
              action cannot be undone.
            </Trans>
          </Typography>
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 1,
              paddingTop: '16px',
              width: '100%'
            }}
          >
            <Button
              variant="text"
              sx={{ color: 'black' }}
              onClick={handleCloseModal}
            >
              <Trans id="chat.modal.ban-cancel">Cancel</Trans>
            </Button>
            <Button variant="text" color="error" onClick={handleBan}>
              <Trans id="chat.modal.ban-confirm">Confirm</Trans>
            </Button>
          </div>
        </Box>
      </Modal>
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
                  {currentMessage.pinnedState === PinnedState.PINNED ? (
                    <Trans id="chat.menu-labels.unpin">Unpin</Trans>
                  ) : (
                    <Trans id="chat.menu-labels.pin">Pin</Trans>
                  )}
                </ListItemText>
              </MenuItem>
            )}
            <MenuItem onClick={handleEdit}>
              <ListItemIcon>
                <EditOutlined fontSize="small" />
              </ListItemIcon>
              <ListItemText>
                <Trans id="chat.menu-labels.edit">Edit</Trans>
              </ListItemText>
            </MenuItem>
            <MenuItem onClick={handleDelete}>
              <ListItemIcon>
                <DeleteOutline fontSize="small" />
              </ListItemIcon>
              <ListItemText>
                <Trans id="chat.menu-labels.delete">Delete</Trans>
              </ListItemText>
            </MenuItem>
            {isChatMod && (
              <MenuItem
                onClick={() => setOpen(true)}
                sx={{ color: theme.palette.error.main }}
              >
                <ListItemIcon>
                  <WarningAmberOutlined color="error" />
                </ListItemIcon>
                <ListItemText>
                  <Trans id="chat.menu-labels.Ban">Ban from Chat</Trans>
                </ListItemText>
              </MenuItem>
            )}
          </Menu>
        </Box>
      </Fade>
    </>
  );
}

export default ChatMessageEditMenu;

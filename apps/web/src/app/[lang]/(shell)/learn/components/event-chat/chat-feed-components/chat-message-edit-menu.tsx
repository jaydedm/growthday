import { authStore } from '@/stores/auth-store';
import { chatStore } from '@/stores/chat-store';
import {
  DeleteOutline,
  EditOutlined,
  MoreHoriz,
  PushPinOutlined
} from '@mui/icons-material';
import {
  Box,
  Fade,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem
} from '@mui/material';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { RefObject, useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  isUserAdminOrContentModerator,
  useGetPinnedChatQueryKey,
  useGetRoomId
} from '../event-chat-helpers';
import {
  useDeleteMessageMutation,
  useEditMessageMutation
} from '../event-chat-hooks/event-chat-async-hooks';
import { EventChatMessage, PinnedState } from '../types';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/react';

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
  const queryClient = useQueryClient();
  const user = authStore.get.user();
  const roomId = useGetRoomId();
  const isChatMod = isUserAdminOrContentModerator(user);
  const pinnedChatQueryKey = useGetPinnedChatQueryKey();

  const { mutate } = useDeleteMessageMutation(messageListRef, roomId);
  const { mutate: editMutate } = useEditMessageMutation(messageListRef, roomId);

  const handleMenuClick = (event: React.MouseEvent<SVGSVGElement>) => {
    setAnchorEl(event.currentTarget as unknown as HTMLElement);
  };

  const handleClose = () => {
    setHover(false);
    setAnchorEl(null);
  };

  const handleEdit = () => {
    chatStore.set.isEditing(message.id as string);
    chatStore.set.messageToEdit(message);
    if(message.pinnedState === "PINNED"){
        chatStore.set.pin(true)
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
                {currentMessage.pinnedState === PinnedState.PINNED
                  ? <Trans id='chat.menu-labels.unpin' message='Unpin'></Trans>
                  : <Trans id='chat.menu-labels.pin' message='Pin'></Trans>}
              </ListItemText>
            </MenuItem>
          )}
          <MenuItem onClick={handleEdit}>
            <ListItemIcon>
              <EditOutlined fontSize="small" />
            </ListItemIcon>
            <ListItemText><Trans id="chat.menu-labels.edit" message='Edit'></Trans></ListItemText>
          </MenuItem>
          <MenuItem onClick={handleDelete}>
            <ListItemIcon>
              <DeleteOutline fontSize="small" />
            </ListItemIcon>
            <ListItemText><Trans id="chat.menu-labels.delete" message='Delete'></Trans></ListItemText>
          </MenuItem>
        </Menu>
      </Box>
    </Fade>
  );
}

export default ChatMessageEditMenu;

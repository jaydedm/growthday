'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { chatStore } from '@/stores/chat-store';
import { playerStore } from '@/stores/player-store';
import { useLingui } from '@lingui/react';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import SendIcon from '@mui/icons-material/SendOutlined';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Stack,
  TextField,
  Typography,
  useTheme
} from '@mui/material';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { RefObject, useEffect, useState } from 'react';
import { useGetCurrentUserProfile } from '../../../../profile/api/user-profile/read/client';
import {
  isUserAdminOrContentModerator,
  useGetChatRoomBannedUsers
} from '../event-chat-helpers';
import {
  useAddChatMessageMutation,
  useChatRoomDetails,
  useEditMessageMutation
} from '../event-chat-hooks/event-chat-async-hooks';
import { useOnUpdateChatRoomSubscription } from '../event-chat-hooks/event-chat-subscription-hooks';
import { EventChatMessage, PinnedState } from '../types';
import { Trans } from '@lingui/macro';
import { snackbarStore } from '@/stores/snackbar-store';

interface ChatInputProps {
  slugId: string;
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>;
}

export function ChatInput({ slugId, messageListRef }: ChatInputProps) {
  const theme = useTheme();
  const { i18n } = useLingui();
  const graphQl = useGraphqlClient();
  const { data: chatRoomDetails } = useChatRoomDetails(slugId);
  const playerInstancesMap = playerStore.use.playerInstancesMap();
  const roomId = chatRoomDetails?.[0]?.id ?? '';
  const user = authStore.get.user();

  const isChatMod = isUserAdminOrContentModerator(user);
  const bannedUsers = useGetChatRoomBannedUsers();

  const textInputValue = chatStore.useTracked.chatInput();
  const isBeingPinned = chatStore.useTracked.pin();

  const [unseenMessages, setUnseenMessages] = useState(0);

  const { data: currentUserProfile } = useGetCurrentUserProfile();

  const addChatMessageMutation = useAddChatMessageMutation(
    graphQl,
    roomId,
    messageListRef
  );

  const { mutate, isPending } = addChatMessageMutation;
  const { mutate: editMutate } = useEditMessageMutation(messageListRef, roomId);
  const isEditing = chatStore.useTracked.isEditing();

  const composeMessage = (id?: string): EventChatMessage => {
    if (id) {
      const messageBeingEdited = chatStore.get.messageToEdit();
      return {
        roomId,
        type: 'TEXT',
        createdAt: new Date().toISOString(),
        mediaPosition: Math.round(
          playerInstancesMap[slugId]?.ref?.current?.currentTime ?? 0
        ),
        content: textInputValue,
        id: isEditing,
        owner: user?.id,
        isEdited: true,
        pinnedState: isBeingPinned ? PinnedState.PINNED : PinnedState.UNPINNED,
        author: {
          badges: messageBeingEdited?.author.badges,
          displayName: messageBeingEdited?.author?.displayName ?? '',
          profileImage: {
            url: messageBeingEdited?.author?.profileImage?.url ?? ''
          }
        }
      };
    }
    return {
      roomId,
      type: 'TEXT',
      createdAt: new Date().toISOString(),
      mediaPosition: Math.round(
        playerInstancesMap[slugId]?.ref?.current?.currentTime ?? 0
      ),
      content: textInputValue,
      pinnedState: isBeingPinned ? PinnedState.PINNED : null,
      owner: user?.id,
      isEdited: false,
      author: {
        badges: currentUserProfile?.badges as {chpc: boolean, ultra: boolean, growthday: boolean},
        displayName: currentUserProfile?.displayName ?? '',
        profileImage: {
          url: currentUserProfile?.profileImage?.url ?? ''
        }
      }
    };
  };

  const handleCheckBoxChange = () => {
    chatStore.set.pin(!isBeingPinned);
  };

  const handleMutate = () => {
    const newMessage: EventChatMessage = composeMessage(isEditing);
    if (isEditing) {
      editMutate({ messageToUpdate: newMessage, isOnlyPinning: false });
      chatStore.set.isEditing('');
      chatStore.set.chatInput('');
      chatStore.set.pin(false);
      return;
    }
    if (!chatStore.get.chatInput()) {
      return;
    }
    messageListRef.current?.data.append(
      [newMessage],
      ({ atBottom, scrollInProgress }) => {
        if (atBottom || scrollInProgress) {
          return 'instant';
        } else {
          setUnseenMessages((val) => val + 1);
          return false;
        }
      }
    );
    mutate(composeMessage());
    chatStore.set.chatInput('');
    chatStore.set.pin(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleMutate();
    }
  };

  const handleCancelEdit = () => {
    chatStore.set.chatInput('');
    chatStore.set.isEditing('');
  };

  useOnUpdateChatRoomSubscription(roomId);
  const userIsBanned = user?.id ? bannedUsers?.includes(user.id) : false;

  useEffect(() => {
    if (userIsBanned) {
      chatStore.set.userIsBanned(true);
      snackbarStore.set.create(
        'warning',
        i18n.t({
          id: 'chat.input.user-banned-notification',
          message: 'You were banned from chat'
        })
      );
    } else if (!userIsBanned) {
      chatStore.set.userIsBanned(false);
    }
  }, [i18n, userIsBanned]);

  return (
    <>
      {userIsBanned ? (
        <Box
          sx={{
            p: 2,
            backgroundColor: theme.palette.grey[100],
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <Typography sx={{ fontSize: '14px' }}>
            <Trans id="chat.input.user-is-banned">
              You were banned from chat
            </Trans>
          </Typography>
        </Box>
      ) : (
        <>
          <Box
            sx={{
              p: 2,
              backgroundColor: theme.palette.background.paper,
              borderTop: '1px solid lightgrey'
            }}
          >
            {isChatMod && (
              <FormGroup sx={{ pb: 1, pl: 1.5 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={isBeingPinned}
                      onChange={handleCheckBoxChange}
                      inputProps={{ 'aria-label': 'controlled' }}
                    />
                  }
                  label={'Pin Message'}
                  sx={{
                    color: theme.palette.primary.main,
                    '& .MuiFormControlLabel-label': {
                      fontSize: 14,
                      fontWeight: 'bold',
                      marginLeft: '8px',
                      color: 'black'
                    }
                  }}
                />
              </FormGroup>
            )}
            <Stack spacing={1}>
              <Avatar
                sx={{ width: 28, height: 28, mt: 1 }}
                src={currentUserProfile?.profileImage?.url ?? ''}
              />
              <TextField
                multiline
                variant="outlined"
                maxRows={5}
                id="chat-message-input"
                fullWidth
                size="small"
                placeholder={i18n.t({
                  id: 'chat.input.send-a-message-to-all-event-chat-greeting',
                  message: 'Send a message to all'
                })}
                value={textInputValue}
                onChange={(e) => {
                  if (!isPending) {
                    chatStore.set.chatInput(e.target.value);
                  }
                }}
                onKeyDown={handleKeyDown}
                sx={{
                  [`.${outlinedInputClasses.root}`]: {
                    backgroundColor: 'var(--mui-palette-background-paper)',
                    opacity: isPending ? 0.5 : 1,
                    backgroundImage: 'var(--mui-overlays-1)'
                  }
                }}
              />
              {isEditing && (
                <Button
                  variant="contained"
                  size="small"
                  sx={{
                    borderRadius: '4px',
                    padding: '4px 6px 6px 10px',
                    minWidth: 'auto',
                    alignSelf: 'flex-end',
                    height: 40,
                    width: 40,
                    backgroundColor: theme.palette.error.main
                  }}
                  disabled={
                    !chatRoomDetails || !chatRoomDetails[0] || isPending
                  }
                  onClick={handleCancelEdit}
                >
                  <CloseOutlinedIcon sx={{ pr: '5px' }} />
                </Button>
              )}
              <Button
                variant="contained"
                size="small"
                sx={{
                  borderRadius: '4px',
                  padding: '4px 6px 6px 10px',
                  minWidth: 'auto',
                  alignSelf: 'flex-end',
                  height: 40,
                  width: 40
                }}
                disabled={!chatRoomDetails || !chatRoomDetails[0] || isPending}
                onClick={handleMutate}
              >
                {isEditing ? (
                  <CheckOutlinedIcon />
                ) : (
                  <SendIcon
                    sx={{
                      transform: 'rotate(-45deg)'
                    }}
                  />
                )}
              </Button>
            </Stack>
          </Box>
        </>
      )}
    </>
  );
}

'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import { Editor } from '@/libs/editor';
import { setEditorContent } from '@/libs/editor/utils';
import { useAuthStore } from '@/stores/auth-store-provider';
import { chatStore } from '@/stores/chat-store';
import { playerStore } from '@/stores/player-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';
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
import { RichTextEditorRef } from 'mui-tiptap';
import { RefObject, useEffect, useRef, useState } from 'react';
import { useGetCurrentUserProfile } from '../../../../profile/api/user-profile/read/client';
import {
  isUserAdminOrContentModerator,
  truncateVirtuoso,
  useGetChatRoomBannedUsers,
  useGetPinnedChatQueryKey
} from '../event-chat-helpers';
import {
  useAddChatMessageMutation,
  useChatRoomDetails,
  useEditMessageMutation
} from '../event-chat-hooks/event-chat-async-hooks';
import { useOnUpdateChatRoomSubscription } from '../event-chat-hooks/event-chat-subscription-hooks';
import { EventChatMessage, PinnedState } from '../types';
import { isUserDev } from '@/utils/acl';
import { ChatDevTools } from './chat-dev-tools';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { useQueryClient } from '@tanstack/react-query';

interface ChatInputProps {
  slugId: string;
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>;
}

export function ChatInput({ slugId, messageListRef }: ChatInputProps) {
  const authStore = useAuthStore();
  const theme = useTheme();
  const queryClient = useQueryClient();
  const pinnedChatQueryKey = useGetPinnedChatQueryKey();
  const { i18n } = useLingui();
  const { data: event } = useGetEntity({ id: slugId });
  const { data: chatRoomDetails } = useChatRoomDetails(slugId);
  const playerInstancesMap = playerStore.use.playerInstancesMap();
  const roomId = chatRoomDetails?.[0]?.id ?? '';
  const user = authStore.useTracked.user();
  const userIsDev = isUserDev(user);
  const editorRef = useRef<RichTextEditorRef | null>(null);

  const isChatMod = isUserAdminOrContentModerator(user);
  const bannedUsers = useGetChatRoomBannedUsers();

  const userTextInputValue = chatStore.useTracked.chatInput();
  const isBeingPinned = chatStore.useTracked.pin();

  const [adminTextInput, setAdminTextInput] = useState('');

  const { data: currentUserProfile } = useGetCurrentUserProfile();

  const addChatMessageMutation = useAddChatMessageMutation();

  const { mutate, isPending } = addChatMessageMutation;
  const { mutate: editMutate } = useEditMessageMutation(messageListRef, roomId);
  const isEditing = chatStore.useTracked.isEditing();

  const clearInput = () => {
    chatStore.set.chatInput('');
    setEditorContent(editorRef.current?.editor, userTextInputValue || '');
    chatStore.set.pin(false);
  };

  const composeMessage = (id?: string): EventChatMessage => {
    const authorProfile = id
      ? chatStore.get.messageToEdit()?.author
      : currentUserProfile;

    const placeholderId = `placeholder-${Date.now()}-${Math.random()}`;
    return {
      roomId,
      type: 'TEXT',
      createdAt: new Date().toISOString(),
      mediaPosition:
        event?.liveState === 'LIVE'
          ? Math.round(
              playerInstancesMap[slugId]?.ref?.current?.currentTime ?? 0
            )
          : event?.liveState === 'UPCOMING'
            ? 0
            : Math.pow(2, 31) - 1,
      content: adminTextInput || userTextInputValue,
      id: id || undefined,
      placeholderId,
      owner: user?.id,
      isEdited: Boolean(id),
      pinnedState: isBeingPinned ? PinnedState.PINNED : PinnedState.UNPINNED,
      author: {
        badges: authorProfile?.badges as {
          chpc: boolean;
          ultra: boolean;
          growthday: boolean;
        },
        displayName: authorProfile?.displayName || '',
        profileImage: { url: authorProfile?.profileImage?.url || '' }
      }
    };
  };

  const handleCheckBoxChange = () => {
    chatStore.set.pin(!isBeingPinned);
  };

  const handleMutate = () => {
    const newMessage: EventChatMessage = composeMessage(isEditing);
    if (!(isChatMod ? adminTextInput : userTextInputValue.trim())) {
      return;
    }

    const currentPinnedChatsLength = queryClient.getQueryData<{
      items: EventChatMessage[];
    }>(pinnedChatQueryKey)?.items?.length;
    if (currentPinnedChatsLength === 5 && newMessage.pinnedState === 'PINNED') {
      snackbarStore.set.create(
        'warning',
        <Trans id="chat.pinned.max-pinned-chats-memo">
          You have reached the maximum amount of Pinned Chats.
        </Trans>
      );
      return;
    }

    if (isEditing) {
      editMutate({ messageToUpdate: newMessage, isOnlyPinning: false });
      chatStore.set.isEditing('');
      clearInput();
    } else {
      if (event?.liveState === 'LIVE') {
        truncateVirtuoso(messageListRef);
      }
      messageListRef.current?.data.append([newMessage], () => 'instant');
      mutate(newMessage);
      clearInput();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleMutate();
    }
  };

  const handleCancelEdit = () => {
    chatStore.set.isEditing('');
    clearInput();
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
    } else {
      chatStore.set.userIsBanned(false);
    }
  }, [i18n, userIsBanned]);

  useEffect(() => {
    setEditorContent(editorRef.current?.editor, userTextInputValue);
  }, [userTextInputValue, isEditing]);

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
        <Box
          sx={{
            p: 2,
            backgroundColor: theme.palette.background.paper,
            borderTop: '1px solid lightgrey'
          }}
        >
          {isChatMod && (
            <FormGroup sx={{ pb: 1, pl: 0.5 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isBeingPinned}
                    onChange={handleCheckBoxChange}
                    inputProps={{ 'aria-label': 'controlled' }}
                  />
                }
                label={
                  <Typography sx={{ color: 'text.secondary' }}>
                    <Trans id="chat.input.pinnedLabel">Pin Message</Trans>
                  </Typography>
                }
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
              src={currentUserProfile?.profileImage?.url || ''}
            />
            {isChatMod ? (
              <Editor
                ContainerProps={{ sx: { width: '100%' } }}
                ref={editorRef}
                content={adminTextInput}
                onChange={(e) => {
                  if (!isPending) {
                    setAdminTextInput(e);
                  }
                }}
                placeholder={i18n.t({
                  id: 'chat.richTextEditorPlaceholder',
                  message: 'Send a message to all'
                })}
              />
            ) : (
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
                value={userTextInputValue}
                onChange={(e) =>
                  !isPending && chatStore.set.chatInput(e.target.value)
                }
                onKeyDown={handleKeyDown}
                sx={{
                  [`.${outlinedInputClasses.root}`]: {
                    backgroundColor: 'var(--mui-palette-background-paper)',
                    opacity: isPending ? 0.5 : 1,
                    backgroundImage: 'var(--mui-overlays-1)'
                  }
                }}
              />
            )}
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
                disabled={!chatRoomDetails || isPending}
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
              disabled={!chatRoomDetails || isPending}
              onClick={handleMutate}
            >
              {isEditing ? (
                <CheckOutlinedIcon />
              ) : (
                <SendIcon sx={{ transform: 'rotate(-45deg)' }} />
              )}
            </Button>
          </Stack>
          {userIsDev && (
            <ChatDevTools
              composeMessage={composeMessage}
              sendMessage={mutate}
              messageListRef={messageListRef}
            />
          )}
        </Box>
      )}
    </>
  );
}

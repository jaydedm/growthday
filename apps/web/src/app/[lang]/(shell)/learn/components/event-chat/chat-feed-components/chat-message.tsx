'use client';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store-provider';
import { chatStore } from '@/stores/chat-store';
import { Trans } from '@lingui/react';
import { useTheme } from '@mui/material';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { isUserAdminOrContentModerator } from '../event-chat-helpers';
import { Author, VirtuosoProps } from '../types';
import ChatMessageEditMenu from './chat-message-edit-menu';
import {
  CHPCBadge,
  GrowthDayBadge,
  UltraBadge
} from './virtuoso-message-list-components';
import { RenderHTML } from '@/libs/editor/html';

export const formatLongDisplayName = (author: Author | null | undefined) => {
  let maxLength = 32;

  if (author?.badges?.chpc) maxLength -= 3;
  if (author?.badges?.ultra) maxLength -= 3;
  if (author?.badges?.chpc && author?.badges?.ultra) maxLength -= 5;
  if (author?.badges?.growthday) maxLength -= 3;

  let displayName = author?.displayName ?? '';
  return displayName.length > maxLength
    ? displayName.slice(0, maxLength - 3) + '...'
    : displayName;
};

export const ChatMessage: VirtuosoProps['ItemContent'] = ({
  data: message,
  context: { messageListRef }
}) => {
  const authStore = useAuthStore();
  const profileImageUrl = message?.author?.profileImage?.url;
  const user = authStore.get.user();
  const theme = useTheme();

  const isUsersMessage = user?.id === message.owner;
  const isChatMod = isUserAdminOrContentModerator(user);
  const isEditing = chatStore.useTracked.isEditing();
  const userIsBanned = chatStore.useTracked.userIsBanned();

  const [expanded, setExpanded] = useState<boolean>(false);

  const messageDisplayName = formatLongDisplayName(message?.author);

  const [hover, setHover] = useState(false);

  const isSimpleParagraph = (content: string) =>
    /^<p[^>]*>.*<\/p>$/i.test(content.trim());
  const isPlainText = (content: string) => !/<[^>]+>/.test(content.trim());

  let formattedContent;
  if (message.isEdited) {
    if (isPlainText(message.content)) {
      formattedContent = `${message.content} <span>(Edited)</span>`;
    } else if (isSimpleParagraph(message.content)) {
      formattedContent = message.content.replace(
        /<\/p>$/i,
        ' <span>(Edited)</span></p>'
      );
    } else {
      formattedContent = message.content;
    }
  } else {
    formattedContent = message.content;
  }

  return (
    <Box
      id="chat-message-container"
      sx={{
        p: 1,
        paddingLeft: '16px',
        // TODO: Add message expansion and fixed height to solve issue of message overlap virtualization failure
        // To recreate message overlap, load needs to be at around 2 messages every 100ms.

        // maxHeight: expanded ? 'auto' : '100px',
        // overflow: expanded ? 'auto' : 'hidden',
        backgroundColor:
          isEditing === message.id
            ? theme.palette.mode === 'light'
              ? theme.palette.grey[200]
              : theme.palette.grey[800]
            : 'inherit',
        ':hover': {
          backgroundColor:
            isUsersMessage || isChatMod
              ? theme.palette.mode === 'light'
                ? theme.palette.grey[200]
                : theme.palette.grey[800]
              : 'inherit'
        }
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Stack spacing={'10px'}>
        <Box>
          <Avatar sx={{ width: 28, height: 28 }} src={profileImageUrl} />
        </Box>
        <Box
          display="flex"
          flexDirection="column"
          sx={{
            width: '100%'
          }}
          id="message-text-container"
        >
          <Box
            display="flex"
            flexDirection="row"
            flexGrow={1}
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px',
                fontWeight: '600'
              }}
            >
              {message?.author?.displayName ? (
                messageDisplayName
              ) : (
                <Trans
                  id="chat.message.unknown-user-display-name"
                  message="Unknown User"
                ></Trans>
              )}{' '}
              {[
                message?.author?.badges?.growthday && (
                  <GrowthDayBadge key="growthday" />
                ),
                message?.author?.badges?.ultra && <UltraBadge key="ultra" />,
                message?.author?.badges?.chpc && <CHPCBadge key="chpc" />
              ]
                .filter(Boolean)
                .map((Badge, index) => (
                  <span key={index} style={{ marginLeft: index === 0 ? 4 : 2 }}>
                    {Badge}
                  </span>
                ))}
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              {(isUsersMessage || isChatMod) && !userIsBanned && (
                <ChatMessageEditMenu
                  message={message}
                  messageListRef={messageListRef}
                  hover={hover}
                  setHover={setHover}
                />
              )}
              <Typography
                sx={{
                  fontSize: '12px',
                  lineHeight: '20px',
                  color: 'text.secondary',
                  paddingRight: '4px'
                }}
              >
                {dayjs.utc(message?.createdAt).tz().format('LT')}
              </Typography>
            </Box>
          </Box>
          <Box>
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px',
                '& p': { margin: 0 }
              }}
            />
            <RenderHTML
              sx={{
                fontSize: '14px',
                '& span': {
                  fontSize: '12px',
                  opacity: '.5',
                  wordBreak: 'break-word'
                }
              }}
            >
              {formattedContent}
            </RenderHTML>
            {message.isEdited &&
              !isPlainText(message.content) &&
              !isSimpleParagraph(message.content) && (
                <span style={{ opacity: '.5', fontSize: '12px' }}>
                  <Trans id="chat.message.edited-label" message="(Edited)" />
                </span>
              )}
          </Box>
        </Box>
      </Stack>
    </Box>
  );
};

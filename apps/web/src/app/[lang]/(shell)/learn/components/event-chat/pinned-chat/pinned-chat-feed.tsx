/* eslint-disable */
'use client';
import { Trans } from '@lingui/macro';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import PushPinIcon from '@mui/icons-material/PushPin';
import { Collapse, useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import { useGetRoomId } from '../event-chat-helpers';
import { useGetInitialChatRoomPinnedMessages } from '../event-chat-hooks/event-chat-async-hooks';
import { PinnedChatMessage } from './pinned-message';

export function PinnedChatMessages() {
  const [expanded, setExpanded] = useState(false);

  const theme = useTheme();

  const toggleExpand = () => {
    if (initialPinnedChatMessages?.items.length) {
      setExpanded((prev) => !prev);
    }
  };

  const roomId = useGetRoomId();

  const { data: initialPinnedChatMessages } =
    useGetInitialChatRoomPinnedMessages(roomId);

  return (
    <>
      {initialPinnedChatMessages?.items.length ? (
        <Box
          sx={{
            position: 'absolute',
            zIndex: 10,
            width: '100%'
          }}
        >
          <Card
            id="pinned-message-container"
            sx={{
              boxShadow: 2,
              marginLeft: '8px',
              marginRight: '8px',
              marginTop: '8px',
              cursor: initialPinnedChatMessages?.items.length
                ? 'pointer'
                : 'default',
                '& .MuiCardContent-root:last-child': {
                  paddingBottom: 0
                },
            }}
            onClick={toggleExpand}
          >
            <Box
              display="flex"
              flexGrow={1}
              sx={{
                px: 2,
                background: `linear-gradient(90deg, ${theme.palette.secondary.light} 0%, ${theme.palette.secondary.main} 100%)`,
                color: '#FFF',
                borderRadius: expanded ? '0px' : '6px',
                transition: 'border-radius 0.3s ease'
              }}
            >
              <Box
                display="flex"
                flexGrow={1}
                justifyContent="space-between"
                sx={{ p: 0.5 }}
              >
                <Box sx={{ p: 0.7 }}>
                  <PushPinIcon /> {initialPinnedChatMessages?.items.length}
                </Box>
                <Box>
                  <Typography
                    sx={{
                      fontSize: '16px',
                      lineHeight: '36px'
                    }}
                  >
                    <span
                      style={{
                        opacity: expanded ? 0 : 1,
                        visibility: expanded ? 'hidden' : 'visible',
                        position: expanded ? 'absolute' : 'relative',
                        transition: 'opacity 0.5s ease, visibility 0s'
                      }}
                    >
                      {initialPinnedChatMessages?.items &&
                      initialPinnedChatMessages?.items.length > 0 ? (
                        <Trans id="pinned-chat.open">
                          View pinned messages
                        </Trans>
                      ) : (
                        <Trans id="pinned-chat.empty">Pinned Messages</Trans>
                      )}
                    </span>
                    <span
                      style={{
                        opacity: expanded ? 1 : 0,
                        visibility: expanded ? 'visible' : 'hidden',
                        position: expanded ? 'relative' : 'absolute',
                        transition: 'opacity 0.5s ease, visibility 0s'
                      }}
                    >
                      <Trans id="pinned-chat.close">View less</Trans>
                    </span>
                  </Typography>
                </Box>
                <Box>
                  <IconButton
                    size="small"
                    sx={{
                      display: initialPinnedChatMessages?.items.length
                        ? 'block'
                        : 'none'
                    }}
                  >
                    {expanded ? (
                      <KeyboardArrowUpIcon sx={{ color: '#FFF' }} />
                    ) : (
                      <KeyboardArrowDownIcon sx={{ color: '#FFF' }} />
                    )}
                  </IconButton>
                </Box>
              </Box>
            </Box>
            <Collapse
              in={initialPinnedChatMessages?.items.length ? expanded : false}
              timeout="auto"
              unmountOnExit
            >
              <CardContent
                sx={{
                  backgroundColor: (theme: any) =>
                    theme.palette.mode === 'light'
                      ? theme.palette.secondary.lighter
                      : theme.palette.secondary.darker,
                  overflowY: 'scroll',
                  cursor: 'default',
                  padding: 0,
                }}
                onClick={(event) => event.stopPropagation()} 
              >
                {initialPinnedChatMessages?.items?.map((pinnedChat, idx) => (
                  <PinnedChatMessage
                    message={pinnedChat}
                    length={initialPinnedChatMessages?.items?.length}
                    idx={idx}
                    key={pinnedChat.id}
                  />
                ))}
              </CardContent>
            </Collapse>
          </Card>
        </Box>
      ) : null}
    </>
  );
}

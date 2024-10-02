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
import { PinnedChatMessage } from './chat-pinned-message';

//to be removed and properly lingui supported when real data is implemen
const mockPinnedChats = [
  {
    // eslint-disable-next-line
    sentence: `Let’s kick off this day with a ball of energy. We will be starting soon. Who is ready? 
Join identity shift challenge with Anthony Trucks: app.growthday.com/identity-shift`
  },
  {
    // eslint-disable-next-line
    sentence: `Let’s kick off this day with a ball of energy. We will be starting soon. Who is ready? 
Join identity shift challenge with Anthony Trucks: app.growthday.com/identity-shift`
  },
  {
    // eslint-disable-next-line
    sentence: `Let’s kick off this day with a ball of energy. We will be starting soon. Who is ready? 
Join identity shift challenge with Anthony Trucks: app.growthday.com/identity-shift`
  }
];

export function PinnedChatMessages() {
  const [expanded, setExpanded] = useState(false);

  const theme = useTheme();

  const toggleExpand = () => {
    setExpanded((prev) => !prev);
  };

  return (
    <Box
      sx={{
        position: 'absolute',
        zIndex: 10,
        width: '100%'
      }}
    >
      <Card
        sx={{
          boxShadow: 2,
          marginLeft: '8px',
          marginRight: '8px',
          marginTop: '8px'
        }}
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
              <PushPinIcon /> 3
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
                  <Trans id="pinned-chat.open">View pinned messages</Trans>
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
              <IconButton size="small" onClick={toggleExpand}>
                {expanded ? (
                  <KeyboardArrowUpIcon sx={{ color: '#FFF' }} />
                ) : (
                  <KeyboardArrowDownIcon sx={{ color: '#FFF' }} />
                )}
              </IconButton>
            </Box>
          </Box>
        </Box>
        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <CardContent
            sx={{
              backgroundColor: (theme: any) =>
                theme.palette.mode === 'light'
                  ? theme.palette.secondary.lighter
                  : theme.palette.secondary.darker,
              overflowY: 'scroll'
            }}
          >
            {mockPinnedChats.map((pinnedChat, idx) => (
              <PinnedChatMessage
                sentence={pinnedChat.sentence}
                length={mockPinnedChats.length}
                idx={idx}
                key={`${pinnedChat.sentence.slice(0, 5)}-${idx}`}
              />
            ))}
          </CardContent>
        </Collapse>
      </Card>
    </Box>
  );
}

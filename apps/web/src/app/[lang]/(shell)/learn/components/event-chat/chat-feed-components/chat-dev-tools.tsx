'use client'

import { useState, useEffect, forwardRef, useRef, ChangeEvent } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { EventChatMessage } from '../types';
import Chance from 'chance';
import { ChatDevPortal } from './chat-dev-portal';
import { truncateVirtuoso, useGetRoomId } from '../event-chat-helpers';
import { useDeleteMessageMutation } from '../event-chat-hooks/event-chat-async-hooks';

const chance = new Chance();

export type ChatDevToolsProps = {
  composeMessage: (id?: string) => EventChatMessage;
  sendMessage: (message: EventChatMessage) => void;
  messageListRef: any;
}

const ChatDevTools = forwardRef<any, ChatDevToolsProps>(({ composeMessage, sendMessage, messageListRef }, ref) => {
  const [messageCount, setMessageCount] = useState<number | ''>(0);
  const [intervalMS, setIntervalMS] = useState<number | ''>(1000);
  const [intervalActive, setIntervalActive] = useState<boolean>(false);
  const [sendOnInterval, setSendOnInterval] = useState<boolean>(false);
  const roomId = useGetRoomId();
  const { mutate: deleteMessage } = useDeleteMessageMutation(messageListRef, roomId);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const handleMessageCountChange = (event: ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    setMessageCount(inputValue === '' ? '' : Number(inputValue));
  };

  const handleSendOnIntervalChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSendOnInterval(event.target.checked);
  };

  const handleIntervalMSChange = (event: ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    setIntervalMS(inputValue === '' ? '' : Number(inputValue));
  };

  const handleSubmit = () => {
    if (sendOnInterval) {
      sendMessagesOnInterval();
    } else {
      sendMessagesInBulk();
    }
  };

  const sendMessagesInBulk = () => {
    for (let i = 0; i < Number(messageCount || '0'); i++) {
      const composedMessage = composeMessage();
      const sentences = chance.integer({ min: 1, max: 9 });
      const message = { ...composedMessage, content: `${i + 1}/${messageCount} - ${chance.paragraph({ sentences })}` };
      truncateVirtuoso(messageListRef)
      messageListRef.current?.data.append([message], () => 'instant');
      sendMessage(message);
    }
  }

  const sendMessagesOnInterval = () => {
    if (!intervalRef.current) {
      intervalRef.current = setInterval(onMessageInterval, intervalMS || 0);
      setIntervalActive(true);
    }
  }

  const onMessageInterval = () => {
    sendMessagesInBulk();
  }

  const deleteAllMessages = async () => {
    let messageArray = messageListRef.current.data.getCurrentlyRendered();
    while (messageArray.length > 0) {
      for (const message of messageArray) {
        await deleteMessage(message);
      }
      messageArray = messageListRef.current.data.getCurrentlyRendered();
    }
  }

  const handleStopInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      setIntervalActive(false);
    }
  }

  useEffect(
    () => () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    },
    []
  );

  return (
    <ChatDevPortal>
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" fontWeight="400">Chat Messages</Typography>

        <Box display="flex" gap={2} sx={{ mt: 1 }}>
          <TextField
            type="number"
            value={messageCount}
            onChange={handleMessageCountChange}
            size="small"
            label="Send # test messages"
            variant="outlined"
            placeholder="Send # test messages"
            fullWidth
            inputProps={{
              min: 0,
              max: 1000
            }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmit}
            disabled={messageCount === ''}
          >
            Send
          </Button>
        </Box>

        <Box display="flex" gap={2} sx={{ mt: 3 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={sendOnInterval}
                onChange={handleSendOnIntervalChange}
                color="primary"
              />
            }
            label="Send On Interval"
            sx={{ mt: 2 }}
          />
          {sendOnInterval && (
            <>
              <Box>
                <TextField
                  type="number"
                  value={intervalMS}
                  onChange={handleIntervalMSChange}
                  size="small"
                  label={`Send ${messageCount} messages on ${intervalMS} millisecond interval`}
                  variant="outlined"
                  placeholder="Send on # ms interval"
                  fullWidth
                  inputProps={{
                    min: 100,
                    max: 60000,
                    step: 100
                  }}
                />
              </Box>
              <Box sx={{ mt: 3 }}>
                {intervalActive ? (
                  <Button variant="contained" color="error" onClick={handleStopInterval}>
                    Stop Interval
                  </Button>
                ) : (
                  <Button variant="contained" color="success" onClick={sendMessagesOnInterval}>
                    Start Interval
                  </Button>
                )}
              </Box>
            </>
          )}
        </Box>

        <Box sx={{ mt: 3 }}>
          <Button variant="contained" color="error" onClick={deleteAllMessages}>
            Delete Messages
          </Button>
        </Box>
      </Box>
    </ChatDevPortal>
  );
});

ChatDevTools.displayName = 'ChatDevTools';

export {
  ChatDevTools
}
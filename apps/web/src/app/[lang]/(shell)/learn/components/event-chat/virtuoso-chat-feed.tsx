'use client';
import {
  VirtuosoMessageListMethods,
  VirtuosoMessageListLicense,
  VirtuosoMessageList,
  VirtuosoMessageListProps,
  ListScrollLocation,
  useVirtuosoLocation,
  useVirtuosoMethods
} from '@virtuoso.dev/message-list';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EventChatMessage, VirtuosoProps } from './types';
import { useParams } from 'next/navigation';
import {
  useAddChatMessageMutation,
  useChatRoomDetails,
  useGetInitialChatRoomMessages,
  useMessageSubscription
} from './event-chat-async-hooks';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { ChatMessage } from './chat-message';
import SendIcon from '@mui/icons-material/SendOutlined';
import { chatStore } from '@/stores/chat-store';
import { useGraphqlClient } from '@/libs/amplify/client';
import { playerStore } from '@/stores/player-store';
import { authStore } from '@/stores/auth-store';
import { useGetCurrentUserProfile } from '../../../profile/api/user-profile/read/client';
import { Box, Button, Stack, useTheme } from '@mui/material';
import { StyledTextField } from '@/components/search-input';

const licenseKey = '';

const EmptyPlaceholder: VirtuosoProps['EmptyPlaceholder'] = ({ context }) => {
  return <div>{!context ? 'Loading...' : 'Empty'}</div>;
};

const StickyFooter: VirtuosoProps['StickyFooter'] = ({
  context: { unseenMessages }
}) => {
  const location = useVirtuosoLocation();
  const virtuosoMethods = useVirtuosoMethods();
  return (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          right: 50
        }}
      >
        {location.bottomOffset > 200 && (
          <>
            {unseenMessages > 0 && <span>{unseenMessages} new messages</span>}
            <button
              style={{
                backgroundColor: 'white',
                border: '2px solid black',
                borderRadius: '100%',
                width: 30,
                height: 30,
                color: 'black'
              }}
              onClick={() => {
                virtuosoMethods.scrollToItem({
                  index: 'LAST',
                  align: 'end',
                  behavior: 'auto'
                });
              }}
            >
              &#9660;
            </button>
          </>
        )}
      </div>
    </div>
  );
};

const Header: VirtuosoProps['Header'] = ({ context }) => {
  return (
    <div style={{ height: 30 }}>{context.loadingNewer ? 'Loading...' : ''}</div>
  );
};

function VirtuosoChatFeed() {
  const messageListRef =
    useRef<VirtuosoMessageListMethods<EventChatMessage, {}>>(null);
  const firstMessageId = useRef<string | null | undefined>(null);
  const params = useParams<{ slug: string }>();
  const slugId = params.slug;
  const { data: chatRoomDetails } = useChatRoomDetails(slugId);
  const roomId = chatRoomDetails?.[0]?.id ?? '';
  const {
    data: initialChatMessages,
    fetchNextPage,
    hasNextPage
  } = useGetInitialChatRoomMessages(roomId);
  const [context, setContext] = useState(false);
  const [initiallyLoaded, setIntitiallyLoaded] = useState(false);
  const [loadingNewer, setLoadingNewer] = useState(false);
  const [unseenMessages, setUnseenMessages] = useState(0);

  const theme = useTheme();
  const [value, setValue] = useState('');
  const graphQl = useGraphqlClient();
  const playerInstancesMap = playerStore.use.playerInstancesMap();
  const user = authStore.useTracked.user();

  const { data: currentUserProfile, isLoading: loadingCurrentProfile } =
    useGetCurrentUserProfile();

  const addChatMessageMutation = useAddChatMessageMutation(
    graphQl,
    roomId,
    setValue,
    messageListRef
  );

  const { mutate, isPending } = addChatMessageMutation;

  const onScroll = useCallback(
    async (location: ListScrollLocation) => {
      if (location.bottomOffset < 100) {
        setUnseenMessages(0);
      }
      if (
        location.listOffset > -100 &&
        !loadingNewer &&
        firstMessageId.current &&
        hasNextPage
      ) {
        setLoadingNewer(true);
        try {
          const result = await fetchNextPage();
          let newMessages: EventChatMessage[] = [];
          if (result?.data) {
            newMessages =
              result?.data.pages[result?.data.pages.length - 1].items;
          }

          if (newMessages.length) {
            firstMessageId.current = newMessages[0].id;
            messageListRef.current?.data.prepend(newMessages);
          }
        } catch (error) {
          console.error('Error fetching new page:', error);
        } finally {
          setLoadingNewer(false);
        }
      }
    },
    [loadingNewer, fetchNextPage, hasNextPage]
  );

  const handleNewMessage = (newMessage: EventChatMessage) => {
    let updatedMessage;
    messageListRef.current?.data.map((item) => {
      if (item.owner === newMessage.owner && item.content === newMessage.content) {
        updatedMessage = newMessage;
        return updatedMessage;
      } else {
        return item;
      }
    });
    if (!updatedMessage) {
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
    }
  };

  const composeMessage = () => {
    return {
      roomId,
      type: 'TEXT',
      createdAt: new Date().toISOString(),
      mediaPosition: Math.round(
        playerInstancesMap[slugId]?.ref?.current?.currentTime ?? 0
      ),
      content: value,
      owner: user?.id,
      author: {
        displayName: currentUserProfile?.displayName ?? '',
        profileImage: {
          url: currentUserProfile?.profileImage?.url ?? ''
        }
      }
    };
  };

  const handleMutate = () => {
    const newMessage: EventChatMessage = composeMessage();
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
  };

  const handleKeyDown = (e: any) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleMutate();
    }
  };

  useMessageSubscription(roomId, handleNewMessage);

  useEffect(() => {
    if (initialChatMessages?.pages[0].items.length && !initiallyLoaded) {
      messageListRef.current?.data.append(
        initialChatMessages?.pages[0].items as any
      );
      firstMessageId.current = initialChatMessages?.pages[0].items[0].id;
      setContext(true);
      setIntitiallyLoaded(true);
    }
  }, [initialChatMessages, initiallyLoaded]);

  return (
    <>
      <VirtuosoMessageListLicense licenseKey={licenseKey}>
        <VirtuosoMessageList<EventChatMessage, {}>
          StickyFooter={StickyFooter}
          Header={Header}
          onScroll={onScroll}
          context={{ context, loadingNewer, unseenMessages }}
          style={{ height: 'calc(100vh - 50px)', marginTop: '4rem' }}
          ref={messageListRef}
          initialData={initialChatMessages?.pages[0].items}
          computeItemKey={({ data }) =>
            data.id ? data.id : `${data.owner}-OptimisticTempKey`
          }
          EmptyPlaceholder={EmptyPlaceholder}
          ItemContent={ChatMessage}
          initialLocation={{ index: 'LAST', align: 'end' }}
        />
      </VirtuosoMessageListLicense>
      <Box
        sx={{
          p: 2,
          backgroundColor: theme.palette.background.default
        }}
      >
        <Stack spacing={1}>
          <StyledTextField
            id="chat-message-input"
            fullWidth
            size="small"
            placeholder="Send a message to all"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            sx={{
              [`.${outlinedInputClasses.root}`]: {
                backgroundColor: 'var(--mui-palette-background-paper)',
                opacity: isPending ? 0.5 : 1,
                backgroundImage: 'var(--mui-overlays-1)'
              }
            }}
          />
          <Button
            variant="contained"
            size="small"
            sx={{
              borderRadius: '4px',
              padding: '4px 6px 6px 10px',
              minWidth: 'auto'
            }}
            disabled={!chatRoomDetails || !chatRoomDetails[0] || isPending}
            onClick={handleMutate}
          >
            <SendIcon
              sx={{
                height: '22px',
                width: '22px',
                transform: 'rotate(-45deg)'
              }}
            />
          </Button>
        </Stack>
      </Box>
    </>
  );
}

export default VirtuosoChatFeed;

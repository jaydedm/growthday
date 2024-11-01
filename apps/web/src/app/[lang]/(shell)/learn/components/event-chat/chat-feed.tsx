// 'use client';
// import { chatStore } from '@/stores/chat-store';
// import { Box } from '@mui/material';
// import { useVirtualizer } from '@tanstack/react-virtual';
// import { useParams } from 'next/navigation';
// import {
//   forwardRef,
//   useImperativeHandle,
//   useMemo,
//   useRef
// } from 'react';
// import { ChatMessage } from './chat-message';
// import {
//   useChatRoomDetails,
//   useGetInitialChatRoomMessages,
//   useMessageSubscription
// } from './event-chat-async-hooks';
// import {
//   useAutoScrollOnNewMessageAtBottom,
//   useScrollListenerToTrackIfAtBottom,
//   useScrollToBottomOnInitialLoad
// } from './event-chat-util-hooks';

// interface ChatFeedRef {
//   scrollToIndex: () => void;
// }

// export const ChatFeed = forwardRef<ChatFeedRef>(({}, ref) => {
//   const params = useParams<{ slug: string }>();
//   const slugId = params.slug;
//   const { data: chatRoomDetails } = useChatRoomDetails(slugId);
//   const roomId = chatRoomDetails?.[0]?.id ?? '';
//   const { data: initialChatMessages } = useGetInitialChatRoomMessages(roomId);

//   const parentRef = useRef<HTMLDivElement>(null);

//   const messages = useMemo(() => {
//     return (
//       initialChatMessages?.pages
//         .flatMap((page) =>
//           page.items
//         ) || []
//     );
//   }, [initialChatMessages]);

//   const virtualizer = useVirtualizer({
//     count: messages.length,
//     getScrollElement: () => parentRef.current,
//     estimateSize: () => 100
//   });

//   useImperativeHandle(ref, () => ({
//     scrollToIndex: () => {
//       virtualizer.scrollToIndex(messages.length - 1, { behavior: 'auto' });
//     }
//   }));

//   const onNewMessage = () => {
//     if (!chatStore.get.isAtBottom()) {
//       chatStore.set.hasPendingNewMessage(true);
//     }
//   };

//   useMessageSubscription(roomId, onNewMessage);
//   useScrollToBottomOnInitialLoad(virtualizer, messages.length);
//   useScrollListenerToTrackIfAtBottom(parentRef);
//   useAutoScrollOnNewMessageAtBottom(virtualizer, messages);

//   const items = virtualizer.getVirtualItems();


//   return (
//     <Box
//       ref={parentRef}
//       sx={{
//         px: 2,
//         mt: 8,
//         overflowY: 'auto',
//         contain: 'strict',
//         overscrollBehavior: 'contain',
//         height: '100%'
//       }}
//     >
//       {items.map((virtualRow) => {
//         const message = messages[virtualRow.index];
//         if (!message) return null;
//         return (
//           <Box
//             key={virtualRow.key}
//             ref={virtualizer.measureElement}
//             data-index={virtualRow.index}
//             sx={{
//               position: 'absolute',
//               top: 0,
//               left: 0,
//               transform: `translateY(${virtualRow.start}px)`,
//               width: '100%'
//             }}
//           >
//             <ChatMessage message={message} />
//           </Box>
//         );
//       })}
//     </Box>
//   );
// });

// ChatFeed.displayName = 'ChatFeed';

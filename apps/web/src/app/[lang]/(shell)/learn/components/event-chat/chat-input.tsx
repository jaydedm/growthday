// 'use client';

// import { StyledTextField } from '@/components/search-input';
// import { useGraphqlClient } from '@/libs/amplify/client';
// import { playerStore } from '@/stores/player-store';
// import SendIcon from '@mui/icons-material/SendOutlined';
// import { Box, Button, Stack, useTheme } from '@mui/material';
// import { outlinedInputClasses } from '@mui/material/OutlinedInput';
// import { useState } from 'react';
// import { useGetCurrentUserProfile } from '../../../profile/api/user-profile/read/client';
// import {
//   useAddChatMessageMutation,
//   useChatRoomDetails
// } from './event-chat-async-hooks';
// import { authStore } from '@/stores/auth-store';

// interface ChatInputProps {
//   slugId: string;
// }

// export function ChatInput({ slugId }: ChatInputProps) {
//   const theme = useTheme();
//   const [value, setValue] = useState('');
//   const graphQl = useGraphqlClient();
//   const { data: chatRoomDetails } = useChatRoomDetails(slugId);
//   const playerInstancesMap = playerStore.use.playerInstancesMap();
//   const roomId = chatRoomDetails?.[0]?.id ?? '';
//   const user = authStore.useTracked.user();

//   const { data: currentUserProfile, isLoading: loadingCurrentProfile } =
//     useGetCurrentUserProfile();

//   const addChatMessageMutation = useAddChatMessageMutation(
//     graphQl,
//     roomId,
//     setValue,

//   );

//   const { mutate, isPending } = addChatMessageMutation;

//   const handleKeyDown = (e: any) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault();
//       mutate({
//         roomId,
//         type: 'TEXT',
//         createdAt: new Date().toISOString(),
//         mediaPosition: Math.round(
//           playerInstancesMap[slugId]?.ref?.current?.currentTime ?? 0
//         ),
//         content: value,
//         owner: user?.id,
//         author: {
//           displayName: currentUserProfile?.displayName ?? '',
//           profileImage: {
//             url: currentUserProfile?.profileImage?.url ?? ''
//           },
//         }
//       });
//     }
//   };

//   return (
//     <Box
//       sx={{
//         p: 2,
//         backgroundColor: theme.palette.background.default
//       }}
//     >
//       <Stack spacing={1}>
//         <StyledTextField
//           id="chat-message-input"
//           fullWidth
//           size="small"
//           placeholder="Send a message to all"
//           value={value}
//           onChange={(e) => setValue(e.target.value)}
//           onKeyDown={handleKeyDown}
//           sx={{
//             [`.${outlinedInputClasses.root}`]: {
//               backgroundColor: 'var(--mui-palette-background-paper)',
//               opacity: isPending ? 0.5 : 1,
//               backgroundImage: 'var(--mui-overlays-1)'
//             }
//           }}
//         />
//         <Button
//           variant="contained"
//           size="small"
//           sx={{
//             borderRadius: '4px',
//             padding: '4px 6px 6px 10px',
//             minWidth: 'auto'
//           }}
//           disabled={!chatRoomDetails || !chatRoomDetails[0] || isPending}
//           onClick={() =>
//             mutate({
//               roomId,
//               type: 'TEXT',
//               createdAt: new Date().toISOString(),
//               mediaPosition: Math.round(
//                 playerInstancesMap[slugId]?.ref?.current?.currentTime ?? 0
//               ),
//               content: value,
//               owner: user?.id,
//               author: {
//                 displayName: currentUserProfile?.displayName ?? '',
//                 profileImage: {
//                   url: currentUserProfile?.profileImage?.url ?? ''
//                 }
//               }
//             })
//           }
//         >
//           <SendIcon
//             sx={{
//               height: '22px',
//               width: '22px',
//               transform: 'rotate(-45deg)'
//             }}
//           />
//         </Button>
//       </Stack>
//     </Box>
//   );
// }

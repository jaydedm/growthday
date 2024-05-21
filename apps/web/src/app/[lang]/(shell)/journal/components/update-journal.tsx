// 'use client';

// import { useUpdateJournal } from '../api/update';
// import { useControlledState } from 'use-controlled-state';
// import { ListJournalItem } from '../types';
// import { Trans } from '@lingui/macro';
// import { useLingui } from '@lingui/react';
// import LoadingButton from '@mui/lab/LoadingButton';
// import Button from '@mui/material/Button';
// import Paper from '@mui/material/Paper';
// import Stack from '@mui/material/Stack';
// import Typography from '@mui/material/Typography';
// import { useCallback, useMemo } from 'react';
// import { useDebounceCallback } from 'usehooks-ts';
// import {
//   journalPromptQuestions,
//   journalPrompts,
// } from '../constants/journal-prompts';
// import { JournalEditor } from './journal-editor';

// type UpdateJournalProps = {
//   journal: ListJournalItem;
//   onCancel?: () => void;
//   onFinish?: () => void;
//   onCancelOrFinish?: () => void;
// };

// export function UpdateJournal({
//   journal,
//   onFinish,
//   onCancelOrFinish,
//   onCancel,
// }: UpdateJournalProps) {
//   const { journalType, customPrompts, id, _version } = journal;

//   const { i18n } = useLingui();
//   const [responses, setResponses] = useControlledState<string[]>(
//     journal.responses as string[]
//   );

//   const { isPending, mutateAsync } = useUpdateJournal();

//   const isEmptyResponse = useMemo(
//     () => !responses?.some?.(Boolean),
//     [responses]
//   );

//   const prompt = useMemo(
//     () => journalPrompts.find((prompt) => prompt.id === journalType as any),
//     [journalType]
//   );

//   const questions = useMemo(
//     () =>
//       customPrompts?.length
//         ? customPrompts.map((prompt) => prompt?.trim())
//         : prompt
//           ? journalPromptQuestions[prompt.id].map((prompt) =>
//               i18n.t(prompt).trim()
//             )
//           : [],
//     [i18n, customPrompts, prompt]
//   );

//   const handleUpdate = useCallback(async () => {
//     await mutateAsync({
//       input: {
//         id,
//         _version,
//         responses,
//       },
//     });
//     onFinish?.();
//     onCancelOrFinish?.();
//   }, [_version, id, mutateAsync, onCancelOrFinish, onFinish, responses]);

//   const handleCancel = async () => {
//     onCancel?.();
//     onCancelOrFinish?.();
//   };

//   const handleChange = useDebounceCallback(
//     (index: number, response: string) => {
//       setResponses((responses) => {
//         responses = responses || [];
//         responses[index] = response;
//         return responses;
//       });
//     },
//     200
//   );

//   return (
//     <Stack direction="column" spacing={3}>
//       {questions.map((question, index) => (
//         <Stack key={`${journalType}-${index}`} direction="column">
//           {question && (
//             <Typography variant="body2" fontWeight={600}>
//               {question}
//             </Typography>
//           )}
//           <JournalEditor
//             readOnly={isPending}
//             value={responses?.[index]}
//             onChange={(response) => handleChange(index, response)}
//           />
//         </Stack>
//       ))}
//       <Stack justifyContent="flex-end">
//         <Button
//           disabled={isEmptyResponse || isPending}
//           variant="text"
//           onClick={handleCancel}
//           color="inherit"
//           size="small"
//         >
//           <Trans id="journal.cancel">Cancel</Trans>
//         </Button>
//         <LoadingButton
//           disabled={isEmptyResponse}
//           loading={isPending}
//           onClick={handleUpdate}
//         >
//           <Trans id="journal.update">Update</Trans>
//         </LoadingButton>
//       </Stack>
//     </Stack>
//   );
// }

import { CreateJournal } from '@/app/[lang]/(shell)/journal/components/create-journal';

export function JournalChallengeTask() {
  return (
    <CreateJournal
      paperContainerStyles={{ boxShadow: 'none', pb: 0, px: 0 }}
      disableAutofocus
    />
  );
}

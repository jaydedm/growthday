import { CreateJournal } from '@/app/[lang]/(shell)/journal/components/create-journal';
import { useListJournalsByParentId } from '@/app/[lang]/(shell)/journal/api/list';
import { JournalEntry } from '@/app/[lang]/(shell)/journal/components/journal-entry';
import Box from '@mui/material/Box';

type ListJournalTaskEntriesProps = {
  parentId: string;
};

function ListJournalTaskEntries({ parentId }: ListJournalTaskEntriesProps) {
  const { data: list } = useListJournalsByParentId({
    parentId,
    size: 1000
  });

  if (list?.length) {
    return (
      <Box mt={2}>
        {list.map((journal) => (
          <JournalEntry
            journal={journal}
            key={journal.id}
            cardProps={{ boxShadow: 'none' }}
          />
        ))}
      </Box>
    );
  }

  return null;
}

export type JournalChallengeTaskProps = {
  parentId: string;
  onCreate?(): void | Promise<void>;
  isReadonly?: boolean;
};

export function JournalChallengeTask({
  parentId,
  onCreate,
  isReadonly
}: JournalChallengeTaskProps) {
  return (
    <>
      <CreateJournal
        parentId={parentId}
        onCreate={onCreate}
        paperContainerStyles={{ boxShadow: 'none', pb: 0, px: 0 }}
        disableAutofocus
        hideJournalPrompts
        readOnly={isReadonly}
      />
      <ListJournalTaskEntries parentId={parentId} />
    </>
  );
}

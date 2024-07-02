import { SocialShareButton } from '@/components/social-share/social-share-button';
import { RenderJournal } from './render-journal';
import { JournalItem } from '../api/types';
import { useDeleteJournal } from '../api/delete';
import { DeleteJournalDialog } from './delete-journal-dialog';
import { journalPrompts } from '../constants/journal-prompts';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { MoreHorizOutlined } from '@mui/icons-material';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useMemo, MouseEvent } from 'react';
import { useBoolean } from 'usehooks-ts';
import { StyledTab } from './create-journal';
import {
  usePopupState,
  bindTrigger,
  bindMenu,
  bindDialog,
} from 'material-ui-popup-state/hooks';
import { UpdateJournal } from './update-journal';

export type JournalEntryProps = {
  journal: JournalItem;
};

export function JournalEntry({ journal }: JournalEntryProps) {
  const { i18n } = useLingui();
  const { mutateAsync: deleteJournal } = useDeleteJournal();
  const popupState = usePopupState({
    variant: 'popover',
  });
  const dialogState = usePopupState({
    variant: 'dialog',
  });
  const { value: updateMode, setValue: setUpdateMode } = useBoolean();

  const prompt = useMemo(
    () => journalPrompts.find((prompt) => prompt.id === journal.journalType),
    [journal.journalType]
  );

  const onDelete = async () => {
    dialogState.close();
    await deleteJournal({
      id: journal.id,
    });
  };

  const handleUpdateClick = () => {
    setUpdateMode(true);
    popupState.close();
  };

  const handleDeleteClick = (event: MouseEvent<HTMLButtonElement>) => {
    dialogState.open(event);
    popupState.close();
  };

  return (
    <>
      <DeleteJournalDialog onDelete={onDelete} {...bindDialog(dialogState)} />
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Stack spacing={0} direction="column">
              <Typography color="text.secondary" variant="body2">
                {dayjs(journal.datetime).format('dddd')}
              </Typography>
              <Typography color="text.secondary" variant="body2">
                {dayjs(journal.datetime).format('MMM DD, YY')}
              </Typography>
            </Stack>
            <Divider orientation="vertical" flexItem />
            <Stack flex={1} spacing={3} direction="column">
              {prompt && (
                <Stack alignItems="center" justifyContent="space-between">
                  <StyledTab
                    sx={{ backgroundColor: 'background.default', opacity: 1 }}
                    icon={<prompt.icon />}
                    iconPosition="start"
                    label={i18n.t(prompt.title)}
                  />
                  <Stack alignItems="center" justifyContent="space-between">
                    <SocialShareButton
                      title={i18n.t('journal.share.title')}
                      description={i18n.t('journal.share.description')}
                    />
                    <IconButton size="small" {...bindTrigger(popupState)}>
                      <MoreHorizOutlined fontSize="small" />
                    </IconButton>
                    <Menu {...bindMenu(popupState)}>
                      <MenuItem onClick={handleUpdateClick}>
                        <Trans id="journal.action.edit">Edit</Trans>
                      </MenuItem>
                      <MenuItem
                        component="button"
                        {...bindTrigger(dialogState)}
                        onClick={handleDeleteClick}
                      >
                        <Trans id="journal.action.delete">Delete</Trans>
                      </MenuItem>
                    </Menu>
                  </Stack>
                </Stack>
              )}
              {updateMode ? (
                <UpdateJournal
                  onCancelOrFinish={() => setUpdateMode(false)}
                  journal={journal}
                />
              ) : (
                <RenderJournal journal={journal} />
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </>
  );
}

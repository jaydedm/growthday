'use client';

import { SocialShareButton } from '@/components/social-share/social-share-button';
import { journalStore } from '@/stores/journal-store';
import Link from '@mui/material/Link';
import { RenderJournal } from './render-journal';
import { JournalItem } from '../types';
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
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import dayjs from 'dayjs';
import { useMemo, MouseEvent } from 'react';
import { useBoolean } from 'usehooks-ts';
import { StyledTab } from '@/components/styled-tab';
import {
  usePopupState,
  bindTrigger,
  bindMenu,
  bindDialog
} from 'material-ui-popup-state/hooks';
import { UpdateJournal } from './update-journal';
import { SxProps } from '@mui/material/styles';

export type JournalEntryProps = {
  journal: JournalItem;
  cardProps?: SxProps;
};

export function JournalEntry({ journal, cardProps }: JournalEntryProps) {
  const draftResponses = journalStore.useTracked.update()[journal.id];
  const { i18n } = useLingui();
  const { mutateAsync: deleteJournal } = useDeleteJournal();
  const popupState = usePopupState({
    variant: 'popover'
  });
  const dialogState = usePopupState({
    variant: 'dialog'
  });
  const { value: updateMode, setValue: setUpdateMode } = useBoolean();

  const prompt = useMemo(
    () => journalPrompts.find((prompt) => prompt.id === journal.journalType),
    [journal.journalType]
  );

  const onDelete = async () => {
    dialogState.close();
    await deleteJournal({
      id: journal.id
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
      <Card sx={cardProps}>
        <CardContent>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <Stack spacing={0} direction={{ xs: 'row', md: 'column' }}>
              <Typography color="text.secondary" variant="body2">
                {dayjs(journal.datetime).format('dddd')} &nbsp;
              </Typography>
              <Typography color="text.secondary" variant="body2">
                {dayjs(journal.datetime).format('MMM DD, YY')}
              </Typography>
            </Stack>
            <Divider
              sx={{ display: { xs: 'none', md: 'flex' } }}
              orientation="vertical"
              flexItem
            />
            <Divider
              sx={{ display: { xs: 'flex', md: 'none' } }}
              orientation="horizontal"
              flexItem
            />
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
                    {!updateMode && draftResponses && (
                      <Link
                        color="text.secondary"
                        fontSize="small"
                        onClick={handleUpdateClick}
                      >
                        <EditOutlinedIcon
                          color="inherit"
                          sx={{
                            verticalAlign: 'text-bottom',
                            fontSize: 16,
                            mr: 0.25
                          }}
                        />
                        <Trans id="journal.action.draft">Draft</Trans>
                      </Link>
                    )}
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

import {
  AgendaTemplate,
  agendaTemplates
} from '@/app/[lang]/(shell)/meetups/create/components/agenda-templates';
import {
  Box,
  Button,
  Link,
  Tab,
  Tabs,
  useMediaQuery,
  useTheme
} from '@mui/material';
import Typography from '@mui/material/Typography';
import { Trans } from '@lingui/macro';
import { StyledTab, StyledTabs } from '@/components/styled-tab';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import { useState } from 'react';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import {
  bindDialog,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { RenderHTML } from '@/libs/editor/html';
import useStableCallback from '@/hooks/use-stable-callback';
import Grid from '@mui/material/Unstable_Grid2';
import { I18nContext, useLingui } from '@lingui/react';

const getTemplateContent = (
  selectedTemplate: AgendaTemplate | null | undefined,
  lingui: I18nContext
) =>
  selectedTemplate
    ? `<ul>
          ${selectedTemplate.description.map((line) => `<li>${lingui.i18n.t(line)}</li>`).join('')}
        </ul>`
    : '';

type AgendaTemplateModalProps = DialogProps & {
  onSelectTemplate?(templateContent: string): void;
  handleClose?(): void;
};

function AgendaTemplateModal({
  onSelectTemplate,
  handleClose,
  ...props
}: AgendaTemplateModalProps) {
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState(0);
  const selectedTemplate = agendaTemplates.at(selectedTemplateIndex);
  const theme = useTheme();
  const isBelowSm = useMediaQuery(theme.breakpoints.down('sm'));

  const handleSelectTemplate = useStableCallback((index: number) => {
    setSelectedTemplateIndex(index);
  });

  const lingui = useLingui();
  const content = getTemplateContent(selectedTemplate, lingui);

  const handleUseAgenda = useStableCallback(() => {
    if (selectedTemplate) {
      onSelectTemplate?.(content);
      handleClose?.();
    }
  });

  return (
    <Dialog maxWidth="md" fullWidth {...props}>
      <DialogContent dividers>
        <Grid container>
          <Grid xs={12} sm={4}>
            <Tabs
              orientation={isBelowSm ? 'horizontal' : 'vertical'}
              variant="scrollable"
              scrollButtons="auto"
              value={selectedTemplateIndex}
              aria-label="Agenda Templates"
              sx={{ borderRight: 1, borderColor: 'divider' }}
            >
              {agendaTemplates.map((template, index) => (
                <Tab
                  onClick={() => handleSelectTemplate(index)}
                  key={template.id}
                  label={lingui.i18n.t(template.title)}
                  sx={{
                    alignItems: {
                      xs: 'center',
                      // flex start on 'sm' looks uneven
                      md: 'flex-start'
                    }
                  }}
                />
              ))}
            </Tabs>
          </Grid>
          <Grid xs={12} sm={8}>
            {!!selectedTemplate && (
              <Box sx={{ bgcolor: 'background.paper', p: 2, borderRadius: 1 }}>
                <Typography variant="h6" gutterBottom>
                  {lingui.i18n.t(selectedTemplate.title)}
                </Typography>
                <RenderHTML>{content}</RenderHTML>
              </Box>
            )}
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} variant={'text'}>
          <Trans id={'meetups.create.agenda-template.cancel'}>Cancel</Trans>
        </Button>
        <Button onClick={handleUseAgenda} variant="contained" color="primary">
          <Trans id={'meetups.create.agenda-template.confirm'}>
            Use Agenda
          </Trans>
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export type AgendaTemplateSelectorProps = {
  onClick?(content: string): void;
};

export function AgendaTemplateSelector({
  onClick
}: AgendaTemplateSelectorProps) {
  const dialogState = usePopupState({
    variant: 'dialog'
  });

  const closeDialog = () => {
    dialogState.close();
  };

  const lingui = useLingui();

  return (
    <>
      <AgendaTemplateModal
        {...bindDialog(dialogState)}
        onSelectTemplate={onClick}
        handleClose={closeDialog}
      />
      <Box ml={2} my={1}>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          mb={1}
        >
          <Typography variant={'caption'} color={'text.secondary'}>
            <Trans id={'meetups.create.agenda-template.title'}>Templates</Trans>
          </Typography>
          <Link>
            <Typography
              variant={'caption'}
              component={'span'}
              {...bindTrigger(dialogState)}
            >
              <Trans id={'meetups.create.agenda-template.view-all'}>
                View all
              </Trans>
            </Typography>
          </Link>
        </Box>
        <StyledTabs variant="scrollable" scrollButtons="auto">
          {agendaTemplates.map((template) => (
            <StyledTab
              key={template.id}
              onClick={() => onClick?.(getTemplateContent(template, lingui))}
              value={template.id}
              label={lingui.i18n.t(template.title)}
              sx={{
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? theme.palette.background.paper
                    : theme.palette.background.default,
                backgroundImage: (theme) => theme.overlays[1],
                color: 'text.secondary'
              }}
            />
          ))}
        </StyledTabs>
      </Box>
    </>
  );
}

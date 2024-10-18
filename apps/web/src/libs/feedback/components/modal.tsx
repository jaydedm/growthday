import {
  GrowthCoinTransactionSource,
  GrowthCoinTransactionSourceEvent
} from '@/__generated__/API';
import { useCreateGrowthCoinTransactionMutation } from '@/api/growth-coin-transactions/create';
import { FeedbackFormValues } from '../types';
import { useUserbackUtils } from '../hooks/use-userback-utils';
import { validationSchemaResolver } from '../utils/validations';
import { appStore } from '@/stores/app-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import TabContext from '@mui/lab/TabContext';
import TabPanel from '@mui/lab/TabPanel';
import { Theme, useMediaQuery } from '@mui/material';
import Box from '@mui/material/Box';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import ChatBubbleOutlineOutlinedIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import compact from 'lodash-es/compact';
import { useState } from 'react';
import { FormContainer, useForm } from 'react-hook-form-mui';
import useFormPersist from 'react-hook-form-persist';
import { SupportForm } from '../forms/support-form';
import { FeedbackForm } from '../forms/feedback-form';
import { BugForm } from '../forms/bug-form';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { StyledTab, StyledTabList } from './styled-tab';

const defaultValues: FeedbackFormValues = {
  type: 'support',
  message: '',
  title: '',
  feedbackType: '',
  supportTopic: '',
  bugLocation: ''
};

export function FeedbackModal(props: Partial<DialogProps>) {
  const { i18n } = useLingui();

  const form = useForm<FeedbackFormValues>({
    defaultValues,
    resolver: validationSchemaResolver(i18n)
  });

  const formPersist = useFormPersist('feedback-form', {
    watch: form.watch,
    setValue: form.setValue,
    storage: typeof window !== 'undefined' ? window.localStorage : undefined
  });

  const type = form.watch('type');

  const [isLoading, setIsLoading] = useState(false);

  const isMobileView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('sm')
  );
  const isTableView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );

  const { mutate: createGrowthCoinTransaction } =
    useCreateGrowthCoinTransactionMutation();

  const handleClose = () => {
    setIsLoading(false);
    formPersist.clear();
    props.onClose?.({}, 'backdropClick');
  };

  const userbackUtils = useUserbackUtils({
    onClose: handleClose,
    afterSend: async () => {
      form.reset({ ...defaultValues, type });
      setIsLoading(false);

      if (['feedback', 'bug'].includes(type)) {
        createGrowthCoinTransaction({
          coinsAdded: 1,
          source: GrowthCoinTransactionSource.FEEDBACK,
          sourceEvent:
            type === 'feedback'
              ? GrowthCoinTransactionSourceEvent.FEEDBACK_REPORTED
              : GrowthCoinTransactionSourceEvent.ISSUE_REPORTED,
          analyticsElementId: `${type}-report-button`
        });
      }

      snackbarStore.set.create(
        'info',
        type === 'support' ? (
          <Trans id="feedback.message.support">
            Support request sent successfully!
          </Trans>
        ) : type === 'bug' ? (
          <Trans id="feedback.message.bug">
            Bug reported sent successfully!
          </Trans>
        ) : (
          <Trans id="feedback.message.feedback">
            Feedback sent successfully!
          </Trans>
        )
      );
    }
  });

  const handleSubmit = (data: FeedbackFormValues) => {
    setIsLoading(true);
    const categories = compact(
      [
        type === 'support'
          ? ['Support', data.supportTopic]
          : type === 'bug'
            ? ['Bug', data.bugLocation]
            : ['Suggestion', data.feedbackType],
        'Client Portal'
      ].flat()
    );
    // TODO: Send support request to Helpscout
    userbackUtils.submit({
      data: {
        Title: data.title,
        Description: data.message
      },
      categories: categories.join(', '),
      description: data.message,
      title: data.title
    });
  };

  return (
    <Dialog
      TransitionProps={{ unmountOnExit: true }}
      fullWidth
      fullScreen={isMobileView}
      maxWidth="md"
      {...props}
      open={!!props.open && !userbackUtils.isCapturing}
      onClose={handleClose}
    >
      <IconButton
        sx={{ top: 8, right: 8, position: 'absolute', zIndex: 1 }}
        size="small"
        onClick={handleClose}
      >
        <CloseOutlinedIcon />
      </IconButton>
      <TabContext value={type}>
        <Stack spacing={0} direction={isTableView ? 'column' : 'row'}>
          <Stack
            direction="column"
            padding={2}
            pt={{ xs: 6, md: 2 }}
            sx={{
              backgroundColor: 'background.default'
            }}
          >
            <StyledTabList
              variant="fullWidth"
              centered
              orientation={isTableView ? 'horizontal' : 'vertical'}
              onChange={(_, value) => form.setValue('type', value)}
            >
              <StyledTab
                icon={<HelpOutlineOutlinedIcon />}
                iconPosition={isTableView ? 'top' : 'start'}
                label={
                  <div>
                    <Typography variant="body2" fontWeight={600}>
                      <Trans id="feedback.support.tabTitle">Get Support</Trans>
                    </Typography>
                    {!isTableView && (
                      <Typography variant="caption">
                        <Trans id="feedback.support.tabSubtitle">
                          Send us a message
                        </Trans>
                      </Typography>
                    )}
                  </div>
                }
                value="support"
              />
              <StyledTab
                icon={<BugReportOutlinedIcon />}
                iconPosition={isTableView ? 'top' : 'start'}
                label={
                  <div>
                    <Typography variant="body2" fontWeight={600}>
                      {isTableView ? (
                        <Trans id="feedback.bug.tabTitleResponsive">
                          Product issue?
                        </Trans>
                      ) : (
                        <Trans id="feedback.bug.tabTitle">
                          Found a product issue?
                        </Trans>
                      )}
                    </Typography>
                    {!isTableView && (
                      <Typography variant="caption">
                        <Trans id="feedback.bug.tabSubtitle">
                          Share what happened
                        </Trans>
                      </Typography>
                    )}
                  </div>
                }
                value="bug"
              />
              <StyledTab
                icon={<ChatBubbleOutlineOutlinedIcon />}
                iconPosition={isTableView ? 'top' : 'start'}
                label={
                  <div>
                    <Typography variant="body2" fontWeight={600}>
                      <Trans id="feedback.feedback.tabTitle">Feedback</Trans>
                    </Typography>
                    {!isTableView && (
                      <Typography variant="caption">
                        <Trans id="feedback.feedback.tabSubtitle">
                          Help us improve GrowthDay
                        </Trans>
                      </Typography>
                    )}
                  </div>
                }
                value="feedback"
              />
            </StyledTabList>
          </Stack>
          <Box flex={1}>
            <FormContainer formContext={form} onSuccess={handleSubmit}>
              <TabPanel value="support">
                <SupportForm
                  isLoading={isLoading}
                  userbackUtils={userbackUtils}
                />
              </TabPanel>
              <TabPanel value="bug">
                <BugForm isLoading={isLoading} userbackUtils={userbackUtils} />
              </TabPanel>
              <TabPanel value="feedback">
                <FeedbackForm
                  isLoading={isLoading}
                  userbackUtils={userbackUtils}
                />
              </TabPanel>
            </FormContainer>
          </Box>
        </Stack>
      </TabContext>
    </Dialog>
  );
}

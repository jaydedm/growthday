import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogProps,
  Grid,
  Typography
} from '@mui/material';
import celebrationImage from '@/app/[lang]/(shell)/checklists/celebration.png';
import { i18n } from '@lingui/core';
import Image from 'next/image';
import { AspectRatio } from '@/components/aspect-ratio';
import { Plural, Trans } from '@lingui/macro';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { CalendarToday, AccessTime, ReplyRounded } from '@mui/icons-material';
import dayjs from 'dayjs';
import { TimezoneLabel } from '../../../components/timezone-label';
import { SocialShareDialogTrigger } from '@/components/social-share/social-share-button';

export type RsvpCelebrationDialogProps = DialogProps & {
  meetup: MeetupSelectedSet;
};

export function RsvpCelebrationDialog({
  meetup,
  ...props
}: RsvpCelebrationDialogProps) {
  const duration = meetup?.duration || 0;

  return (
    <Dialog fullWidth {...props}>
      <DialogContent>
        <Box display={'flex'} flexDirection={'column'} alignItems={'center'}>
          <AspectRatio ratio={[107, 100]} mb={2} maxWidth={200}>
            <Image
              src={celebrationImage}
              alt={i18n.t({
                id: 'checklist-item.celebration-dialog-image-alt',
                message: 'celebration'
              })}
              fill
            />
          </AspectRatio>
          <Typography
            align="center"
            variant="h5"
            component={'h6'}
            sx={{ mb: 3 }}
          >
            <Trans id={'meetups.details.rsvpSuccess.title'}>
              You are attending <strong>{meetup.title}</strong>
            </Trans>
          </Typography>
          <Box>
            <Typography sx={{ mb: 2 }}>
              <CalendarToday
                fontSize="small"
                sx={{ mr: 0.5, display: 'inline-block' }}
              />
              {dayjs.utc(meetup.startTime).tz().format('dddd, MMM D, YYYY')}
              <TimezoneLabel />
            </Typography>
            <Typography>
              <AccessTime
                fontSize="small"
                sx={{ mr: 0.5, display: 'inline-block' }}
              />
              <Plural
                id="meetups.details.duration"
                value={duration}
                one="# minute"
                other="# minutes"
              />
            </Typography>
          </Box>
          <Grid container gap={1} justifyContent={'center'} mt={3}>
            <Grid xs={12} sm={4}>
              <SocialShareDialogTrigger
                title={meetup.title}
                description={meetup.agenda}
              >
                {(props) => (
                  <Button
                    fullWidth
                    {...props}
                    startIcon={
                      <ReplyRounded
                        sx={{ transform: 'rotate(180deg) scaleY(-1)' }}
                      />
                    }
                  >
                    <Trans id="meetups.details.rsvpSuccess.invite">
                      Invite more friends
                    </Trans>
                  </Button>
                )}
              </SocialShareDialogTrigger>
            </Grid>
            <Grid xs={12} sm={4}>
              <Button fullWidth variant="text" startIcon={<CalendarToday />}>
                <Trans id="meetups.details.rsvpSuccess.addToCalendar">
                  Add to calendar
                </Trans>
              </Button>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

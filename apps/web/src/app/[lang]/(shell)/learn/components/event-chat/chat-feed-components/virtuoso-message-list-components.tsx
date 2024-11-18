import {
  useVirtuosoLocation,
  useVirtuosoMethods
} from '@virtuoso.dev/message-list';
import { Trans, Plural } from '@lingui/macro';
import { VirtuosoMessageListContext, VirtuosoProps } from '../types';
import { Chip, CircularProgress, Typography, useTheme } from '@mui/material';

export const EmptyPlaceholder: VirtuosoProps['EmptyPlaceholder'] = ({
  context
}: {
  context: VirtuosoMessageListContext;
}) => {
  const theme = useTheme();
  return (
    <div
      style={{
        opacity: context.initiallyLoaded ? '.5' : '',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%'
      }}
    >
      {!context ? (
        <CircularProgress sx={{ color: theme.palette.secondary.main }} />
      ) : !context.initiallyLoaded ? (
        <CircularProgress sx={{ color: theme.palette.secondary.main }} />
      ) : (
        <Trans id="chat.feed.emptyState">
          Welcome! Let&#39;s start a conversation.
        </Trans>
      )}
    </div>
  );
};

export const StickyFooter: VirtuosoProps['StickyFooter'] = ({
  context: { unseenMessages, setUnseenMessages }
}: {
  context: VirtuosoMessageListContext;
}) => {
  const location = useVirtuosoLocation();
  const virtuosoMethods = useVirtuosoMethods();
  const theme = useTheme();
  return (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          left: '50%',
          transform: 'translateX(-50%)'
        }}
      >
        {location.bottomOffset > 200 && unseenMessages > 0 && (
          <>
            <Chip
              label={
                unseenMessages > 0 && (
                  <Typography>
                    <Plural
                      id="chat.feed.unseen-messages"
                      value={unseenMessages}
                      one="# new message"
                      other="# new messages"
                    />
                  </Typography>
                )
              }
              sx={{
                backgroundColor: theme.palette.secondary.main,
                color: 'white',
                ':hover': {
                  backgroundColor: theme.palette.secondary.light
                }
              }}
              onClick={() => {
                virtuosoMethods.scrollToItem({
                  index: 'LAST',
                  align: 'end',
                  behavior: 'auto'
                });
              }}
              onDelete={() => setUnseenMessages(0)}
            />
          </>
        )}
      </div>
    </div>
  );
};

export const Header: VirtuosoProps['Header'] = ({
  context
}: {
  context: VirtuosoMessageListContext;
}) => {
  const theme = useTheme();
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%'
      }}
    >
      {context.loadingNewer ? (
        <CircularProgress sx={{ color: theme.palette.secondary.main }} />
      ) : (
        ''
      )}
    </div>
  );
};


export function GrowthDayBadge() {
  const theme = useTheme();
  return (
    <span
      style={{
        background: theme.palette.secondary.main,
        color: 'white',
        borderRadius: '4px',
        fontSize: 12,
        padding: '3px'
      }}
    >
      <strong>TEAM</strong>
    </span>
  );
}

export function UltraBadge() {
  return (
    <span
      style={{
        background: 'black',
        color: 'white',
        borderRadius: '4px',
        fontSize: 12,
        padding: '3px'
      }}
    >
      <strong>ULTRA</strong>
    </span>
  );
}

export function CHPCBadge() {
  return (
    <span
      style={{
        background: '#DD4E34',
        color: 'white',
        borderRadius: '4px',
        fontSize: 12,
        padding: '3px'
      }}
    >
      <strong>CHPC</strong>
    </span>
  );
}

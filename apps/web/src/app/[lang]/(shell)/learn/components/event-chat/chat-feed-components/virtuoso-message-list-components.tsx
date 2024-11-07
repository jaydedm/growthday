import {
  useVirtuosoLocation,
  useVirtuosoMethods
} from '@virtuoso.dev/message-list';
import { VirtuosoMessageListContext, VirtuosoProps } from '../types';
import { CircularProgress, useTheme } from '@mui/material';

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
        `Welcome! Let's start a conversation.`
      )}
    </div>
  );
};

export const StickyFooter: VirtuosoProps['StickyFooter'] = ({
  context: { unseenMessages }
}: {
  context: VirtuosoMessageListContext;
}) => {
  const location = useVirtuosoLocation();
  const virtuosoMethods = useVirtuosoMethods();
  return (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          right: 50
        }}
      >
        {location.bottomOffset > 200 && (
          <>
            {unseenMessages > 0 && <span>{unseenMessages} new messages</span>}
            <button
              style={{
                backgroundColor: 'white',
                border: '2px solid black',
                borderRadius: '100%',
                width: 30,
                height: 30,
                color: 'black'
              }}
              onClick={() => {
                virtuosoMethods.scrollToItem({
                  index: 'LAST',
                  align: 'end',
                  behavior: 'auto'
                });
              }}
            >
              &#9660;
            </button>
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

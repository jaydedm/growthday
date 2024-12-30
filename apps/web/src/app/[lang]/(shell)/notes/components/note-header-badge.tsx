import { Box, Skeleton, Typography } from '@mui/material';

export type NoteHeaderBadgeProps = {
  type: string;
  loading: boolean;
  hidden: boolean;
}

export function NoteHeaderBadge({ type, loading, hidden }: NoteHeaderBadgeProps) {
  return (
    <>
      {loading ? (
        <Skeleton
          variant="rectangular"
          height={'30px'}
          sx={{
            borderRadius: '12px',
            width: '90px'
          }}
        />
      ) : (
        <>
          {!hidden && (
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2px 8px',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '10px',
                backgroundColor: (theme) => theme.palette.background.default,
                gap: '10px'
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 500,
                  fontSize: '10px',
                  lineHeight: '20px',
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px'
                }}
              >
                {type}
              </Typography>
            </Box>
          )}
        </>
      )}
    </>
  );
}
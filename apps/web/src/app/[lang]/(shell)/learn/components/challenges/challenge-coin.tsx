import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Box, SvgIconProps } from '@mui/material';
import { yellow } from '@mui/material/colors';

export function ChallengeCoin(props: SvgIconProps) {
  return (
    <Box
      component="span"
      sx={{
        backgroundColor: yellow[600],
        padding: '2px',
        borderRadius: '50%',
        display: 'inline-flex'
      }}
    >
      <StarRoundedIcon
        viewBox="2 2 20 20"
        {...props}
        sx={[
          {
            borderRadius: 'inherit',
            fontSize: 10,
            verticalAlign: 'text-top',
            backgroundColor: 'rgba(0,0,0,0.3)'
          },
          ...(Array.isArray(props.sx) ? props.sx : [props.sx])
        ]}
      />
    </Box>
  );
}

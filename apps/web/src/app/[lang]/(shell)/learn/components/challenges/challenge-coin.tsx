import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Box, SvgIconProps } from '@mui/material';
import { yellow } from '@mui/material/colors';

export function ChallengeCoin(props: SvgIconProps) {
  return (
    <Box
      component="span"
      sx={{
        backgroundColor: yellow[600],
        padding: '3px',
        borderRadius: '50%',
        display: 'inline-flex'
      }}
    >
      <StarRoundedIcon
        viewBox="2 2 20 20"
        {...props}
        sx={[
          {
            color: 'white',
            borderRadius: 'inherit',
            fontSize: 10,
            verticalAlign: 'text-top',
            backgroundColor: 'rgba(0,0,0,0.2)'
          },
          ...(Array.isArray(props.sx) ? props.sx : [props.sx])
        ]}
      />
    </Box>
  );
}

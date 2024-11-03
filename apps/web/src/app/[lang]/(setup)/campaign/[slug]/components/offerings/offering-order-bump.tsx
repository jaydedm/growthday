import { RenderHTML } from '@/libs/editor/html';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import { OfferingFeatures } from './offering-features';
import { Offering } from '../../api/types';

export type OfferingOrderBumpProps = {
  offering: Offering;
};

export function OfferingOrderBump({ offering }: OfferingOrderBumpProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        maxWidth: 560,
        marginX: 'auto',
        p: 3,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: 'success.main',
        borderRadius: 1
      }}
    >
      {offering.description && <RenderHTML>{offering.description}</RenderHTML>}
      <OfferingFeatures features={offering.features} />
      <Alert
        component="label"
        icon={<Checkbox sx={{ margin: -1 }} color="success" />}
        severity="success"
        sx={{
          fontSize: '1rem',
          cursor: 'pointer',
          borderWidth: 1,
          borderColor: 'success.main',
          borderStyle: 'solid'
        }}
      >
        {offering.cta}
      </Alert>
    </Box>
  );
}

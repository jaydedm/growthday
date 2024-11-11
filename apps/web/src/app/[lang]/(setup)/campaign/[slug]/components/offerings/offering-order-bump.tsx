import { StyledCheckbox } from './styled-checkbox';
import { RenderHTML } from '@/libs/editor/html';
import Box from '@mui/material/Box';
import { Offering } from '../../api/types';

export type OfferingOrderBumpProps = {
  offering: Offering;
  onSelect?: (selected: boolean) => void;
};

export function OfferingOrderBump({
  offering,
  onSelect
}: OfferingOrderBumpProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: 1.5, sm: 2, md: 3 },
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
      <StyledCheckbox
        label={offering.cta}
        onChange={(_event, selected) => onSelect?.(selected)}
      />
    </Box>
  );
}

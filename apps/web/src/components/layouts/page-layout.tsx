import { Container, ContainerProps } from '@mui/material';

export function PageLayout(props: ContainerProps) {
  return <Container {...props} sx={{ p: { xs: 2, sm: 3, md: 4, lg: 5 } }} />;
}

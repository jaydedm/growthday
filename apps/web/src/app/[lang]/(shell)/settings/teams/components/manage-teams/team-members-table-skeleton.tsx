import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  Skeleton
} from '@mui/material';

const TeamMembersTableSkeleton = () => {
  return (
    <>
      <Skeleton variant="rectangular" width={200} height={50} />
      <Box my={2} border={'solid'} borderColor={'divider'} borderRadius={1}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  <Skeleton variant="text" width={50} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={100} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={100} />
                </TableCell>
                <TableCell>
                  <Skeleton variant="text" width={150} />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[...Array(10)].map((_, index) => (
                <TableRow key={index}>
                  <TableCell sx={{ borderBottom: 'none' }}>
                    <Skeleton variant="text" width={50} />
                  </TableCell>
                  <TableCell sx={{ borderBottom: 'none' }}>
                    <Skeleton variant="text" width={120} />
                  </TableCell>
                  <TableCell sx={{ borderBottom: 'none' }}>
                    <Skeleton variant="text" width={120} />
                  </TableCell>
                  <TableCell sx={{ borderBottom: 'none' }}>
                    <Skeleton variant="text" width={200} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </>
  );
};

export default TeamMembersTableSkeleton;

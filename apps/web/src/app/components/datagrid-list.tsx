'use client';

import { useEffect, useState } from 'react';
import { generateClient } from 'aws-amplify/api';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {
  type GridColDef,
  type GridRowsProp,
  DataGrid
} from '@mui/x-data-grid';
import * as queries from '@/graphql/queries';

export type DatagridListModel = 'Asset' | 'Comment' | 'ContentTag' | 'Image' | 'Media' | 'Note' | 'UserProfile';

const client = generateClient();

export default function DatagridList({
  model
}: {
  model: DatagridListModel
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [rows, setRows] = useState<GridRowsProp[]>([]);

  const fetchList = async () => {
    try {
      let label, query, res;
      
      switch (model) {
        case 'Asset':
          label = 'listAssets';
          query = queries['listAssets'];
          break;
        case 'Comment':
          label = 'listComments';
          query = queries['listComments'];
          break;
        case 'ContentTag':
          label = 'listContentTags';
          query = queries['listContentTags'];
          break;
        case 'Image':
          label = 'listImages';
          query = queries['listImages'];
          break;
        case 'Media':
          label = 'listMedia';
          query = queries['listMedia'];
          break;
        case 'Note':
          label = 'listNotes';
          query = queries['listNotes'];
          break;
        case 'UserProfile':
          label = 'listUserProfiles';
          query = queries['listUserProfiles'];
          break;
        default:
        // nothing
      }
      if (query && label) {
        setIsLoading(true);
        res = await client.graphql({ query, authMode: 'userPool' }) as any;
        const results = res.data[label].items;
        setRows(results);
      }
    } catch (e: any) {
      console.log('error: ', e.message);
      setRows([]);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchList();
  }, []);

  const columns: GridColDef[] = Object.keys(rows.length > 0 ? rows[0] : []).map(key => { 
    const column: GridColDef = {
      field: key,
      headerName: key,
      width: 200
    }
    return column;
  }) as any;

  return (
    <Box sx={{ m: 2 }}>
      <Box sx={{ mb: 2 }}>
        {isLoading && <Typography variant="h5" component="h1">Loading...</Typography>}
        {!isLoading && (
          <>
            <Typography variant="h5" component="h1" sx={{ mb: 1 }}>{model}</Typography>
            <DataGrid rows={rows} columns={columns} />
          </>
        )}
      </Box>
    </Box>
  );
};

'use client';

import { useState } from 'react';
import { Box, Typography, Menu, MenuItem } from '@mui/material';

interface Props {
  stations: string[];
}

export default function StationNameMenuCell({ stations }: Props) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const openMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const closeMenu = () => setAnchorEl(null);

  const hasOne = stations.length === 1;
  const hasMany = stations.length > 1;

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography className='font-semibold text-[#686868]' variant='body2'>
          {hasOne ? stations[0] : hasMany ? `${stations[0]} ` : 'No station'}
        </Typography>

        {hasMany && (
          <Typography
            className='font-semibold text-[#36A1FF]'
            variant='body2'
            onClick={openMenu}
            sx={{ cursor: 'pointer', fontWeight: 600 }}
          >
            +{stations.length - 1}
          </Typography>
        )}
      </Box>

      {hasMany && (
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={closeMenu}
          PaperProps={{
            sx: {
              maxHeight: 200,
              overflowY: 'auto',
              width: 170
            }
          }}
        >
          {stations.map((name, i) => (
            <MenuItem key={i}>{name}</MenuItem>
          ))}
        </Menu>
      )}
    </>
  );
}

'use client'

import { useState } from 'react'
import { useNotifications } from '@/context/NotificationContext'
import { Badge, IconButton, Menu, MenuItem, Typography, Divider, Button, Box } from '@mui/material'

export default function NavbarNotifications() {
  const { notifications, unreadCount, markAsRead, clearAll } = useNotifications()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  return (
    <>
      <IconButton color='inherit' onClick={handleOpen}>
        <Badge badgeContent={unreadCount} color='error'>
          {/* <IconButton size='large' color='inherit'> */}
          <i className='tabler-bell' />
          {/* </IconButton> */}
        </Badge>
      </IconButton>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose} sx={{ mt: 1 }}>
        <div style={{ width: 320, maxHeight: 400, overflowY: 'auto' }}>
          <Typography variant='subtitle1' sx={{ p: 2 }}>
            Notifications
          </Typography>
          <Divider />

          {notifications.length === 0 ? (
            <Typography sx={{ p: 2, textAlign: 'center' }}>No notifications</Typography>
          ) : (
            notifications.map(item => (
              <MenuItem
                key={item.id}
                onClick={() => markAsRead(item.id)}
                sx={{ background: item.read ? '#fff' : '#f5f5f5', alignItems: 'flex-start' }}
              >
                <Box sx={{ wordBreak: 'break-word', maxWidth: '100%' }}>
                  <Typography variant='body1' fontWeight={item.read ? '400' : '600'}>
                    {item.title}
                  </Typography>
                  <Typography
                    variant='body2'
                    color='text.secondary'
                    sx={{
                      whiteSpace: 'normal',
                      wordBreak: 'break-word',
                      overflowWrap: 'anywhere'
                    }}
                  >
                    {item.body}
                  </Typography>
                  <Typography variant='caption' color='text.disabled'>
                    {item.time}
                  </Typography>
                </Box>
              </MenuItem>
            ))
          )}
        </div>

        {notifications.length > 0 && (
          <>
            <Divider />
            <Button fullWidth onClick={clearAll} sx={{ py: 1, textTransform: 'none', fontSize: '0.9rem' }}>
              Clear All
            </Button>
          </>
        )}
      </Menu>
    </>
  )
}

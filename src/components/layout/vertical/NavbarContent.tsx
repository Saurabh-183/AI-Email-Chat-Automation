'use client'

// Third-party Imports
import classnames from 'classnames'

// Component Imports
// import ModeDropdown from '@components/layout/shared/ModeDropdown'

import UserDropdown from '@components/layout/shared/UserDropdown'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'
// import { Grid } from '@mui/material'
// import InputAdornment from '@mui/material/InputAdornment'
// import CustomTextField from '@/@core/components/mui/TextField'

import NavToggle from './NavToggle'
import NavbarNotifications from '@/components/NavbarNotifications'

const NavbarContent = () => {
  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex items-center justify-between gap-4 is-full')}>
      <div className='flex flex-1 items-center gap-4'>
        <NavToggle />
        {/* <ModeDropdown /> */}
        {/* <div className='flex w-full gap-4'>
          <Grid container>
            <Grid item xs={12} md={8}>
              <CustomTextField
                sx={{
                  border: 'none'
                }}
                id='input-with-icon-adornment'
                placeholder='Search by Case ID, Title or Assigned to'
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start'>
                      <i className='tabler-search' />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>
        </div> */}
      </div>
      <div className='flex items-center'>
        {/* <IconButton size='large' color='inherit'>
          <i className='tabler-bell' />
        </IconButton> */}
        <NavbarNotifications />
        <UserDropdown />
      </div>
    </div>
  )
}

export default NavbarContent

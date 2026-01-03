// 'use client'

// import { useMemo, useState } from 'react'

// import { usePathname, useRouter } from 'next/navigation'

// import { useTheme } from '@mui/material/styles'

// import PerfectScrollbar from 'react-perfect-scrollbar'

// import { Chip, InputAdornment, Stack, TextField, Typography, Box } from '@mui/material'

// import { SearchIcon } from 'lucide-react'

// import type { VerticalMenuContextProps } from '@menu/components/vertical-menu/Menu'

// import { Menu, MenuItem } from '@menu/vertical-menu'

// import { useSettings } from '@core/hooks/useSettings'

// import useVerticalNav from '@menu/hooks/useVerticalNav'

// import StyledVerticalNavExpandIcon from '@menu/styles/vertical/StyledVerticalNavExpandIcon'

// import menuItemStyles from '@core/styles/vertical/menuItemStyles'

// import menuSectionStyles from '@core/styles/vertical/menuSectionStyles'

// type RenderExpandIconProps = {
//   open?: boolean
//   transitionDuration?: VerticalMenuContextProps['transitionDuration']
// }

// type Props = {
//   scrollMenu: (container: any, isPerfectScrollbar: boolean) => void
// }

// const RenderExpandIcon = ({ open, transitionDuration }: RenderExpandIconProps) => (
//   <StyledVerticalNavExpandIcon open={open} transitionDuration={transitionDuration}>
//     <i className='tabler-chevron-right' />
//   </StyledVerticalNavExpandIcon>
// )

// const VerticalMenu = ({ scrollMenu }: Props) => {
//   const theme = useTheme()
//   const router = useRouter()
//   const pathname = usePathname()
//   const verticalNavOptions = useVerticalNav()
//   const { settings } = useSettings()
//   const { isBreakpointReached } = useVerticalNav()

//   const [selectedFilter, setSelectedFilter] = useState<string | null>(null)
//   const [searchTerm, setSearchTerm] = useState('')

//   const filterConfig = useMemo(
//     () =>
//       ({
//         '/dashboard': ['bpl', 'gwl', 'agr', 'ujn'],
//         '/stations': ['bpl', 'gwl', 'agr', 'ujn']
//       }) as Record<string, string[]>,
//     []
//   )

//   // Then safely use it
//   const quickFilters = useMemo(() => {
//     return filterConfig[pathname] || []
//   }, [pathname, filterConfig])

//   const filteredFilters = useMemo(() => {
//     return quickFilters.filter(f => f.toLowerCase().includes(searchTerm.toLowerCase()))
//   }, [searchTerm, quickFilters])

//   const handleSelect = (filter: string) => {
//     const newFilter = selectedFilter === filter ? null : filter
//     setSelectedFilter(newFilter)

//     const params = new URLSearchParams()
//     if (newFilter) params.set('district', newFilter)
//     const targetUrl = params.toString() ? `${pathname}?${params}` : pathname

//     router.push(targetUrl)
//   }

//   const { transitionDuration } = verticalNavOptions
//   const ScrollWrapper = isBreakpointReached ? 'div' : PerfectScrollbar

//   return (
//     <ScrollWrapper
//       {...(isBreakpointReached
//         ? {
//             className: 'bs-full overflow-y-auto overflow-x-hidden',
//             onScroll: container => scrollMenu(container, false)
//           }
//         : {
//             options: { wheelPropagation: false, suppressScrollX: true },
//             onScrollY: container => scrollMenu(container, true)
//           })}
//     >
//       {/* Main Navigation Menu */}
//       <Menu
//         popoutMenuOffset={{ mainAxis: 23 }}
//         menuItemStyles={menuItemStyles(verticalNavOptions, theme, settings)}
//         renderExpandIcon={({ open }) => <RenderExpandIcon open={open} transitionDuration={transitionDuration} />}
//         renderExpandedMenuItemIcon={{ icon: <i className='tabler-circle text-xs' /> }}
//         menuSectionStyles={menuSectionStyles(verticalNavOptions, theme)}
//       >
//         <MenuItem href='/dashboard' icon={<i className='tabler-dashboard' />}>
//           Dashboard
//         </MenuItem>
//         <MenuItem href='/cases/non-assigned' icon={<i className='tabler-file-description' />}>
//           Cases
//         </MenuItem>
//         <MenuItem href='/stations' icon={<i className='tabler-building' />}>
//           Stations
//         </MenuItem>
//         <MenuItem href='/users' icon={<i className='tabler-users-group' />}>
//           Users
//         </MenuItem>
//         <MenuItem href='/summary' icon={<i className='tabler-note' />}>
//           Summary
//         </MenuItem>
//         <MenuItem href='/settings/roles' icon={<i className='tabler-settings' />}>
//           Settings
//         </MenuItem>

//         {/* ===================== */}
//         {/* Quick Filters Section */}
//         {/* ===================== */}
//         {quickFilters.length > 0 && (
//           <Box sx={{ mt: 4, mb: 2 }}>
//             <Typography
//               variant='subtitle2'
//               sx={{ mb: 1.5, mt: 2, color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase' }}
//             >
//               Quick Filters
//             </Typography>

//             {/* Search Input */}
//             <TextField
//               size='small'
//               fullWidth
//               placeholder='Search filters...'
//               value={searchTerm}
//               onChange={e => setSearchTerm(e.target.value)}
//               InputProps={{
//                 startAdornment: (
//                   <InputAdornment position='start'>
//                     <SearchIcon size={16} />
//                   </InputAdornment>
//                 )
//               }}
//               sx={{
//                 mb: 2,
//                 '& .MuiOutlinedInput-root': { borderRadius: 2 }
//               }}
//             />

//             {/* Filter Chips */}
//             <Stack direction='row' flexWrap='wrap' gap={1}>
//               {filteredFilters.length > 0 ? (
//                 filteredFilters.map((filter, index) => (
//                   <Chip
//                     key={index}
//                     label={filter}
//                     onClick={() => handleSelect(filter)}
//                     clickable
//                     color={selectedFilter === filter ? 'primary' : 'default'}
//                     variant={selectedFilter === filter ? 'filled' : 'outlined'}
//                     sx={{
//                       borderRadius: 2,
//                       fontSize: 13,
//                       px: 1,
//                       transition: 'all 0.2s ease',
//                       '&:hover': {
//                         backgroundColor: selectedFilter === filter ? 'primary.main' : 'action.hover'
//                       }
//                     }}
//                   />
//                 ))
//               ) : (
//                 <Typography variant='body2' color='text.secondary'>
//                   No filters found
//                 </Typography>
//               )}
//             </Stack>
//           </Box>
//         )}
//       </Menu>
//     </ScrollWrapper>
//   )
// }

// export default VerticalMenu

'use client'

import { useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from '@mui/material/styles'
import PerfectScrollbar from 'react-perfect-scrollbar'
import { Chip, InputAdornment, Stack, TextField, Typography, Box, IconButton } from '@mui/material'
import { SearchIcon, X as CloseIcon } from 'lucide-react'

import type { VerticalMenuContextProps } from '@menu/components/vertical-menu/Menu'
import { Menu, MenuItem } from '@menu/vertical-menu'
import { useSettings } from '@core/hooks/useSettings'
import useVerticalNav from '@menu/hooks/useVerticalNav'
import StyledVerticalNavExpandIcon from '@menu/styles/vertical/StyledVerticalNavExpandIcon'
import menuItemStyles from '@core/styles/vertical/menuItemStyles'
import menuSectionStyles from '@core/styles/vertical/menuSectionStyles'
import { districtList } from '@/utils/districtData'

type RenderExpandIconProps = {
  open?: boolean
  transitionDuration?: VerticalMenuContextProps['transitionDuration']
}

type Props = {
  scrollMenu: (container: any, isPerfectScrollbar: boolean) => void
}

const RenderExpandIcon = ({ open, transitionDuration }: RenderExpandIconProps) => (
  <StyledVerticalNavExpandIcon open={open} transitionDuration={transitionDuration}>
    <i className='tabler-chevron-right' />
  </StyledVerticalNavExpandIcon>
)

const VerticalMenu = ({ scrollMenu }: Props) => {
  const theme = useTheme()
  const router = useRouter()
  const pathname = usePathname()
  const verticalNavOptions = useVerticalNav()
  const { settings } = useSettings()
  const { isBreakpointReached } = useVerticalNav()

  const [selectedFilter, setSelectedFilter] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  // ✅ Map filterConfig to use district values
  const filterConfig = useMemo(
    () =>
      ({
        '/dashboard': districtList,
        '/stations': districtList
      }) as Record<string, { value: string; label: string }[]>,
    []
  )

  const quickFilters = useMemo(() => {
    return filterConfig[pathname] || []
  }, [pathname, filterConfig])

  // ✅ Search by label (not value)
  const filteredFilters = useMemo(() => {
    return quickFilters.filter(f => f.label.toLowerCase().includes(searchTerm.toLowerCase()))
  }, [searchTerm, quickFilters])

  const handleSelect = (filterValue: string) => {
    const newFilter = selectedFilter === filterValue ? null : filterValue
    setSelectedFilter(newFilter)

    const params = new URLSearchParams()
    if (newFilter) params.set('district', newFilter)
    const targetUrl = params.toString() ? `${pathname}?${params}` : pathname

    router.push(targetUrl)
  }

  const handleClearFilters = () => {
    setSelectedFilter(null)
    setSearchTerm('')
    router.push(pathname)
  }

  const { transitionDuration } = verticalNavOptions
  const ScrollWrapper = isBreakpointReached ? 'div' : PerfectScrollbar

  useEffect(() => {
    setSelectedFilter(null)
    setSearchTerm('')
  }, [pathname])

  return (
    <ScrollWrapper
      {...(isBreakpointReached
        ? {
            className: 'bs-full overflow-y-auto overflow-x-hidden',
            onScroll: container => scrollMenu(container, false)
          }
        : {
            options: { wheelPropagation: false, suppressScrollX: true },
            onScrollY: container => scrollMenu(container, true)
          })}
    >
      {/* Main Navigation Menu */}
      <Menu
        popoutMenuOffset={{ mainAxis: 23 }}
        menuItemStyles={menuItemStyles(verticalNavOptions, theme, settings)}
        renderExpandIcon={({ open }) => <RenderExpandIcon open={open} transitionDuration={transitionDuration} />}
        renderExpandedMenuItemIcon={{ icon: <i className='tabler-circle text-xs' /> }}
        menuSectionStyles={menuSectionStyles(verticalNavOptions, theme)}
      >
        <MenuItem href='/dashboard' icon={<i className='tabler-dashboard' />}>
          Dashboard
        </MenuItem>
        <MenuItem href='/cases/non-assigned' icon={<i className='tabler-file-description' />}>
          Cases
        </MenuItem>
        <MenuItem href='/stations' icon={<i className='tabler-building' />}>
          Stations
        </MenuItem>
        <MenuItem href='/users' icon={<i className='tabler-users-group' />}>
          Users
        </MenuItem>
        <MenuItem href='/summary' icon={<i className='tabler-note' />}>
          Summary
        </MenuItem>
        <MenuItem href='/settings/roles' icon={<i className='tabler-settings' />}>
          Settings
        </MenuItem>

        {/* ===================== */}
        {/* Quick Filters Section */}
        {/* ===================== */}
        {quickFilters.length > 0 && (
          <Box sx={{ mt: 4, mb: 2 }}>
            {/* Header with Clear Icon */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 1.5,
                mt: 2
              }}
            >
              <Typography
                variant='subtitle2'
                sx={{
                  color: 'text.secondary',
                  fontWeight: 600,
                  textTransform: 'uppercase'
                }}
              >
                Quick Filters
              </Typography>

              {(selectedFilter || searchTerm) && (
                <IconButton
                  size='small'
                  onClick={handleClearFilters}
                  sx={{
                    color: 'text.secondary',
                    '&:hover': { color: 'error.main', backgroundColor: 'transparent' }
                  }}
                >
                  <CloseIcon size={16} />
                </IconButton>
              )}
            </Box>

            {/* Search Input */}
            <TextField
              size='small'
              fullWidth
              placeholder='Search filters...'
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <SearchIcon size={16} />
                  </InputAdornment>
                )
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': { borderRadius: 2 }
              }}
            />

            {/* Filter Chips */}
            <Stack direction='row' flexWrap='wrap' gap={1}>
              {filteredFilters.length > 0 ? (
                filteredFilters.map((filter, index) => (
                  <Chip
                    key={index}
                    label={filter.label}
                    onClick={() => handleSelect(filter.value)}
                    clickable
                    color={selectedFilter === filter.value ? 'primary' : 'default'}
                    variant={selectedFilter === filter.value ? 'filled' : 'outlined'}
                    sx={{
                      borderRadius: 2,
                      fontSize: 13,
                      px: 1,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        backgroundColor: selectedFilter === filter.value ? 'primary.main' : 'action.hover'
                      }
                    }}
                  />
                ))
              ) : (
                <Typography variant='body2' color='text.secondary'>
                  No filters found
                </Typography>
              )}
            </Stack>
          </Box>
        )}
      </Menu>
    </ScrollWrapper>
  )
}

export default VerticalMenu

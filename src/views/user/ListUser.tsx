'use client'

// React Imports
import { useEffect, useMemo, useState } from 'react'

import { useRouter } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'

import TablePagination from '@mui/material/TablePagination'

import type { TextFieldProps } from '@mui/material/TextField'

import TablePaginationComponent from '../../components/TablePaginationComponent'

// Third-party Imports
import classnames from 'classnames'

import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper
} from '@tanstack/react-table'

import { rankItem } from '@tanstack/match-sorter-utils'

import type {
  Column,
  Table,
  ColumnFiltersState,
  FilterFn,
  ColumnDef,
  Row,
  HeaderGroup,
  Cell,
  CellContext
} from '@tanstack/react-table'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Icon Imports
import ChevronRight from '@menu/svg/ChevronRight'

// Style Imports
import styles from '@core/styles/table.module.css'

import { Button, Checkbox, IconButton, Typography, Grid, Menu, MenuItem, ListItemIcon } from '@mui/material'

import Image from 'next/image'

import { User } from '@/types/userType'
import { toast } from 'react-toastify'
import { exportToExcel } from '@/utils/exportToExcel'
import StationNameMenuCell from '@/components/StationNameMenuCell'

interface ListUserProps {
  data: User[]
}

// Column Definitions
const columnHelper = createColumnHelper<User>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value)

  // Store the itemRank info
  addMeta({
    itemRank
  })

  // Return if the item should be filtered in/out
  return itemRank.passed
}

// A debounced input react component
const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & TextFieldProps) => {
  // States
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

const Filter = ({ column, table }: { column: Column<any, unknown>; table: Table<any> }) => {
  // Vars
  const firstValue = table.getPreFilteredRowModel().flatRows[0]?.getValue(column.id)

  const columnFilterValue = column.getFilterValue()

  if (column.id === 'id') {
    return
  }

  return typeof firstValue === 'number' ? (
    <div className='flex gap-x-2'>
      <CustomTextField
        fullWidth
        type='number'
        sx={{ minInlineSize: 100, maxInlineSize: 125 }}
        value={(columnFilterValue as [number, number])?.[0] ?? ''}
        onChange={e => column.setFilterValue((old: [number, number]) => [e.target.value, old?.[1]])}
        placeholder={`Min ${column.getFacetedMinMaxValues()?.[0] ? `(${column.getFacetedMinMaxValues()?.[0]})` : ''}`}
      />
      <CustomTextField
        fullWidth
        type='number'
        sx={{ minInlineSize: 100, maxInlineSize: 125 }}
        value={(columnFilterValue as [number, number])?.[1] ?? ''}
        onChange={e => column.setFilterValue((old: [number, number]) => [old?.[0], e.target.value])}
        placeholder={`Max ${column.getFacetedMinMaxValues()?.[1] ? `(${column.getFacetedMinMaxValues()?.[1]})` : ''}`}
      />
    </div>
  ) : (
    <CustomTextField
      fullWidth
      sx={{ minInlineSize: 100 }}
      value={(columnFilterValue ?? '') as string}
      onChange={e => column.setFilterValue(e.target.value)}
      placeholder='Search...'
    />
  )
}

// MaxLengthCell component for long text
const MaxLengthCell = ({ value, maxLength }: { value: string; maxLength: number }) => {
  if (!value) return <span>-</span>

  return <span title={value}>{value.length > maxLength ? `${value.substring(0, maxLength)}...` : value}</span>
}

const ListUser: React.FC<ListUserProps> = ({ data }) => {
  const router = useRouter()
  // States
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  // Action menu states
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [menuRowData, setMenuRowData] = useState<User | null>(null)

  // Action handlers
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, user: User) => {
    setAnchorEl(event.currentTarget)
    setMenuRowData(user)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setMenuRowData(null)
  }

  const handleEdit = (user: User) => {
    router.push(`/users/update-user/${user.id}`)
    handleMenuClose()
  }

  // Hooks
  const columns = useMemo<ColumnDef<User, any>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }: { table: Table<User> }) => (
          <Checkbox
            checked={table.getIsAllRowsSelected()}
            indeterminate={table.getIsSomeRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
          />
        ),
        cell: ({ row }: { row: Row<User> }) => (
          <Checkbox checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} />
        ),
        enableSorting: false,
        enableColumnFilter: false
      },

      columnHelper.accessor('fullName', {
        cell: info => info.getValue(),
        header: 'Name',
        enableColumnFilter: false
      }),

      columnHelper.accessor('username', {
        cell: (info: CellContext<User, string>) => <span className='font-medium'>{info.getValue()}</span>,
        header: 'Username',
        enableColumnFilter: false
      }),

      columnHelper.accessor('email', {
        cell: (info: CellContext<User, string>) => <span className='font-medium'>{info.getValue()}</span>,
        header: 'Email',
        enableColumnFilter: false
      }),

      columnHelper.accessor('mobile', {
        cell: (info: CellContext<User, string>) => <span className='font-medium'>{info.getValue() || '-'}</span>,
        header: 'Mobile',
        enableColumnFilter: false
      }),

      columnHelper.accessor('gender', {
        cell: (info: CellContext<User, string>) => info.getValue(),
        header: 'Gender',
        enableColumnFilter: false
      }),

      columnHelper.accessor('roleName', {
        cell: (info: CellContext<User, string>) => <MaxLengthCell value={info.getValue() || ''} maxLength={40} />,
        header: 'Role Name',
        enableColumnFilter: false
      }),

      columnHelper.accessor('stationData', {
        id: 'stationNameMenu',
        header: 'Station Name',
        enableColumnFilter: false,

        cell: ({ row }) => {
          const stations = row.original.stationData?.filter(s => s && s.stationName)?.map(s => s!.stationName) || []

          return <StationNameMenuCell stations={stations} />
        }
      }),

      columnHelper.accessor('id', {
        cell: ({ row }: { row: Row<User> }) => (
          <IconButton
            size='small'
            onClick={e => handleMenuOpen(e, row.original)}
            aria-label='Actions'
            sx={{ color: '#232F6F' }}
          >
            <i className='tabler-dots-vertical' />
          </IconButton>
        ),
        header: 'Action',
        enableSorting: false,
        enableColumnFilter: false
      })
    ],
    []
  )

  const table = useReactTable({
    data,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      columnFilters,
      globalFilter
    },
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: fuzzyFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  useEffect(() => {
    if (table.getState().columnFilters[0]?.id === 'city') {
      if (table.getState().sorting[0]?.id !== 'city') {
        table.setSorting([{ id: 'city', desc: false }])
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table.getState().columnFilters[0]?.id])

  const selectedRows = table.getSelectedRowModel().rows.map(row => row.original)

  //   if (isLoading) {
  //     return (
  //       <Box
  //         sx={{
  //           display: 'flex',
  //           alignItems: 'center',
  //           justifyContent: 'center',
  //           height: '70vh'
  //         }}
  //       >
  //         <CircularProgress size={40} />
  //       </Box>
  //     )
  //   }

  const handleAddUser = () => {
    router.push('/users/add-user')
  }

  const handleDownloadReport = (data: User[]) => {
    try {
      if (!data || !Array.isArray(data) || data.length === 0) {
        toast.error('No data available for export')
        return
      }

      exportToExcel(data, 'user_list')
      toast.success('Report downloaded successfully')
    } catch (error) {
      console.error('Error exporting report:', error)
      toast.error('Failed to export report')
    }
  }

  return (
    <>
      {data.length === 0 ? (
        <div className='h-full py-28 flex flex-col justify-center items-center bg-[#FCFCFD] px-4'>
          <Image src='/empty_items.png' alt='No Users' width={240} height={160} className='object-contain' priority />{' '}
          <h3 className='text-center mt-4 text-lg font-semibold'>No Users Found</h3>
          <p className='text-center text-gray-600 w-full'>Add Users you’d like to start showing on your Users list.</p>
          <div className='flex gap-4 my-8'>
            <Button variant='outlined'>Import Users</Button>
            <Button onClick={handleAddUser} variant='contained'>
              Add User
            </Button>
          </div>
        </div>
      ) : (
        <div className='flex flex-col gap-4'>
          {/* Header Filter Card */}
          <Card variant='outlined' sx={{ p: 4 }}>
            <Grid container spacing={2} alignItems='center'>
              <Grid item xs={12} sm={6}>
                <DebouncedInput
                  value={globalFilter ?? ''}
                  onChange={value => setGlobalFilter(String(value))}
                  placeholder='Search User...'
                  className='w-full'
                />
              </Grid>

              <Grid item xs={12} sm={6} display='flex' justifyContent='flex-end'>
                <Button
                  onClick={handleAddUser}
                  variant='contained'
                  startIcon={<i className='tabler-plus' />}
                  color='primary'
                >
                  Add User
                </Button>
              </Grid>
            </Grid>
          </Card>

          {/* Table */}
          <Card variant='outlined'>
            <div className='flex items-center justify-between p-4 px-6'>
              <Typography variant='h5'>Users ({data.length})</Typography>
              <div className='flex gap-4'>
                <Button
                  variant='outlined'
                  startIcon={<i className='tabler-download' style={{ transform: 'rotate(180deg)' }} />}
                  className='is-full sm:is-auto'
                  disabled={selectedRows?.length === 0}
                  onClick={() => handleDownloadReport(selectedRows)}
                >
                  Export Report
                </Button>
              </div>
            </div>

            <div className='overflow-x-auto'>
              <table className={styles.table}>
                <thead>
                  {table.getHeaderGroups().map((headerGroup: HeaderGroup<User>) => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map(header => {
                        return (
                          <th key={header.id}>
                            {header.isPlaceholder ? null : (
                              <>
                                <div
                                  className={classnames({
                                    'flex items-center': header.column.getIsSorted(),
                                    'cursor-pointer select-none': header.column.getCanSort()
                                  })}
                                  onClick={header.column.getToggleSortingHandler()}
                                >
                                  {flexRender(header.column.columnDef.header, header.getContext())}
                                  {{
                                    asc: <ChevronRight fontSize='1.25rem' className='-rotate-90' />,
                                    desc: <ChevronRight fontSize='1.25rem' className='rotate-90' />
                                  }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                                </div>
                                {header.column.getCanFilter() && <Filter column={header.column} table={table} />}
                              </>
                            )}
                          </th>
                        )
                      })}
                    </tr>
                  ))}
                </thead>
                {table.getFilteredRowModel().rows.length === 0 ? (
                  <tbody>
                    <tr>
                      <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                        {'No data available'}
                        {/* {loading ? 'Loading...' : 'No data available'} */}
                      </td>
                    </tr>
                  </tbody>
                ) : (
                  <tbody>
                    {table.getRowModel().rows.map((row: Row<User>) => {
                      return (
                        <tr key={row.id}>
                          {row.getVisibleCells().map((cell: Cell<User, unknown>) => {
                            return <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                          })}
                        </tr>
                      )
                    })}
                  </tbody>
                )}
              </table>
            </div>

            {/* Pagination Component */}
            <TablePagination
              component={() => <TablePaginationComponent table={table} />}
              count={table.getFilteredRowModel().rows.length}
              rowsPerPage={table.getState().pagination.pageSize}
              page={table.getState().pagination.pageIndex}
              onPageChange={(_, page) => {
                table.setPageIndex(page)
              }}
            />
          </Card>
        </div>
      )}

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
      >
       
        <MenuItem onClick={() => menuRowData && handleEdit(menuRowData)}>
          <ListItemIcon>
            <i className='tabler-edit' />
          </ListItemIcon>
          Edit User
        </MenuItem>
        
      </Menu>

   

      
    </>
  )
}

export default ListUser

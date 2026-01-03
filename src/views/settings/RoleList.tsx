'use client'

// React Imports
import { useEffect, useMemo, useState } from 'react'

// MUI Imports
import Card from '@mui/material/Card'

import TablePagination from '@mui/material/TablePagination'

import type { TextFieldProps } from '@mui/material/TextField'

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

import type { Column, Table, ColumnFiltersState, FilterFn, ColumnDef, Row } from '@tanstack/react-table'

import { Box, Button, CardHeader, Checkbox, Grid, IconButton, ListItemIcon, Menu, MenuItem } from '@mui/material'

import TablePaginationComponent from '@components/TablePaginationComponent'

import CustomTextField from '@core/components/mui/TextField'

// Icon Imports
import ChevronRight from '@menu/svg/ChevronRight'

// Style Imports
import styles from '@core/styles/table.module.css'

import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import { exportToExcel } from '@/utils/exportToExcel'

// Column Definitions
const columnHelper = createColumnHelper<RoleType>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({
    itemRank
  })

  return itemRank.passed
}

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
  }, [value, debounce, onChange])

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

type RoleType = {
  id: number
  roleName: string
  isActive: boolean
  companyId: number
  userCount: number
}

interface ListRoleProps {
  token: string
  data: RoleType[]
}

const ListRole: React.FC<ListRoleProps> = ({ data }) => {
  console.log('data: ', data)
  const router = useRouter()
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [menuRowData, setMenuRowData] = useState<RoleType | null>(null)
  console.log('menuRowData: ', menuRowData)

  const columns = useMemo<ColumnDef<RoleType, any>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }: { table: Table<RoleType> }) => (
          <Checkbox
            checked={table.getIsAllRowsSelected()}
            indeterminate={table.getIsSomeRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
          />
        ),

        cell: ({ row }: { row: Row<RoleType> }) => (
          <Checkbox checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} />
        ),

        enableSorting: false,
        enableColumnFilter: false
      },
      columnHelper.accessor('roleName', {
        cell: info => info.getValue(),
        header: 'Name',
        enableColumnFilter: false
      }),
      columnHelper.accessor('userCount', {
        cell: info => info.getValue(),
        header: 'Users',
        enableColumnFilter: false
      }),

      columnHelper.accessor('id', {
        cell: ({ row }) => (
          <>
            <IconButton
              size='small'
              onClick={e => {
                setAnchorEl(e.currentTarget)
                setMenuRowData(row.original)
              }}
              sx={{
                color: '#232F6F'
              }}
            >
              <i className='tabler-dots-vertical' />
            </IconButton>
          </>
        ),
        header: 'Action'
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

  const columnFilterId = table.getState().columnFilters[0]?.id
  const sortingId = table.getState().sorting[0]?.id

  useEffect(() => {
    if (columnFilterId === 'fullName' && sortingId !== 'fullName') {
      table.setSorting([{ id: 'fullName', desc: false }])
    }
  }, [columnFilterId, sortingId, table])

  // const deactivateUser = async () => {
  //   try {
  //     const response = await fetch(`${API_URL}/user/delete-user?userId=${menuRowId?.id}`, {
  //       method: 'DELETE',
  //       headers: {
  //         'Content-Type': 'application/json',
  //         Accept: 'application/json',
  //         Authorization: `Bearer ${token}`
  //       }
  //     })
  //     const data = await response.json()
  //     if (data.status === 200) {
  //       toast.success(`User ${menuRowId?.isActive ? 'Deactivated' : 'Activated'}`)
  //     } else {
  //       console.error('Failed to fetch Role:', response.statusText)
  //       toast.error('Something went wrong')
  //     }
  //   } catch (error) {
  //     console.error('Error fetching data:', error)
  //   }
  // }

  // const selectedRows = table.getSelectedRowModel().rows.map(row => row.original)

  const handleDownloadReport = (data: RoleType[]) => {
    try {
      if (!data || !Array.isArray(data) || data.length === 0) {
        toast.error('No data available for export')
        return
      }

      const cleanedData = data.map(({ companyId, ...rest }) => rest)

      exportToExcel(cleanedData, 'roles_data')
      toast.success('Report downloaded successfully')
    } catch (error) {
      console.error('Error exporting report:', error)
      toast.error('Failed to export report')
    }
  }

  return (
    <>
      <Card variant='outlined' sx={{ p: 4, mb: 4 }}>
        <Grid container spacing={2} alignItems='center'>
          <Grid item xs={12} sm={6}>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder='Search Role'
              className='is-full sm:is-auto'
            />
          </Grid>
          <Grid item xs={12} sm={6} display='flex' justifyContent='flex-end'>
            <Button
              onClick={() => router.push('/settings/roles/add-role')}
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              color='primary'
            >
              Create New Role
            </Button>
          </Grid>
        </Grid>
      </Card>
      <Card variant='outlined'>
        <CardHeader
          title={
            <Box display='flex' alignItems='center' justifyContent='space-between'>
              <Box fontWeight={600}>Roles ({data.length})</Box>
              <div className='flex gap-5'>
                <Button
                  variant='outlined'
                  startIcon={<i className='tabler-download' style={{ transform: 'rotate(180deg)' }} />}
                  onClick={() => handleDownloadReport(data)}
                >
                  Export Report
                </Button>
              </div>
            </Box>
          }
        />
        <div className='overflow-x-auto'>
          <table className={styles.table}>
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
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
                    No data available
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {table.getRowModel().rows.map(row => {
                  return (
                    <tr key={row.id}>
                      {row.getVisibleCells().map(cell => {
                        return <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                      })}
                    </tr>
                  )
                })}
              </tbody>
            )}
          </table>
        </div>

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
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
      >
        <MenuItem
          onClick={() => {
            if (menuRowData?.roleName === 'InCharge') {
              toast.warning('Editing the "InCharge" role is not allowed.')
              setAnchorEl(null)
              return
            }
            router.push(`/settings/roles/${menuRowData?.id}`)
            setAnchorEl(null)
          }}
        >
          <ListItemIcon>
            <i className='tabler-edit' />
          </ListItemIcon>
          Edit Station
        </MenuItem>
      </Menu>
    </>
  )
}

export default ListRole

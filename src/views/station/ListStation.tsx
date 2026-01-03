'use client'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

import {
  Box,
  Button,
  InputAdornment,
  Card,
  CardHeader,
  TablePagination,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  Grid
} from '@mui/material'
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
import type { ColumnFiltersState, FilterFn, ColumnDef } from '@tanstack/react-table'

import { toast } from 'react-toastify'

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import ChevronRight from '@menu/svg/ChevronRight'

import styles from '@core/styles/table.module.css'

import { districtList } from '@/utils/districtData'
import { exportToExcel } from '@/utils/exportToExcel'

export type StationType = {
  id: number
  stationId: string
  stationName: string
  district: string
  companyId: number
  date: string
  userId: number
  isActive: boolean
  userName: string
  inchargeName: string
  inchargeMobile: number
}

interface ListStationProps {
  tableData: StationType[]
  token: string
}

const columnHelper = createColumnHelper<StationType>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)
  addMeta({ itemRank })

  return itemRank.passed
}

const ListStation: React.FC<ListStationProps> = ({ tableData, token }) => {
  const router = useRouter()
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [data, setData] = useState<StationType[]>(tableData)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [menuRowData, setMenuRowData] = useState<any>(null)

  const districtMap = useMemo(() => Object.fromEntries(districtList.map(d => [d.value, d.label])), [])
  const columns = useMemo<ColumnDef<StationType, any>[]>(
    () => [
      {
        id: 'serialNumber',
        header: 'S.No.',
        cell: ({ row }) => row.index + 1,
        enableSorting: false,
        enableColumnFilter: false,
        size: 50
      },
      columnHelper.accessor('stationName', {
        header: 'Station',
        cell: info => info.getValue()
      }),
      columnHelper.accessor('district', {
        header: 'District',
        cell: info => districtMap[info.getValue()] || info.getValue() || '-'
      }),
      columnHelper.accessor('date', {
        header: 'Created Date',
        cell: info => {
          const value = info.getValue()
          if (!value) return '-'

          const date = new Date(value)
          return date.toLocaleDateString('en-GB')
        }
      }),

      columnHelper.accessor('isActive', {
        header: 'Status',
        cell: info => {
          const value = info.getValue<boolean>()

          return (
            <span
              style={{
                color: value ? '#22c55e' : '#f97316'
              }}
            >
              {value ? 'Active' : 'Inactive'}
            </span>
          )
        }
      }),
      columnHelper.accessor('id', {
        cell: ({ row }) => (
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
        ),
        header: 'Action',
        enableSorting: false,
        enableColumnFilter: false
      })
    ],
    [districtMap]
  )

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { columnFilters, globalFilter },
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

  const fetchStations = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/admin/all-stations`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store'
    })
    const result = await res.json()
    setData(result.data)
  }

  const handleToggleStatus = async () => {
    if (!menuRowData?.id) return

    const { id, isActive } = menuRowData
    const newStatus = isActive === 1 ? 0 : 1

    try {
      const response = await fetch(`/api/station/update/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: newStatus })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Failed to update station status')
      }

      toast.success(`Station ${newStatus === 1 ? 'activated' : 'deactivated'} successfully`)
      await fetchStations()
    } catch (error: any) {
      console.error('Error updating station status:', error)
      toast.error(error.message || 'Error updating station status')
    } finally {
      setAnchorEl(null)
    }
  }

  useEffect(() => {
    setData(tableData)
  }, [tableData])

  const handleDownloadReport = (data: StationType[]) => {
    try {
      if (!data || !Array.isArray(data) || data.length === 0) {
        toast.error('No data available for export')
        return
      }

      const formattedData = data.map(item => ({
        ID: item.id,
        'Station ID': item.stationId,
        'Station Name': item.stationName,
        District: districtMap[item.district] || item.district || '—',
        'Created Date & Time': item.date
          ? new Date(item.date).toLocaleString('en-GB', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: true
            })
          : '-',
        'User Name': item.userName || '',
        'Incharge Name': item.inchargeName || '—',
        'Incharge Mobile': item.inchargeMobile || '—',
        Status: item.isActive ? 'Active' : 'Inactive'
      }))
      exportToExcel(formattedData, 'station_list')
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
            <CustomTextField
              id='search-stations'
              className='w-full'
              placeholder='Search...'
              value={globalFilter ?? ''}
              onChange={e => setGlobalFilter(String(e.target.value))}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='tabler-search' />
                  </InputAdornment>
                )
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6} display='flex' justifyContent='flex-end'>
            <Button
              onClick={() => router.push('/stations/add-station')}
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              color='primary'
            >
              New Station
            </Button>
          </Grid>
        </Grid>
      </Card>
      <Card variant='outlined'>
        <CardHeader
          title={
            <Box display='flex' alignItems='center' justifyContent='space-between'>
              <Box fontWeight={600}>Station ({data.length})</Box>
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
                  {headerGroup.headers.map(header => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : (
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
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>

            <tbody>
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className='text-center py-5'>
                    No data available
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map(row => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          component={() => <TablePaginationComponent table={table} />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => table.setPageIndex(page)}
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
            router.push(`/stations/${menuRowData.id}`)
            setAnchorEl(null)
          }}
        >
          <ListItemIcon>
            <i className='tabler-edit' />
          </ListItemIcon>
          Edit Station
        </MenuItem>

        {/* <MenuItem>
          <ListItemIcon>
            <i className='tabler-ban' />
          </ListItemIcon>
          Hide category
        </MenuItem> */}

        <MenuItem onClick={handleToggleStatus}>
          <ListItemIcon>
            <i className={`tabler-${menuRowData?.isActive ? 'ban' : 'check'}`} />
          </ListItemIcon>
          {menuRowData?.isActive ? 'Inactive Station' : 'Active Station'}
        </MenuItem>
      </Menu>
    </>
  )
}

export default ListStation

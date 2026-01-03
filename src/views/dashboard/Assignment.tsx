'use client'
import { useMemo, useState } from 'react'
import { Box, Button, InputAdornment, Card, CardHeader, TablePagination } from '@mui/material'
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
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import ChevronRight from '@menu/svg/ChevronRight'
import styles from '@core/styles/table.module.css'
import { toast } from 'react-toastify'
import { exportToExcel } from '@/utils/exportToExcel'
import { districtList } from '@/utils/districtData'
import { COLORS } from '@/utils/colors'

export type DataType = {
  id: number
  caseId: string
  firNo: string
  title: string
  caseType: string
  description: string
  registrationDate: string
  complainantName: string
  lastUpdated: string
  status: 'Assigned' | 'Completed' | 'Pending' | string
  district: string
  station: string
  stationName: string
  assignedOfficer: string
  dueDate: string
  priorityLevel: 'Low' | 'Medium' | 'High' | string
}

const columnHelper = createColumnHelper<DataType>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)
  addMeta({ itemRank })
  return itemRank.passed
}

interface AssignmentProps {
  data: DataType[]
}

const Assignment: React.FC<AssignmentProps> = ({ data }) => {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const districtMap = Object.fromEntries(districtList.map(d => [d.value, d.label]))

  const columns = useMemo<ColumnDef<DataType, any>[]>(
    () => [
      columnHelper.accessor('caseId', {
        cell: info => `${info.getValue()}`,
        header: 'Case ID'
      }),
      columnHelper.accessor('title', {
        cell: info => info.getValue(),
        header: 'Title'
      }),
      columnHelper.accessor('district', {
        header: 'District',
        cell: info => {
          const value = info.getValue()
          return districtMap[value] || value || '-'
        }
      }),
      columnHelper.accessor('assignedOfficer', {
        cell: info => info.getValue(),
        header: 'Assigned To'
      }),
      columnHelper.accessor('lastUpdated', {
        header: 'Created Date',
        cell: info => {
          const value = info.getValue()
          if (!value) return '-'

          const date = new Date(value)
          return date.toLocaleDateString('en-GB')
        }
      }),
      columnHelper.accessor('status', {
        cell: info => {
          const raw = info.getValue() || 'N/A'
          const value = raw.trim()
          const lower = value.toLowerCase()

          let color = '#6b7280'

          if (lower === 'pending') color = '#f97316'
          if (lower === 'assigned') color = '#00AD1A'
          if (lower === 'on hold') color = '#7D7D7E'

          return (
            <span
              style={{
                color,
                fontWeight: 500,
                fontSize: '12px',
                padding: '2px 6px',
                borderRadius: '6px'
              }}
            >
              {value}
            </span>
          )
        },
        header: 'Status',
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

  const handleDownloadReport = (data: DataType[]) => {
    try {
      if (!data || !Array.isArray(data) || data.length === 0) {
        toast.error('No data available for export')
        return
      }

      const formattedData = data.map(item => ({
        'Case ID': item.caseId ?? '-',
        Title: item.title ?? '-',
        District: item.district ?? '-',
        'Assigned To': item.assignedOfficer ?? '-',
        'Case Type': item.caseType ?? '-',
        'Priority Level': item.priorityLevel ?? '-',
        'Complainant Name': item.complainantName ?? '-',
        'Created Date & Time': item.lastUpdated
          ? new Date(item.lastUpdated).toLocaleString('en-GB', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: true
            })
          : '-',
        'Due Date': item.dueDate
          ? new Date(item.dueDate).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            })
          : '-',
        Status: item.status ?? '-'
      }))

      exportToExcel(formattedData, 'Case_Assignments')
      toast.success('Report downloaded successfully')
    } catch (error) {
      console.error('Error exporting report:', error)
      toast.error('Failed to export report')
    }
  }

  return (
    <Card variant='outlined'>
      <CardHeader
        title={
          <Box display='flex' alignItems='center' justifyContent='space-between'>
            <Box fontWeight={600} color={COLORS.black}>
              Assignment Table ({data.length})
            </Box>
            <div className='flex gap-5'>
              <CustomTextField
                id='input-with-icon-adornment'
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
  )
}

export default Assignment

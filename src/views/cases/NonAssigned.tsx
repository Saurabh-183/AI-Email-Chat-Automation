'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { useRouter } from 'next/navigation'

import {
  Box,
  Button,
  InputAdornment,
  Card,
  CardHeader,
  TablePagination,
  CardContent,
  Divider,
  IconButton,
  Typography,
  CircularProgress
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
import 'react-toastify/dist/ReactToastify.css'

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import ChevronRight from '@menu/svg/ChevronRight'
import AssignedCases from '@/components/modal/AssignedCase'

import styles from '@core/styles/table.module.css'
import { exportToExcel } from '@/utils/exportToExcel'

export type DataType = {
  Complainant: string
  caseId?: string
  FIR_No: string
  Title: string
  District: string
  Station: string
  Last_Updated: string
  Status: string
  Case_Type: string
  Description: string
  Registration_Date: string
  Assigned_To?: string
  Case_Created?: string
  Evidence?: string[]
}

const columnHelper = createColumnHelper<DataType>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)
  addMeta({ itemRank })
  return itemRank.passed
}

type districtType = {
  value: string | number
  label: string
}

interface NonAssignedProps {
  abhi: string
  districtList: districtType[]
}

const NonAssigned: React.FC<NonAssignedProps> = ({ abhi, districtList }) => {
  const router = useRouter()
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [data, setData] = useState<DataType[]>([])
  const [selectedRow, setSelectedRow] = useState<DataType | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null)

  const API_URL = process.env.NEXT_PUBLIC_BASE_URL

  const fetchCases = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const url = `${API_URL}/admin/get-all-cases`

      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${abhi}`
        }
      })

      const result = await response.json()

      if (response.ok && result.status === 200 && Array.isArray(result.cases)) {
        const mappedData = result.cases
          .filter((c: any) => c.isActive?.toLowerCase() === 'pending')
          .map((c: any) => ({
            caseId: c.caseId,
            FIR_No: c.firNo || '-',
            Title: c.caseTitle || '-',
            Case_Type: c.caseType || '-',
            Description: c.description || '-',
            Complainant: c.complainantName || '-',
            Registration_Date: c.registrationDate ? new Date(c.registrationDate).toLocaleDateString() : '-',
            Status: c.isActive || '-',
            Last_Updated: c.updatedOn ? new Date(c.updatedOn).toLocaleDateString() : '-',
            RawData: c
          }))

        setData(mappedData)
      } else {
        setError(result.message || 'Failed to fetch cases.')
        toast.error(result.message || 'Failed to fetch cases.')
      }
    } catch (err) {
      console.error('Error fetching cases:', err)
      setError('Something went wrong while fetching cases.')
      toast.error('Something went wrong!')
    } finally {
      setLoading(false)
    }
  }, [API_URL, abhi])

  useEffect(() => {
    fetchCases()
  }, [fetchCases])

  const columns = useMemo<ColumnDef<DataType, any>[]>(
    () => [
      columnHelper.accessor('caseId', {
        cell: info => info.getValue(),
        header: 'Case ID'
      }),
      columnHelper.accessor('FIR_No', {
        cell: info => info.getValue(),
        header: 'FIR No'
      }),
      columnHelper.accessor('Title', {
        cell: info => info.getValue(),
        header: 'Case Title'
      }),
      columnHelper.accessor('Complainant', {
        cell: info => info.getValue(),
        header: 'Complainant Name'
      }),
      columnHelper.accessor('Case_Type', {
        cell: info => info.getValue(),
        header: 'Case Type'
      }),
      columnHelper.accessor('Registration_Date', {
        cell: info => info.getValue(),
        header: 'Registration Date'
      }),
      columnHelper.accessor('Status', {
        cell: info => {
          const value = info.getValue()
          const lower = value?.toLowerCase()
          const isPending = lower === 'pending'

          const displayText = isPending ? 'Pending' : value?.charAt(0).toUpperCase() + value?.slice(1).toLowerCase()

          return (
            <span
              style={{
                color: isPending ? '#f97316' : '#22c55e',
                fontWeight: 500,
                fontSize: '12px',
                padding: '2px 6px',
                borderRadius: '6px',
                textTransform: 'none'
              }}
            >
              {displayText}
            </span>
          )
        },
        header: 'Status',
        enableColumnFilter: false
      })
    ],
    []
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

      exportToExcel(data, 'Non_Assigned_Cases_Report')
      toast.success('Report downloaded successfully')
    } catch (error) {
      console.error('Error exporting report:', error)
      toast.error('Failed to export report')
    }
  }

  return (
    <div className='mt-5'>
      {/* Header Filter Card */}
      <Card variant='outlined'>
        <div className='flex justify-between w-full py-5 px-6'>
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
          <div className='flex gap-4'>
            <Button onClick={() => router.push('/cases/non-assigned')} variant='contained' className='bg-[#0088FF]'>
              Non Assigned
            </Button>
            <Button
              onClick={() => router.push('/cases/solved')}
              variant='outlined'
              className='text-[#010A1D] border-[#010A1D]'
            >
              Solved Cases
            </Button>
            <Button
              onClick={() => router.push('/cases/assigned')}
              variant='outlined'
              className='text-[#010A1D] border-[#010A1D]'
            >
              Assigned Cases
            </Button>
            <Button
              onClick={() => router.push('/cases/add-cases')}
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              color='primary'
            >
              New Case
            </Button>
          </div>
        </div>
      </Card>

      {/* Table + Side Panel */}
      <div className='flex gap-4 mt-10 relative'>
        <Card
          variant='outlined'
          sx={{
            flex: selectedRow ? 0.7 : 1,
            transition: 'all 0.3s ease',
            overflow: 'hidden'
          }}
        >
          <CardHeader
            title={
              <Box display='flex' alignItems='center' justifyContent='space-between'>
                <Box fontWeight={600}>Non Assigned Cases ({data?.length ?? 0})</Box>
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

          {loading ? (
            <Box display='flex' justifyContent='center' alignItems='center' py={10}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Box textAlign='center' color='error.main' py={10}>
              {error}
            </Box>
          ) : (
            <div className='overflow-x-auto'>
              <table className={styles.table}>
                <thead>
                  {table.getHeaderGroups().map(headerGroup => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map(header => (
                        <th key={header.id}>
                          {!header.isPlaceholder && (
                            <div
                              className={classnames({
                                'flex items-center': header.column.getIsSorted(),
                                'cursor-pointer select-none': header.column.getCanSort()
                              })}
                              onClick={header.column.getToggleSortingHandler()}
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {header.column.getIsSorted() === 'asc' && (
                                <ChevronRight fontSize='1.25rem' className='-rotate-90' />
                              )}
                              {header.column.getIsSorted() === 'desc' && (
                                <ChevronRight fontSize='1.25rem' className='rotate-90' />
                              )}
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
                      <tr
                        key={row.id}
                        className='hover:bg-gray-100 cursor-pointer'
                        onClick={() => setSelectedRow(row.original)}
                      >
                        {row.getVisibleCells().map(cell => (
                          <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          <TablePagination
            component={() => <TablePaginationComponent table={table} />}
            count={table.getFilteredRowModel().rows.length}
            rowsPerPage={table.getState().pagination.pageSize}
            page={table.getState().pagination.pageIndex}
            onPageChange={(_, page) => table.setPageIndex(page)}
          />
        </Card>

        {/* Slide-in Details Panel */}
        {selectedRow && (
          <Card
            variant='outlined'
            sx={{
              flex: 0.3,
              p: 2,
              transition: 'all 0.3s ease',
              overflowY: 'auto',
              position: 'relative'
            }}
          >
            <CardContent sx={{ height: '100%', overflowY: 'auto', p: 3, position: 'relative' }}>
              <IconButton
                size='small'
                onClick={() => setSelectedRow(null)}
                sx={{ position: 'absolute', top: 10, right: 10 }}
              >
                <i className='tabler-x' />
              </IconButton>

              <Typography color='#000000' fontWeight={600} fontSize={16} mb={0.5}>
                {selectedRow.FIR_No}
              </Typography>
              <Typography color='#7A5DEB' fontSize={14} mb={2}>
                {selectedRow.Title}
              </Typography>

              <Divider sx={{ mb: 2 }} />

              <Typography color='#000000' mb={1}>
                <strong className='text-[#686868]'>Complainant:</strong> {selectedRow.Complainant || '-'}
              </Typography>
              <Typography color='#000000' mb={1}>
                <strong className='text-[#686868]'>Description:</strong> {selectedRow.Description || '-'}
              </Typography>

              <Typography color='#000000' mb={4}>
                <strong className='text-[#686868]'>Status:</strong>{' '}
                <span style={{ color: '#FF5E00', fontWeight: 500 }}>
                  {selectedRow.Status
                    ? selectedRow.Status.charAt(0).toUpperCase() + selectedRow.Status.slice(1).toLowerCase()
                    : '—'}
                </span>
              </Typography>

              <Typography color='#a3a3b7' fontWeight={600} mb={1}>
                History
              </Typography>
              <Typography color='#000000' mb={10}>
                <strong className='text-[#686868]'>Case Created:</strong> {selectedRow.Registration_Date || '-'}
              </Typography>

              <Box display='flex' flexDirection='column'>
                <Button
                  variant='contained'
                  onClick={() => {
                    setSelectedCaseId(selectedRow?.caseId || null)
                    setShowAssignModal(true)
                  }}
                >
                  Assign
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}
      </div>

      <AssignedCases
        caseId={selectedCaseId ?? ''}
        token={abhi}
        showAssignModal={showAssignModal}
        setShowAssignModal={setShowAssignModal}
        refreshData={fetchCases}
        closeSelectedRowData={() => setSelectedRow(null)}
        districtList={districtList}
      />
    </div>
  )
}

export default NonAssigned

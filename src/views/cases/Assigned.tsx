'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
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

import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import ChevronRight from '@menu/svg/ChevronRight'
import styles from '@core/styles/table.module.css'

import { toast } from 'react-toastify'
import { useRouter } from 'next/navigation'

import { districtList } from '@/utils/districtData'
import UpdateCase from '@/components/modal/UpdateCase'
import { exportToExcel } from '@/utils/exportToExcel'

export type DataType = {
  caseId?: string
  FIR_No: string
  Title: string
  District: string
  Station: string
  StationName: string
  Last_Updated: string
  Status: string
  Complainant?: string
  Assigned_To?: string
  Priority_Level: string
  Case_Created?: string
  Due_Date?: string
  Evidence?: string[]
  RawAssignment?: any
}

interface AssignedProps {
  abhi: string
}

const columnHelper = createColumnHelper<DataType>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)
  addMeta({ itemRank })
  return itemRank.passed
}

const Assigned: React.FC<AssignedProps> = ({ abhi }) => {
  const router = useRouter()

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState<string>('')
  const [data, setData] = useState<DataType[]>([])
  const [selectedRow, setSelectedRow] = useState<DataType | null>(null)
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  console.log('selectedRow', selectedRow)

  const API_URL = process.env.NEXT_PUBLIC_BASE_URL

  const fetchCases = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const url = `${API_URL}/admin/dashboard-all-cases`
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${abhi}`
        }
      })
      const result = await response.json()
      if (response.ok && result.status === 200 && Array.isArray(result.data)) {
        const mappedData = result.data.map((c: any) => ({
          caseId: c.caseId,
          FIR_No: c.firNo || '-',
          Title: c.title || '-',
          District: c.district || '-',
          Station: c.station?.trim() || '-',
          StationName: c.stationName?.trim() || '-',
          Assigned_To: c.assignedOfficer?.trim() || '-',
          Priority_Level: c.priorityLevel?.trim() || '-',
          Last_Updated: c.lastUpdated ? new Date(c.lastUpdated).toLocaleDateString() : '-',
          Status: c.status || '-',
          Complainant: c.complainantName || '-',
          Case_Created: c.registrationDate ? new Date(c.registrationDate).toLocaleDateString() : '-',
          Due_Date: c.dueDate ? new Date(c.dueDate).toLocaleDateString() : '-',
          Evidence: Array.isArray(c.documentUrl) ? c.documentUrl : [],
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

  const districtMap = Object.fromEntries(districtList.map(d => [d.value, d.label]))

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
        header: 'Title'
      }),
      columnHelper.accessor('District', {
        header: 'District',
        cell: info => {
          const value = info.getValue()
          return districtMap[value] || value || '-'
        }
      }),
      columnHelper.accessor('StationName', {
        cell: info => info.getValue(),
        header: 'Station'
      }),
      columnHelper.accessor('Assigned_To', {
        cell: info => info.getValue(),
        header: 'Assigned To'
      }),
      columnHelper.accessor('Priority_Level', {
        cell: info => {
          const value = (info.getValue() || 'N/A').trim()

          let color = '#6b7280'
          if (value.toLowerCase() === 'high') color = '#E72E00'
          if (value.toLowerCase() === 'medium') color = '#00AD1A'
          if (value.toLowerCase() === 'low') color = '#7D7D7E'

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
        header: 'Priority Level',
        enableColumnFilter: false
      }),
      columnHelper.accessor('Last_Updated', {
        cell: info => info.getValue(),
        header: 'Last Updated'
      }),
      columnHelper.accessor('Status', {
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
        header: 'Status'
      })
    ],
    [districtMap]
  )

  // React Table Setup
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

      exportToExcel(data, 'Assigned_Cases_Report')
      toast.success('Report downloaded successfully')
    } catch (error) {
      console.error('Error exporting report:', error)
      toast.error('Failed to export report')
    }
  }

  return (
    <div className='mt-5'>
      {/* FILTER BAR */}
      <Card variant='outlined'>
        <div className='flex justify-between w-full py-5 px-6'>
          <CustomTextField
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
            <Button
              onClick={() => router.push('/cases/non-assigned')}
              variant='outlined'
              className='text-[#010A1D] border-[#010A1D]'
            >
              Non Assigned
            </Button>
            <Button
              onClick={() => router.push('/cases/solved')}
              variant='outlined'
              className='text-[#010A1D] border-[#010A1D]'
            >
              Solved Cases
            </Button>
            <Button onClick={() => router.push('/cases/assigned')} variant='contained' className='bg-[#0088FF]'>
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

      {/* TABLE SECTION */}
      <div className='flex gap-4 mt-10 relative'>
        <Card variant='outlined' sx={{ flex: selectedRow ? 0.7 : 1, transition: 'all 0.3s ease', overflow: 'hidden' }}>
          <CardHeader
            title={
              <Box display='flex' alignItems='center' justifyContent='space-between'>
                <Box fontWeight={600}>Assigned Cases ({data.length})</Box>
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

          {/* Table Loader / Error / Data */}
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

          {/* Pagination */}
          <TablePagination
            component={() => <TablePaginationComponent table={table} />}
            count={table.getFilteredRowModel().rows.length}
            rowsPerPage={table.getState().pagination.pageSize}
            page={table.getState().pagination.pageIndex}
            onPageChange={(_, page) => table.setPageIndex(page)}
          />
        </Card>

        {/* RIGHT DETAILS PANEL */}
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
              <IconButton onClick={() => setSelectedRow(null)} sx={{ position: 'absolute', top: 10, right: 10 }}>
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
                <strong className='text-[#686868]'>Complainant</strong> {selectedRow.Complainant}
              </Typography>
              <Typography color='#000000' mb={1}>
                <strong className='text-[#686868]'>District:</strong>{' '}
                {districtMap[selectedRow.District] || selectedRow.District || '-'}
              </Typography>
              <Typography color='#000000' mb={1}>
                <strong className='text-[#686868]'>Station:</strong> {selectedRow.StationName}
              </Typography>
              <Typography color='#000000' mb={1}>
                <strong className='text-[#686868]'>Assigned To:</strong> {selectedRow.Assigned_To}
              </Typography>
              <Typography color='#000000' mb={1}>
                <strong className='text-[#686868]'>Status: </strong>

                <span
                  style={{
                    fontWeight: 600,
                    fontSize: 14,
                    color:
                      selectedRow.Status?.toLowerCase() === 'pending'
                        ? '#f97316'
                        : selectedRow.Status?.toLowerCase() === 'assigned'
                          ? '#00AD1A'
                          : selectedRow.Status?.toLowerCase() === 'on hold'
                            ? '#7D7D7E'
                            : '#6c757d'
                  }}
                >
                  {selectedRow.Status}
                </span>
              </Typography>

              <Typography color='#000000' mb={1}>
                <strong className='text-[#686868]'>Priority: </strong>
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: 14,
                    color:
                      selectedRow.Priority_Level?.toLowerCase() === 'high'
                        ? '#E72E00'
                        : selectedRow.Priority_Level?.toLowerCase() === 'medium'
                          ? '#00AD1A'
                          : selectedRow.Priority_Level?.toLowerCase() === 'low'
                            ? '#7D7D7E'
                            : '#6c757d'
                  }}
                >
                  {selectedRow.Priority_Level}
                </span>
              </Typography>

              <Typography color='#000000' mb={4}>
                <strong className='text-[#686868]'>Due Date:</strong> {selectedRow.Due_Date}
              </Typography>

              <Typography color='#a3a3b7' fontWeight={600} mb={1}>
                Evidence
              </Typography>

              {(selectedRow.Evidence ?? []).length > 0 ? (
                (selectedRow.Evidence ?? []).map((file: string, idx: number) => {
                  if (!file) return null

                  const fileUrl = `${API_URL}${file}`
                  const fileName = file.split('/').pop() || 'file'
                  const shortName = fileName.length > 20 ? fileName.substring(0, 17) + '...' : fileName

                  const ext = fileName.split('.').pop()?.toLowerCase()
                  const isVideo = ['mp4', 'mov', 'avi'].includes(ext || '')
                  const iconClass = isVideo ? 'tabler-video' : 'tabler-file-description'

                  return (
                    <Box key={idx} display='flex' alignItems='center' justifyContent='space-between' mb={1}>
                      <Box display='flex' alignItems='center' gap={1}>
                        <i className={`${iconClass} text-purple-500 text-sm`} />
                        <Typography fontSize={13}>{shortName}</Typography>
                      </Box>

                      <Box display='flex' alignItems='center' gap={2}>
                        <i
                          className='tabler-download text-gray-500 cursor-pointer'
                          onClick={async () => {
                            const response = await fetch(fileUrl)
                            const blob = await response.blob()
                            const link = document.createElement('a')
                            link.href = URL.createObjectURL(blob)
                            link.download = fileName
                            link.click()
                            URL.revokeObjectURL(link.href)
                          }}
                        />

                        <i
                          className='tabler-eye text-gray-500 cursor-pointer'
                          onClick={() => window.open(fileUrl, '_blank')}
                        />
                      </Box>
                    </Box>
                  )
                })
              ) : (
                <Typography fontSize={13}>No evidence available</Typography>
              )}

              <Box display='flex' flexDirection='column' gap={1.5} mt={10}>
                <Button
                  variant='contained'
                  onClick={() => {
                    setSelectedCaseId(selectedRow?.caseId || null)
                    setShowAssignModal(true)
                  }}
                >
                  Edit
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}
      </div>

      <UpdateCase
        caseId={selectedCaseId ?? ''}
        caseData={selectedRow || undefined}
        token={abhi}
        showAssignModal={showAssignModal}
        setShowAssignModal={setShowAssignModal}
        refreshData={fetchCases}
        closeSelectedRowData={() => setSelectedRow(null)}
      />
    </div>
  )
}

export default Assigned

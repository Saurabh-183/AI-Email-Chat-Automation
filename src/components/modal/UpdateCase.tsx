'use client'

import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Box, Button, Dialog, DialogTitle, DialogContent, MenuItem, TextField, Typography } from '@mui/material'
import AppReactDatepicker from '@/libs/AppReactDatepicker'

interface UpdateCaseProps {
  showAssignModal: boolean
  setShowAssignModal: (open: boolean) => void
  token: string
  caseId: string
  caseData?: any
  refreshData: () => void
  closeSelectedRowData: () => void
}

const UpdateCase: React.FC<UpdateCaseProps> = ({
  showAssignModal,
  setShowAssignModal,
  token,
  caseId,
  caseData,
  refreshData,
  closeSelectedRowData
}) => {
  const [priority, setPriority] = useState('')
  const [dueDate, setDueDate] = useState<Date | null>(null)

  console.log('Initial caseData:', caseData)

  useEffect(() => {
    if (!caseData) return

    setPriority(caseData.Priority_Level || '')

    const rawDueDate = caseData.RawData?.dueDate || caseData.dueDate || caseData.Due_Date || caseData.due_date || null

    console.log('Raw due date from API:', rawDueDate)

    if (!rawDueDate) {
      setDueDate(null)
      return
    }

    try {
      let parsedDate: Date | null = null

      if (typeof rawDueDate === 'string') {
        if (rawDueDate.includes('T')) {
          // ISO UTC -> Parse manually as local (ignore timezone)
          const [year, month, day] = rawDueDate.split('T')[0].split('-').map(Number)
          parsedDate = new Date(year, month - 1, day)
        } else if (rawDueDate.includes('/')) {
          // Format like "20/11/2025"
          const [day, month, year] = rawDueDate.split('/').map(Number)
          parsedDate = new Date(year, month - 1, day)
        } else {
          // Format "YYYY-MM-DD HH:mm:ss"
          const [datePart] = rawDueDate.trim().split(' ')
          const [year, month, day] = datePart.split('-').map(Number)
          parsedDate = new Date(year, month - 1, day)
        }
      } else if (rawDueDate instanceof Date) {
        parsedDate = rawDueDate
      }

      // No timezone conversion here — we keep it as a local calendar date
      if (parsedDate && !isNaN(parsedDate.getTime())) {
        setDueDate(parsedDate)
      } else {
        setDueDate(null)
      }
    } catch (err) {
      console.error('Error parsing due date:', err)
      setDueDate(null)
    }
  }, [caseData, showAssignModal])

  // Handle update button click
  const handleUpdate = async () => {
    if (!caseId) return toast.error('Case ID missing')
    if (!priority) return toast.error('Please select a priority level')
    if (!dueDate) return toast.error('Please select a due date')

    // Format back to "YYYY-MM-DD HH:mm:ss"
    const formattedDate = `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, '0')}-${String(
      dueDate.getDate()
    ).padStart(2, '0')} ${String(dueDate.getHours()).padStart(2, '0')}:${String(dueDate.getMinutes()).padStart(
      2,
      '0'
    )}:00`

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/admin/update-assign-case-date`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          caseId,
          priorityLevel: priority,
          dueDate: formattedDate
        })
      })

      const result = await response.json()

      if (response.ok && result.status === 200) {
        toast.success('Case Updated Successfully!')
        setShowAssignModal(false)
        closeSelectedRowData()
        refreshData()
      } else {
        toast.error('Failed: ' + (result.message || 'Something went wrong'))
      }
    } catch (error) {
      console.error('Update Error:', error)
      toast.error('⚠️ API Error')
    }
  }

  return (
    <Box>
      <Dialog
        open={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        maxWidth='xs'
        fullWidth
        PaperProps={{ sx: { borderRadius: 4, p: 2 } }}
      >
        <DialogTitle sx={{ textAlign: 'left', color: '#232F6F', fontWeight: 600, fontSize: '18px', pb: 1 }}>
          Update Case Details
        </DialogTitle>

        <DialogContent>
          {caseData ? (
            <Box sx={{ mt: 4 }} display='flex' flexDirection='column' gap={3}>
              {/* Read-only fields */}
              <TextField fullWidth size='small' label='State' value={caseData.State || 'Madhya Pradesh'} disabled />
              <TextField fullWidth size='small' label='District' value={caseData.District || ''} disabled />
              <TextField fullWidth size='small' label='Police Station' value={caseData.Station || ''} disabled />
              <TextField fullWidth size='small' label='Officer In-charge' value={caseData.Assigned_To || ''} disabled />

              {/* Editable fields */}
              <TextField
                select
                fullWidth
                size='small'
                label='Priority Level'
                value={priority}
                onChange={e => setPriority(e.target.value)}
              >
                <MenuItem value='Low'>Low</MenuItem>
                <MenuItem value='Medium'>Medium</MenuItem>
                <MenuItem value='High'>High</MenuItem>
              </TextField>

              <AppReactDatepicker
                selected={dueDate}
                onChange={(date: Date | null) => setDueDate(date)}
                dateFormat='dd/MM/yyyy'
                placeholderText='Select Due Date'
                customInput={<TextField fullWidth size='small' label='Due Date' />}
              />

              <Box display='flex' flexDirection='column' gap={2} mt={3}>
                <Button fullWidth variant='contained' onClick={handleUpdate}>
                  Update
                </Button>
                <Button fullWidth variant='outlined' onClick={() => setShowAssignModal(false)}>
                  Cancel
                </Button>
              </Box>
            </Box>
          ) : (
            <Typography textAlign='center' mt={5}>
              No Case Data Found
            </Typography>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  )
}

export default UpdateCase

'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  MenuItem,
  TextField,
  InputAdornment,
  Typography
} from '@mui/material'

import { toast } from 'react-toastify'

import AppReactDatepicker from '@/libs/AppReactDatepicker'
import { useRouter } from 'next/navigation'

interface AssignedCasesProps {
  showAssignModal: boolean
  setShowAssignModal: (open: boolean) => void
  token: string
  caseId?: string
  refreshData: () => void
  closeSelectedRowData: () => void
  districtList: {
    value: string | number
    label: string
  }[]
}

interface Station {
  companyId: number
  date: string
  district: string
  id: string
  isActive: boolean
  stationId: string
  stationName: string
  userId: number
}

interface OfficerUser {
  id: number
  fullName: string
  username: string
}

const AssignedCases: React.FC<AssignedCasesProps> = ({
  showAssignModal,
  setShowAssignModal,
  token,
  caseId,
  refreshData,
  closeSelectedRowData,
  districtList
}) => {
  const router = useRouter()
  const [dueDate, setDueDate] = useState<Date | null>(null)
  const [files, setFiles] = useState<File[]>([])
  const [state, setState] = useState('Madhya Pradesh')
  const [district, setDistrict] = useState('')
  const [policeStation, setPoliceStation] = useState<Station | null>(null)
  const [officer, setOfficer] = useState('')
  const [priority, setPriority] = useState('')
  const [stations, setStations] = useState<Station[]>([])
  const [officers, setOfficers] = useState<OfficerUser[]>([])
  const [submitted, setSubmitted] = useState(false)

  const fetchStationsByDistrict = useCallback(
    async (dist: string) => {
      if (!dist) return

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL}/admin/stations-by-district?district=${dist}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        )

        const result = await response.json()
        console.log('Stations:', result)

        if (response.ok && result.status === 200) {
          setStations(result.data)
        }
      } catch (error) {
        console.error('Fetch Stations Error:', error)
      }
    },
    [token]
  )

  useEffect(() => {
    fetchStationsByDistrict(district)
    setPoliceStation(null)
  }, [district, fetchStationsByDistrict])

  const fetchOfficers = useCallback(
    async (policeStation: Station) => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL}/admin/all-register-users?stationId=${policeStation?.stationId}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        )

        const result = await response.json()

        if (response.ok && result.status === 200) {
          const users = result.case.map((u: any) => ({
            id: u.id,
            fullName: u.fullName,
            username: u.username
          }))

          setOfficers(users)
        }
      } catch (error) {
        console.error('Fetch Officers Error:', error)
      }
    },
    [token]
  )

  useEffect(() => {
    if (showAssignModal && policeStation) {
      fetchOfficers(policeStation)
    }
  }, [showAssignModal, fetchOfficers, policeStation])

  const handleAddFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || [])
    setFiles(prev => [...prev, ...newFiles])
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleConfirm = async () => {
    setSubmitted(true)

    if (!state || !district || !policeStation || !officer || !priority || !dueDate) {
      toast.error('Please fill all required fields.')
      return
    }

    if (!caseId) {
      toast.error('Case ID missing. Please select a case.')
      return
    }

    try {
      const formData = new FormData()
      formData.append('caseId', caseId)
      formData.append('state', state)
      formData.append('district', district)
      formData.append('stationId', policeStation?.stationId)
      formData.append('officerIncharge', officer)
      formData.append('priorityLevel', priority)

      if (dueDate) {
        const formattedDate =
          `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, '0')}-${String(
            dueDate.getDate()
          ).padStart(2, '0')} ` +
          `${String(dueDate.getHours()).padStart(2, '0')}:${String(dueDate.getMinutes()).padStart(2, '0')}:00`

        formData.append('dueDate', formattedDate)
      }

      files.forEach(file => formData.append('file', file))

      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/admin/assign-case`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      })

      const result = await response.json()
      console.log('Assign Case Response:', result)

      if (response.ok && result.status === 200) {
        toast.success('Case Assigned Successfully!')
        setShowAssignModal(false)
        closeSelectedRowData()
        router.push('/cases/assigned')
        refreshData()

        setSubmitted(false)
      } else {
        toast.error('Something went wrong: ' + result.message)
      }
    } catch (error) {
      console.error('Assign Case Error:', error)
      toast.error('API Error')
    }
  }

  const resetForm = () => {
    setDueDate(null)
    setFiles([])
    setState('Madhya Pradesh')
    setDistrict('')
    setPoliceStation(null)
    setOfficer('')
    setPriority('')
    setStations([])
    setOfficers([])
    setSubmitted(false)
  }

  return (
    <Box>
      <Dialog
        open={showAssignModal}
        onClose={() => {
          setShowAssignModal(false)
          resetForm()
        }}
        maxWidth='xs'
        fullWidth
        PaperProps={{ sx: { borderRadius: 4, p: 2 } }}
      >
        <DialogTitle sx={{ textAlign: 'left', color: '#232F6F', fontWeight: 600, fontSize: '18px', pb: 1 }}>
          Assign Case
        </DialogTitle>

        <DialogContent>
          <Box sx={{ mt: 4 }} display='flex' flexDirection='column' gap={4}>
            <TextField
              fullWidth
              size='small'
              label='State'
              value={state}
              required
              error={submitted && !state}
              helperText={!state ? 'State is required' : ''}
              onChange={e => setState(e.target.value)}
            >
              <MenuItem value='Madhya Pradesh'>Madhya Pradesh</MenuItem>
            </TextField>

            <TextField
              select
              fullWidth
              size='small'
              required
              error={submitted && !district}
              label='Select District'
              value={district}
              onChange={e => setDistrict(e.target.value)}
            >
              <MenuItem value=''>Select District</MenuItem>
              {districtList.map(d => (
                <MenuItem key={d.value} value={d.value}>
                  {d.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              size='small'
              required
              error={submitted && !policeStation}
              label='Select Police Station'
              value={policeStation ? policeStation.id : ''}
              onChange={e => {
                const selected = stations.find(st => st.id === e.target.value)
                setPoliceStation(selected || null)
              }}
            >
              <MenuItem value=''>Select Police Station</MenuItem>
              {stations.map(st => (
                <MenuItem key={st.id} value={st.id}>
                  {st.stationName}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              size='small'
              required
              error={submitted && !officer}
              label='Officer In-charge'
              value={officer}
              onChange={e => setOfficer(e.target.value)}
            >
              <MenuItem value=''>Select Officer</MenuItem>
              {officers.map(user => (
                <MenuItem key={user.id} value={user.username}>
                  {user.fullName}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              size='small'
              required
              error={submitted && !priority}
              label='Priority Level'
              value={priority}
              onChange={e => setPriority(e.target.value)}
            >
              <MenuItem value='Low'>Low</MenuItem>
              <MenuItem value='Medium'>Medium</MenuItem>
              <MenuItem value='High'>High</MenuItem>
            </TextField>

            {/* Due Date */}
            <AppReactDatepicker
              selected={dueDate}
              onChange={(date: Date | null) => setDueDate(date)}
              dateFormat='dd/MM/yyyy'
              showMonthDropdown
              showYearDropdown
              dropdownMode='select'
              placeholderText='Due by'
              customInput={
                <TextField
                  fullWidth
                  size='small'
                  required
                  error={submitted && !dueDate}
                  label='Due by*'
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position='end'>
                        <svg width='24' height='24' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
                          <path
                            d='M2.00049 11.5002C2.00049 7.72924 2.00049 5.84324 3.17249 4.67224C4.34449 3.50124 6.22949 3.50024 10.0005 3.50024H14.0005C17.7715 3.50024 19.6575 3.50024 20.8285 4.67224C21.9995 5.84424 22.0005 7.72924 22.0005 11.5002V13.5002C22.0005 17.2712 22.0005 19.1572 20.8285 20.3282C19.6565 21.4992 17.7715 21.5002 14.0005 21.5002H10.0005C6.22949 21.5002 4.34349 21.5002 3.17249 20.3282C2.00149 19.1562 2.00049 17.2712 2.00049 13.5002V11.5002Z'
                            stroke='#606060'
                            strokeWidth='1.5'
                          />
                          <path
                            d='M7.00049 3.50024V2.00024M17.0005 3.50024V2.00024M2.50049 8.50024H21.5005'
                            stroke='#606060'
                            strokeWidth='1.5'
                            strokeLinecap='round'
                          />
                          <path
                            d='M18.0005 16.5C18.0005 16.7652 17.8951 17.0196 17.7076 17.2071C17.5201 17.3946 17.2657 17.5 17.0005 17.5C16.7353 17.5 16.4809 17.3946 16.2934 17.2071C16.1058 17.0196 16.0005 16.7652 16.0005 16.5C16.0005 16.2348 16.1058 15.9804 16.2934 15.7929C16.4809 15.6054 16.7353 15.5 17.0005 15.5C17.2657 15.5 17.5201 15.6054 17.7076 15.7929C17.8951 15.9804 18.0005 16.2348 18.0005 16.5ZM18.0005 12.5C18.0005 12.7652 17.8951 13.0196 17.7076 13.2071C17.5201 13.3946 17.2657 13.5 17.0005 13.5C16.7353 13.5 16.4809 13.3946 16.2934 13.2071C16.1058 13.0196 16.0005 12.7652 16.0005 12.5C16.0005 12.2348 16.1058 11.9804 16.2934 11.7929C16.4809 11.6054 16.7353 11.5 17.0005 11.5C17.2657 11.5 17.5201 11.6054 17.7076 11.7929C17.8951 11.9804 18.0005 12.2348 18.0005 12.5ZM13.0005 16.5C13.0005 16.7652 12.8951 17.0196 12.7076 17.2071C12.5201 17.3946 12.2657 17.5 12.0005 17.5C11.7353 17.5 11.4809 17.3946 11.2934 17.2071C11.1058 17.0196 11.0005 16.7652 11.0005 16.5C11.0005 16.2348 11.1058 15.9804 11.2934 15.7929C11.4809 15.6054 11.7353 15.5 12.0005 15.5C12.2657 15.5 12.5201 15.6054 12.7076 15.7929C12.8951 15.9804 13.0005 16.2348 13.0005 16.5ZM13.0005 12.5C13.0005 12.7652 12.8951 13.0196 12.7076 13.2071C12.5201 13.3946 12.2657 13.5 12.0005 13.5C11.7353 13.5 11.4809 13.3946 11.2934 13.2071C11.1058 13.0196 11.0005 12.7652 11.0005 12.5C11.0005 12.2348 11.1058 11.9804 11.2934 11.7929C11.4809 11.6054 11.7353 11.5 12.0005 11.5C12.2657 11.5 12.5201 11.6054 12.7076 11.7929C12.8951 11.9804 13.0005 12.2348 13.0005 12.5ZM8.00049 16.5C8.00049 16.7652 7.89513 17.0196 7.70759 17.2071C7.52006 17.3946 7.2657 17.5 7.00049 17.5C6.73527 17.5 6.48092 17.3946 6.29338 17.2071C6.10585 17.0196 6.00049 16.7652 6.00049 16.5C6.00049 16.2348 6.10585 15.9804 6.29338 15.7929C6.48092 15.6054 6.73527 15.5 7.00049 15.5C7.2657 15.5 7.52006 15.6054 7.70759 15.7929C7.89513 15.9804 8.00049 16.2348 8.00049 16.5ZM8.00049 12.5C8.00049 12.7652 7.89513 13.0196 7.70759 13.2071C7.52006 13.3946 7.2657 13.5 7.00049 13.5C6.73527 13.5 6.48092 13.3946 6.29338 13.2071C6.10585 13.0196 6.00049 12.7652 6.00049 12.5C6.00049 12.2348 6.10585 11.9804 6.29338 11.7929C6.48092 11.6054 6.73527 11.5 7.00049 11.5C7.2657 11.5 7.52006 11.6054 7.70759 11.7929C7.89513 11.9804 8.00049 12.2348 8.00049 12.5Z'
                            fill='#606060'
                          />
                        </svg>
                      </InputAdornment>
                    )
                  }}
                />
              }
            />

            {/* Upload Box */}
            <Box
              sx={{
                border: '1px dashed #ccc',
                borderRadius: 2,
                p: 3,
                textAlign: 'center',
                cursor: 'pointer',
                transition: '0.3s',
                '&:hover': { borderColor: '#232F6F' }
              }}
              onClick={() => document.getElementById('fileUpload')?.click()}
            >
              <i className='tabler-upload text-primary text-2xl' />
              <Typography variant='body2' color='textSecondary'>
                {files.length > 0 ? 'Add more documents' : 'Upload Document'}
              </Typography>
              <input
                id='fileUpload'
                type='file'
                multiple
                hidden
                accept='.jpg,.jpeg,.png,.pdf'
                onChange={handleAddFiles}
              />
            </Box>

            {/* Selected Files List */}
            {files.length > 0 && (
              <Box sx={{ mt: 2, borderRadius: 2, p: 2, bgcolor: '#f8f9ff' }}>
                {files.map((file, index) => {
                  return (
                    <Box
                      key={index}
                      display='flex'
                      alignItems='center'
                      justifyContent='space-between'
                      sx={{
                        p: 1.5,
                        borderBottom: index !== files.length - 1 ? '1px solid #eee' : 'none'
                      }}
                    >
                      <Typography variant='body2'>{file.name}</Typography>

                      <i
                        className='tabler-x cursor-pointer'
                        onClick={() => removeFile(index)}
                        style={{ fontSize: '18px' }}
                      />
                    </Box>
                  )
                })}
              </Box>
            )}
          </Box>

          {/* Buttons */}
          <Box display='flex' flexDirection='column' gap={3} mt={4}>
            <Button fullWidth variant='contained' onClick={handleConfirm}>
              Confirm
            </Button>
            <Button
              fullWidth
              variant='outlined'
              onClick={() => {
                setShowAssignModal(false)
                resetForm()
              }}
            >
              Cancel
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  )
}

export default AssignedCases

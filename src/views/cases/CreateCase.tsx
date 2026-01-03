'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import { Card, CardContent, Grid, Button, Typography, InputAdornment, Box } from '@mui/material'

import CustomTextField from '@core/components/mui/TextField'
import CustomAutocomplete from '@core/components/mui/Autocomplete'
import AppReactDatepicker from '@/libs/AppReactDatepicker'
import BackArrowIcon from '@/icons/BackArrowIcon'
import AddCaseType from '@/components/modal/AddCaseType'

// Types
export type FormValues = {
  caseId: string
  firNo: string
  caseTitle: string
  complainantName: string
  caseType: string
  description: string
  registrationDate: Date | null
  status: string
}

interface CreateCasesProps {
  abhi: string
}

const CreateCases: React.FC<CreateCasesProps> = ({ abhi }) => {
  const router = useRouter()
  const params = useParams()
  const API_URL = process.env.NEXT_PUBLIC_BASE_URL
  const [caseTypeList, setCaseTypeList] = useState<any[]>([])
  const [showCreateType, setShowCreateType] = useState(false)

  const fetchCaseTypes = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/admin/all-case-types`, {
        headers: { Authorization: `Bearer ${abhi}` }
      })

      const result = await response.json()

      if (response.ok && result.status === 200) {
        setCaseTypeList(result.data || [])
      } else {
        toast.error(result.message || 'Failed to fetch case types.')
      }
    } catch (error) {
      console.error('Error fetching case types:', error)
      toast.error('Something went wrong while fetching case types.')
    }
  }, [API_URL, abhi])

  useEffect(() => {
    fetchCaseTypes()
  }, [fetchCaseTypes])

  const {
    control,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      caseId: '',
      firNo: '',
      caseTitle: '',
      complainantName: '',
      caseType: '',
      description: '',
      registrationDate: null,
      status: 'pending'
    }
  })

  // Form submit handler
  const onSubmit = async (data: FormValues) => {
    const payload = {
      caseId: data.caseId,
      caseTitle: data.caseTitle,
      firNo: data.firNo,
      caseType: data.caseType,
      description: data.description,
      registrationDate: data.registrationDate ? new Date(data.registrationDate).toISOString().split('T')[0] : '',
      status: data.status,
      complainantName: data.complainantName || ''
    }

    console.log('Submitting payload:', payload)

    try {
      const response = await fetch(`${API_URL}/admin/add-case`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${abhi}`
        },
        body: JSON.stringify(payload)
      })

      const result = await response.json()

      if (response.ok && result.status === 200) {
        toast.success('Case created successfully!')
        reset()
        router.push('/cases/non-assigned')
      } else {
        toast.error(result.message || 'Failed to create case.')
      }
    } catch (error) {
      console.error('Error creating case:', error)
      toast.error('Something went wrong!')
    }
  }

  return (
    <div>
      <div className='flex my-5'>
        <h1 className='text-[#232F6F] text-xl font-semibold flex items-center gap-2'>
          <span className='cursor-pointer' onClick={() => router.push('/cases/non-assigned')}>
            <BackArrowIcon />
          </span>
          Create Case
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card variant='outlined'>
          <Typography variant='h6' className='py-4 px-6 border-b'>
            Case Details
          </Typography>

          <CardContent>
            <Grid container spacing={6}>
              {/* Case ID */}
              <Grid item xs={12} sm={6}>
                <Controller
                  name='caseId'
                  control={control}
                  rules={{
                    required: 'Case ID is required.',
                    pattern: {
                      value: /^[A-Za-z0-9]+$/,
                      message: 'Only letters and numbers are allowed.'
                    }
                  }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label='Case ID*'
                      placeholder='C202500123'
                      error={!!errors.caseId}
                      helperText={errors.caseId?.message}
                    />
                  )}
                />
              </Grid>

              {/* FIR No */}
              <Grid item xs={12} sm={6}>
                <Controller
                  name='firNo'
                  control={control}
                  rules={{
                    required: 'FIR No is required.',
                    pattern: {
                      value: /^[A-Za-z0-9]+$/,
                      message: 'Only letters and numbers are allowed.'
                    }
                  }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label='FIR No.*'
                      placeholder='FIR745'
                      error={!!errors.firNo}
                      helperText={errors.firNo?.message}
                    />
                  )}
                />
              </Grid>

              {/* Case Title */}
              <Grid item xs={12} sm={6}>
                <Controller
                  name='caseTitle'
                  control={control}
                  rules={{ required: 'Case Title is required.' }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label='Case Title*'
                      placeholder='Robbery'
                      error={!!errors.caseTitle}
                      helperText={errors.caseTitle?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name='complainantName'
                  control={control}
                  rules={{ required: 'Complainant Name is required.' }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label='Complainant Name*'
                      placeholder='Enter Name'
                      error={!!errors.complainantName}
                      helperText={errors.complainantName?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box display='flex' justifyContent='space-between' alignItems='center' mb={1}>
                  <Typography variant='body2' color='black'>
                    Case Type
                  </Typography>

                  <Button
                    variant='text'
                    size='small'
                    sx={{ textTransform: 'none', p: 0, minWidth: 'auto' }}
                    onClick={() => setShowCreateType(true)}
                  >
                    +Create Type
                  </Button>
                </Box>

                <Controller
                  name='caseType'
                  control={control}
                  rules={{ required: 'Case Type is required.' }}
                  render={({ field: { value, onChange } }) => (
                    <CustomAutocomplete
                      fullWidth
                      options={caseTypeList}
                      value={caseTypeList.find(i => i.caseName === value) || null}
                      onChange={(e, newVal) => onChange(newVal?.caseName || '')}
                      isOptionEqualToValue={(o, v) => o.caseName === v}
                      getOptionLabel={o => o?.caseName || ''}
                      renderInput={params => (
                        <CustomTextField {...params} placeholder='Select Case Type' error={!!errors.caseType} />
                      )}
                    />
                  )}
                />
              </Grid>

              {/* Registration Date */}
              <Grid item xs={12} sm={6}>
                <Controller
                  name='registrationDate'
                  control={control}
                  rules={{ required: 'Registration Date is required.' }}
                  render={({ field }) => (
                    <AppReactDatepicker
                      selected={field.value}
                      onChange={field.onChange}
                      dateFormat='dd/MM/yyyy'
                      showMonthDropdown
                      showYearDropdown
                      dropdownMode='select'
                      popperPlacement='bottom-start'
                      popperClassName='z-[2000]'
                      customInput={
                        <CustomTextField
                          label='Registration Date*'
                          placeholder='Select date'
                          fullWidth
                          error={!!errors.registrationDate}
                          helperText={errors.registrationDate?.message}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position='end'>
                                <svg
                                  width='21'
                                  height='21'
                                  viewBox='0 0 21 21'
                                  fill='none'
                                  xmlns='http://www.w3.org/2000/svg'
                                >
                                  <path
                                    d='M1.70605 10.2394C1.70605 7.02209 1.70605 5.41302 2.70596 4.41397C3.70587 3.41492 5.31408 3.41406 8.53136 3.41406H11.944C15.1613 3.41406 16.7703 3.41406 17.7694 4.41397C18.7685 5.41388 18.7693 7.02209 18.7693 10.2394V11.9457C18.7693 15.163 18.7693 16.772 17.7694 17.7711C16.7695 18.7701 15.1613 18.771 11.944 18.771H8.53136C5.31408 18.771 3.70501 18.771 2.70596 17.7711C1.70691 16.7712 1.70605 15.163 1.70605 11.9457V10.2394Z'
                                    stroke='#606060'
                                    strokeWidth='1.27974'
                                  />
                                  <path
                                    d='M5.97204 3.41256V2.13281M14.5037 3.41256V2.13281M2.13281 7.67837H18.3429'
                                    stroke='#606060'
                                    strokeWidth='1.27974'
                                    strokeLinecap='round'
                                  />
                                  <path
                                    d='M15.3571 14.5002C15.3571 14.7265 15.2672 14.9435 15.1072 15.1035C14.9472 15.2635 14.7302 15.3534 14.5039 15.3534C14.2777 15.3534 14.0607 15.2635 13.9007 15.1035C13.7407 14.9435 13.6508 14.7265 13.6508 14.5002C13.6508 14.2739 13.7407 14.0569 13.9007 13.8969C14.0607 13.7369 14.2777 13.647 14.5039 13.647C14.7302 13.647 14.9472 13.7369 15.1072 13.8969C15.2672 14.0569 15.3571 14.2739 15.3571 14.5002ZM15.3571 11.0875C15.3571 11.3138 15.2672 11.5308 15.1072 11.6908C14.9472 11.8508 14.7302 11.9407 14.5039 11.9407C14.2777 11.9407 14.0607 11.8508 13.9007 11.6908C13.7407 11.5308 13.6508 11.3138 13.6508 11.0875C13.6508 10.8613 13.7407 10.6443 13.9007 10.4843C14.0607 10.3243 14.2777 10.2344 14.5039 10.2344C14.7302 10.2344 14.9472 10.3243 15.1072 10.4843C15.2672 10.6443 15.3571 10.8613 15.3571 11.0875ZM11.0913 14.5002C11.0913 14.7265 11.0014 14.9435 10.8414 15.1035C10.6814 15.2635 10.4644 15.3534 10.2381 15.3534C10.0118 15.3534 9.79484 15.2635 9.63484 15.1035C9.47484 14.9435 9.38495 14.7265 9.38495 14.5002C9.38495 14.2739 9.47484 14.0569 9.63484 13.8969C9.79484 13.7369 10.0118 13.647 10.2381 13.647C10.4644 13.647 10.6814 13.7369 10.8414 13.8969C11.0014 14.0569 11.0913 14.2739 11.0913 14.5002ZM11.0913 11.0875C11.0913 11.3138 11.0014 11.5308 10.8414 11.6908C10.6814 11.8508 10.4644 11.9407 10.2381 11.9407C10.0118 11.9407 9.79484 11.8508 9.63484 11.6908C9.47484 11.5308 9.38495 11.3138 9.38495 11.0875C9.38495 10.8613 9.47484 10.6443 9.63484 10.4843C9.79484 10.3243 10.0118 10.2344 10.2381 10.2344C10.4644 10.2344 10.6814 10.3243 10.8414 10.4843C11.0014 10.6443 11.0913 10.8613 11.0913 11.0875ZM6.82547 14.5002C6.82547 14.7265 6.73558 14.9435 6.57558 15.1035C6.41558 15.2635 6.19858 15.3534 5.9723 15.3534C5.74603 15.3534 5.52903 15.2635 5.36903 15.1035C5.20903 14.9435 5.11914 14.7265 5.11914 14.5002C5.11914 14.2739 5.20903 14.0569 5.36903 13.8969C5.52903 13.7369 5.74603 13.647 5.9723 13.647C6.19858 13.647 6.41558 13.7369 6.57558 13.8969C6.73558 14.0569 6.82547 14.2739 6.82547 14.5002ZM6.82547 11.0875C6.82547 11.3138 6.73558 11.5308 6.57558 11.6908C6.41558 11.8508 6.19858 11.9407 5.9723 11.9407C5.74603 11.9407 5.52903 11.8508 5.36903 11.6908C5.20903 11.5308 5.11914 11.3138 5.11914 11.0875C5.11914 10.8613 5.20903 10.6443 5.36903 10.4843C5.52903 10.3243 5.74603 10.2344 5.9723 10.2344C6.19858 10.2344 6.41558 10.3243 6.57558 10.4843C6.73558 10.6443 6.82547 10.8613 6.82547 11.0875Z'
                                    fill='#606060'
                                  />
                                </svg>
                              </InputAdornment>
                            )
                          }}
                          InputLabelProps={{ shrink: true }}
                        />
                      }
                    />
                  )}
                />
              </Grid>

              {/* Description */}
              <Grid item xs={12}>
                <Controller
                  name='description'
                  control={control}
                  rules={{ required: 'Description is required.' }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      multiline
                      rows={3}
                      label='Description*'
                      placeholder='Write here'
                      error={!!errors.description}
                      helperText={errors.description?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Buttons */}
        <Grid item xs={12} className='flex justify-end gap-4 mt-6'>
          <Button
            variant='outlined'
            color='secondary'
            onClick={() => reset()}
            sx={{ minWidth: 120, borderColor: '#1171B2', color: '#1171B2', backgroundColor: '#1171B21C' }}
          >
            Cancel
          </Button>

          <Button variant='contained' sx={{ minWidth: 120, backgroundColor: '#1171B2' }} type='submit'>
            {params.id ? 'Update' : 'Save'}
          </Button>
        </Grid>

        <AddCaseType
          open={showCreateType}
          onClose={() => setShowCreateType(false)}
          token={abhi}
          onSuccess={() => {
            fetchCaseTypes()
          }}
        />
      </form>
    </div>
  )
}

export default CreateCases

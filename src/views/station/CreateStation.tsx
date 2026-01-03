'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'

// MUI
import {
  Card,
  CardContent,
  Grid,
  Button,
  Typography,
  InputAdornment,
  MenuItem,
  FormHelperText,
  CircularProgress
} from '@mui/material'

// Third-party
import { toast } from 'react-toastify'
import { useForm, Controller } from 'react-hook-form'
import 'react-toastify/dist/ReactToastify.css'

// Components
import CustomTextField from '@core/components/mui/TextField'
import CustomAutocomplete from '@core/components/mui/Autocomplete'
import AppReactDatepicker from '@/libs/AppReactDatepicker'
import BackArrowIcon from '@/icons/BackArrowIcon'
import type { StationType } from '@/types/StationType'
// import { districtList } from '@/utils/districtData'

export type FormValues = {
  stationId: string
  stationName: string
  district: string
  date: Date | null
  isActive: number
}

type districtType = {
  value: string | number
  label: string
}

interface CreateStationProps {
  stationData?: StationType
  districtList: districtType[]
}

const CreateStation: React.FC<CreateStationProps> = ({ stationData, districtList }) => {
  const router = useRouter()
  const params = useParams()
  const [loading, setLoading] = useState(false)

  const {
    control,
    reset,
    handleSubmit,

    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      stationId: '',
      stationName: '',
      district: '',
      date: null,
      isActive: 1
      // status: ''
    }
  })

  useEffect(() => {
    if (stationData) {
      reset({
        stationId: stationData.stationId || '',
        stationName: stationData.stationName || '',
        district: stationData.district || '',
        date: stationData.date ? new Date(stationData.date) : null,
        isActive: stationData.isActive ? 1 : 0
      })
    }
  }, [stationData, reset])

  const onSubmit = async (data: FormValues) => {
    try {
      setLoading(true)

      const payload = {
        ...data,
        isActive: data.isActive ? 1 : 0
      }
      const url = params.id ? `/api/station/update/${params.id}` : '/api/station/create'
      const method = params.id ? 'POST' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const result = await res.json()
      console.log('result: ', result)

      if (result.error) {
        toast.error(result.message || 'Failed to create station')
      } else {
        toast.success(params.id ? 'Station updated successfully!' : 'Station created successfully!')
        router.push('/stations')
        router.refresh()
      }
    } catch (error) {
      console.error('Error submitting form:', error)
      toast.error('Something went wrong!')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className='flex mb-5'>
        <h1 className='text-[#232F6F] text-xl font-semibold flex items-center gap-2'>
          <span className='cursor-pointer' onClick={() => router.back()}>
            <BackArrowIcon />
          </span>
          {stationData ? `Update Station` : `Create Station`}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card variant='outlined'>
          <Typography variant='h6' className='py-4 px-6 border-b'>
            Station Details
          </Typography>

          <CardContent>
            <Grid container spacing={6}>
              {/* Station ID */}
              <Grid item xs={12} sm={6}>
                <Controller
                  name='stationId'
                  control={control}
                  rules={{
                    required: 'Station ID is required.',
                    pattern: {
                      value: /^[A-Za-z0-9]+$/,
                      message: 'Only letters and numbers are allowed.'
                    }
                  }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label='Station ID*'
                      placeholder='Enter Station ID'
                      error={!!errors.stationId}
                      helperText={errors.stationId?.message}
                    />
                  )}
                />
              </Grid>

              {/* Station Name */}
              <Grid item xs={12} sm={6}>
                <Controller
                  name='stationName'
                  control={control}
                  rules={{ required: 'Station Name is required.' }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label='Station Name*'
                      placeholder='Enter Station Name'
                      error={!!errors.stationName}
                      helperText={errors.stationName?.message}
                    />
                  )}
                />
              </Grid>

              {/* District */}
              <Grid item xs={12} sm={6}>
                <Controller
                  name='district'
                  control={control}
                  rules={{ required: 'district is required.' }}
                  render={({ field: { value, onChange } }) => (
                    <CustomAutocomplete
                      fullWidth
                      id='district-select'
                      options={districtList}
                      value={value ? districtList.find(opt => opt.value === value) : null}
                      onChange={(e, newVal) => onChange(newVal?.value || '')}
                      getOptionLabel={o => o?.label || ''}
                      renderInput={params => (
                        <CustomTextField
                          {...params}
                          label='District*'
                          placeholder='Select District'
                          error={!!errors.district}
                          helperText={errors.district?.message}
                        />
                      )}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name='date'
                  control={control}
                  rules={{ required: 'Date is required.' }}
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
                          label='Created Date*'
                          placeholder='Select Date'
                          error={!!errors.date}
                          helperText={errors.date?.message}
                          fullWidth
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
                                    stroke-linecap='round'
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
              <Grid item xs={12} sm={6}>
                <Controller
                  name='isActive'
                  control={control}
                  rules={{ required: 'Status is required.' }}
                  render={({ field: { onChange, value } }) => (
                    <CustomTextField
                      select
                      fullWidth
                      label='Status*'
                      value={value === 1 ? 1 : 0}
                      onChange={e => onChange(Number(e.target.value))}
                      error={!!errors.isActive}
                      helperText={errors.isActive?.message}
                    >
                      <MenuItem value={1}>Active</MenuItem>
                      <MenuItem value={0}>Inactive</MenuItem>
                    </CustomTextField>
                  )}
                />
                {errors.isActive && <FormHelperText error>This field is required.</FormHelperText>}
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
            sx={{
              borderColor: '#1171B2',
              color: '#1171B2',
              backgroundColor: '#1171B21C',
              minWidth: 120
            }}
          >
            Cancel
          </Button>

          <Button
            variant='contained'
            sx={{
              backgroundColor: '#1171B2',
              minWidth: 120
            }}
            type='submit'
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : params.id ? 'Update' : 'Save'}
          </Button>
        </Grid>
      </form>
    </div>
  )
}

export default CreateStation

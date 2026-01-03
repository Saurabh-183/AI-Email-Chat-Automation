'use client'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'
import CustomTextField from '@/@core/components/mui/TextField'
import BackArrowIcon from '@/icons/BackArrowIcon'
import type { StationType } from '@/types/StationType'
import { User } from '@/types/userType'
import { Box, Button, Grid, IconButton, InputAdornment, Typography } from '@mui/material'
import { useRouter } from 'next/navigation'
import React, { useCallback, useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'react-toastify'

export type FormValues = {
  userName: string
  district: string
  userPassword: string
  fullName: string
  userEmail: string
  userMobile: string
  gender: string
  roleId: number | null
  permissionIds: number[]
  file: File | null
  stationIds: string[] | null
}

interface RoleType {
  id: number
  roleName: string
  isActive: boolean
}

const genderList = [
  {
    id: 1,
    name: 'male',
    isActive: true
  },
  {
    id: 2,
    name: 'female',
    isActive: true
  }
]

interface AddUserProps {
  token: string
  districtList: { label: string; value: string }[]
  userData?: User | null
}

const AddUser: React.FC<AddUserProps> = ({ token, userData, districtList }) => {
  const router = useRouter()
  const [isPasswordShown, setIsPasswordShown] = useState<boolean>(false)
  const [rolelist, setRoleList] = useState<RoleType[]>([])
  const [stations, setStations] = useState<StationType[]>([])

  const {
    control,
    reset,
    setValue,
    handleSubmit,

    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      userName: '',
      userPassword: '',
      fullName: '',
      userEmail: '',
      userMobile: '',
      gender: '',
      roleId: null,
      district: '',
      permissionIds: [],
      file: null,
      stationIds: []
    }
  })

  useEffect(() => {
    if (userData) {
      reset({
        userName: userData.username,
        userPassword: '',
        fullName: userData.fullName,
        userEmail: userData.email,
        userMobile: userData.mobile,
        gender: userData.gender,
        roleId: userData.roleId,
        district: userData.district,
        permissionIds: [],
        file: null,
        stationIds: userData.stationData?.map(s => s?.stationId) || []
      })
    }
  }, [userData, reset])

  const fetchUserRole = useCallback(async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/admin/list-user-role`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      })

      if (response.ok) {
        const res = await response.json()
        setRoleList(res?.userRoleList)
      } else {
        console.error('Failed to fetch roles:', response.statusText)
      }
    } catch (error) {
      console.error('Error fetching user roles:', error)
    }
  }, [token])

  const district = useWatch({ control, name: 'district' })

  const fetchAllStation = useCallback(
    async (dist?: string) => {
      if (!dist) return // prevent call if no district selected

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL}/admin/stations-by-district?district=${encodeURIComponent(dist)}`,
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
    if (!token) return
    fetchUserRole()
  }, [token, fetchUserRole])

  // Watch for district changes to refetch stations
  useEffect(() => {
    if (district) {
      fetchAllStation(district)
    }
  }, [district, fetchAllStation])

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  const onSubmit = async (data: FormValues) => {
    const formData = new FormData()

    formData.append('userName', data.userName)
    formData.append('userPassword', data.userPassword)
    formData.append('fullName', data.fullName)
    formData.append('userEmail', data.userEmail)
    formData.append('userMobile', data.userMobile)
    formData.append('gender', data.gender)
    formData.append('district', data.district)

    // Role ID
    if (data.roleId != null) {
      formData.append('roleId', String(data.roleId))
    }

    // Station IDs array for backend
    if (Array.isArray(data.stationIds)) {
      data.stationIds.forEach(id => {
        formData.append('stationIds[]', String(id))
      })
    }

    // File
    if (data.file) {
      formData.append('file', data.file)
    }

    // Add userId when updating
    if (userData && userData.id) {
      formData.append('userId', String(userData.id))
    }

    const url = userData
      ? `${process.env.NEXT_PUBLIC_BASE_URL}/admin/update-register-user`
      : `${process.env.NEXT_PUBLIC_BASE_URL}/admin/add-register-user`

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    })

    const result = await response.json()

    if (result.status === 200) {
      toast.success(userData ? 'User updated successfully' : 'User created successfully')

      if (!userData) reset()

      router.push(`/users`)
      router.refresh()
    } else {
      toast.error(result?.message || `Failed to ${userData ? 'update' : 'create'} user`)
    }
  }

  return (
    <>
      <div className='flex mb-5'>
        <h1 className='text-[#232F6F] text-xl font-semibold flex items-center gap-2'>
          <IconButton className='cursor-pointer' onClick={() => router.back()}>
            <BackArrowIcon />
          </IconButton>
          {userData ? 'Update User' : ' Create User'}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <div className='border border-gray-300 rounded-md bg-white p-4'>
              <Grid container spacing={6}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name='userName'
                    control={control}
                    rules={{
                      required: 'This field is required.',
                      validate: value => value.trim() !== '' || 'This field is required.'
                    }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        fullWidth
                        label='User Name*'
                        placeholder='Enter User Name'
                        autoComplete='false'
                        error={!!errors.userName}
                        helperText={errors.userName ? errors.userName.message : ''}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name='userPassword'
                    control={control}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        fullWidth
                        label='Password*'
                        placeholder='············'
                        autoComplete='false'
                        id='form-validation-basic-password'
                        type={isPasswordShown ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton
                                edge='end'
                                onClick={handleClickShowPassword}
                                onMouseDown={e => e.preventDefault()}
                                aria-label='toggle password visibility'
                              >
                                <i className={isPasswordShown ? 'tabler-eye-off' : 'tabler-eye'} />
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                        error={!!errors.userPassword}
                        helperText={errors.userPassword ? errors.userPassword.message : ''}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </div>
          </Grid>

          {/* Personal Information ============================================================= */}
          <Grid item xs={12} className='mt-4'>
            <Typography variant='h5'>Personal Information</Typography>
          </Grid>
          <Grid item xs={12}>
            <div className='border border-gray-300 rounded-md bg-white p-4'>
              <Grid container spacing={6}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name='fullName'
                    control={control}
                    rules={{
                      required: 'This field is required.',
                      validate: value => value.trim() !== '' || 'This field is required.'
                    }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        fullWidth
                        label='Full Name*'
                        placeholder='Enter Full Name'
                        error={!!errors.fullName}
                        helperText={errors.fullName ? errors.fullName.message : ''}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Controller
                    name='userEmail'
                    control={control}
                    rules={{
                      required: 'This field is required.',
                      validate: value => value.trim() !== '' || 'This field is required.'
                    }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        fullWidth
                        type='email'
                        label='Email*'
                        placeholder='Enter Email'
                        error={!!errors.userEmail}
                        helperText={errors.userEmail ? errors.userEmail.message : ''}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name='userMobile'
                    control={control}
                    rules={{
                      required: 'This field is required.',
                      pattern: {
                        value: /^[0-9]+$/,
                        message: 'Only numbers are allowed.'
                      },
                      maxLength: {
                        value: 10,
                        message: 'Mobile number cannot exceed 10 digits.'
                      }
                    }}
                    render={({ field: { onChange, value, ...rest } }) => (
                      <CustomTextField
                        {...rest}
                        value={value || ''}
                        fullWidth
                        label='Mobile No*'
                        type='tel'
                        placeholder='Enter Mobile No'
                        error={!!errors.userMobile}
                        helperText={errors.userMobile?.message}
                        onChange={e => {
                          const numeric = e.target.value.replace(/\D/g, '')
                          onChange(numeric)
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name='gender'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <CustomAutocomplete
                        fullWidth
                        options={genderList}
                        id='autocomplete-controlled'
                        value={genderList.find(g => g.name === value) || null}
                        onChange={(e: any, newValue: any) => {
                          onChange(newValue ? newValue.name : '') // store only name
                        }}
                        isOptionEqualToValue={(option, val) => option.name === val?.name}
                        getOptionLabel={(option: any) =>
                          option?.name ? option.name.charAt(0).toUpperCase() + option.name.slice(1).toLowerCase() : ''
                        }
                        renderInput={params => (
                          <CustomTextField
                            {...params}
                            placeholder='Select Gender'
                            label='Gender*'
                            error={!!errors.gender}
                            helperText={errors.gender ? 'This field is required.' : ''}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={12}>
                  <Controller
                    name='file'
                    control={control}
                    //   rules={{
                    //     required: pageName !== 'update-employee' ? 'Profile picture is required.' : false
                    //   }}
                    render={({ field: { value, onChange } }) => {
                      // Detect if we have an existing image from backend
                      const existingImageUrl =
                        userData?.profileUrl && !value
                          ? `${process.env.NEXT_PUBLIC_BASE_URL}${userData?.profileUrl}`
                          : null
                      return (
                        <Box display='flex' flexDirection='column' gap={2}>
                          <CustomTextField
                            fullWidth
                            label='Profile Picture*'
                            placeholder='Upload your profile picture'
                            autoComplete='off'
                            error={!!errors.file}
                            helperText={errors.file ? errors.file.message : ''}
                            InputProps={{
                              readOnly: true,
                              value: value ? value.name : '',
                              endAdornment: (
                                <>
                                  {!value ? (
                                    <Button variant='contained' component='label' size='small'>
                                      Upload
                                      <input
                                        type='file'
                                        accept='image/*'
                                        hidden
                                        onChange={e => {
                                          const file = e.target.files?.[0]
                                          if (file) {
                                            onChange(file)
                                          }
                                        }}
                                      />
                                    </Button>
                                  ) : (
                                    <Button
                                      variant='outlined'
                                      size='small'
                                      color='error'
                                      onClick={() => onChange(null)} // remove file
                                    >
                                      Remove
                                    </Button>
                                  )}
                                </>
                              )
                            }}
                          />
                          {/*  Show existing or newly selected image preview */}
                          {(existingImageUrl || value) && (
                            <Box mt={1}>
                              <Typography variant='body2' mb={1}>
                                Preview:
                              </Typography>
                              <Box
                                component='img'
                                src={value ? URL.createObjectURL(value) : existingImageUrl || undefined}
                                alt='Profile Preview'
                                sx={{
                                  width: 120,
                                  height: 120,
                                  borderRadius: '8px',
                                  objectFit: 'cover',
                                  border: '1px solid #ccc'
                                }}
                              />
                            </Box>
                          )}
                        </Box>
                      )
                    }}
                  />
                </Grid>
              </Grid>
            </div>
          </Grid>

          {/* Role management ============================================================= */}
          <Grid item xs={12} className='mt-4'>
            <Typography variant='h5'>Role Management</Typography>
          </Grid>
          <Grid item xs={12}>
            <div className='border border-gray-300 rounded-md bg-white p-4'>
              <Grid container spacing={6}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name='roleId'
                    control={control}
                    rules={{ required: 'This field is required.' }}
                    render={({ field: { value, onChange } }) => {
                      // Find the selected object by ID for Autocomplete display
                      const selectedRole = rolelist?.find(role => role?.id === value) || null

                      return (
                        <CustomAutocomplete
                          fullWidth
                          options={rolelist}
                          id='autocomplete-controlled'
                          value={selectedRole}
                          onChange={(e: any, newValue: any) => {
                            onChange(newValue ? newValue.id : null)
                          }}
                          isOptionEqualToValue={(option, val) => option.id === val.id}
                          getOptionLabel={(option: any) =>
                            option.roleName
                              ? option.roleName.charAt(0).toUpperCase() + option.roleName.slice(1).toLowerCase()
                              : ''
                          }
                          renderTags={tagValue => <span>{tagValue.length} selected</span>}
                          renderInput={params => (
                            <CustomTextField
                              {...params}
                              placeholder='Select Role'
                              label='Role*'
                              error={!!errors.roleId}
                              helperText={errors.roleId ? errors.roleId.message : ''}
                            />
                          )}
                        />
                      )
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Controller
                    name='district'
                    control={control}
                    rules={{ required: 'District is required.' }}
                    render={({ field: { value, onChange } }) => (
                      <CustomAutocomplete
                        fullWidth
                        id='district-select'
                        options={districtList}
                        value={value ? districtList.find(opt => opt.value === value) : null}
                        // onChange={(e, newVal) => {
                        //   const selectedDistrict = newVal?.value || ''
                        //   onChange(selectedDistrict)

                        //   // Trigger your API fetch here
                        //   if (selectedDistrict) {
                        //     fetchAllStation(selectedDistrict)
                        //   }
                        // }}
                        onChange={(e, newVal) => {
                          const selectedDistrict = newVal?.value || ''
                          onChange(selectedDistrict)

                          if (selectedDistrict) {
                            fetchAllStation(selectedDistrict)
                          } else {
                            setValue('stationIds', [])
                            setStations([])
                          }
                        }}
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

                <Grid item xs={12}>
                  <Controller
                    name='stationIds'
                    control={control}
                    rules={{ required: 'This field is required.' }}
                    render={({ field: { value = [], onChange } }) => {
                      const selectedStations = stations?.filter(st => value?.includes(st.stationId)) || []

                      return (
                        <CustomAutocomplete
                          fullWidth
                          multiple
                          options={stations}
                          id='autocomplete-controlled'
                          value={selectedStations}
                          onChange={(e, newValue) => {
                            const ids = newValue.map(v => v.stationId) // <-- correct
                            onChange(ids)
                          }}
                          isOptionEqualToValue={(option, val) => option.stationId === val.stationId}
                          getOptionLabel={option =>
                            option.stationName
                              ? option.stationName.charAt(0).toUpperCase() + option.stationName.slice(1).toLowerCase()
                              : ''
                          }
                          renderTags={tagValue => <span>{tagValue.map(t => t.stationName).join(', ')}</span>}
                          renderInput={params => (
                            <CustomTextField
                              {...params}
                              placeholder='Select Station'
                              label='Assign Station*'
                              error={!!errors.stationIds}
                              helperText={errors.stationIds?.message}
                              disabled={!district}
                            />
                          )}
                        />
                      )
                    }}
                  />
                </Grid>
              </Grid>
            </div>
          </Grid>
          <Grid item xs={12} className='flex justify-end gap-4  mt-6'>
            <Button variant='tonal' color='secondary' type='reset' onClick={() => reset()} sx={{ minWidth: 120 }}>
              Cancel
            </Button>
            <Button variant='contained' type='submit' sx={{ minWidth: 120 }}>
              {userData ? 'Update' : 'Save'}
            </Button>
          </Grid>
        </Grid>
      </form>
    </>
  )
}

export default AddUser

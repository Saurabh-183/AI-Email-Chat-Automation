'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, Grid, Button, Typography, MenuItem, FormHelperText } from '@mui/material'
import { toast } from 'react-toastify'
import { useForm, Controller } from 'react-hook-form'
import 'react-toastify/dist/ReactToastify.css'
import CustomTextField from '@core/components/mui/TextField'
import BackArrowIcon from '@/icons/BackArrowIcon'

export type FormValues = {
  roleName: string
  isActive: boolean
}

interface roleType {
  id: number
  roleName: string
  isActive: boolean
  companyId: number
  userCount: number
}

interface AddRoleProps {
  token: string
  roleData?: roleType | null
}

const AddRole: React.FC<AddRoleProps> = ({ token, roleData }) => {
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
      roleName: '',
      isActive: true
    }
  })

  useEffect(() => {
    if (roleData) {
      reset({
        roleName: roleData.roleName || '',
        isActive: roleData.isActive ?? true
      })
    }
  }, [roleData, reset])

  const onSubmit = async (data: FormValues) => {
    setLoading(true)

    try {
      const isEdit = Boolean(params.id)
      const url = isEdit
        ? `${process.env.NEXT_PUBLIC_BASE_URL}/admin/update-user-role/${params.id}`
        : `${process.env.NEXT_PUBLIC_BASE_URL}/admin/add-user-role`

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...data,
          isActive: !!data.isActive
        })
      })

      const result = await response.json()
      if (!response.ok || result?.error) {
        throw new Error(result?.message || 'Failed to process request')
      }

      toast.success(isEdit ? 'Role updated successfully!' : 'Role created successfully!')
      router.push('/settings/roles')
      router.refresh()
    } catch (err) {
      console.error('Error submitting form:', err)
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
          {params.id ? 'Update Role' : 'Create Role'}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <Typography variant='h6' className='py-4 px-6 border-b'>
            Role Details
          </Typography>

          <CardContent>
            <Grid container spacing={6}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name='roleName'
                  control={control}
                  rules={{ required: 'Role Name is required.' }}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label='Role Name*'
                      placeholder='Enter Role Name'
                      error={!!errors.roleName}
                      helperText={errors.roleName?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name='isActive'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { onChange, value } }) => (
                    <CustomTextField
                      select
                      fullWidth
                      label='Status*'
                      value={value ? 'true' : 'false'}
                      onChange={e => onChange(e.target.value === 'true')}
                      error={!!errors.isActive}
                    >
                      <MenuItem value='true'>Active</MenuItem>
                      <MenuItem value='false'>Inactive</MenuItem>
                    </CustomTextField>
                  )}
                />
                {errors.isActive && <FormHelperText error>This field is required.</FormHelperText>}
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Grid item xs={12} className='flex justify-end gap-4 mt-6'>
          <Button
            variant='outlined'
            color='secondary'
            onClick={() => reset()}
            sx={{
              minWidth: 120,
              borderColor: '#1171B2',
              color: '#1171B2',
              backgroundColor: '#1171B21C'
            }}
          >
            Cancel
          </Button>

          <Button
            variant='contained'
            sx={{ backgroundColor: '#1171B2', minWidth: 120 }}
            type='submit'
            disabled={loading}
          >
            {params.id ? 'Update' : 'Save'}
          </Button>
        </Grid>
      </form>
    </div>
  )
}

export default AddRole

'use client'

import { useState, useEffect } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { Button, CircularProgress, MenuItem, Paper, TextField, Box } from '@mui/material'

interface Role {
  id: number
  role: string
  users: string
  status: string
}

// Dummy data (replace with API integration later)
const dummyRoles: Role[] = [
  { id: 1, role: 'Station In-charge', users: '01', status: 'Active' },
  { id: 2, role: 'DGP', users: '03', status: 'Inactive' },
  { id: 3, role: 'ACP', users: '06', status: 'Active' },
  { id: 4, role: 'Inspector', users: '10', status: 'Inactive' },
  { id: 5, role: 'Sub-Inspector', users: '03', status: 'Active' }
]

export default function EditRolePage() {
  const router = useRouter()
  const { id } = useParams()
  const [roleData, setRoleData] = useState<Role | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      const found = dummyRoles.find(r => r.id === Number(id))
      setRoleData(found || null)
      setLoading(false)
    }, 600)

    return () => clearTimeout(timer)
  }, [id])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (roleData) {
      setRoleData({ ...roleData, [e.target.name]: e.target.value })
    }
  }

  const handleSave = async () => {
    if (!roleData) return
    setSaving(true)

    try {
      // Simulate API call
      console.log('Updated Role:', roleData)
      setTimeout(() => {
        setSaving(false)
        router.push('/settings')
      }, 1000)
    } catch (err) {
      console.error('Error updating role:', err)
      setSaving(false)
    }
  }

  if (loading)
    return (
      <div className='flex justify-center items-center h-[60vh]'>
        <CircularProgress />
      </div>
    )

  if (!roleData)
    return (
      <div className='p-8 text-center text-gray-500'>
        <p className='mb-4'>Role not found.</p>
        <Button variant='outlined' onClick={() => router.push('/settings')}>
          Back to Roles
        </Button>
      </div>
    )

  return (
    <div className='mt-5 flex justify-center'>
      <Paper className='p-8 w-full max-w-5xl rounded-xl'>
        <h2 className='text-2xl font-semibold mb-6 text-gray-800'>Edit Role</h2>

        {/* Grid layout for three fields */}
        <Box
          component='form'
          noValidate
          autoComplete='off'
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 3,
            alignItems: 'center'
          }}
        >
          <TextField label='Role Name' name='role' value={roleData.role} onChange={handleChange} required fullWidth />

          <TextField
            type='number'
            label='Number of Users'
            name='users'
            value={roleData.users}
            onChange={handleChange}
            required
            fullWidth
          />

          <TextField
            select
            label='Role Status'
            name='status'
            value={roleData.status}
            onChange={handleChange}
            required
            fullWidth
          >
            <MenuItem value='Active'>Active</MenuItem>
            <MenuItem value='Inactive'>Inactive</MenuItem>
          </TextField>
        </Box>

        <div className='flex justify-end gap-3 mt-8'>
          <Button
            variant='outlined'
            color='secondary'
            onClick={() => router.push('/settings')}
            sx={{
              borderColor: '#1171B2',
              color: '#1171B2',
              backgroundColor: '#1171B21C'
            }}
          >
            Cancel
          </Button>
          <Button variant='contained' onClick={handleSave} disabled={saving} className='text-white'>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </Paper>
    </div>
  )
}

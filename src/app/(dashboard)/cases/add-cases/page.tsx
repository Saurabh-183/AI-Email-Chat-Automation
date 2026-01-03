import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { Grid } from '@mui/material'

import CreateCases from '@/views/cases/CreateCase'

const AddCasesPage = async () => {
  const token = cookies().get('accessToken')?.value

  if (!token) {
    redirect('/login')
  }

  return (
    <Grid container>
      <Grid item xs={12}>
        <CreateCases abhi={token!} />
      </Grid>
    </Grid>
  )
}

export default AddCasesPage

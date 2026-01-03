import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { Grid } from '@mui/material'

import Assigned from '@/views/cases/Assigned'


const AssignedCasesPage = () => {
  const token = cookies().get('accessToken')?.value

  if (!token) {
    redirect('/login')
  }

  return (
    <Grid container>
      <Grid item xs={12}>
        <Assigned abhi={token} />
      </Grid>
    </Grid>
  )
}

export default AssignedCasesPage

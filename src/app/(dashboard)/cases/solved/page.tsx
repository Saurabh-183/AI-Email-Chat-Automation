import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { Grid } from '@mui/material'

import Solved from '@/views/cases/Solved'

const SolvedCasesPage = () => {

    const token = cookies().get('accessToken')?.value

    if (!token) {
      redirect('/login')
    }

  return (
    <Grid container>
      <Grid item xs={12}>
        <Solved abhi={token} />
      </Grid>
    </Grid>
  )
}

export default SolvedCasesPage

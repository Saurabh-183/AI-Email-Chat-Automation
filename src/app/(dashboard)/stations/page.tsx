import { api } from '@/services/api'
import { StationType } from '@/types/StationType'
import ListStation from '@/views/station/ListStation'
import { Grid } from '@mui/material'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

const ListBrandPage = async ({ searchParams }: { searchParams: { [key: string]: string | undefined } }) => {
  const token = cookies().get('accessToken')?.value

  if (!token) {
    redirect('/login')
  }

  const district = searchParams.district?.trim()?.toLowerCase() || ''
  console.log('district: ', district)

  const response = await api.station.getAllStation(token)

  if ('error' in response) {
    return (
      <div>
        <h1>Dashboard</h1>
        <p style={{ color: 'red' }}>Error: </p>
      </div>
    )
  }

  const { data } = response

  // ✅ Filter by district (case-insensitive)
  const filteredData = district
    ? data.filter((station: StationType) => station.district?.toLowerCase().includes(district))
    : data
  console.log('filteredData: ', filteredData)

  return (
    <Grid container>
      <Grid item xs={12}>
        <ListStation tableData={filteredData} token={token} />
      </Grid>
    </Grid>
  )
}

export default ListBrandPage

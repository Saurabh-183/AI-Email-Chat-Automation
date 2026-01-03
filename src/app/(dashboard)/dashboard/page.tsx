import { api } from '@/services/api'
import { Box, Card, CardContent, CardHeader, Divider, Grid, Typography } from '@mui/material'
import { XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, Legend } from '@/libs/Recharts'
import CaseTypeTrends from '@/views/dashboard/CaseTypeTrends'
import Assignment from '@/views/dashboard/Assignment'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Image from 'next/image'
import { COLORS } from '@/utils/colors'
import DashboardBarChart from '@/views/dashboard/DashboardBarChart'

export default async function DashboardPage({ searchParams }: { searchParams: { [key: string]: string | undefined } }) {
  const token = cookies().get('accessToken')?.value

  if (!token) {
    redirect('/login')
  }

  const cookieStore = cookies()
  const cookieHeader = cookieStore.toString()

  const district = searchParams.district || ''

  const [
    cardsData,
    casesDistributionData,
    allStationsData,
    casesTrendsData,
    caseTypeData,
    assignmentData,
    districtsRes
  ] = await Promise.all([
    api.dashboard.getDashboardData({ district }),
    api.dashboard.getCasesDistribution({ district }),
    api.dashboard.getDashboardStation({ district }),
    api.dashboard.getCasesTrends({ district }),
    api.dashboard.getCasesTypeTrends({ district }),
    api.dashboard.getDashboardAssignment({ district }),
    fetch(
      `${process.env.NEXT_PUBLIC_FRONTEND_URL ? process.env.NEXT_PUBLIC_FRONTEND_URL + '/api/districts' : '/api/districts'}`,
      {
        headers: { Cookie: cookieHeader },
        cache: 'no-store'
      }
    )
  ])

  if (!districtsRes.ok) throw new Error('Failed to fetch districts')
  const districts = await districtsRes.json()

  // 🧩 Handle general error
  if ('error' in cardsData) {
    return (
      <div>
        <h1>Dashboard</h1>
        <p style={{ color: 'red' }}>Error: {cardsData.message}</p>
      </div>
    )
  }

  const cards = cardsData?.data || {}
  const caseDistribution = !('error' in casesDistributionData)
    ? (() => {
        const data = casesDistributionData.data
        if (!data?.length) return []

        // Find the 10th largest totalCases value
        const topTenThreshold = [...data].map(d => d.totalCases).sort((a, b) => b - a)[9] ?? 0

        // Filter all districts that have totalCases >= that threshold
        return data.filter(d => d.totalCases >= topTenThreshold)
      })()
    : []

  const stationData = !('error' in allStationsData) ? allStationsData?.data : []
  const trendsData = casesTrendsData && !('error' in casesTrendsData) ? casesTrendsData.data || [] : []
  const trendsDataWithDay = Array.isArray(trendsData)
    ? trendsData.map(item => {
        const date = new Date(item?.date ?? '')
        const isValidDate = !isNaN(date.getTime())
        const dayName = isValidDate ? date.toLocaleDateString('en-US', { weekday: 'short' }) : '-'
        return { ...item, day: dayName }
      })
    : []
  const caseTypeTrendsData = !('error' in caseTypeData) ? caseTypeData?.data : []
  const assignmentTableData = !('error' in assignmentData) ? assignmentData?.data : []

  // Bind API response to stats array
  const stats = [
    { icon: '/images/pending.svg', title: 'Pending Cases', value: cards.pending },
    { icon: '/images/progress.svg', title: 'Cases In Progress', value: cards.inProgress },
    { icon: '/images/solvedCases.svg', title: 'Solved Cases', value: cards.solved },
    { icon: '/images/newCases.svg', title: 'New Cases', value: cards.new }
    // { icon: <QuotationValue width={36} height={36} />, title: 'Overdue Cases', value: cards.overdue },
    // { icon: <QuotationValue width={36} height={36} />, title: 'Total Cases', value: cards.totalCases }
  ]

  return (
    <Grid container spacing={6} alignItems='stretch'>
      {/* === Stats Cards === */}
      <Grid item xs={24} md={24} sx={{ display: 'flex' }}>
        <Grid container spacing={6} sx={{ flex: 1, alignContent: 'flex-start' }}>
          {stats?.map((item, index) => (
            <Grid item xs={6} md={3} key={index}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  p: 4,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  height: '100%'
                }}
              >
                <Image src={item.icon} alt={item.icon} height={48} width={48} />
                <div>
                  <p style={{ margin: 0 }}>{item.title}</p>
                  <p style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>{item.value}</p>
                </div>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Grid>
      {/* === Bar Chart Card === */}
      <Grid item xs={12} md={6} sx={{ display: 'flex' }}>
        <Card
          variant='outlined'
          sx={{
            borderRadius: 2,
            flex: 1,
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <CardHeader
            title='Case Distribution by District'
            titleTypographyProps={{
              fontSize: '1rem',
              fontWeight: '600',
              color: COLORS.black
            }}
            // action={<OptionMenu options={['Last Week', 'Last Month', 'Last Year']} />}
            sx={{ pb: 2, pt: 3 }}
          />
          <Divider sx={{ mb: 2 }} />
          <CardContent
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              p: 0
            }}
          >
            <DashboardBarChart data={caseDistribution} districts={districts} />
          </CardContent>
        </Card>
      </Grid>
      {/* === station list === */}
      <Grid item xs={12} md={6} sx={{ display: 'flex' }}>
        <Card variant='outlined' sx={{ borderRadius: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
          <CardHeader
            title='M.P Police Stations List'
            titleTypographyProps={{
              fontSize: '1rem',
              color: COLORS.black,
              fontWeight: 600
            }}
            // action={<OptionMenu options={['Last Week', 'Last Month', 'Last Year']} />}
            sx={{ pb: 2, pt: 3 }}
          />
          <Divider sx={{ mb: 2 }} />
          <CardContent sx={{ p: 0, flex: 1, maxHeight: '50vh', overflowY: 'scroll' }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                px: 3,
                py: 2
              }}
            >
              {/* Station Name */}
              <Typography variant='body1' sx={{ fontWeight: 600 }}>
                Station Name
              </Typography>

              {/* Case Count */}
              <Typography variant='body1' sx={{ fontWeight: 600 }}>
                cases
              </Typography>
            </Box>
            <Divider />
            {stationData?.map((station, index) => (
              <Box key={index}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    px: 3,
                    py: 2
                  }}
                >
                  {/* Station Name */}
                  <Typography variant='body1' sx={{ fontWeight: 600 }} color='#282828'>
                    {station.stationName}
                  </Typography>

                  {/* Case Count */}
                  <Typography variant='body1' color='#282828'>
                    {station.totalCases}
                  </Typography>
                </Box>

                {/* Divider except last */}
                {index < stationData.length - 1 && <Divider />}
              </Box>
            ))}
          </CardContent>
        </Card>
      </Grid>
      {/* --- Sales Trend (Line Chart) --- */}
      <Grid item xs={12} md={6} sx={{ display: 'flex' }}>
        <Card
          variant='outlined'
          sx={{
            borderRadius: 2,
            flex: 1,
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <CardHeader
            title='Trends (New vs Closed) - Last 7 Days'
            titleTypographyProps={{
              fontSize: '1rem',
              color: COLORS.black,
              fontWeight: 600
            }}
            sx={{ pb: 2, pt: 3 }}
            // action={<OptionMenu options={['Last Week', 'Last Month', 'Last Year']} />}
          />
          <Divider sx={{ mb: 2 }} />

          {/* ✅ Dynamic height fix */}
          <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 0 }}>
            <div style={{ flex: 1, minHeight: 350 }}>
              <ResponsiveContainer width='100%' height='100%'>
                <LineChart data={trendsDataWithDay} margin={{ top: 20, right: 20, left: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray='3 3' horizontal={false} />

                  <XAxis dataKey='day' tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type='monotone'
                    dataKey='newCases'
                    name='New Cases'
                    stroke='#003DBF'
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type='monotone'
                    dataKey='closedCases'
                    name='Cases Resolved'
                    stroke='#00BF06'
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </Grid>
      {/* --- Horizontal Bar Chart --- */}
      <Grid item xs={12} md={6} sx={{ display: 'flex' }}>
        <CaseTypeTrends data={caseTypeTrendsData} />
      </Grid>
      <Grid item xs={24}>
        <Assignment data={assignmentTableData} />
      </Grid>
    </Grid>
  )
}

'use client'

import { useCallback, useEffect, useState } from 'react'

import { Inter } from 'next/font/google'

import { MenuItem, CircularProgress, TextField, Grid, Button } from '@mui/material'

import axios from 'axios'

import { Phone, Mail } from 'lucide-react'

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter'
})

interface DashboardContentProps {
  ansh: string
}

interface DistrictItem {
  id: number
  districtCode: string
  districtName: string
  createdOn: string
}

interface StatsData {
  pending: number
  inProgress: number
  solved: number
  new: number
}

interface OverviewData {
  station_name: string
  district: string
  total_cases: number
  station_incharge_count: number
  closed_cases: number
  contact?: {
    name: string
    email: string
    mobile: string
    profile_url: string
  } | null
}

interface ActivityItem {
  firNumber: string
  message: string
  createdAt: string
}

interface ChartItem {
  type: string
  count: number
}

interface CaseOverviewResponse {
  chartData: ChartItem[]
}

const formatDateTime = (dateString: string) => {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata'
    }).format(date)
  } catch {
    return dateString
  }
}


export default function DashboardContent({ ansh }: DashboardContentProps) {
  const [district, setDistrict] = useState('')

  const [districtList, setDistrictList] = useState<DistrictItem[]>([])

  const [isDistrictsLoading, setIsDistrictsLoading] = useState(false)

  const [stations, setStations] = useState<any[]>([])

  const [policeStation, setPoliceStation] = useState('')

  const [loading, setLoading] = useState(false)

  const [stats, setStats] = useState<StatsData>({
    pending: 0,
    inProgress: 0,
    solved: 0,
    new: 0
  })

  const [overview, setOverview] = useState<OverviewData | null>(null)

  const [activities, setActivities] = useState<ActivityItem[]>([])

  const [caseTypeOverview, setCaseTypeOverview] = useState<CaseOverviewResponse | null>(null)

  const [error, setError] = useState<string | null>(null)

  const API_URL = process.env.NEXT_PUBLIC_BASE_URL

  const isFilterSelected = !!district && !!policeStation

  const handleReset = () => {
    setDistrict('')
    setPoliceStation('')
    setStations([])
  }

  const handleDistrictChange = (value: string) => {
    setDistrict(value)
    setPoliceStation('')
  }

  useEffect(() => {
    if (!ansh) return

    const fetchAllDistricts = async () => {
      setIsDistrictsLoading(true)
      try {
        const res = await fetch(`${API_URL}/admin/all-district`, {
          headers: { Authorization: `Bearer ${ansh}` }
        })
        const result = await res.json()
        if (res.ok && result.status === 200) {
          setDistrictList(result.data || [])
        } else {
          console.error('Failed to fetch district list:', result)
        }
      } catch (err) {
        console.error('Error fetching district list:', err)
      } finally {
        setIsDistrictsLoading(false)
      }
    }
    fetchAllDistricts()
  }, [ansh, API_URL])

  const fetchStationsByDistrict = useCallback(
    async (dist: string) => {
      if (!dist) return
      setStations([])
      try {
        const res = await fetch(`${API_URL}/admin/stations-by-district?district=${dist}`, {
          headers: { Authorization: `Bearer ${ansh}` }
        })
        const result = await res.json()
        if (res.ok && result.status === 200) {
          setStations(result.data || [])
        }
      } catch (err) {
        console.error('Error fetching stations:', err)
      }
    },
    [ansh, API_URL]
  )

  useEffect(() => {
    if (district) {
      fetchStationsByDistrict(district)
    } else {
      setStations([])
    }
  }, [district, fetchStationsByDistrict])

  useEffect(() => {
    if (!API_URL || !ansh || !isFilterSelected) {
      setStats({ pending: 0, inProgress: 0, solved: 0, new: 0 })
      setOverview(null)
      setActivities([])
      setCaseTypeOverview(null)
      setError(null)
      return
    }

    async function fetchAllDashboardData() {
      setLoading(true)
      setError(null)

      const commonHeaders = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ansh}`
      }

      const queryParams = new URLSearchParams({
        station_id: policeStation,
        district_name: district
      }).toString()

      const queryParams1 = new URLSearchParams({
        stationId: policeStation,
        district_name: district
      }).toString()

      try {
        const [summaryRes, overviewRes, activityRes, caseTypeOverviewRes] = await Promise.allSettled([
          fetch(`${API_URL}/dashboard/summary?${queryParams1}`, {
            headers: commonHeaders
          }),
          fetch(`${API_URL}/dashboard/get-station-overview?${queryParams}`, {
            headers: commonHeaders
          }),
          fetch(`${API_URL}/dashboard/get-recent-activity?${queryParams}`, {
            headers: commonHeaders
          }),
          axios.get(`${API_URL}/dashboard/get-case-type-overview?${queryParams}`, {
            headers: commonHeaders
          })
        ])

        // 1. Stats Summary
        if (summaryRes.status === 'fulfilled' && summaryRes.value.ok) {
          const data = await summaryRes.value.json()
          if (data?.status === 200 && data?.message === 'success') {
            setStats(data.data)
          } else {
            setStats({ pending: 0, inProgress: 0, solved: 0, new: 0 })
          }
        }

        // 2. Police Station Overview
        if (overviewRes.status === 'fulfilled' && overviewRes.value.ok) {
          const overviewData = await overviewRes.value.json()
          if (overviewData?.status === 200) {
            setOverview(overviewData.data)
          } else setOverview(null)
        }

        // 3. Recent Activity
        if (activityRes.status === 'fulfilled' && activityRes.value.ok) {
          const activityData = await activityRes.value.json()
          if (activityData?.status === 200) {
            setActivities(activityData.data || [])
          }
        }

        // 4. Case Type Overview
        if (caseTypeOverviewRes.status === 'fulfilled') {
          const response = caseTypeOverviewRes.value
          if (response.data?.status === 200 && response.data?.message === 'success') {
            setCaseTypeOverview(response.data.data)
          } else {
            setCaseTypeOverview(null)
          }
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
        setError('Failed to fetch dashboard data.')
      } finally {
        setLoading(false)
      }
    }

    fetchAllDashboardData()
  }, [ansh, API_URL, district, policeStation, isFilterSelected])

  const districtMap: { [key: string]: string } = Object.fromEntries(
    districtList.map(d => [d.districtCode, d.districtName])
  )

  const getDistrictName = (code: string | undefined | null) => {
    if (!code) return 'N/A'
    return districtMap[code] || code
  }

  const cardData = [
    { title: 'Pending Cases', value: stats.pending, icon: '/images/pending.svg' },
    { title: 'Cases In Progress', value: stats.inProgress, icon: '/images/progress.svg' },
    { title: 'Solved Cases', value: stats.solved, icon: '/images/solvedCases.svg' },
    { title: 'New Cases', value: stats.new, icon: '/images/newCases.svg' }
  ]

  const mid = Math.ceil((caseTypeOverview?.chartData?.length || 0) / 2)
  const leftColumn = caseTypeOverview?.chartData?.slice(0, mid) || []
  const rightColumn = caseTypeOverview?.chartData?.slice(mid) || []

  return (
    <div className={`space-y-2 my-2 ${inter.variable}`}>
      <div className='grid md:grid-cols-4 sm:grid-cols-2 grid-cols-1 gap-4 mt-2'>
        <TextField
          select
          fullWidth
          size='small'
          label={isDistrictsLoading ? 'Loading Districts...' : 'Select District'}
          value={district}
          className='font-inter'
          onChange={e => handleDistrictChange(e.target.value)}
          disabled={isDistrictsLoading}
        >
          {isDistrictsLoading ? (
            <MenuItem value='' disabled>
              <CircularProgress size={20} style={{ marginRight: 8 }} /> Loading...
            </MenuItem>
          ) : (
            <MenuItem value=''>Select District</MenuItem>
          )}
          {districtList.map(d => (
            <MenuItem key={d.districtCode} value={d.districtCode}>
              {d.districtName}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          fullWidth
          size='small'
          label='Select Station'
          value={policeStation}
          className='font-inter'
          onChange={e => setPoliceStation(e.target.value)}
          disabled={!district || stations.length === 0}
        >
          <MenuItem value='' className='font-inter'>
            Select Station
          </MenuItem>
          {stations.map((st: { stationId: string; stationName: string }) => (
            <MenuItem key={st.stationId} value={st.stationId}>
              {st.stationName}
            </MenuItem>
          ))}
        </TextField>

        <div className='col-span-1 flex items-center h-full font-inter'>
          <Button
            onClick={handleReset}
            fullWidth
            variant='contained'
            size='small'
            style={{
              backgroundColor: '#232F6F',
              color: 'white',
              minHeight: '40px'
            }}
            className='hover:bg-[#1B245A] transition-all text-sm font-medium w-32'
          >
            Reset Filters
          </Button>
        </div>
      </div>
      <hr className='my-4' />

      {/* No data found */}
      {!isFilterSelected ? (
        <div className='flex justify-center items-center mt-5 min-h-[200px]'>
          <div className='text-center'>
            <h3 className='text-lg font-bold text-[#2D3742] font-inter'>No data found.</h3>
            <p className='text-sm font-normal text-[#6B7785] font-inter'>Please select a District and Station first</p>
          </div>
        </div>
      ) : loading ? (
        <div className='flex justify-center mt-10 py-10'>
          <CircularProgress />
        </div>
      ) : error ? (
        <div className='flex justify-center mt-10 py-10'>
          <p className='text-lg text-red-500'>{error}</p>
        </div>
      ) : (
        <div className='space-y-4'>
          {/* Stats Cards */}
          <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
            {cardData.map((item, idx) => (
              <div
                key={idx}
                className='flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition'
              >
                <div className='h-12 w-12 flex items-center justify-center'>
                  <img src={item.icon} alt={item.title} className='h-12 w-12' />
                </div>
                <div>
                  <h3 className='text-gray-500 text-sm font-medium font-inter'>{item.title}</h3>
                  <p className='text-2xl font-semibold text-gray-800 font-inter'>{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          <Grid container spacing={4}>
            {/* Police Station OverView */}
            <Grid item xs={12} md={6}>
              <div className='bg-white rounded-xl border border-[#EDEDF5] flex flex-col h-full font-inter'>
                <h2 className='font-medium text-base text-[#232F6F] ml-4 mt-4'>Police Station Overview</h2>
                <div className='flex items-center gap-3 mt-2 border-t border-[#EDEDF5]'>
                  <div className='ml-4 mt-2 rounded-full border-[#0793FD] border'>
                    <img src={'/images/MPLOGO.svg'} alt='Station Logo' className='h-10 w-12 rounded-full' />
                  </div>
                  <div className='mt-2'>
                    <h3 className='text-base font-semibold text-[#232F6F]'>{overview?.station_name || 'N/A'}</h3>
                    <p className='text-sm text-gray-500 capitalize'>{getDistrictName(overview?.district)}</p>
                  </div>
                </div>
                <div className='flex justify-between items-center text-left py-4 px-4'>
                  <div>
                    <p className='text-[#7C8199] text-sm'>Total Cases</p>
                    <p className='text-xl font-semibold text-[#1D1D1D]'>{overview?.total_cases ?? 0}</p>
                  </div>
                  <div>
                    <p className='text-[#7C8199] text-sm'>Station In-Charge</p>
                    <p className='text-xl font-semibold text-[#1D1D1D]'>{overview?.station_incharge_count ?? 0}</p>
                  </div>
                  <div>
                    <p className='text-[#7C8199] text-sm'>Closed Cases</p>
                    <p className='text-xl font-semibold text-[#1D1D1D]'>{overview?.closed_cases ?? 0}</p>
                  </div>
                </div>
                <div className='mt-4 mx-4 space-y-2 mb-4'>
                  <p className='text-[#7C8199] text-sm mb-1'>Contact Details</p>
                  <div className='flex items-center gap-2'>
                    <Phone size={16} className='text-[#040037] text-base' />
                    <a href={`tel:${overview?.contact?.mobile || ''}`} className='text-[#0088ff]'>
                      {overview?.contact?.mobile || 'N/A'}
                    </a>
                  </div>
                  <div className='flex items-center gap-2 mt-1'>
                    <Mail size={16} className='text-[#040037]' />
                    <span className='text-[#0088ff]'>{overview?.contact?.email || 'Not Available'}</span>
                  </div>
                </div>
              </div>
            </Grid>
            {/* Recent Activity */}
            <Grid item xs={12} md={6}>
              <div className='bg-white rounded-xl border border-[#EDEDF5] h-full font-inter'>
                <h2 className='text-base font-medium text-[#232F6F] mb-2 ml-4 mt-4'>Recent Activity</h2>
                <div className='space-y-4 overflow-y-auto max-h-[250px] border-t border-[#EDEDF5] p-4 mb-2'>
                  {activities.length > 0 ? (
                    activities.map((item, idx) => (
                      <div key={idx} className='text-[#232F6F] text-sm'>
                        <span className='font-medium text-[#232F6F] text-sm'>{item.firNumber}</span> {item.message}{' '}
                        <span className='font-normal text-sm text-[#232F6F]'>
                          {' '}
                          at
                          {''} {formatDateTime(item.createdAt)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className='text-[#7C8199] text-sm text-center font-normal'>No recent activity available.</p>
                  )}
                </div>
              </div>
            </Grid>
          </Grid>
          {/* Case-Type Overview */}
          <div className='rounded-xl border border-[#EDEDF5] bg-white font-inter'>
            <h2 className='text-base font-medium text-[#232F6F] mb-3 mt-3 ml-4'>Case Type Overview</h2>
            {!caseTypeOverview || leftColumn.length === 0 ? (
              <p className='text-center text-[#7C8199] text-sm py-4 border-t border-[#EDEDF5]'>
                No case type data found for this station.
              </p>
            ) : (
              <div className='flex flex-col sm:flex-row border-t border-[#EDEDF5]'>
                <div className='flex-1 sm:pr-6 my-2'>
                  {leftColumn.map((item, index) => (
                    <div key={index} className='flex justify-between text-sm font-normal text-[#232F6F] ml-4 pr-4'>
                      <span>{item.type} -</span>
                      <span className='text-sm font-medium text-[#232F6F] py-1'>
                        {item.count.toString().padStart(2, '0')}
                      </span>
                    </div>
                  ))}
                </div>
                <div className='hidden sm:block w-px bg-[#EDEDF5]'></div>
                <div className='flex-1 sm:pl-6 my-2'>
                  {rightColumn.map((item, index) => (
                    <div key={index} className='flex justify-between text-sm font-normal text-[#232F6F] mr-4 pl-4'>
                      <span>{item.type} -</span>
                      <span className='text-sm font-medium text-[#232F6F] py-1'>
                        {item.count.toString().padStart(2, '0')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { CircularProgress, Grid } from '@mui/material'
import { Phone, Mail } from 'lucide-react'

interface OverviewData {
  station_name: string
  district: string
  total_cases: number
  station_incharge_count: number
  closed_cases: number
  contact?: string | null
}

interface ActivityItem {
  firNumber: string
  message: string
  createdAt: string
}

interface PoliceStationProps {
  ansh: string
}

export default function PoliceStationOverview({ ansh }: PoliceStationProps) {
  const [overview, setOverview] = useState<OverviewData | null>(null)
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)

  const API_URL = process.env.NEXT_PUBLIC_BASE_URL

  useEffect(() => {
    if (!API_URL) return

    async function fetchData() {
      try {
        setLoading(true)

        const [overviewRes, activityRes] = await Promise.all([
          fetch(`${API_URL}/dashboard/station-overview`, {
            headers: { Authorization: `Bearer ${ansh}` },
          }),
          fetch(`${API_URL}/dashboard/recent-activity`, {
            headers: { Authorization: `Bearer ${ansh}` },
          }),
        ])

        const overviewData = await overviewRes.json()
        const activityData = await activityRes.json()

        if (overviewData?.status === 200) setOverview(overviewData.data)
        if (activityData?.status === 200) setActivities(activityData.data)
      } catch (err) {
        console.error('❌ Error fetching dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [API_URL, ansh])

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
        timeZone: 'Asia/Kolkata',
      }).format(date)
    } catch {
      return dateString
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <CircularProgress />
      </div>
    )
  }

  return (
    <Grid container spacing={6} mt={2}>
      <Grid item xs={12} md={6}>
        <div className="bg-white rounded-xl border border-[#EDEDF5] flex flex-col h-full">
          <h2 className="font-medium text-base text-[#232F6F] ml-4 mt-4">Police Station Overview</h2>

          <div className="flex items-center gap-3 mt-2 border-t border-[#EDEDF5]">
            <div className="ml-4 mt-2 rounded-full border-[#0793FD] border">
              <img src={'/images/MPLOGO.svg'} alt="Station Logo" className="h-10 w-12 rounded-full" />
            </div>
            <div className="mt-2">
              <h3 className="text-base font-semibold text-[#232F6F]">{overview?.station_name}</h3>
              <p className="text-sm text-gray-500 capitalize">{overview?.district}</p>
            </div>
          </div>

          <div className="flex justify-between items-center text-center py-4 px-4">
            <div>
              <p className="text-[#7C8199] text-sm">Total Cases</p>
              <p className="text-xl font-semibold text-[#1D1D1D]">{overview?.total_cases ?? 0}</p>
            </div>
            <div>
              <p className="text-[#7C8199] text-sm">Station In-Charge</p>
              <p className="text-xl font-semibold text-[#1D1D1D]">{overview?.station_incharge_count ?? 0}</p>
            </div>
            <div>
              <p className="text-[#7C8199] text-sm">Closed Cases</p>
              <p className="text-xl font-semibold text-[#1D1D1D]">{overview?.closed_cases ?? 0}</p>
            </div>
          </div>

          <div className="mt-2 mx-4 space-y-2 mb-4">
            <p className="text-[#7C8199] text-sm mb-1">Contact Details</p>
            <div className="flex items-center gap-2">
              <Phone size={16} className="text-[#040037] text-base" />
              <a href={`tel:${overview?.contact || ''}`} className="text-[#0088ff]">
                {overview?.contact || 'N/A'}
              </a>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Mail size={16} className="text-[#040037]" />
              <span className="text-[#0088ff]">Not Available</span>
            </div>
          </div>
        </div>
      </Grid>

      {/* 🔹 Recent Activity */}
      <Grid item xs={12} md={6}>
        <div className="bg-white rounded-xl border border-gray-200 h-full">
          <h2 className="text-base font-medium text-[#232F6F] mb-2 ml-4 mt-4">Recent Activity</h2>
          <div className="space-y-2 mt-1 overflow-y-auto max-h-[250px] border-t border-[#EDEDF5] p-4">
            {activities.length > 0 ? (
              activities.map((item, idx) => (
                <div key={idx} className="leading-snug text-[#232F6F] text-xs">
                  <span className="font-medium text-[#232F6F] text-sm">{item.firNumber}</span>{' '}
                  {item.message}{' '}
                  <span className="font-medium text-xs text-[#7C8199]">(
                    {formatDateTime(item.createdAt)})
                  </span>
                </div>
              ))
            ) : (
              <p className="text-[#7C8199] text-sm">No recent activity available.</p>
            )}
          </div>
        </div>
      </Grid>
    </Grid>
  )
}

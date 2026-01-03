'use client'

import { useCallback, useEffect, useState } from 'react'
import { MenuItem, CircularProgress, TextField } from '@mui/material'
import { Inter } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
})

interface StatsCardsProps {
  ansh: string
  selectedDistrict?: string
  selectedStation?: string
  onDistrictChange?: string
}

const mpDistricts = [
  { value: 'agr', label: 'Agar Malwa' },
  { value: 'alr', label: 'Alirajpur' },
  { value: 'anp', label: 'Anuppur' },
  { value: 'ask', label: 'Ashoknagar' },
  { value: 'blg', label: 'Balaghat' },
  { value: 'brw', label: 'Barwani' },
  { value: 'btl', label: 'Betul' },
  { value: 'bhd', label: 'Bhind' },
  { value: 'bpl', label: 'Bhopal' },
  { value: 'brh', label: 'Burhanpur' },
  { value: 'chp', label: 'Chhatarpur' },
  { value: 'chd', label: 'Chhindwara' },
  { value: 'dmh', label: 'Damoh' },
  { value: 'dta', label: 'Datia' },
  { value: 'dws', label: 'Dewas' },
  { value: 'dhr', label: 'Dhar' },
  { value: 'dnd', label: 'Dindori' },
  { value: 'gna', label: 'Guna' },
  { value: 'gwl', label: 'Gwalior' },
  { value: 'hrd', label: 'Harda' },
  { value: 'nrp', label: 'Narmadapuram' },
  { value: 'ind', label: 'Indore' },
  { value: 'jbp', label: 'Jabalpur' },
  { value: 'jhb', label: 'Jhabua' },
  { value: 'ktn', label: 'Katni' },
  { value: 'khw', label: 'Khandwa' },
  { value: 'khg', label: 'Khargone' },
  { value: 'mnd', label: 'Mandla' },
  { value: 'mns', label: 'Mandsaur' },
  { value: 'mrn', label: 'Morena' },
  { value: 'nsp', label: 'Narsinghpur' },
  { value: 'nmc', label: 'Neemuch' },
  { value: 'pna', label: 'Panna' },
  { value: 'rsn', label: 'Raisen' },
  { value: 'rgh', label: 'Rajgarh' },
  { value: 'rtl', label: 'Ratlam' },
  { value: 'rwa', label: 'Rewa' },
  { value: 'sgr', label: 'Sagar' },
  { value: 'stn', label: 'Satna' },
  { value: 'shr', label: 'Sehore' },
  { value: 'sni', label: 'Seoni' },
  { value: 'shd', label: 'Shahdol' },
  { value: 'sjp', label: 'Shajapur' },
  { value: 'spu', label: 'Sheopur' },
  { value: 'svi', label: 'Shivpuri' },
  { value: 'sdh', label: 'Sidhi' },
  { value: 'sgi', label: 'Singrauli' },
  { value: 'tkg', label: 'Tikamgarh' },
  { value: 'ujn', label: 'Ujjain' },
  { value: 'umr', label: 'Umaria' },
  { value: 'vds', label: 'Vidisha' },
]

export default function StatsCards({ ansh }: StatsCardsProps) {

  const [district, setDistrict] = useState('')

  const [stations, setStations] = useState<any[]>([])

  const [policeStation, setPoliceStation] = useState('')

  const [loading, setLoading] = useState(false)

  const [stats, setStats] = useState({
    pending: 0,
    inProgress: 0,
    solved: 0,
    new: 0,
  })

  const API_URL = process.env.NEXT_PUBLIC_BASE_URL

  const fetchStationsByDistrict = useCallback(
    async (dist: string) => {
      if (!dist)

        return
      setLoading(true)
      try {
        const res = await fetch(`${API_URL}/admin/stations-by-district?district=${dist}`, {
          headers: { Authorization: `Bearer ${ansh}` },
        })
        const result = await res.json()
        if (res.ok && result.status === 200) {
          setStations(result.data || [])
        } else {
          setStations([])
        }
      } catch (err) {
        console.error('Error fetching stations:', err)
        setStations([])
      } finally {
        setLoading(false)
      }
    },
    [API_URL, ansh]
  )

  useEffect(() => {
    if (district) {
      fetchStationsByDistrict(district)
      setPoliceStation('')
    } else {
      setStations([])
    }
  }, [district, fetchStationsByDistrict])

  useEffect(() => {
    if (!API_URL || !ansh)

      return

    async function fetchSummary() {
      try {
        setLoading(true)

        let url = `${API_URL}/dashboard/summary`
        const params = new URLSearchParams()

        if (district) params.append('district', district)
        if (policeStation) params.append('stationId', policeStation)

        if (params.toString()) {
          url += `?${params.toString()}`
        }

        const res = await fetch(url, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${ansh}`,
          },
        })

        const data = await res.json()
        if (res.ok && data?.status === 200 && data?.message === 'success') {
          setStats(data.data)
        } else {
          setStats({ pending: 0, inProgress: 0, solved: 0, new: 0 })
        }
      } catch (err) {
        console.error('Error fetching summary:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchSummary()
  }, [API_URL, ansh, district, policeStation])

  const cardData = [
    { title: 'Pending Cases', value: stats.pending, icon: '/images/pending.svg' },
    { title: 'Cases In Progress', value: stats.inProgress, icon: '/images/progress.svg' },
    { title: 'Solved Cases', value: stats.solved, icon: '/images/solvedCases.svg' },
    { title: 'New Cases', value: stats.new, icon: '/images/newCases.svg' },
  ]

  return (
    <div className={`space-y-6 ${inter.variable}`}>
      {/* 🔹 Filters */}
      <div className='grid md:grid-cols-4 sm:grid-cols-2 grid-cols-1 gap-4'>
        <TextField
          select
          fullWidth
          size='small'
          label='Select District'
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
        >
          <MenuItem value=''>All Districts</MenuItem>
          {mpDistricts.map((d) => (
            <MenuItem key={d.value} value={d.value}>
              {d.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          fullWidth
          size='small'
          label='Select Station'
          value={policeStation}
          onChange={(e) => setPoliceStation(e.target.value)}
          disabled={!district || stations.length === 0}
        >
          <MenuItem value=''>All Stations</MenuItem>
          {stations.map((st) => (
            <MenuItem key={st.stationId} value={st.stationId}>
              {st.stationName}
            </MenuItem>
          ))}
        </TextField>
      </div>

      {/* 🔹 Stats Cards */}
      {loading ? (
        <div className='flex justify-center mt-10'>
          <CircularProgress />
        </div>
      ) : (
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
                <h3 className='text-gray-500 text-sm font-medium'>{item.title}</h3>
                <p className='text-2xl font-semibold text-gray-800'>{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

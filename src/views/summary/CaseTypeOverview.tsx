'use client'

import { useEffect, useState } from 'react'

import axios from 'axios'

import { CircularProgress } from '@mui/material'

interface ChartItem {
  type: string
  count: number
}

interface CaseOverviewResponse {
  chartData: ChartItem[]
}

interface CaseTypeOverviewProps {
  ansh: string
  selectedDistrict?: string
  selectedStation?: string
}

export default function CaseTypeOverview({ ansh }: CaseTypeOverviewProps) {
  const [data, setData] = useState<CaseOverviewResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const API_URL = process.env.NEXT_PUBLIC_BASE_URL

  useEffect(() => {
    if (!API_URL || !ansh) return

    const fetchCaseOverview = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await axios.get(`${API_URL}/dashboard/case-type-overview`, {
          headers: {
            Authorization: `Bearer ${ansh}`,
            'Content-Type': 'application/json'
          }
        })

        if (response.data?.status === 200 && response.data?.message === 'success') {
          setData(response.data.data)
        } else {
          setData(null)
          setError('No data available')
        }
      } catch (err) {
        console.error('Error fetching case type overview:', err)
        setError('Failed to fetch data')
        setData(null)
      } finally {
        setLoading(false)
      }
    }
    fetchCaseOverview()
  }, [API_URL, ansh])

  const mid = Math.ceil((data?.chartData?.length || 0) / 2)
  const leftColumn = data?.chartData?.slice(0, mid) || []
  const rightColumn = data?.chartData?.slice(mid) || []

  return (
    <div className='mt-5 rounded-xl border border-[#EDEDF5] bg-white'>
      {/* Header */}
      <h2 className='text-base font-medium text-[#232F6F] mb-3 mt-3 ml-4'>Case Type Overview</h2>
      {loading ? (
        <div className='flex justify-center py-6'>
          <CircularProgress size={24} />
        </div>
      ) : error ? (
        <p className='text-center text-sm text-red-500 py-4'>{error}</p>
      ) : !data ? (
        <p className='text-center text-[#7C8199] text-sm py-4'>No data found.</p>
      ) : (
        <div className='flex flex-col sm:flex-row border-t border-[#EDEDF5]'>
          {/* Left column */}
          <div className='flex-1 sm:pr-6 my-2'>
            {leftColumn.map((item, index) => (
              <div key={index} className='flex justify-between text-sm font-normal text-[#232F6F] ml-4'>
                <span>{item.type} -</span>
                <span className='text-sm font-medium text-[#232F6F]'>{item.count.toString().padStart(2, '0')}</span>
              </div>
            ))}
          </div>
          {/* Divider */}
          <div className='hidden sm:block w-px bg-[#EDEDF5]'></div>
          {/* Right column */}
          <div className='flex-1 sm:pl-6 my-2'>
            {rightColumn.map((item, index) => (
              <div key={index} className='flex justify-between text-sm font-normal text-[#232F6F] mr-4'>
                <span>{item.type} -</span>
                {/* Time and date*/}
                <span className='text-sm font-medium text-[#232F6F]'>{item.count.toString().padStart(2, '0')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

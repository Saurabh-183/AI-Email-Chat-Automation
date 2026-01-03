'use client'

import { Box } from '@mui/material'
import React from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from '@/libs/Recharts'

type districtType = {
  value: string | number
  label: string
}

interface DashboardBarChartProps {
  data: { district: string; totalCases: number }[]
  districts: districtType[]
}

const DashboardBarChart: React.FC<DashboardBarChartProps> = ({ data, districts }) => {
  const districtMap = Object.fromEntries(districts.map((d: any) => [d.value, d.label]))

  return (
    <Box sx={{ flex: 1, minHeight: 300 }}>
      <ResponsiveContainer width='100%' height='100%'>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray='3 3' vertical />
          <XAxis dataKey='district' />
          <YAxis />
          <Tooltip
            formatter={(value, _name, props) => {
              const shortCode = props?.payload?.district
              const fullName = districtMap[shortCode] || shortCode
              return [`${value}`, `District: ${fullName}`]
            }}
            labelFormatter={() => ''}
          />
          <Bar dataKey='totalCases' fill='#07A9FF' radius={[8, 8, 0, 0]} maxBarSize={100} />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  )
}

export default DashboardBarChart

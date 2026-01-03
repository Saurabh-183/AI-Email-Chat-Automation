'use client'

import React, { useMemo, useRef } from 'react'
import { Card, CardContent, CardHeader, Divider } from '@mui/material'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from '@/libs/Recharts'
import { COLORS } from '@/utils/colors'

// 🎨 Base color palette for auto-assignment
const colorPalette = [
  '#1E3A8A', // blue
  '#38BDF8', // light blue
  '#EF4444', // red
  '#F59E0B', // amber
  '#10B981', // green
  '#8B5CF6', // violet
  '#EC4899', // pink
  '#14B8A6', // teal
  '#6366F1', // indigo
  '#F97316' // orange
]

interface CaseTypeTrendsProps {
  data: { caseType: string; total: number }[]
}

const CaseTypeTrends: React.FC<CaseTypeTrendsProps> = ({ data }) => {
  // 🧠 Persistent color map (won’t reset between renders)
  const colorMap = useRef<Record<string, string>>({})

  // 🧩 Assign consistent colors to each caseType
  const getColor = (caseType: string) => {
    if (!colorMap.current[caseType]) {
      const nextColor = colorPalette[Object.keys(colorMap.current).length % colorPalette.length]
      colorMap.current[caseType] = nextColor
    }
    return colorMap.current[caseType]
  }

  const processedData = useMemo(() => {
    const totalSum = data.reduce((sum, d) => sum + d.total, 0)
    return data.map((d, i) => ({
      ...d,
      index: i + 1,
      percentage: totalSum > 0 ? parseFloat(((d.total / totalSum) * 100).toFixed(1)) : 0
    }))
  }, [data])

  return (
    <Card variant='outlined' sx={{ borderRadius: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title='Case Type Distribution (in %)'
        titleTypographyProps={{
          fontSize: '1rem',
          color: COLORS.black,
          fontWeight: 600
        }}
        sx={{ pb: 2, pt: 3 }}
      />
      <Divider sx={{ mb: 2 }} />

      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 0 }}>
        <div style={{ flex: 1, minHeight: 350 }}>
          <ResponsiveContainer width='100%' height='100%'>
            <BarChart
              layout='vertical'
              data={processedData}
              margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
              barCategoryGap={16}
              barSize={24}
            >
              <CartesianGrid strokeDasharray='3 3' horizontal={false} />
              <XAxis
                type='number'
                domain={[0, 90]}
                ticks={[10, 20, 30, 40, 50, 60, 70, 80, 90, 100]}
                tickFormatter={v => `${v}%`}
                tick={{ fontSize: 12 }}
              />
              <YAxis type='category' dataKey='index' tick={{ fontSize: 13, fontWeight: 500 }} width={50} />
              <Tooltip
                formatter={(value, name, props) => {
                  const { caseType, total } = props.payload
                  return [`${total} cases (${value}%)`, caseType]
                }}
                labelFormatter={() => ''}
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #ddd',
                  borderRadius: 6,
                  padding: '8px 10px'
                }}
              />
              <Bar
                dataKey='percentage'
                radius={[0, 4, 4, 0]}
                label={{ position: 'right', formatter: v => `${v}%`, fill: '#333' }}
                // background={{ fill: '#F5F5F5' }}
              >
                {processedData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getColor(entry.caseType)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* ✅ Legend */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            marginTop: 6,
            marginBottom: 6
          }}
        >
          {processedData.map(item => (
            <div key={item.caseType} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 2,
                  backgroundColor: getColor(item.caseType)
                }}
              />
              <span style={{ fontSize: 13 }}>{item.caseType}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default CaseTypeTrends

import { cookies } from 'next/headers'

import { redirect } from 'next/navigation'

import SummaryPage from '../../../views/summary/SummaryPage'

import React from 'react'

function Summary() {
  const token = cookies().get('accessToken')?.value
  if (!token) {
    redirect('/login')
  }

  return (
    <div>
      <SummaryPage ansh={token!} />
    </div>
    // <div className='gap-6'>
    //   <StatsCards ansh={token!} />
    //   <PoliceStationOverview ansh={token!}  />
    //   <CaseTypeOverview ansh={token!} />
    // </div>
  )
}

export default Summary

import { cookies } from 'next/headers'

export interface DashboardSummary {
  pending: number
  inProgress: number
  solved: number
  new: number
  overdue: number
  totalCases: number
}

export interface caseDistributionType {
  district: string
  totalCases: number
}

export interface DashboardStationType {
  stationName: string
  district: string
  totalCases: number
}

export interface DashboardApiResponse {
  message: string
  data: DashboardSummary
}

export interface CaseDistributionApiResponse {
  message: string
  status: number
  data: caseDistributionType[]
}

export interface DashboardStationApiResponse {
  message: string
  data: DashboardStationType[]
}

export interface CasesTypeTrendsApiResponse {
  message: string
  status: number
  filtersUsed: { district: string; stationId: number }
  data: { caseType: string; total: number }[]
}

export interface GetCasesTrendsApiResponse {
  message: string
  status: number
  data: { date: string; newCases: number; closedCases: number }[]
}
export interface getDashboardAssignmentApiResponse {
  message: string
  status: number
  data: {
    id: number
    caseId: string
    firNo: string
    title: string
    caseType: string
    description: string
    registrationDate: string
    complainantName: string
    lastUpdated: string
    status: 'Assigned' | 'Completed' | 'Pending' | string
    district: string
    station: string
    stationName: string
    assignedOfficer: string
    dueDate: string
    priorityLevel: 'Low' | 'Medium' | 'High' | string
  }[]
}

export interface ApiError {
  error: true
  message: string
}

type ApiResult = DashboardApiResponse | ApiError
type CaseDistributionResult = CaseDistributionApiResponse | ApiError
type DashboardStationApiResult = DashboardStationApiResponse | ApiError
type CasesTypeTrendsResult = CasesTypeTrendsApiResponse | ApiError
type GetCasesTrendsResult = GetCasesTrendsApiResponse | ApiError
type getDashboardAssignmentResult = getDashboardAssignmentApiResponse | ApiError

export const dashboardApi = {
  /**
   * Securely fetch dashboard summary data (server-side only)
   */
  async getDashboardData(query?: Record<string, string>, authToken?: string): Promise<ApiResult> {
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) {
        return { error: true, message: 'Missing authentication token' }
      }

      const params = query ? `?${new URLSearchParams(query).toString()}` : ''
      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/summary${params}`

      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        cache: 'no-store'
      })

      if (!res.ok) {
        const text = await res.text()
        return { error: true, message: `Failed to fetch dashboard data (${res.status}): ${text}` }
      }

      const data = (await res.json()) as DashboardApiResponse
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error('Dashboard API Error:', message)
      return { error: true, message }
    }
  },
  async getCasesDistribution(query?: Record<string, string>, authToken?: string): Promise<CaseDistributionResult> {
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) {
        return { error: true, message: 'Missing authentication token' }
      }

      const params = query ? `?${new URLSearchParams(query).toString()}` : ''
      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/district${params}`

      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        cache: 'no-store'
      })

      if (!res.ok) {
        const text = await res.text()
        return { error: true, message: `Failed to fetch dashboard data (${res.status}): ${text}` }
      }

      const data = (await res.json()) as CaseDistributionApiResponse
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error('Dashboard API Error:', message)
      return { error: true, message }
    }
  },
  async getDashboardStation(query?: Record<string, string>, authToken?: string): Promise<DashboardStationApiResult> {
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) {
        return { error: true, message: 'Missing authentication token' }
      }

      const params = query ? `?${new URLSearchParams(query).toString()}` : ''
      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/stations${params}`

      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        cache: 'no-store'
      })
      if (!res.ok) {
        const text = await res.text()
        return { error: true, message: `Failed to fetch dashboard data (${res.status}): ${text}` }
      }
      const data = (await res.json()) as DashboardStationApiResponse
      return data
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error'
      console.error('Dashboard station API Error:', message)
      return { error: true, message }
    }
  },
  async getCasesTrends(query?: Record<string, string>, authToken?: string): Promise<GetCasesTrendsResult> {
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) {
        return { error: true, message: 'Missing authentication token' }
      }

      const params = query ? `?${new URLSearchParams(query).toString()}` : ''
      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/trends${params}`

      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        cache: 'no-store'
      })
      if (!res.ok) {
        const text = await res.text()
        return { error: true, message: `Failed to fetch dashboard trends data (${res.status}): ${text}` }
      }
      const data = (await res.json()) as GetCasesTrendsApiResponse
      return data
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error'
      console.error('Dashboard trends API Error:', message)
      return { error: true, message }
    }
  },
  async getCasesTypeTrends(query?: Record<string, string>, authToken?: string): Promise<CasesTypeTrendsResult> {
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) {
        return { error: true, message: 'Missing authentication token' }
      }

      const params = query ? `?${new URLSearchParams(query).toString()}` : ''
      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/case-type-distribution${params}`

      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        cache: 'no-store'
      })
      if (!res.ok) {
        const text = await res.text()
        return { error: true, message: `Failed to fetch dashboard trends data (${res.status}): ${text}` }
      }
      const data = (await res.json()) as CasesTypeTrendsApiResponse
      return data
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error'
      console.error('Dashboard trends API Error:', message)
      return { error: true, message }
    }
  },
  async getDashboardAssignment(
    query?: Record<string, string>,
    authToken?: string
  ): Promise<getDashboardAssignmentResult> {
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) {
        return { error: true, message: 'Missing authentication token' }
      }

      const params = query ? `?${new URLSearchParams(query).toString()}` : ''
      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/admin/dashboard-all-cases-for-asign${params}`

      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        cache: 'no-store'
      })
      if (!res.ok) {
        const text = await res.text()
        return { error: true, message: `Failed to fetch dashboard trends data (${res.status}): ${text}` }
      }
      const data = (await res.json()) as getDashboardAssignmentApiResponse
      return data
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error'
      console.error('Dashboard trends API Error:', message)
      return { error: true, message }
    }
  }
}

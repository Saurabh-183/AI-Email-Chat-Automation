import { cookies } from 'next/headers'

export const stationApi = {
  /**
   * Get All stations
   */
  async getAllStation(authToken?: string): Promise<any> {
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) {
        return { error: true, message: 'Missing authentication token' }
      }

      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/admin/all-stations`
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

      const data = await res.json()
      return data
    } catch (error) {
      console.error('Error fetching all stations:', error)
      return { error: true, message: 'Failed to fetch stations' }
    }
  },

  /**
   * Get a station by ID
   */
  async getStationById(id: number | string, authToken?: string): Promise<any> {
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) return { error: true, message: 'Missing authentication token' }

      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/admin/station-by-id?id=${id}`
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
        return { error: true, message: `Failed to fetch station (${res.status}): ${text}` }
      }

      const data = await res.json()
      return data
    } catch (error) {
      console.error('Error fetching station by ID:', error)
      return { error: true, message: 'Failed to fetch station' }
    }
  },

  /**
   * Create a station
   */
  async createStation(payload: Record<string, any>, authToken?: string): Promise<any> {
    const token = authToken || (typeof window === 'undefined' ? cookies().get('accessToken')?.value : undefined)

    if (!token) {
      return { error: true, message: 'Missing authentication token' }
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/admin/add-station`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      // Parse safely — even on error
      const contentType = res.headers.get('content-type')
      const responseData = contentType?.includes('application/json') ? await res.json() : await res.text()

      if (!res.ok) {
        return {
          error: true,
          status: res.status,
          message: typeof responseData === 'object' ? responseData.message || 'Failed to create station' : responseData
        }
      }

      return {
        error: false,
        data: responseData,
        message: 'Station created successfully'
      }
    } catch (error: any) {
      console.error('Error creating station:', error)
      return { error: true, message: error?.message || 'Unexpected error while creating station' }
    }
  },

  /**
   * Update a station
   */
  async updateStation(id: number | string, payload: Record<string, any>, authToken?: string): Promise<any> {
    console.log('payload: ', payload)
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) return { error: true, message: 'Missing authentication token' }

      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/admin/update-station?id=${id}`
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        const text = await res.text()
        return { error: true, message: `Failed to update station (${res.status}): ${text}` }
      }

      const data = await res.json()
      return { data, message: 'Station updated successfully' }
    } catch (error) {
      console.error('Error updating station:', error)
      return { error: true, message: 'Failed to update station' }
    }
  },

  /**
   * Delete a station by ID
   */
  async deleteStation(id: number | string, authToken?: string): Promise<any> {
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) return { error: true, message: 'Missing authentication token' }

      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/admin/delete-station?id=${id}`
      const res = await fetch(url, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!res.ok) {
        const text = await res.text()
        return { error: true, message: `Failed to delete station (${res.status}): ${text}` }
      }

      const data = await res.json()
      return { data, message: 'Station deleted successfully' }
    } catch (error) {
      console.error('Error deleting station:', error)
      return { error: true, message: 'Failed to delete station' }
    }
  }
}

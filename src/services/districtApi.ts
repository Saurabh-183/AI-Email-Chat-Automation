export const districtApi = {
  async getDistricts() {
    try {
      const res = await fetch(`/api/districts`, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!res.ok) {
        const errorText = await res.text()
        throw new Error(`Failed to load districts: ${res.status} ${errorText}`)
      }

      return res.json()
    } catch (error: any) {
      console.error('District API Error:', error)
      throw error
    }
  }
}

import { dashboardApi } from './dashboarApi'
import { districtApi } from './districtApi'
import { roleApi } from './roleApi'
import { stationApi } from './stationApi'
import { userApi } from './userApi'

export const api = {
  dashboard: dashboardApi,
  station: stationApi,
  user: userApi,
  role: roleApi,
  district: districtApi
}

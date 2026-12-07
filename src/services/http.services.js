export const BASEURL = process.env.NEXT_PUBLIC_BACKEND_URL;

export const STATE_URLs = {
  allStates: `${BASEURL}/api/v1/states`,
  addNewState: `${BASEURL}/api/v1/state`,
  editState: `${BASEURL}/api/v1/state`,
  stateInfo: `${BASEURL}/api/v1/state`,
  deleteState: `${BASEURL}/api/v1/state`,
};
export const CITY_URLs = {
  allCities: `${BASEURL}/api/v1/cities`,
  addNewCity: `${BASEURL}/api/v1/city`,
  editCity: `${BASEURL}/api/v1/city`,
  cityInfo: `${BASEURL}/api/v1/city`,
  deleteCity: `${BASEURL}/api/v1/city`,
};
export const LOCATION_URLs = {
  allLocations: `${BASEURL}/api/v1/locations`,
  addNewLocation: `${BASEURL}/api/v1/location`,
  editLocation: `${BASEURL}/api/v1/location`,
  locationInfo: `${BASEURL}/api/v1/location`,
  deleteLocation: `${BASEURL}/api/v1/location`,
  deleteLocationImage: `${BASEURL}/api/v1/location/image`,
  updateLocationImage: `${BASEURL}/api/v1/location/image`,
  addMoreLocationImage: `${BASEURL}/api/v1/location/image`,
};
export const ADMIN_URLs = {
  createAdmin: `${BASEURL}/api/v1/admin/create`,
  createUser: `${BASEURL}/api/v1/user/create`,
  updateUser: `${BASEURL}/api/v1/user/update`,
  login: `${BASEURL}/api/v1/admin/login`,
  logout: `${BASEURL}/api/v1/logout`,
  getMyProfile: `${BASEURL}/api/v1/me`,
  getSalesEmployees: `${BASEURL}/api/v1/users?role=sales`,
  getAllUser: `${BASEURL}/api/v1/users`,
  loadUser: `${BASEURL}/api/v1/me`,
  deleteUser: `${BASEURL}/api/v1/user/delete`,
};
export const LEAD_URLs = {
  createLead: `${BASEURL}/api/v1/lead`,
  getLeadByID: `${BASEURL}/api/v1/lead`,
  getLeads: `${BASEURL}/api/v1/leads`,
  updateLead: `${BASEURL}/api/v1/lead`,
  deleteLead: `${BASEURL}/api/v1/lead`,
  createFollowUp: `${BASEURL}/api/v1/lead`,
  updateFollowUp: `${BASEURL}/api/v1/lead`,
  deleteFollowUp: `${BASEURL}/api/v1/lead`,
  getAllLeadActivities: `${BASEURL}/api/v1/activities`,
  updateLeadDate: `${BASEURL}/api/v1/lead/created-at`,
  assignSelf: `${BASEURL}/api/v1/lead/assign-me`,
};
export const QUOTATION_URLs = {
  createQuotation: `${BASEURL}/api/v1/quotation`,
  getQuotationByID: `${BASEURL}/api/v1/quotation`,
  getAllQuotations: `${BASEURL}/api/v1/quotations`,
  updateQuotation: `${BASEURL}/api/v1/quotation`,
  deleteQuotation: `${BASEURL}/api/v1/quotation`,
  downloadQuotation: `${BASEURL}/api/v1/quotation`,
};
export const DASHBOARD_URLs = {
  getDashboardSummary: `${BASEURL}/api/v1/dashboard`,
  getSalesOverview: `${BASEURL}/api/v1/dashboard/sales-overview`,
  getMonthlyRevenue: `${BASEURL}/api/v1/dashboard/monthly-revenue`,
  getLeadFunnel: `${BASEURL}/api/v1/dashboard/lead-funnel`,
};

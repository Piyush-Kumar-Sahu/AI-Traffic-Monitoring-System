import { UserProfile } from "../app/components/UserProfile";

const BASE_URL = ""; 

export const API = {
  login: `${BASE_URL}/auth/login`,                  
  register: `${BASE_URL}/auth/register`,          
  verifyOtp: `${BASE_URL}/auth/verify-otp`,       
  logout: `${BASE_URL}/auth/logout`,              

  home: `${BASE_URL}/`,                           
  about: `${BASE_URL}/about`,                     
  contact:   `${BASE_URL}/api/contact`,
  developer: `${BASE_URL}/api/developer`,             
  profile: `${BASE_URL}/profile`,                 

  adminDashboard: `${BASE_URL}/admin/dashboard`,  
  adminUsers: `${BASE_URL}/admin/users`,  
  
  UserProfile: '${BASE_URL}/report/my-reports',

  liveStream: `${BASE_URL}/api/stream/live`,     
  analyze: `${BASE_URL}/api/stream/analyze`,     

  downloadReport: (userId: number, mediaId: number) =>
    `${BASE_URL}/report/download/${userId}/${mediaId}`, 
};
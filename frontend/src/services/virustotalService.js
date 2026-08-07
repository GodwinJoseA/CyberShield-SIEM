import axios from "axios";

const API = import.meta.env.VITE_API_URL || "/api";

export const getThreatIntel = async (ip) => {
  const response = await axios.get(`${API}/virustotal/${ip}`);
  return response.data;
};

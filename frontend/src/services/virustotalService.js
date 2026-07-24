import axios from "axios";

const API = "http://127.0.0.1:8000";

export const getThreatIntel = async (ip) => {
  const response = await axios.get(`${API}/virustotal/${ip}`);
  return response.data;
};
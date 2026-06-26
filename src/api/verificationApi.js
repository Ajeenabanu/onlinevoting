import axios from 'axios';

const API_URL = 'http://localhost:5000/api/verify';

export const verifyVoterId = async (data) => {
  try {
    const response = await axios.post(`${API_URL}/voter-id`, data);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Identity verification service unavailable.' };
  }
};

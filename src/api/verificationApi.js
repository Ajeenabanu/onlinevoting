import axiosInstance from './axiosInstance';

export const verifyVoterId = async (data) => {
  try {
    const response = await axiosInstance.post('/verify/voter-id', data);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Identity verification service unavailable.' };
  }
};

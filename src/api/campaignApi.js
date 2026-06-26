import axios from 'axios';

const API_URL = 'http://localhost:5000/api/campaigns';

export const getMyCampaigns = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/my-campaigns`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch campaigns');
  }
};

export const createCampaign = async (campaignData) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.post(`${API_URL}/create`, campaignData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create campaign');
  }
};

export const updateCampaign = async (id, campaignData) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.put(`${API_URL}/${id}`, campaignData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to update campaign');
  }
};

export const deleteCampaign = async (id) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.delete(`${API_URL}/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to delete campaign');
  }
};

export const getAllCampaigns = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/all`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch campaigns');
  }
};

export const toggleLikeCampaign = async (id) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.post(`${API_URL}/${id}/like`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to like campaign');
  }
};

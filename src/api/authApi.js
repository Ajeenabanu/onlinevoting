import axiosInstance from './axiosInstance';

export const adminLogin = async (credentials) => {
    try {
        const response = await axiosInstance.post('/auth/admin-login', credentials);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error('Institutional Network Error');
    }
};

export const loginUser = async (credentials) => {
  try {
    const response = await axiosInstance.post('/auth/login', credentials);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Network Synchronization Failure');
  }
};

export const registerUser = async (userData) => {
  try {
    const response = await axiosInstance.post('/auth/register', userData);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Enrollment Package Dispatch Failure');
  }
};

export const forgotPassword = async (email) => {
  try {
    const response = await axiosInstance.post('/auth/forgot-password', { email });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Recovery Authorization Failure');
  }
};

export const resetPassword = async (resetData) => {
  try {
    const response = await axiosInstance.post('/auth/reset-password', resetData);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Key Synchronization Failure');
  }
};

export const getAllUsers = async () => {
  try {
    const response = await axiosInstance.get('/auth/all-users');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Identity Sync Failure');
  }
};

export const getCandidateRequests = async () => {
  try {
    const response = await axiosInstance.get('/auth/candidate-requests');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Audit Queue Sync Failure');
  }
};

export const getAllCandidates = async () => {
  try {
    const response = await axiosInstance.get('/auth/all-candidates');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Candidate Ledger Sync Failure');
  }
};
export const updateCandidateStatus = async (id, status) => {
  try {
    const response = await axiosInstance.patch(`/auth/candidate-status/${id}`, { status });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Institutional Authorization Failure');
  }
};
export const updateProfile = async (userData) => {
  try {
    const response = await axiosInstance.patch('/auth/update-profile', userData);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Profile Synchronization Failure');
  }
};

export const getProfile = async () => {
  try {
    const response = await axiosInstance.get('/auth/profile');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Profile Retrieval Failure');
  }
};

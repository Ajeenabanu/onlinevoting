import axiosInstance from './axiosInstance';

export const applyForSegment = async (applicationData) => {
  try {
    const response = await axiosInstance.post('/participation/apply', applicationData);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Participation Handshake Failure');
  }
};

export const getCompetitors = async (params) => {
  try {
    const response = await axiosInstance.get('/participation/competitors', { params });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Intelligence Sync Failure');
  }
};

export const getMyApplications = async () => {
  try {
    const response = await axiosInstance.get('/participation/my-applications');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Dossier Sync Failure');
  }
};

// Administrative Clearance API
export const adminGetAllApplications = async () => {
  try {
    const response = await axiosInstance.get('/participation/admin/all');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Registry Sync Failure');
  }
};

export const adminUpdateApplicationStatus = async (id, status) => {
  try {
    const response = await axiosInstance.patch(`/participation/admin/status/${id}`, { status });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Clearance Authorization Failure');
  }
};

export const adminRevokeApplication = async (id) => {
  try {
    const response = await axiosInstance.delete(`/participation/admin/revoke/${id}`);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Institutional Purge Failure');
  }
};

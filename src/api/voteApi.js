import axiosInstance from './axiosInstance';

/**
 * Dispatches a sovereign vote to the institutional ledger.
 * @param {Object} voteData Metadata for the vote (electionId, candidateId, etc).
 */
export const castVote = async (voteData) => {
  try {
    const response = await axiosInstance.post('/votes/cast', voteData);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Electoral Handshake Failure');
  }
};

/**
 * Checks if the user has already participated in a specific electoral session.
 * @param {String} electionId The sovereign identity of the election.
 */
export const checkVoteStatus = async (electionId) => {
  try {
    const response = await axiosInstance.get(`/votes/status/${electionId}`);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Protocol Sync Failure');
  }
};

/**
 * Synchronizes real-time results for an election.
 * @param {String} electionId The sovereign identity of the election.
 * @param {Object} filters Optional filters (segmentCode, divisionName).
 */
export const getElectionResults = async (electionId, filters = {}) => {
  try {
    const response = await axiosInstance.get(`/votes/results/${electionId}`, {
      params: filters
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Intelligence Gathering Failure');
  }
};
/**
 * Retrieves the total count of sovereign votes cast by the authenticated user.
 */
export const getMyVoteCount = async () => {
  try {
    const response = await axiosInstance.get('/votes/my-count');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Participation Audit Failure');
  }
};

/**
 * Retrieves the total count of all sovereign votes cast in the system (Admin only).
 */
export const getGlobalVoteCount = async () => {
  try {
    const response = await axiosInstance.get('/votes/global-count');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Global Participation Audit Failure');
  }
};

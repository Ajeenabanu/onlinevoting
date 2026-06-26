import axiosInstance from './axiosInstance';

/**
 * Dispatches a contact message to the institutional support corridor.
 * @param {Object} contactData { name, email, subject, message }
 */
export const submitContactMessage = async (contactData) => {
  try {
    const response = await axiosInstance.post('/contact/submit', contactData);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Support Handshake Failure');
  }
};

/**
 * Retrieves all support inquiries (Admin only).
 */
export const getAllContactMessages = async () => {
  try {
    const response = await axiosInstance.get('/contact/all');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Protocol Sync Failure');
  }
};

/**
 * Marks a support inquiry as resolved/read (Admin only).
 * @param {String} id The ID of the contact message.
 */
export const markMessageAsRead = async (id) => {
  try {
    const response = await axiosInstance.put(`/contact/read/${id}`);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error('Authorization Denied');
  }
};

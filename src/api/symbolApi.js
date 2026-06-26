import axiosInstance from './axiosInstance';

/**
 * Syncs a new symbol to the electoral registry.
 * @param {Object} data { name: string, image: base64 }
 */
export const createSymbol = async (data) => {
    try {
        const response = await axiosInstance.post('/symbols', data);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error('Institutional Network Error during Asset Initiation');
    }
};

/**
 * Retrieves all synchronized electoral symbols.
 */
export const getAllSymbols = async () => {
    try {
        const response = await axiosInstance.get('/symbols');
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error('Ledger Synchronization Failure');
    }
};

/**
 * Updates an existing symbol cluster.
 * @param {string} id 
 * @param {Object} data { name: string, image: base64 (optional) }
 */
export const updateSymbol = async (id, data) => {
    try {
        const response = await axiosInstance.put(`/symbols/${id}`, data);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error('Asset Synchronization Failure');
    }
};

/**
 * Purges a symbol from the sovereign registry.
 * @param {string} id 
 */
export const deleteSymbol = async (id) => {
    try {
        const response = await axiosInstance.delete(`/symbols/${id}`);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error('Institutional Purge Denied');
    }
};

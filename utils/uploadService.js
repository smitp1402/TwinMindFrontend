import connectionManager from './connectionManager';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

/**
 * Service to handle file uploads
 */
export const uploadService = {
    /**
     * Upload a single file
     * @param {File} file - The file object to upload
     * @param {string|number} userId - The ID of the user uploading the file
     * @param {Object} metadata - Optional metadata to send with the file
     * @returns {Promise<Object>} - The server response
     */
    async uploadFile(file, userId, metadata = {}) {
        const formData = new FormData();
        formData.append('file', file);

        // Append metadata
        Object.keys(metadata).forEach(key => {
            formData.append(key, metadata[key]);
        });

        try {
            // Append user_id to the URL query parameters
            const url = new URL(`${BACKEND_URL}/upload`);
            url.searchParams.append('user_id', userId);

            const response = await fetch(url.toString(), {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error(`Upload failed: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error uploading file:', error);
            throw error;
        }
    },

    /**
     * Upload multiple files
     * @param {Array<File>} files - Array of file objects
     * @param {string|number} userId - The ID of the user uploading the files
     * @returns {Promise<Array<Object>>} - Array of server responses
     */
    async uploadFiles(files, userId) {
        const promises = files.map(file => this.uploadFile(file, userId));
        return Promise.all(promises);
    }
};

export default uploadService;

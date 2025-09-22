const apiRequest = async (method, url, data = {}, config = {}, axiosInstance) => {
    try {
      const response = await axiosInstance[method](url, data, config);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  };
  
  export default apiRequest;
  
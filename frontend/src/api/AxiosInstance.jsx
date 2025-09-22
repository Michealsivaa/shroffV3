import axios from "axios";

let axiosInstance = null;

const getAxiosInstance = (showLoading, hideLoading) => {
  if (!axiosInstance) {
    axiosInstance = axios.create({
      baseURL: `${import.meta.env.VITE_API_URL}/api`,
    });

    axiosInstance.interceptors.request.use(
      (config) => {
        showLoading();
        return config;
      },
      (error) => {
        hideLoading();
        return Promise.reject(error);
      }
    );

    axiosInstance.interceptors.response.use(
      (response) => {
        hideLoading();
        return response;
      },
      (error) => {
        if (error.response) {
          // if (error.response.status === 401) {
          //   window.location.href = '/';
          // }
        }
        hideLoading();
        return Promise.reject(error);
      }
    );
  }
  return axiosInstance;
};

export default getAxiosInstance;

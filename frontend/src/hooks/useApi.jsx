import { useMemo } from "react";
import { useLoading } from "../context/LoaderContext";
import {apiEnpoints,axiosInstance} from '../api';

const useApi = () => {
  const { showLoading, hideLoading } = useLoading();
  const axiosInst = useMemo(() => axiosInstance(showLoading, hideLoading), []);
  return useMemo(() => apiEnpoints(axiosInst), [axiosInst]);
};

export default useApi;


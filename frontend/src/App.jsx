import { BrowserRouter } from 'react-router-dom';
import RouteList from './routes';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Company } from './redux/slices';
import { ToastContainer } from 'react-toastify';
import { Loader } from './components';
import { useLoading } from './context/LoaderContext';
import { useApi } from './hooks';

function App() {

  const dispatch = useDispatch();
  const { isLoading } = useLoading();
  const api=useApi();

  useEffect(() => {
    dispatch(Company.actions(api));
  }, [dispatch]);

  return (
    <>
      {isLoading && <Loader />}
      <BrowserRouter>
        <RouteList />
        <ToastContainer />
      </BrowserRouter>
    </>
  )
}

export default App

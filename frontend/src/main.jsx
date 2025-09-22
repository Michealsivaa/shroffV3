//import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Store from './redux/Store.jsx';
import { Provider } from 'react-redux';
import AppProvider from './context/AppProvider.jsx';

createRoot(document.getElementById('root')).render(
  //<StrictMode>
  <Provider store={Store}>
    <AppProvider>
      <App />
    </AppProvider>

  </Provider>
  ///</StrictMode>,
)

import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const useBlocker = (isBlocked, message = 'Are you sure you want to leave?') => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isBlocked) return;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = message;
      return message;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    const unblock = (nextLocation) => {
      const confirmNavigation = window.confirm(message);
      if (!confirmNavigation) {
        return false;
      }
      return true;
    };

    const pushState = window.history.pushState;
    window.history.pushState = (state, title, url) => {
      if (unblock({ pathname: url })) {
        pushState.call(window.history, state, title, url);
      }
    };

    const replaceState = window.history.replaceState;
    window.history.replaceState = (state, title, url) => {
      if (unblock({ pathname: url })) {
        replaceState.call(window.history, state, title, url);
      }
    };

    // Cleanup
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.history.pushState = pushState;
      window.history.replaceState = replaceState;
    };
  }, [isBlocked, message, navigate, location]);
};

export default useBlocker;
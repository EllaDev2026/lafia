import { createContext, useCallback, useContext, useRef, useState } from 'react';
import NotificationToast from '../components/common/NotificationToast.jsx';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((item) => item.id !== id)), []);
  const notify = useCallback((message, tone = 'info') => {
    setToasts((list) => [...list.slice(-2), { id: nextId.current++, message, tone }]);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map((toast) => <NotificationToast key={toast.id} {...toast} onDismiss={dismiss} />)}
      </div>
    </ToastContext.Provider>
  );
}

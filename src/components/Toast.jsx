import { useEffect } from 'react';

export default function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg ${
      type === 'error' ? 'bg-red-500' : 'bg-green-500'
    } text-white flex items-center justify-between min-w-[250px] z-[10000]`}>
      <span>{message}</span>
      <button onClick={onClose} className="ml-4 text-lg">×</button>
    </div>
  );
}
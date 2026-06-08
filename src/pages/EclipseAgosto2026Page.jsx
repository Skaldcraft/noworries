import { useEffect } from 'react';

export default function EclipseAgosto2026Page() {
  useEffect(() => {
    window.location.replace('/eclipse-agosto-2026/');
  }, []);
  return <div className="min-h-[40vh]" />;
}

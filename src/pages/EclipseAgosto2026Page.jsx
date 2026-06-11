import { useEffect } from 'react';
import { Helmet } from 'react-helmet';

export default function EclipseAgosto2026Page() {
  useEffect(() => {
    window.location.href = '/eclipse-agosto-2026.html';
  }, []);

  return (
    <>
      <Helmet>
        <title>Eclipse Agosto 2026 · No Worries Gift</title>
        <meta name="description" content="Eclipse solar de agosto 2026: guía de regalos y recursos para disfrutar del fenómeno astronómico." />
        <meta httpEquiv="refresh" content="0;url=/eclipse-agosto-2026.html" />
      </Helmet>
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F4]">
        <p className="text-[#8A8880]">Cargando...</p>
      </div>
    </>
  );
}

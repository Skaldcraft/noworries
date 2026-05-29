/* eslint-disable no-unused-vars, no-undef */

import '@/index.css';

export default function EclipseAgosto2026Page() {
  return (
    <div style={{width:'100%', minHeight:'100vh', background:'var(--cream)', margin:0, padding:0, overflowX:'hidden'}}>
      <iframe
        src="/eclipse-agosto-2026/index.html"
        title="Eclipse Agosto 2026"
        style={{
          width: '100%',
          minHeight: '100vh',
          border: 'none',
          display: 'block',
          background: 'var(--cream)',
          overflow: 'auto',
        }}
        allowFullScreen
        loading="eager"
      />
    </div>
  );
}

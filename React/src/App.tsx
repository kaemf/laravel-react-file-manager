import './App.css';
import { IS_DEMO_MODE } from './api/config';
import { demoStorage } from './api/demoStorage';
import FileManager from './parts/FileManager';
import Header from './parts/Header';
import Hello from './parts/Hello';

function DemoBanner() {
  const handleReset = () => {
    demoStorage.reset();
    window.location.reload();
  };

  return (
    <div
      style={{
        background: '#1e293b',
        color: '#f8fafc',
        fontSize: '13px',
        padding: '8px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        flexWrap: 'wrap',
      }}
    >
      <span>
        Interactive Demo Mode (browser storage &amp; client-side ZIP) — full Laravel REST API available in repo
      </span>
      <button
        type="button"
        onClick={handleReset}
        style={{
          background: '#38bdf8',
          color: '#0f172a',
          border: 'none',
          borderRadius: '4px',
          padding: '4px 10px',
          fontSize: '12px',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        Reset demo files
      </button>
    </div>
  );
}

function App() {
  return (
    <div className="App">
      {IS_DEMO_MODE && <DemoBanner />}

      <Header />

      <Hello />

      <FileManager />
    </div>
  );
}

export default App;

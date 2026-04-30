import React, { useState } from 'react';

export const Lobby = ({ onStartLocal, onHostGame, onJoinGame, peerStatus, peerId }) => {
  const [joinCode, setJoinCode] = useState('');

  return (
    <div className="app intro-screen" style={{
      backgroundImage: 'url(/intro-poster.jpg)', 
      backgroundSize: 'cover', 
      backgroundPosition: 'center',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      gap: '20px'
    }}>
      <div className="lobby-panel" style={{
        background: 'rgba(0, 0, 0, 0.85)',
        padding: '50px',
        borderRadius: '20px',
        border: '3px solid var(--gold)',
        display: 'flex',
        flexDirection: 'column',
        gap: '25px',
        alignItems: 'center',
        textAlign: 'center',
        boxShadow: '0 0 50px rgba(255, 150, 0, 0.3)'
      }}>
        <h1 style={{color: 'var(--gold)', margin: 0, fontSize: '3rem', textShadow: '2px 2px 4px #000'}}>KBC Math Game</h1>
        <h3 style={{color: 'white', margin: 0, fontWeight: 'normal', fontSize: '1.5rem'}}>Select Game Mode</h3>

        {peerStatus === 'disconnected' && (
          <>
            <button className="start-btn" onClick={onStartLocal} style={{width: '100%', fontSize: '1.2rem', padding: '15px'}}>
              Play Local (Pass & Play)
            </button>
            <div style={{color: '#aaa', fontSize: '0.9rem'}}>— OR PLAY ONLINE —</div>
            <button className="start-btn" onClick={onHostGame} style={{width: '100%', background: 'linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)', fontSize: '1.2rem', padding: '15px', border: '1px solid #60a5fa'}}>
              Host Online Game
            </button>
            <div style={{color: '#aaa', fontSize: '0.9rem'}}>— OR JOIN FRIEND —</div>
            <div style={{display: 'flex', gap: '10px', width: '100%'}}>
              <input 
                type="text" 
                placeholder="Enter Host ID" 
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                style={{flex: 1, padding: '12px', fontSize: '1.2rem', borderRadius: '8px', border: 'none', outline: 'none', background: '#333', color: 'white'}}
              />
              <button 
                className="start-btn" 
                onClick={() => onJoinGame(joinCode)}
                disabled={!joinCode.trim()}
                style={{
                    background: joinCode.trim() ? 'linear-gradient(180deg, #10b981 0%, #059669 100%)' : '#555', 
                    padding: '10px 20px', 
                    fontSize: '1.1rem',
                    border: joinCode.trim() ? '1px solid #34d399' : '1px solid #444',
                    cursor: joinCode.trim() ? 'pointer' : 'not-allowed',
                    color: joinCode.trim() ? 'white' : '#888'
                }}
              >
                Join
              </button>
            </div>
          </>
        )}

        {peerStatus === 'ready' && (
          <div style={{color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px'}}>
            <h2>Hosting Online Game...</h2>
            <p>Share this Game ID with your friend:</p>
            <div style={{
              background: 'var(--gold)', 
              color: 'black', 
              padding: '15px 30px', 
              fontSize: '1.8rem', 
              fontWeight: 'bold', 
              borderRadius: '8px',
              userSelect: 'all',
              letterSpacing: '2px',
              boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'
            }}>
              {peerId}
            </div>
            <p className="pulse-text" style={{color: '#34d399', marginTop: '10px'}}>Waiting for player to join...</p>
            <button className="start-btn" onClick={() => window.location.reload()} style={{fontSize: '1rem', padding: '10px 20px', marginTop: '10px', background: 'linear-gradient(180deg, #ef4444 0%, #b91c1c 100%)', border: '1px solid #f87171'}}>Cancel</button>
          </div>
        )}

        {peerStatus === 'connecting' && (
          <div style={{color: 'white', padding: '40px 0'}}>
            <h2 className="pulse-text" style={{color: '#60a5fa'}}>Connecting to Host...</h2>
          </div>
        )}

      </div>
    </div>
  );
};

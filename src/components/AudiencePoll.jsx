import React from 'react';

export const AudiencePoll = ({ pollResult, onClose, options, isLocalTurn = true }) => {
  if (!pollResult) return null;

  const labels = ['A', 'B', 'C', 'D'];

  return (
    <div className="audience-poll-modal">
      <h3 style={{marginTop: 0, textAlign: 'center', color: 'var(--gold)'}}>Audience Poll</h3>
      
      <div className="chart-bar-container">
        {labels.map((label, idx) => (
          <div key={idx} className="chart-row">
            <div className="chart-label">{label}</div>
            <div className="chart-bar-outer">
              <div 
                className="chart-bar-inner" 
                style={{width: `${pollResult[idx]}%`}}
              ></div>
            </div>
            <div className="chart-percentage">{pollResult[idx]}%</div>
          </div>
        ))}
      </div>

      <div style={{textAlign: 'center', marginTop: '20px'}}>
        <button 
          className="start-btn" 
          style={{
              fontSize: '1rem', 
              padding: '10px 20px', 
              opacity: isLocalTurn ? 1 : 0.5,
              cursor: isLocalTurn ? 'pointer' : 'not-allowed'
          }} 
          onClick={onClose}
          disabled={!isLocalTurn}
        >
          Close
        </button>
      </div>
    </div>
  );
};

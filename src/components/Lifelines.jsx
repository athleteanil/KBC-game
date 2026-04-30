import React from 'react';

export const Lifelines = ({ lifelines, useFiftyFifty, usePoll, disabled }) => {
  return (
    <div className="lifelines-container">
      <button 
        className="lifeline-btn" 
        onClick={useFiftyFifty}
        disabled={disabled || (!lifelines.fifty1 && !lifelines.fifty2)}
        title="50:50 (Removes 2 wrong answers)"
      >
        50:50
        <div style={{fontSize: '0.6rem', position: 'absolute', bottom: '5px'}}>{lifelines.fifty1 && lifelines.fifty2 ? 'x2' : (lifelines.fifty1 || lifelines.fifty2 ? 'x1' : 'x0')}</div>
      </button>

      <button 
        className="lifeline-btn" 
        onClick={usePoll}
        disabled={disabled || !lifelines.poll}
        title="Audience Poll"
      >
        📊
      </button>
    </div>
  );
};

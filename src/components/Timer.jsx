import React from 'react';

export const Timer = ({ timeLeft, difficulty }) => {
  let maxTime = 30;
  if (difficulty === 'Medium') maxTime = 30;
  if (difficulty === 'Hard') maxTime = 50;

  const percentage = (timeLeft / maxTime) * 100;

  return (
    <div className="timer-container">
      <svg className="timer-svg" viewBox="0 0 100 100">
        <circle 
          className="timer-track" 
          cx="50" cy="50" r="45" 
        />
        <circle 
          className={`timer-progress ${timeLeft <= 10 ? 'danger' : ''}`}
          cx="50" cy="50" r="45" 
          strokeDasharray="283"
          strokeDashoffset={283 - (283 * percentage) / 100}
        />
      </svg>
      <div className={`timer-text ${timeLeft <= 10 ? 'danger-text' : ''}`}>
        {timeLeft}
      </div>
    </div>
  );
};

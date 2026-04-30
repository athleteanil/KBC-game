import React from 'react';

export const ScoreBoard = ({ currentPlayer, scores, questionIndex, totalQuestions, PLAYER_NAMES }) => {
  return (
    <div className="scoreboard-container">
      <div className={`player-score ${currentPlayer === 1 ? 'active' : ''}`}>
        <h2>{PLAYER_NAMES[1]}</h2>
        <div className="score">{scores[1]}</div>
      </div>
      
      <div className="game-status">
        <div className="question-counter">Question {questionIndex + 1} / {totalQuestions}</div>
        <div className="turn-indicator">
          {PLAYER_NAMES[currentPlayer]}'s Turn
        </div>
      </div>

      <div className={`player-score ${currentPlayer === 2 ? 'active' : ''}`}>
        <h2>{PLAYER_NAMES[2]}</h2>
        <div className="score">{scores[2]}</div>
      </div>
    </div>
  );
};

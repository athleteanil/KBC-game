import React from 'react';

export const OptionsGrid = ({ options, onSelectOption, selectedOption, gameState, answer, disabledOptions, isLocalTurn = true }) => {
  
  const getOptionClass = (index) => {
    if (disabledOptions && disabledOptions.includes(index)) {
      return 'faded-option';
    }

    if (gameState === 'intro' || gameState === 'gameover') return '';
    
    if (gameState === 'locked') {
      return index === selectedOption ? 'locked-option' : '';
    }
    
    if (gameState === 'revealed') {
      const isCorrectOption = options[index] === answer;
      const isSelected = index === selectedOption;
      
      if (isCorrectOption) return 'correct-option blink-green';
      if (isSelected && !isCorrectOption) return 'wrong-option';
    }
    
    return '';
  };

  const labels = ['A', 'B', 'C', 'D'];

  return (
    <div className="options-grid">
      {options.map((opt, index) => (
        <button 
          key={index} 
          className={`option-btn ${getOptionClass(index)}`}
          onClick={() => onSelectOption(index)}
          disabled={gameState !== 'playing' || !isLocalTurn || (disabledOptions && disabledOptions.includes(index))}
        >
          <span className="option-label">{labels[index]}:</span>
          <span className="option-text">{opt}</span>
        </button>
      ))}
    </div>
  );
};

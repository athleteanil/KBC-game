import React from 'react';

export const QuestionBox = ({ question }) => {
  return (
    <div className="question-box-wrapper">
      <div className="question-meta">
        <span className="topic-badge">{question.topic}</span>
      </div>
      <div className="question-box">
        <h3>{question.question}</h3>
      </div>
    </div>
  );
};

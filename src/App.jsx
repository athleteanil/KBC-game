import React, { useState, useRef, useEffect } from 'react';
import { useGameState } from './hooks/useGameState';
import { useMultiplayer } from './hooks/useMultiplayer';
import { ScoreBoard } from './components/ScoreBoard';
import { Timer } from './components/Timer';
import { QuestionBox } from './components/QuestionBox';
import { OptionsGrid } from './components/OptionsGrid';
import { Lifelines } from './components/Lifelines';
import { AudiencePoll } from './components/AudiencePoll';
import { Lobby } from './components/Lobby';
import './App.css';

function App() {
  const [mode, setMode] = useState('menu'); // menu, local, host, guest
  const processActionRef = useRef(null);

  const { peerId, peerStatus, isHost, remoteState, initializePeer, connectToHost, sendState, sendAction } = useMultiplayer();

  const {
    currentPlayer,
    PLAYER_NAMES,
    scores,
    currentQuestion,
    questionIndex,
    totalQuestions,
    timeLeft,
    gameState,
    selectedOption,
    lifelines,
    disabledOptions,
    pollResult,
    isPaused,
    isLocalTurn,
    startGame,
    lockAnswer,
    useFiftyFifty,
    usePoll,
    closePoll,
    togglePause,
    processAction
  } = useGameState(mode === 'menu' ? 'local' : mode, sendState, sendAction, remoteState);

  // Keep a ref to the latest processAction closure so initializePeer's callback works
  useEffect(() => {
    processActionRef.current = processAction;
  }, [processAction]);

  if (mode === 'menu' || (mode !== 'local' && peerStatus !== 'connected')) {
    return (
      <Lobby 
        onStartLocal={() => setMode('local')}
        onHostGame={() => {
           setMode('host');
           initializePeer((action) => {
               if (processActionRef.current) processActionRef.current(action);
           });
        }}
        onJoinGame={(code) => {
           setMode('guest');
           connectToHost(code);
        }}
        peerStatus={peerStatus}
        peerId={peerId}
      />
    );
  }

  if (gameState === 'intro') {
    return (
      <div 
        className="app intro-screen" 
        style={{
          backgroundImage: 'url(/intro-poster.jpg)', 
          backgroundSize: 'cover', 
          backgroundPosition: 'center',
          maxWidth: '100%',
          margin: 0,
          padding: 0,
          justifyContent: 'flex-end',
          alignItems: 'center'
        }}
      >
        <button 
          className="start-btn" 
          onClick={startGame} 
          disabled={!isLocalTurn}
          style={{ 
            marginBottom: '8vh', 
            padding: '20px 60px', 
            fontSize: '2.5rem', 
            boxShadow: '0 0 40px rgba(255, 150, 0, 0.8)',
            opacity: isLocalTurn ? 1 : 0.5,
            cursor: isLocalTurn ? 'pointer' : 'not-allowed'
          }}
        >
          {isLocalTurn ? 'Start Game' : 'Waiting for Host...'}
        </button>
      </div>
    );
  }

  if (gameState === 'gameover') {
    const p1name = PLAYER_NAMES[1];
    const p2name = PLAYER_NAMES[2];
    const winner = scores[1] > scores[2] ? p1name : scores[2] > scores[1] ? p2name : 'It\'s a Tie!';
    
    return (
      <div className="app gameover-screen">
        <h1>Game Over!</h1>
        <h2 style={{color: 'var(--gold)', fontSize: '3rem'}}>{winner} Wins!</h2>
        <div className="final-scores">
          <div>{p1name}: {scores[1]}</div>
          <div>{p2name}: {scores[2]}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app game-screen">
      <div style={{display: 'flex', justifyContent: 'space-between', width: '100%', paddingBottom: '10px', alignItems: 'center'}}>
         <div style={{color: 'var(--gold)', fontSize: '1.2rem', fontWeight: 'bold'}}>
             {mode !== 'local' ? (mode === 'host' ? "HOSTING ONLINE GAME" : "PLAYING AS GUEST") : "LOCAL MULTIPLAYER"}
         </div>
         <button 
            onClick={togglePause} 
            disabled={!isLocalTurn}
            className="start-btn" 
            style={{
                fontSize: '1rem', 
                padding: '10px 20px', 
                background: isPaused ? 'linear-gradient(180deg, #10b981 0%, #059669 100%)' : '',
                opacity: isLocalTurn ? 1 : 0.5
            }}
         >
           {isPaused ? "▶ Resume Game" : "⏸ Pause Game"}
         </button>
      </div>

      <ScoreBoard 
        currentPlayer={currentPlayer} 
        scores={scores}
        questionIndex={questionIndex}
        totalQuestions={totalQuestions} 
        PLAYER_NAMES={PLAYER_NAMES}
      />
      
      <div className="main-stage">
        <Lifelines 
           lifelines={lifelines} 
           useFiftyFifty={useFiftyFifty} 
           usePoll={usePoll} 
           disabled={gameState !== 'playing' || isPaused || !isLocalTurn}
        />

        <div style={{opacity: isPaused ? 0.3 : 1, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', transition: 'opacity 0.3s'}}>
            <Timer timeLeft={timeLeft} difficulty={currentQuestion?.difficulty || 'Easy'} />
            
            <div key={questionIndex} className="reveal-container" style={{width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <QuestionBox question={currentQuestion} />
              
              <OptionsGrid 
                options={currentQuestion?.options || []} 
                onSelectOption={lockAnswer}
                selectedOption={selectedOption}
                gameState={gameState}
                answer={currentQuestion?.answer}
                disabledOptions={disabledOptions}
                isLocalTurn={isLocalTurn}
              />
            </div>
        </div>
      </div>

      {pollResult && (
        <AudiencePoll 
          pollResult={pollResult} 
          onClose={closePoll} 
          options={currentQuestion?.options || []}
          isLocalTurn={isLocalTurn}
        />
      )}
    </div>
  );
}

export default App;

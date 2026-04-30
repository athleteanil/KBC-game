import { useState, useEffect, useRef } from 'react';
import { questions } from '../data/questions';
import { playLock, playCorrect, playWrong, startSuspense, stopSuspense, initAudio, playIntro, playQuestionStart } from '../utils/audioEngine';

// Hardcoded names
export const PLAYER_NAMES = { 1: "Balaram", 2: "Haripriya" };

export const useGameState = (mode = 'local', sendState = null, sendAction = null, remoteState = null) => {
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [scores, setScores] = useState({ 1: 0, 2: 0 });
  const [questionIndex, setQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameState, setGameState] = useState('intro'); // intro, playing, locked, revealed, gameover
  const [selectedOption, setSelectedOption] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  const [lifelines, setLifelines] = useState({
    1: { fifty1: true, fifty2: true, poll: true },
    2: { fifty1: true, fifty2: true, poll: true }
  });
  const [disabledOptions, setDisabledOptions] = useState([]);
  const [pollResult, setPollResult] = useState(null);

  const currentQuestion = questions[questionIndex] || questions[0];

  const getTimerForDifficulty = (diff) => {
    if (diff === 'Easy') return 30;
    if (diff === 'Medium') return 30;
    if (diff === 'Hard') return 50;
    return 30;
  };

  const getPointsForDifficulty = (diff) => {
    if (diff === 'Easy') return 100;
    if (diff === 'Medium') return 200;
    if (diff === 'Hard') return 300;
    return 100;
  };

  const togglePause = () => {
    setIsPaused(p => {
       if (!p && gameState === 'playing') stopSuspense(); // just in case
       return !p;
    });
  }

  const startGame = () => {
    initAudio();
    playIntro();
    setGameState('playing');
    setTimeLeft(getTimerForDifficulty(questions[0].difficulty));
    setTimeout(() => {
        startSuspense();
    }, 12000); // 12 sec delay for intro
  };

  // Moved handleNextTurn up so it can be accessed by the timer effect
  const handleNextTurn = () => {
    if (questionIndex + 1 >= questions.length) {
      setGameState('gameover');
      return;
    }
    
    setCurrentPlayer(prev => prev === 1 ? 2 : 1);
    setQuestionIndex(prev => prev + 1);
    setSelectedOption(null);
    setDisabledOptions([]);
    setPollResult(null);
    setGameState('playing');
    setTimeLeft(getTimerForDifficulty(questions[questionIndex + 1].difficulty));
    playQuestionStart();
  };

  // Timer logic
  useEffect(() => {
    if (gameState !== 'playing' || isPaused || mode === 'guest') return;

    if (timeLeft === 0) {
      // Time up
      playWrong();
      handleNextTurn();
      return;
    }

    const timerInterval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [timeLeft, gameState, isPaused, mode]); // removed handleNextTurn from deps to avoid re-triggering

  // Lifeline Actions (renamed to avoid "use" prefix which triggers ESLint hook rules)
  const handleFiftyFifty = () => {
    if (gameState !== 'playing' || isPaused || mode === 'guest') return;
    const currentLl = lifelines[currentPlayer];
    if (!currentLl.fifty1 && !currentLl.fifty2) return;
    
    const propToUse = currentLl.fifty1 ? 'fifty1' : 'fifty2';
    setLifelines(prev => ({
      ...prev,
      [currentPlayer]: { ...prev[currentPlayer], [propToUse]: false }
    }));
    initAudio();

    let wrongIndices = [];
    currentQuestion.options.forEach((opt, idx) => {
      if (opt !== currentQuestion.answer) wrongIndices.push(idx);
    });
    
    wrongIndices.sort(() => 0.5 - Math.random());
    setDisabledOptions([wrongIndices[0], wrongIndices[1]]);
  };

  const handlePoll = () => {
    if (gameState !== 'playing' || isPaused || mode === 'guest') return;
    if (!lifelines[currentPlayer].poll) return;
    setLifelines(prev => ({
      ...prev,
      [currentPlayer]: { ...prev[currentPlayer], poll: false }
    }));
    initAudio();

    let result = { 0: 0, 1: 0, 2: 0, 3: 0 };
    let correctIdx = currentQuestion.options.findIndex(o => o === currentQuestion.answer);
    
    let correctPercent = Math.floor(Math.random() * 20) + 70; // 70 to 89
    result[correctIdx] = correctPercent;
    
    let remaining = 100 - correctPercent;
    
    currentQuestion.options.forEach((opt, idx) => {
      if (idx !== correctIdx) {
        if (disabledOptions.includes(idx)) {
          result[idx] = 0; 
        } else {
           let share = Math.floor(Math.random() * (remaining));
           result[idx] = share;
           remaining -= share;
        }
      }
    });

    if (remaining > 0) {
       for (let i=0; i<4; i++) {
         if (i !== correctIdx && !disabledOptions.includes(i)) {
           result[i] += remaining;
           break;
         }
       }
    }
    setPollResult(result);
  };

  const closePoll = () => {
      if (mode !== 'guest') setPollResult(null);
  };

  const lockAnswer = (optionIndex) => {
    if (gameState !== 'playing' || isPaused || mode === 'guest') return;
    initAudio();
    setSelectedOption(optionIndex);
    setGameState('locked');
    playLock();
    startSuspense();

    // After 3 seconds suspense, reveal
    setTimeout(() => {
      setGameState('revealed');
      
      const isCorrect = currentQuestion.options[optionIndex] === currentQuestion.answer;
      
      if (isCorrect) {
        playCorrect();
        setScores(prev => ({
          ...prev,
          [currentPlayer]: prev[currentPlayer] + getPointsForDifficulty(currentQuestion.difficulty)
        }));
      } else {
        playWrong();
      }

      // Next turn delay
      setTimeout(() => {
        handleNextTurn();
      }, 8000);

    }, 3000);
  };

  // --- MULTIPLAYER LOGIC ---

  // Host Action Processor (Returns a function instead of mutating a ref)
  const processAction = (action) => {
      if (mode !== 'host') return;
      if (action.type === 'START_GAME') startGame();
      if (action.type === 'TOGGLE_PAUSE') togglePause();
      if (action.type === 'USE_FIFTY') handleFiftyFifty();
      if (action.type === 'USE_POLL') handlePoll();
      if (action.type === 'CLOSE_POLL') closePoll();
      if (action.type === 'LOCK_ANSWER') lockAnswer(action.idx);
  };

  // Host State Broadcast
  useEffect(() => {
    if (mode === 'host' && sendState) {
        sendState({
            currentPlayer, PLAYER_NAMES, scores, questionIndex,
            totalQuestions: questions.length, timeLeft, gameState,
            selectedOption, lifelines: lifelines[currentPlayer], 
            disabledOptions, pollResult, isPaused
        });
    }
  }, [currentPlayer, scores, questionIndex, timeLeft, gameState, selectedOption, disabledOptions, pollResult, isPaused, lifelines, mode, sendState]);

  // Guest Audio & State Sync
  const prevGameState = useRef(remoteState?.gameState);
  const prevQuestionIndex = useRef(remoteState?.questionIndex);
  
  useEffect(() => {
     if (mode !== 'guest' || !remoteState) return;

     if (prevGameState.current !== remoteState.gameState) {
         if (remoteState.gameState === 'playing' && prevGameState.current === 'intro') {
             initAudio();
             playIntro();
             setTimeout(() => startSuspense(), 12000);
         }
         if (remoteState.gameState === 'locked') {
             initAudio();
             playLock();
             startSuspense();
         }
         if (remoteState.gameState === 'revealed') {
             const q = questions[remoteState.questionIndex] || questions[0];
             if (q.options[remoteState.selectedOption] === q.answer) {
                 playCorrect();
             } else {
                 playWrong();
             }
         }
     }

     if (prevQuestionIndex.current !== remoteState.questionIndex) {
         if (remoteState.questionIndex > 0) {
             initAudio();
             playQuestionStart();
         }
     }

     prevGameState.current = remoteState.gameState;
     prevQuestionIndex.current = remoteState.questionIndex;
  }, [remoteState, mode]);

  if (mode === 'guest') {
      if (!remoteState) return { gameState: 'intro', isLocalTurn: false, PLAYER_NAMES };
      
      const isLocalTurn = remoteState.currentPlayer === 2; // Guest is Player 2

      return {
          ...remoteState,
          currentQuestion: questions[remoteState.questionIndex] || questions[0],
          isLocalTurn,
          startGame: () => sendAction({ type: 'START_GAME' }),
          lockAnswer: (idx) => sendAction({ type: 'LOCK_ANSWER', idx }),
          useFiftyFifty: () => sendAction({ type: 'USE_FIFTY' }),
          usePoll: () => sendAction({ type: 'USE_POLL' }),
          closePoll: () => sendAction({ type: 'CLOSE_POLL' }),
          togglePause: () => sendAction({ type: 'TOGGLE_PAUSE' }),
          processAction: () => {} // Dummy for guest
      };
  }

  const isLocalTurn = mode === 'local' ? true : (mode === 'host' ? currentPlayer === 1 : false);

  return {
    currentPlayer,
    PLAYER_NAMES,
    scores,
    currentQuestion,
    questionIndex,
    totalQuestions: questions.length,
    timeLeft,
    gameState,
    selectedOption,
    lifelines: lifelines[currentPlayer],
    disabledOptions,
    pollResult,
    isPaused,
    isLocalTurn,
    startGame,
    lockAnswer,
    useFiftyFifty: handleFiftyFifty,
    usePoll: handlePoll,
    closePoll,
    togglePause,
    processAction
  };
};

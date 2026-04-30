const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

export const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
};

let currentTrack = null;

const fadeOutAudio = (audio, duration = 1500) => {
  if (!audio) return;
  const startVol = audio.volume;
  const steps = 20;
  const stepTime = duration / steps;
  let step = 0;
  const interval = setInterval(() => {
    step++;
    const newVol = startVol - (startVol * (step / steps));
    if (newVol <= 0 || step >= steps) {
      clearInterval(interval);
      audio.pause();
    } else {
      audio.volume = newVol;
    }
  }, stepTime);
};

const fadeInAudio = (audio, targetVol = 1.0, duration = 1500) => {
  audio.volume = 0;
  audio.play().catch(() => {});
  const steps = 20;
  const stepTime = duration / steps;
  let step = 0;
  const interval = setInterval(() => {
    step++;
    const newVol = targetVol * (step / steps);
    if (newVol >= targetVol || step >= steps) {
      clearInterval(interval);
      audio.volume = targetVol;
    } else {
      audio.volume = newVol;
    }
  }, stepTime);
};

export const playTrack = (filename, loop = false, volume = 1.0) => {
  if (currentTrack) {
    fadeOutAudio(currentTrack, 1500); // crossfade by fading out previous
  }
  
  const nextTrack = new Audio(`/sounds/${filename}`);
  nextTrack.loop = loop;
  
  // Setup filler fallback
  if (!loop && filename !== 'suspense.mp3') {
    nextTrack.addEventListener('ended', () => {
       // "instead use suspense as filler whereever needed"
       // Only trigger if this track wasn't interrupted by another crossfade
       if (currentTrack === nextTrack) {
          playTrack('suspense.mp3', true, 0.6);
       }
    });
    nextTrack.addEventListener('error', () => {
       if (currentTrack === nextTrack) {
          playTrack('suspense.mp3', true, 0.6);
       }
    });
  }

  fadeInAudio(nextTrack, volume, 1500); // fade in new track
  currentTrack = nextTrack;
  return nextTrack;
};

export const stopAllLoops = () => {
  if (currentTrack) {
    fadeOutAudio(currentTrack, 1000);
    currentTrack = null;
  }
};

export const playIntro = () => playTrack('Game Intro-KBC.mp3', false, 1.0);

export const playQuestionStart = () => {
  playTrack('New Question.mp3', false, 1.0);
};

export const playLock = () => {
  playTrack('lock.mp3', false, 1.0);
};

export const playCorrect = () => playTrack('Correct answer.mp3', false, 1.0);
export const playWrong = () => playTrack('wrong answer.mp3', false, 1.0);

export const startSuspense = () => {
  // If suspense is already playing, don't restart it
  if (currentTrack && currentTrack.src.includes('suspense.mp3')) return;
  playTrack('suspense.mp3', true, 0.6);
};

export const stopSuspense = () => {
  // handled automatically by crossfading in playTrack
};

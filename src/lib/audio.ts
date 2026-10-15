let audioCtx: AudioContext | null = null;

export const playSidebarSound = (isExpanding: boolean) => {
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    const now = audioCtx.currentTime;
    const duration = 0.15; // Very short for a classy feel

    // 1. Create white noise for the airy "ssshhhh" texture
    const bufferSize = audioCtx.sampleRate * duration;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    // 2. Create a filter to turn noise into a subtle swipe
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8; // Lower Q for a softer, wider sound
    
    // Expand sweeps UP, Collapse sweeps DOWN
    const startFreq = isExpanding ? 400 : 1500;
    const endFreq = isExpanding ? 1500 : 400;
    
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    // 3. Create gain for volume envelope (subtle but audible)
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.15, now + 0.03); // Increased peak volume
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

    // Connect nodes
    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    // Play
    noise.start(now);
    noise.stop(now + duration);
  } catch (e) {
    console.warn("Audio play error:", e);
  }
};


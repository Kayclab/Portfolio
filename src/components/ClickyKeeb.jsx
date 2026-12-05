import { useRef, useState } from 'react';

const KEYS = [
  { id: 'k1', label: 'H' },
  { id: 'k2', label: 'E' },
  { id: 'k3', label: 'Y' },
  { id: 'k4', label: '♥', isHeart: true },
];

// Realistic synthesized mechanical switch "click + thock" sound via Web Audio API
function playSwitchSound(audioCtxRef, isDown = true) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    // 1. Crisp switch click transient (bandpass-filtered noise burst)
    const bufLen = Math.floor(ctx.sampleRate * (isDown ? 0.028 : 0.018));
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.25));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isDown ? 2600 : 3400, now);
    filter.Q.setValueAtTime(1.8, now);

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(isDown ? 0.42 : 0.2, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + (isDown ? 0.028 : 0.018));

    noise.connect(filter);
    filter.connect(clickGain);
    clickGain.connect(ctx.destination);
    noise.start(now);

    // 2. Low-end housing "thock" body on press down
    if (isDown) {
      const osc = ctx.createOscillator();
      const thockGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.055);

      thockGain.gain.setValueAtTime(0.35, now);
      thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(thockGain);
      thockGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    }
  } catch {
    // Ignore audio errors if autoplay policy blocks
  }
}

export default function ClickyKeeb() {
  const audioCtxRef = useRef(null);
  const [pressedId, setPressedId] = useState(null);

  const handleDown = (id) => {
    setPressedId(id);
    playSwitchSound(audioCtxRef, true);
  };

  const handleUp = () => {
    if (pressedId !== null) {
      playSwitchSound(audioCtxRef, false);
      setPressedId(null);
    }
  };

  return (
    <div className="clicky-keeb-wrapper">
      {/* Metallic Keychain Ring & Clasp on Top */}
      <div className="clicky-keychain-top" aria-hidden="true">
        <svg width="44" height="54" viewBox="0 0 44 54" fill="none">
          {/* Split key ring */}
          <circle cx="22" cy="14" r="11" stroke="#a1a1aa" strokeWidth="3.2" />
          <circle cx="22" cy="14" r="11" stroke="#e4e4e7" strokeWidth="1.2" strokeDasharray="18 52" />
          {/* Connector chain link */}
          <rect x="19" y="24" width="6" height="12" rx="3" fill="#71717a" stroke="#d4d4d8" strokeWidth="1.2" />
          {/* Mounting loop attached to keeb housing */}
          <path d="M15 44 C15 36, 29 36, 29 44" stroke="#a1a1aa" strokeWidth="3" strokeLinecap="round" fill="none" />
          <rect x="14" y="42" width="16" height="8" rx="3" fill="#18181b" stroke="#52525b" strokeWidth="1.2" />
        </svg>
      </div>

      <div className="clicky-keeb-case" role="group" aria-label="Interactive black mechanical keychain keycap pad">
        <div className="clicky-keeb-plate">
          {KEYS.map((key) => {
            const isPressed = pressedId === key.id;
            return (
              <button
                key={key.id}
                type="button"
                className={`clicky-keycap ${isPressed ? 'is-pressed' : ''}`}
                onPointerDown={() => handleDown(key.id)}
                onPointerUp={handleUp}
                onPointerLeave={() => {
                  if (isPressed) handleUp();
                }}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
                    e.preventDefault();
                    handleDown(key.id);
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleUp();
                  }
                }}
                aria-label={`Press key ${key.label}`}
              >
                <span className="clicky-keycap-top">
                  <span className={`clicky-keycap-legend ${key.isHeart ? 'is-heart' : ''}`}>
                    {key.label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

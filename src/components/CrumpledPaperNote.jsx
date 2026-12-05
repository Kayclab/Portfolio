import { useEffect, useState } from 'react';
import CrumpledPaperReveal from './CrumpledPaperReveal.jsx';

function createNoteDataUrl() {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Warm ivory paper background
  ctx.fillStyle = '#F4F0E7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle stationery inner border
  ctx.strokeStyle = 'rgba(24, 24, 27, 0.08)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  // Crisp handwritten/playful message
  ctx.fillStyle = '#141418';
  ctx.font = '400 54px "Lilita One", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Keep Scrolling :)', canvas.width / 2, canvas.height / 2);

  return canvas.toDataURL('image/png');
}

export default function CrumpledPaperNote() {
  const [noteSrc, setNoteSrc] = useState(() => createNoteDataUrl());
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 860 : false
  );

  useEffect(() => {
    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          setNoteSrc(createNoteDataUrl());
        }
      });
    }

    const onResize = () => setIsMobile(window.innerWidth <= 860);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
    };
  }, []);

  if (!noteSrc) return null;

  return (
    <div className="skills-paper-corner">
      <CrumpledPaperReveal
        image={noteSrc}
        alt="Keep Scrolling :)"
        trigger="click"
        startState="crumpled"
        fold="thirds"
        shape={2}
        ratio="4:3"
        paper="#F4F0E7"
        border="0px"
        radius="6px"
        creases={68}
        finish="satin"
        light={65}
        ballSize={110}
        shadow="rgba(28, 22, 14, 0.40)"
        style={{
          width: isMobile ? 156 : 210,
          height: isMobile ? 117 : 158,
        }}
      />
    </div>
  );
}

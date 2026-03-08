import { useState, useEffect, useRef, useCallback } from "react";

const WORD_DATA = {
  'ר': [
    { word: 'רגל', emoji: '🦵' }, { word: 'רכבת', emoji: '🚆' },
    { word: 'ראש', emoji: '🧑' }, { word: 'ריבוע', emoji: '⏹️' },
    { word: 'ריבה', emoji: '🍓' }, { word: 'רדיו', emoji: '📻' },
  ],
  'ב': [
    { word: 'בית', emoji: '🏠' }, { word: 'בננה', emoji: '🍌' },
    { word: 'בלון', emoji: '🎈' }, { word: 'ברווז', emoji: '🦆' },
    { word: 'ביצה', emoji: '🥚' }, { word: 'ברבור', emoji: '🦢' },
  ],
  'ח': [
    { word: 'חתול', emoji: '🐱' }, { word: 'חיטה', emoji: '🌾' },
    { word: 'חרב', emoji: '⚔️' }, { word: 'חלב', emoji: '🥛' },
    { word: 'חייזר', emoji: '👽' }, { word: 'חום', emoji: '🟫' },
  ],
  'ת': [
    { word: 'תפוח', emoji: '🍎' }, { word: 'תות', emoji: '🍓' },
    { word: 'תנין', emoji: '🐊' }, { word: 'תרנגול', emoji: '🐓' },
    { word: 'תיק', emoji: '🎒' }, { word: 'תמנון', emoji: '🐙' },
  ],
  'א': [
    { word: 'ארנב', emoji: '🐰' }, { word: 'אריה', emoji: '🦁' },
    { word: 'אגס', emoji: '🍐' }, { word: 'אוטובוס', emoji: '🚌' },
    { word: 'אדום', emoji: '🟥' }, { word: 'אננס', emoji: '🍍' },
  ],
  'ג': [
    { word: 'גזר', emoji: '🥕' }, { word: 'גמל', emoji: '🐪' },
    { word: 'גיטרה', emoji: '🎸' }, { word: 'גלידה', emoji: '🍦' },
    { word: 'גורילה', emoji: '🦍' }, { word: 'גשר', emoji: '🌉' },
  ],
  'ד': [
    { word: 'דג', emoji: '🐟' }, { word: 'דוב', emoji: '🐻' },
    { word: 'דלת', emoji: '🚪' }, { word: 'דינוזאור', emoji: '🦕' },
    { word: 'דולפין', emoji: '🐬' }, { word: 'דרקון', emoji: '🐉' },
  ],
  'ק': [
    { word: 'קוף', emoji: '🐒' }, { word: 'קיפוד', emoji: '🦔' },
    { word: 'קרנף', emoji: '🦏' }, { word: 'קשת', emoji: '🌈' },
    { word: 'קסדה', emoji: '⛑️' }, { word: 'קנגורו', emoji: '🦘' },
  ],
};

const LETTERS = ['ר', 'ב', 'ח', 'ת', 'א', 'ג', 'ד', 'ק'];
const DISTRACTOR_POOL = [
  { word: 'שולחן', emoji: '🪑' }, { word: 'ירח', emoji: '🌙' },
  { word: 'פרח', emoji: '🌸' }, { word: 'שמש', emoji: '☀️' },
  { word: 'עוגה', emoji: '🎂' }, { word: 'מלון', emoji: '🍈' },
  { word: 'נמר', emoji: '🐆' }, { word: 'לב', emoji: '❤️' },
  { word: 'ספר', emoji: '📚' }, { word: 'מכונית', emoji: '🏎️' },
  { word: 'עכביש', emoji: '🕷️' }, { word: 'זהב', emoji: '🏆' },
];

const BUBBLE_COLORS = [
  { bg: '#FF6B6B', glow: '#FF6B6B88' },
  { bg: '#4ECDC4', glow: '#4ECDC488' },
  { bg: '#45B7D1', glow: '#45B7D188' },
  { bg: '#FFA07A', glow: '#FFA07A88' },
  { bg: '#98D8C8', glow: '#98D8C888' },
  { bg: '#DDA0DD', glow: '#DDA0DD88' },
  { bg: '#F0E68C', glow: '#F0E68C88' },
  { bg: '#87CEEB', glow: '#87CEEB88' },
];

function generateBubbles(letter, fieldW, fieldH) {
  const correctWords = WORD_DATA[letter] || [];
  const correctCount = 2;
  const shuffledCorrect = [...correctWords].sort(() => Math.random() - 0.5).slice(0, correctCount);
  const shuffledDistractors = [...DISTRACTOR_POOL].sort(() => Math.random() - 0.5).slice(0, 5);

  const allItems = [
    ...shuffledCorrect.map(w => ({ ...w, isCorrect: true })),
    ...shuffledDistractors.map(w => ({ ...w, isCorrect: false })),
  ].sort(() => Math.random() - 0.5);

  const centerX = fieldW / 2;
  const centerY = fieldH / 2;
  const minDist = 150;

  return allItems.map((item, i) => {
    let x, y, attempts = 0;
    do {
      x = 80 + Math.random() * (fieldW - 160);
      y = 80 + Math.random() * (fieldH - 160);
      attempts++;
    } while (
      Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2) < minDist && attempts < 50
    );

    const color = BUBBLE_COLORS[i % BUBBLE_COLORS.length];
    const speed = 0.3 + Math.random() * 0.5;
    const angle = Math.random() * Math.PI * 2;
    const size = 80 + Math.random() * 30;

    return {
      id: i,
      ...item,
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color,
      size,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.02 + Math.random() * 0.02,
      popping: false,
      wrong: false,
    };
  });
}

export default function App() {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    bubbles: [],
    particles: [],
    centerScale: 1,
    centerBounce: 0,
    score: 0,
    streak: 0,
    currentLetter: '',
    phase: 'idle', // idle, playing, success, gameover
    timer: 30,
    round: 0,
    totalRounds: LETTERS.length,
    fieldW: 600,
    fieldH: 500,
    effects: [],
  });
  const animRef = useRef(null);
  const timerRef = useRef(null);
  const [renderTick, setRenderTick] = useState(0);
  const forceRender = useCallback(() => setRenderTick(t => t + 1), []);

  const s = stateRef.current;

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      s.particles.push({
        x, y,
        vx: Math.cos(angle) * (2 + Math.random() * 4),
        vy: Math.sin(angle) * (2 + Math.random() * 4),
        life: 1,
        decay: 0.02 + Math.random() * 0.03,
        color,
        size: 4 + Math.random() * 8,
        emoji: ['✨','⭐','💫','🌟'][Math.floor(Math.random()*4)],
      });
    }
  }

  function startGame() {
    const shuffled = [...LETTERS].sort(() => Math.random() - 0.5);
    s.letterOrder = shuffled;
    s.score = 0;
    s.streak = 0;
    s.round = 0;
    s.phase = 'playing';
    startRound();
    forceRender();
  }

  function startRound() {
    const letter = s.letterOrder[s.round];
    s.currentLetter = letter;
    s.timer = 25;
    s.bubbles = generateBubbles(letter, s.fieldW, s.fieldH);
    s.centerScale = 1.3;
    s.phase = 'playing';

    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      s.timer -= 1;
      if (s.timer <= 0) {
        clearInterval(timerRef.current);
        s.streak = 0;
        nextRound(false);
      }
      forceRender();
    }, 1000);

    forceRender();
  }

  function nextRound(wasCorrect) {
    clearInterval(timerRef.current);
    s.round += 1;
    if (s.round >= s.totalRounds) {
      s.phase = 'gameover';
      forceRender();
      return;
    }
    setTimeout(() => {
      startRound();
    }, wasCorrect ? 800 : 1200);
  }

  function handleBubbleClick(bubble) {
    if (s.phase !== 'playing' || bubble.popping || bubble.wrong) return;

    if (bubble.isCorrect) {
      bubble.popping = true;
      const bonus = s.streak >= 2 ? 2 : 1;
      const pts = 10 * bonus * Math.ceil(s.timer / 5);
      s.score += pts;
      s.streak += 1;
      s.centerScale = 1.4;
      spawnParticles(bubble.x, bubble.y, bubble.color.bg, 20);
      s.effects.push({ text: `+${pts}${s.streak > 1 ? ' 🔥' : ''}`, x: bubble.x, y: bubble.y - 20, life: 1, color: bubble.color.bg });

      // Check if all correct bubbles popped
      setTimeout(() => {
        const remaining = s.bubbles.filter(b => b.isCorrect && !b.popping);
        if (remaining.length === 0) {
          nextRound(true);
        }
      }, 300);
    } else {
      bubble.wrong = true;
      s.streak = 0;
      s.score = Math.max(0, s.score - 5);
      s.effects.push({ text: '-5 😬', x: bubble.x, y: bubble.y - 20, life: 1, color: '#FF4444' });
      setTimeout(() => { bubble.wrong = false; }, 600);
    }
    forceRender();
  }

  // Animation loop
  useEffect(() => {
    function animate() {
      const state = stateRef.current;
      const { fieldW, fieldH } = state;

      // Update bubbles
      state.bubbles = state.bubbles.map(b => {
        if (b.popping) return b;
        let { x, y, vx, vy, wobble, wobbleSpeed } = b;
        wobble += wobbleSpeed;

        // Gentle drift + wobble
        x += vx + Math.sin(wobble) * 0.3;
        y += vy + Math.cos(wobble * 0.7) * 0.2;

        // Bounce off walls
        const margin = b.size / 2 + 10;
        const cx = fieldW / 2, cy = fieldH / 2, avoidR = 100;
        const dx = x - cx, dy = y - cy;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < avoidR) {
          const nx = dx/dist, ny = dy/dist;
          vx = nx * 0.8;
          vy = ny * 0.8;
        }
        if (x < margin) { x = margin; vx = Math.abs(vx); }
        if (x > fieldW - margin) { x = fieldW - margin; vx = -Math.abs(vx); }
        if (y < margin) { y = margin; vy = Math.abs(vy); }
        if (y > fieldH - margin) { y = fieldH - margin; vy = -Math.abs(vy); }

        return { ...b, x, y, vx, vy, wobble };
      });

      // Update particles
      state.particles = state.particles
        .map(p => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, vy: p.vy + 0.15, life: p.life - p.decay }))
        .filter(p => p.life > 0);

      // Update effects
      state.effects = state.effects
        .map(e => ({ ...e, y: e.y - 1.5, life: e.life - 0.025 }))
        .filter(e => e.life > 0);

      // Center scale easing
      if (state.centerScale > 1) state.centerScale -= 0.05;

      animRef.current = requestAnimationFrame(animate);
    }
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  // Render to canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { fieldW, fieldH, bubbles, particles, effects, currentLetter, centerScale, phase, timer, score, streak } = stateRef.current;

    ctx.clearRect(0, 0, fieldW, fieldH);

    // Background gradient
    const grad = ctx.createRadialGradient(fieldW/2, fieldH/2, 0, fieldW/2, fieldH/2, fieldW);
    grad.addColorStop(0, '#1a0533');
    grad.addColorStop(1, '#0a0118');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, fieldW, fieldH);

    // Stars background
    for (let i = 0; i < 60; i++) {
      const sx = ((i * 137.5) % fieldW);
      const sy = ((i * 89.3) % fieldH);
      const sr = (i % 3 === 0) ? 1.5 : 0.8;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.2 + (i % 5) * 0.1})`;
      ctx.fill();
    }

    // Center glow
    if (phase === 'playing' && currentLetter) {
      const centerGrad = ctx.createRadialGradient(fieldW/2, fieldH/2, 0, fieldW/2, fieldH/2, 120);
      centerGrad.addColorStop(0, 'rgba(180,100,255,0.3)');
      centerGrad.addColorStop(1, 'rgba(180,100,255,0)');
      ctx.fillStyle = centerGrad;
      ctx.beginPath();
      ctx.arc(fieldW/2, fieldH/2, 120, 0, Math.PI*2);
      ctx.fill();

      // Center circle
      ctx.save();
      ctx.translate(fieldW/2, fieldH/2);
      ctx.scale(centerScale, centerScale);
      const cGrad = ctx.createRadialGradient(0, -10, 5, 0, 0, 60);
      cGrad.addColorStop(0, '#C77DFF');
      cGrad.addColorStop(0.5, '#9B59B6');
      cGrad.addColorStop(1, '#6C3483');
      ctx.beginPath();
      ctx.arc(0, 0, 65, 0, Math.PI*2);
      ctx.fillStyle = cGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Inner ring
      ctx.beginPath();
      ctx.arc(0, 0, 55, 0, Math.PI*2);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Letter
      ctx.font = `bold 56px 'Arial Hebrew', Arial`;
      ctx.fillStyle = 'white';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(200,120,255,0.8)';
      ctx.shadowBlur = 20;
      ctx.fillText(currentLetter, 0, 3);
      ctx.shadowBlur = 0;
      ctx.restore();

      // Timer ring
      const angle = (timer / 25) * Math.PI * 2 - Math.PI / 2;
      const timerColor = timer > 15 ? '#4ECDC4' : timer > 8 ? '#FFD700' : '#FF6B6B';
      ctx.beginPath();
      ctx.arc(fieldW/2, fieldH/2, 78, -Math.PI/2, angle);
      ctx.strokeStyle = timerColor;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Bubbles
    bubbles.forEach(bubble => {
      if (bubble.popping) return;
      const { x, y, size, color, wrong, word, emoji } = bubble;
      const r = size / 2;

      ctx.save();
      ctx.translate(x, y);

      // Wrong shake
      if (wrong) {
        ctx.translate(Math.sin(Date.now() * 0.05) * 5, 0);
      }

      // Bubble shadow
      ctx.shadowColor = color.glow;
      ctx.shadowBlur = 20;

      // Bubble fill
      const bGrad = ctx.createRadialGradient(-r*0.3, -r*0.3, r*0.1, 0, 0, r);
      bGrad.addColorStop(0, wrong ? '#FF444855' : color.bg + '88');
      bGrad.addColorStop(0.7, wrong ? '#FF222266' : color.bg + '55');
      bGrad.addColorStop(1, wrong ? '#CC000044' : color.bg + '33');
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI*2);
      ctx.fillStyle = bGrad;
      ctx.fill();

      ctx.shadowBlur = 0;

      // Bubble border
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI*2);
      ctx.strokeStyle = wrong ? '#FF4444' : 'rgba(255,255,255,0.7)';
      ctx.lineWidth = wrong ? 3 : 2;
      ctx.stroke();

      // Emoji (drawn before shine so shine goes on top slightly)
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.font = `${r * 0.85}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(emoji, 0, 4);

      // Shine (subtle, on top)
      ctx.beginPath();
      ctx.ellipse(-r*0.25, -r*0.35, r*0.25, r*0.15, -Math.PI/4, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fill();

      ctx.restore();
    });

    // Particles
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.font = `${p.size}px serif`;
      ctx.textAlign = 'center';
      ctx.fillText(p.emoji, p.x, p.y);
      ctx.restore();
    });

    // Score effects
    effects.forEach(e => {
      ctx.save();
      ctx.globalAlpha = e.life;
      ctx.font = `bold 24px 'Arial Hebrew', Arial`;
      ctx.fillStyle = e.color;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 6;
      ctx.fillText(e.text, e.x, e.y);
      ctx.restore();
    });

  });

  // Re-render on animation frame
  useEffect(() => {
    let raf;
    function loop() {
      setRenderTick(t => t + 1);
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const streakDisplay = s.streak >= 3 ? '🔥🔥🔥' : s.streak >= 2 ? '🔥🔥' : s.streak >= 1 ? '🔥' : '';
  const [showSettings, setShowSettings] = useState(false);
  const [settingsLetter, setSettingsLetter] = useState(LETTERS[0]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0118 0%, #1a0533 50%, #0d0222 100%)',
      fontFamily: "'Arial Hebrew', Arial, sans-serif",
      color: 'white',
      direction: 'rtl',
      userSelect: 'none',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 32,
        marginBottom: 12,
        padding: '12px 32px',
        background: 'rgba(255,255,255,0.07)',
        borderRadius: 50,
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.15)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: '#aaa', letterSpacing: 2 }}>ניקוד</div>
          <div style={{ fontSize: 28, fontWeight: 'bold', color: '#C77DFF', lineHeight: 1 }}>{s.score}</div>
        </div>
        <div style={{ fontSize: 24, minWidth: 50, textAlign: 'center' }}>{streakDisplay}</div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: '#aaa', letterSpacing: 2 }}>סיבוב</div>
          <div style={{ fontSize: 28, fontWeight: 'bold', color: '#4ECDC4', lineHeight: 1 }}>
            {s.phase === 'playing' ? `${s.round + 1}/${s.totalRounds}` : '-'}
          </div>
        </div>
        {s.phase === 'playing' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: '#aaa', letterSpacing: 2 }}>זמן</div>
            <div style={{
              fontSize: 28, fontWeight: 'bold', lineHeight: 1,
              color: s.timer > 15 ? '#4ECDC4' : s.timer > 8 ? '#FFD700' : '#FF6B6B',
            }}>{s.timer}</div>
          </div>
        )}
        <button onClick={() => setShowSettings(v => !v)} style={{
          background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: '50%', width: 40, height: 40, cursor: 'pointer',
          fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', transition: 'background 0.2s',
        }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
        >⚙️</button>
      </div>

      {/* Game hint */}
      {s.phase === 'playing' && (
        <div style={{
          marginBottom: 8, fontSize: 16, color: 'rgba(255,255,255,0.7)',
          background: 'rgba(200,100,255,0.1)', padding: '6px 20px',
          borderRadius: 20, border: '1px solid rgba(200,100,255,0.2)',
        }}>
          לחץ על בועה עם מילה שמתחילה ב־<strong style={{ color: '#C77DFF' }}>{s.currentLetter}</strong>
        </div>
      )}

      {/* Canvas */}
      <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', boxShadow: '0 0 60px rgba(150,50,255,0.4)' }}>
        <canvas
          ref={canvasRef}
          width={s.fieldW}
          height={s.fieldH}
          style={{ display: 'block', cursor: s.phase === 'playing' ? 'pointer' : 'default' }}
          onClick={(e) => {
            if (s.phase !== 'playing') return;
            const rect = canvasRef.current.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;
            for (const bubble of s.bubbles) {
              if (bubble.popping) continue;
              const dx = mx - bubble.x;
              const dy = my - bubble.y;
              if (Math.sqrt(dx*dx + dy*dy) < bubble.size / 2) {
                handleBubbleClick(bubble);
                break;
              }
            }
          }}
        />

        {/* Overlay screens */}
        {s.phase === 'idle' && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 20,
            background: 'rgba(10,1,24,0.88)', backdropFilter: 'blur(4px)',
          }}>
            <div style={{ fontSize: 48 }}>🫧</div>
            <div style={{ fontSize: 32, fontWeight: 'bold', color: '#C77DFF' }}>בועות האותיות</div>
            <div style={{ fontSize: 15, color: 'rgba(255,255,255,0.65)', textAlign: 'center', maxWidth: 300 }}>
              לחץ על הבועה שמכילה מילה המתחילה באות שבמרכז!
            </div>
            <button onClick={startGame} style={{
              padding: '14px 44px', fontSize: 20, fontWeight: 'bold',
              background: 'linear-gradient(135deg, #C77DFF, #9B59B6)',
              color: 'white', border: 'none', borderRadius: 40,
              cursor: 'pointer', boxShadow: '0 4px 20px rgba(180,100,255,0.5)',
              transition: 'transform 0.1s', fontFamily: "'Arial Hebrew', Arial",
            }}
              onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
              onMouseLeave={e => e.target.style.transform = 'scale(1)'}
            >
              התחל משחק! 🚀
            </button>
          </div>
        )}

        {s.phase === 'gameover' && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 16,
            background: 'rgba(10,1,24,0.92)', backdropFilter: 'blur(6px)',
          }}>
            <div style={{ fontSize: 52 }}>
              {s.score >= 400 ? '🏆' : s.score >= 200 ? '🥈' : '🎮'}
            </div>
            <div style={{ fontSize: 28, fontWeight: 'bold', color: '#C77DFF' }}>
              {s.score >= 400 ? 'מדהים! אלוף!' : s.score >= 200 ? 'כל הכבוד!' : 'סיום משחק!'}
            </div>
            <div style={{ fontSize: 48, fontWeight: 'bold', color: 'white' }}>{s.score} נקודות</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
              {s.score >= 500 ? '⭐⭐⭐ מושלם!' : s.score >= 300 ? '⭐⭐ מצוין!' : '⭐ נסה שוב!'}
            </div>
            <button onClick={startGame} style={{
              padding: '14px 44px', fontSize: 20, fontWeight: 'bold',
              background: 'linear-gradient(135deg, #4ECDC4, #45B7D1)',
              color: 'white', border: 'none', borderRadius: 40,
              cursor: 'pointer', boxShadow: '0 4px 20px rgba(78,205,196,0.4)',
              fontFamily: "'Arial Hebrew', Arial",
              marginTop: 8,
            }}>
              שחק שוב! 🔄
            </button>
          </div>
        )}
      </div>

      <div style={{ marginTop: 12, fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>
        💡 טיפ: רצף תשובות נכונות = ניקוד כפול!
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
          direction: 'rtl',
        }} onClick={() => setShowSettings(false)}>
          <div style={{
            background: 'linear-gradient(135deg, #1a0533, #2a0a4a)',
            border: '1px solid rgba(200,120,255,0.3)',
            borderRadius: 24, padding: 28, width: 480, maxWidth: '95vw',
            boxShadow: '0 0 60px rgba(150,50,255,0.4)',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 22, fontWeight: 'bold', color: '#C77DFF' }}>⚙️ מילון המשחק</div>
              <button onClick={() => setShowSettings(false)} style={{
                background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%',
                width: 34, height: 34, cursor: 'pointer', color: 'white', fontSize: 18,
              }}>✕</button>
            </div>

            {/* Letter tabs */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
              {LETTERS.map(l => (
                <button key={l} onClick={() => setSettingsLetter(l)} style={{
                  width: 44, height: 44, borderRadius: 12, fontSize: 22, fontWeight: 'bold',
                  cursor: 'pointer', transition: 'all 0.15s',
                  background: settingsLetter === l ? 'linear-gradient(135deg, #C77DFF, #9B59B6)' : 'rgba(255,255,255,0.08)',
                  border: settingsLetter === l ? '2px solid #C77DFF' : '2px solid rgba(255,255,255,0.15)',
                  color: 'white', boxShadow: settingsLetter === l ? '0 0 16px rgba(200,120,255,0.5)' : 'none',
                  fontFamily: "'Arial Hebrew', Arial",
                }}>{l}</button>
              ))}
            </div>

            {/* Words grid */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10,
            }}>
              {(WORD_DATA[settingsLetter] || []).map((item, i) => (
                <div key={i} style={{
                  background: 'rgba(255,255,255,0.07)', borderRadius: 14,
                  padding: '12px 10px', textAlign: 'center',
                  border: '1px solid rgba(255,255,255,0.1)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                }}>
                  <div style={{ fontSize: 36 }}>{item.emoji}</div>
                  <div style={{ fontSize: 15, color: 'rgba(255,255,255,0.85)', fontWeight: 'bold' }}>{item.word}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 16, fontSize: 12, color: 'rgba(255,255,255,0.3)', textAlign: 'center' }}>
              בכל סיבוב מופיעות 2 מילים אקראיות מתוך {(WORD_DATA[settingsLetter] || []).length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

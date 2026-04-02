'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { Prize } from '@/lib/prize-engine';
import { formatTZS } from '@/lib/utils';

type Props = {
  prize: Prize;
  onReveal: () => void;
};

const BRUSH_RADIUS = 30;
const REVEAL_THRESHOLD = 0.70;

export default function ScratchCanvas({ prize, onReveal }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const brushAreaRef = useRef(0);
  const totalAreaRef = useRef(0);
  const revealedRef = useRef(false);
  const [scratching, setScratching] = useState(false);
  const [hintVisible, setHintVisible] = useState(true);

  const isWin = prize.type !== 'none';

  // Draw the prize layer (bottom) + scratch layer (top)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    totalAreaRef.current = W * H;
    brushAreaRef.current = 0;
    revealedRef.current = false;

    // ── Bottom layer: prize ────────────────────────────────
    ctx.clearRect(0, 0, W, H);

    if (isWin) {
      // Gold winner card
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#1A6B3A');
      grad.addColorStop(1, '#0A4A28');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = '#2A2A3A';
    }
    ctx.fillRect(0, 0, W, H);

    // Prize text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isWin) {
      // "WINNER" stamp
      ctx.save();
      ctx.translate(W / 2, H / 2 - 28);
      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.fillStyle = '#FFD700';
      ctx.letterSpacing = '4px';
      ctx.fillText('🎉 YOU WON', 0, 0);
      ctx.restore();

      ctx.font = 'bold 28px "Space Grotesk", Inter, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(
        prize.type === 'cash' ? formatTZS(prize.value) : `${prize.value} Points`,
        W / 2,
        H / 2 + 12
      );

      ctx.font = '12px Inter, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillText(prize.type === 'cash' ? 'Cash Prize' : 'AzamPoints', W / 2, H / 2 + 46);
    } else {
      ctx.font = 'bold 20px "Space Grotesk", Inter, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillText('Better Luck', W / 2, H / 2 - 12);
      ctx.fillText('Next Time', W / 2, H / 2 + 16);
    }

    // ── Top layer: scratch surface ─────────────────────────
    // Use a separate compositing pass to draw the gold scratch surface
    // We save/restore to draw the scratchable layer above the prize
    const scratchGrad = ctx.createLinearGradient(0, 0, W, H);
    scratchGrad.addColorStop(0, '#C8A84B');
    scratchGrad.addColorStop(0.3, '#E8C86B');
    scratchGrad.addColorStop(0.6, '#C8A84B');
    scratchGrad.addColorStop(1, '#A88030');

    // Store prize layer as image, draw scratch surface on top
    // We do this by compositing: draw prize, then draw scratch surface with globalCompositeOperation
    // Actually, simplest: draw prize first, then draw scratch cover using a dedicated scratch canvas
    // For simplicity, store top layer in a separate ImageData-based approach.
    // Approach: use the canvas itself, store prize snapshot, then overlay scratch with destination-out
    // We use a second in-memory canvas for the scratch surface.
    (canvas as unknown as { _prizeImageData?: ImageData })._prizeImageData = ctx.getImageData(0, 0, W, H);

    // Now draw the scratch surface ON TOP
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = scratchGrad;
    ctx.fillRect(0, 0, W, H);

    // Texture dots on scratch surface
    for (let i = 0; i < 80; i++) {
      ctx.beginPath();
      ctx.arc(
        Math.random() * W,
        Math.random() * H,
        Math.random() * 2 + 0.5,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fill();
    }

    // "SCRATCH HERE" hint
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.fillStyle = 'rgba(80,50,0,0.6)';
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH HERE ↓', W / 2, H / 2);

    // Restore composite mode
    ctx.globalCompositeOperation = 'source-over';
  }, [isWin, prize]);

  const scratch = useCallback((x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, BRUSH_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    // Track cleared area by counting brush strokes (approximation)
    brushAreaRef.current += Math.PI * BRUSH_RADIUS * BRUSH_RADIUS;
    const pct = brushAreaRef.current / totalAreaRef.current;

    if (pct >= REVEAL_THRESHOLD && !revealedRef.current) {
      revealedRef.current = true;
      // Reveal: clear entire canvas to show prize underneath
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'source-over';
      setTimeout(onReveal, 400);
    }
  }, [onReveal]);

  const getPos = (canvas: HTMLCanvasElement, e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setScratching(true);
    setHintVisible(false);
    const pos = getPos(e.currentTarget, e);
    scratch(pos.x, pos.y);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!scratching) return;
    const pos = getPos(e.currentTarget, e);
    scratch(pos.x, pos.y);
  };

  const onPointerUp = () => setScratching(false);

  return (
    <div className="relative w-full">
      <canvas
        ref={canvasRef}
        width={340}
        height={200}
        className="w-full rounded-2xl border-4 cursor-crosshair"
        style={{ borderColor: '#C8A84B' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      />
      {hintVisible && (
        <p className="mt-2 text-center text-xs text-white/40">
          Use your finger to scratch the card
        </p>
      )}
    </div>
  );
}

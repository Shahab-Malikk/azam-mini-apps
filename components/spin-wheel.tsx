'use client';

import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import type { Prize } from '@/lib/prize-engine';

type Props = {
  prizes: Prize[];
  size?: number;
};

export type SpinWheelHandle = {
  spinTo: (prizeIndex: number) => Promise<void>;
};

const SEGMENT_COLORS = [
  ['#6A0DAD', '#8A1DCD'],  // casino purple
  ['#1A0A2E', '#2A1A4E'],  // deep dark
  ['#5A00A0', '#7A10C0'],
  ['#100020', '#200030'],
  ['#6A0DAD', '#8A1DCD'],
  ['#1A0A2E', '#2A1A4E'],
  ['#5A00A0', '#7A10C0'],
  ['#100020', '#200030'],
  ['#6A0DAD', '#8A1DCD'],
  ['#1A0A2E', '#2A1A4E'],
];

function drawWheel(ctx: CanvasRenderingContext2D, prizes: Prize[], size: number, rotationRad: number) {
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 - 8;
  const n = prizes.length;
  const segAngle = (2 * Math.PI) / n;

  ctx.clearRect(0, 0, size, size);

  // Outer ring glow
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R + 6, 0, 2 * Math.PI);
  ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < n; i++) {
    const startAngle = rotationRad + i * segAngle;
    const endAngle = startAngle + segAngle;
    const [c1, c2] = SEGMENT_COLORS[i % SEGMENT_COLORS.length];

    // Segment fill
    const grad = ctx.createRadialGradient(cx, cy, R * 0.3, cx, cy, R);
    grad.addColorStop(0, c2);
    grad.addColorStop(1, c1);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Segment border
    ctx.strokeStyle = 'rgba(255,215,0,0.15)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Label
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(startAngle + segAngle / 2);
    const prize = prizes[i];
    const isCash = prize.type === 'cash';
    const isNone = prize.type === 'none';

    // Color coding for labels
    ctx.fillStyle = isCash ? '#FFD700' : isNone ? 'rgba(255,255,255,0.4)' : '#00E5FF';
    ctx.font = `bold ${R > 130 ? 11 : 9}px "Space Grotesk", Inter, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(prize.label, R - 12, 0);
    ctx.restore();
  }

  // Center circle
  const centerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 28);
  centerGrad.addColorStop(0, '#FFD700');
  centerGrad.addColorStop(0.6, '#C8A000');
  centerGrad.addColorStop(1, '#8A6000');
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, 2 * Math.PI);
  ctx.fillStyle = centerGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Center text
  ctx.font = 'bold 11px Inter, sans-serif';
  ctx.fillStyle = '#100020';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPIN', cx, cy);
}

const SpinWheel = forwardRef<SpinWheelHandle, Props>(function SpinWheel({ prizes, size = 320 }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotationRef = useRef(0);
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawWheel(ctx, prizes, size, rotationRef.current);
  }, [prizes, size]);

  useImperativeHandle(ref, () => ({
    spinTo: (prizeIndex: number) => {
      return new Promise<void>((resolve) => {
        const canvas = canvasRef.current;
        if (!canvas) { resolve(); return; }
        const ctx = canvas.getContext('2d');
        if (!ctx) { resolve(); return; }

        const n = prizes.length;
        const segAngle = (2 * Math.PI) / n;

        // We want prizeIndex to land at the top (pointer at 12 o'clock = -π/2)
        // The top of the canvas = -π/2 (pointing up)
        // Segment i starts at: rotationRef.current + i * segAngle
        // We want the center of segment prizeIndex to align with -π/2 + (current offset)
        // Target offset: the amount to add to rotation so prize center is at top

        const currentRot = rotationRef.current % (2 * Math.PI);
        const prizeCenter = prizeIndex * segAngle + segAngle / 2;
        // We need: (rotationEnd + prizeCenter) ≡ -π/2 (mod 2π) ← top
        // Minimum target angle for prize to land at top
        const targetAngle = -Math.PI / 2 - prizeCenter;
        const extraSpins = 4 * 2 * Math.PI; // 4 full spins
        let targetRot = targetAngle - currentRot + extraSpins;
        // Normalize to ensure we spin forward
        while (targetRot < 2 * Math.PI) targetRot += 2 * Math.PI;

        const startRot = rotationRef.current;
        const endRot = startRot + targetRot;
        const duration = 4000; // ms
        const startTime = performance.now();

        // easeInOut cubic
        function easeInOut(t: number) {
          return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }

        function animate(now: number) {
          const elapsed = now - startTime;
          const t = Math.min(elapsed / duration, 1);
          rotationRef.current = startRot + (endRot - startRot) * easeInOut(t);
          drawWheel(ctx!, prizes, size, rotationRef.current);

          if (t < 1) {
            animFrameRef.current = requestAnimationFrame(animate);
          } else {
            rotationRef.current = endRot;
            resolve();
          }
        }

        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = requestAnimationFrame(animate);
      });
    },
  }), [prizes, size]);

  return (
    <div className="relative flex items-center justify-center">
      {/* Pointer arrow at top */}
      <div
        className="absolute top-0 z-10"
        style={{
          width: 0,
          height: 0,
          borderLeft: '12px solid transparent',
          borderRight: '12px solid transparent',
          borderTop: '24px solid #FFD700',
          filter: 'drop-shadow(0 0 6px #FFD700)',
        }}
      />
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="rounded-full"
        style={{ filter: 'drop-shadow(0 0 20px rgba(106,13,173,0.6))' }}
      />
    </div>
  );
});

export default SpinWheel;

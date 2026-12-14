import { memo } from 'react';

export type KnightPose =
  | 'idle'          // 0
  | 'wave'          // 1
  | 'point_left'    // 2
  | 'point_right'   // 3
  | 'point_down'    // 4
  | 'thinking'      // 5
  | 'confused'      // 6
  | 'celebrating'   // 7
  | 'shield_raised' // 8
  | 'saluting'      // 9
  | 'laughing'      // 10
  | 'sleeping'      // 11
  | 'running'       // 12
  | 'peeking'       // 13
  | 'facepalm'      // 14
  | 'thumbs_up';    // 15

const POSE_MAP: Record<KnightPose, number> = {
  idle: 0,
  wave: 1,
  point_left: 2,
  point_right: 3,
  point_down: 4,
  thinking: 5,
  confused: 6,
  celebrating: 7,
  shield_raised: 8,
  saluting: 9,
  laughing: 10,
  sleeping: 11,
  running: 12,
  peeking: 13,
  facepalm: 14,
  thumbs_up: 15,
};

interface SpriteMascotProps {
  pose?: KnightPose;
  flipX?: boolean;
  size?: number;
  showGroundShadow?: boolean;
  className?: string;
}

export const SpriteMascot = memo(function SpriteMascot({
  pose = 'idle',
  flipX = false,
  size = 110,
  showGroundShadow = true,
  className = '',
}: SpriteMascotProps) {
  const index = POSE_MAP[pose] ?? 0;
  const col = index % 4;
  const row = Math.floor(index / 4);

  const posX = (col / 3) * 100;
  const posY = (row / 3) * 100;

  return (
    <div className={`relative flex flex-col items-center justify-end select-none pointer-events-none ${className}`}>
      {/* 2D Sprite Character */}
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: flipX ? 'scaleX(-1)' : 'scaleX(1)',
          backgroundImage: `url('/vanguard_knight_sprite_sheet.png')`,
          backgroundSize: '400% 400%',
          backgroundPosition: `${posX}% ${posY}%`,
          backgroundRepeat: 'no-repeat',
          filter: 'drop-shadow(0px 10px 18px rgba(0, 0, 0, 0.18))',
        }}
      />

      {/* Ground Soft Oval Shadow (Grounded character feel) */}
      {showGroundShadow && (
        <div
          style={{
            width: `${size * 0.55}px`,
            height: `${size * 0.12}px`,
            backgroundColor: 'rgba(28, 37, 54, 0.22)',
            borderRadius: '50%',
            filter: 'blur(3px)',
            marginTop: '-6px',
          }}
        />
      )}
    </div>
  );
});

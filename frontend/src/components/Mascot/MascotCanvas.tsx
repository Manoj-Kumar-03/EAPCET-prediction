import { Canvas } from '@react-three/fiber';
import { Float, ContactShadows } from '@react-three/drei';
import { ChibiHeroModel } from './ChibiHeroModel';
import type { MascotState } from './ChibiHeroModel';

interface MascotCanvasProps {
  mascotState: MascotState;
  onMascotClick?: () => void;
}

export function MascotCanvas({ mascotState, onMascotClick }: MascotCanvasProps) {
  return (
    <div className="w-32 h-36 relative cursor-pointer select-none">
      <Canvas
        camera={{ position: [0, 0.2, 2.8], fov: 40 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Ambient Warm Studio Lighting */}
        <ambientLight intensity={0.85} color="#FFF8EE" />

        {/* Directional Key Light */}
        <directionalLight
          position={[3, 4, 3]}
          intensity={1.4}
          color="#FFE9D0"
          castShadow
        />

        {/* Cyan/Blue Superhero Rim Light */}
        <pointLight
          position={[-3, -2, -2]}
          intensity={1.2}
          color="#90E0EF"
        />

        {/* Warm Fill Light */}
        <pointLight
          position={[0, 2, 1.5]}
          intensity={0.6}
          color="#FFF0DB"
        />

        {/* Floating Chibi Mascot */}
        <Float
          speed={1.8}
          rotationIntensity={0.2}
          floatIntensity={0.3}
        >
          <ChibiHeroModel
            mascotState={mascotState}
            onMascotClick={onMascotClick}
          />
        </Float>

        {/* Soft Contact Shadow beneath Mascot */}
        <ContactShadows
          position={[0, -0.9, 0]}
          opacity={0.45}
          scale={2.2}
          blur={1.8}
          far={2.5}
          color="#1A1528"
        />
      </Canvas>
    </div>
  );
}

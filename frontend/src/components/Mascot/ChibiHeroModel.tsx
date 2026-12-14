import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type MascotState =
  | 'IDLE'
  | 'WAVE'
  | 'LOOKING'
  | 'THINKING'
  | 'HAPPY'
  | 'POINTING'
  | 'JUMP'
  | 'SLEEP';

interface ChibiHeroModelProps {
  mascotState: MascotState;
  onMascotClick?: () => void;
}

export function ChibiHeroModel({ mascotState, onMascotClick }: ChibiHeroModelProps) {
  // References for bone/group animations
  const characterGroup = useRef<THREE.Group>(null);
  const headGroup = useRef<THREE.Group>(null);
  const rightArmGroup = useRef<THREE.Group>(null);
  const leftArmGroup = useRef<THREE.Group>(null);
  const capeRef = useRef<THREE.Mesh>(null);
  const compassNeedleRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);

  // Mech Arms References
  const upperLeftWing = useRef<THREE.Group>(null);
  const upperRightWing = useRef<THREE.Group>(null);
  const lowerLeftWing = useRef<THREE.Group>(null);
  const lowerRightWing = useRef<THREE.Group>(null);

  // Animation values
  const blinkTimer = useRef(0);
  const nextBlink = useRef(3);
  const currentEyeScaleY = useRef(1);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    const pointer = state.pointer; // Mouse coords normalized -1 to 1

    // 1. Floating & Breathing Motion
    if (characterGroup.current) {
      let floatY = Math.sin(time * 2.2) * 0.07;
      let floatRotZ = Math.sin(time * 1.5) * 0.03;

      if (mascotState === 'HAPPY' || mascotState === 'JUMP') {
        floatY = Math.abs(Math.sin(time * 7)) * 0.25;
        floatRotZ = Math.sin(time * 10) * 0.08;
      } else if (mascotState === 'SLEEP') {
        floatY = Math.sin(time * 1.2) * 0.03 - 0.05;
        floatRotZ = 0.02;
      }

      characterGroup.current.position.y = floatY;
      characterGroup.current.rotation.z = THREE.MathUtils.lerp(
        characterGroup.current.rotation.z,
        floatRotZ,
        0.1
      );
    }

    // 2. Head Cursor Tracking (Looks towards mouse when active)
    if (headGroup.current) {
      let targetRotX = 0;
      let targetRotY = 0;
      let targetRotZ = 0;

      if (mascotState === 'SLEEP') {
        targetRotX = 0.35; // Head drooping down
        targetRotY = 0.1;
      } else if (mascotState === 'THINKING') {
        targetRotX = -0.15; // Looking slightly up-left in thought
        targetRotY = -0.4;
        targetRotZ = 0.15;
      } else {
        // Track pointer smoothly
        targetRotY = THREE.MathUtils.clamp(pointer.x * 0.6, -0.6, 0.6);
        targetRotX = THREE.MathUtils.clamp(-pointer.y * 0.5, -0.4, 0.4);
      }

      headGroup.current.rotation.y = THREE.MathUtils.lerp(headGroup.current.rotation.y, targetRotY, 0.1);
      headGroup.current.rotation.x = THREE.MathUtils.lerp(headGroup.current.rotation.x, targetRotX, 0.1);
      headGroup.current.rotation.z = THREE.MathUtils.lerp(headGroup.current.rotation.z, targetRotZ, 0.1);
    }

    // 3. Eye Blinking & Expressions
    blinkTimer.current += delta;
    if (blinkTimer.current > nextBlink.current) {
      currentEyeScaleY.current = 0.08; // Blink closed
      if (blinkTimer.current > nextBlink.current + 0.15) {
        blinkTimer.current = 0;
        nextBlink.current = 2.5 + Math.random() * 3.5; // Next blink in 2.5-6s
        currentEyeScaleY.current = 1;
      }
    } else {
      currentEyeScaleY.current = THREE.MathUtils.lerp(currentEyeScaleY.current, 1, 0.2);
    }

    let targetEyeScaleY = currentEyeScaleY.current;
    if (mascotState === 'SLEEP') targetEyeScaleY = 0.1;
    if (mascotState === 'HAPPY') targetEyeScaleY = 1.2;

    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, targetEyeScaleY, 0.2);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, targetEyeScaleY, 0.2);
    }

    // 4. Arm & Pose State Animations
    if (rightArmGroup.current && leftArmGroup.current) {
      let rArmX = 0;
      let rArmZ = -0.2;
      let lArmX = 0;
      let lArmZ = 0.2;

      if (mascotState === 'WAVE') {
        rArmZ = -1.4 + Math.sin(time * 9) * 0.3;
        rArmX = Math.cos(time * 9) * 0.2;
      } else if (mascotState === 'POINTING') {
        rArmX = -1.2;
        rArmZ = -0.5;
      } else if (mascotState === 'THINKING') {
        rArmX = -1.5;
        rArmZ = -0.2;
        lArmX = 0.3;
      } else if (mascotState === 'HAPPY' || mascotState === 'JUMP') {
        rArmZ = -2.2 + Math.sin(time * 12) * 0.2;
        lArmZ = 2.2 - Math.sin(time * 12) * 0.2;
      }

      rightArmGroup.current.rotation.x = THREE.MathUtils.lerp(rightArmGroup.current.rotation.x, rArmX, 0.12);
      rightArmGroup.current.rotation.z = THREE.MathUtils.lerp(rightArmGroup.current.rotation.z, rArmZ, 0.12);
      leftArmGroup.current.rotation.x = THREE.MathUtils.lerp(leftArmGroup.current.rotation.x, lArmX, 0.12);
      leftArmGroup.current.rotation.z = THREE.MathUtils.lerp(leftArmGroup.current.rotation.z, lArmZ, 0.12);
    }

    // 5. Dynamic Cape Swaying
    if (capeRef.current) {
      const wave = Math.sin(time * 3) * 0.15 + Math.cos(time * 2.5) * 0.1;
      capeRef.current.rotation.x = 0.35 + wave;
    }

    // 6. Chest Compass Needle Spin (when thinking)
    if (compassNeedleRef.current) {
      if (mascotState === 'THINKING') {
        compassNeedleRef.current.rotation.z += delta * 6;
      } else {
        compassNeedleRef.current.rotation.z = THREE.MathUtils.lerp(
          compassNeedleRef.current.rotation.z,
          Math.sin(time * 1.5) * 0.4,
          0.1
        );
      }
    }

    // 7. Mechanical Telemetry Guidance Arms Flexing Animation
    const wingSway = Math.sin(time * 2) * 0.08;
    if (upperLeftWing.current) upperLeftWing.current.rotation.z = 0.6 + wingSway;
    if (upperRightWing.current) upperRightWing.current.rotation.z = -0.6 - wingSway;
    if (lowerLeftWing.current) lowerLeftWing.current.rotation.z = 1.1 + wingSway * 0.8;
    if (lowerRightWing.current) lowerRightWing.current.rotation.z = -1.1 - wingSway * 0.8;
  });

  // Color Palette Tokens
  const rustRed = '#B8502E';
  const darkNavy = '#1C2536';
  const creamWhite = '#F5F2EB';
  const bronzeGold = '#C59B27';
  const visorColor = '#0B0F17';

  return (
    <group
      ref={characterGroup}
      onClick={onMascotClick}
      scale={[1.1, 1.1, 1.1]}
      position={[0, 0, 0]}
    >
      {/* ─── 1. OVERSIZED CHIBI HEAD (60% Height) ─── */}
      <group ref={headGroup} position={[0, 0.65, 0]}>
        {/* Helmet Outer Shell */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.7, 48, 48]} />
          <meshStandardMaterial
            color={rustRed}
            roughness={0.2}
            metalness={0.2}
          />
        </mesh>

        {/* Metallic Bronze Crown Web Lines / Crest */}
        <mesh position={[0, 0.45, 0]}>
          <torusGeometry args={[0.42, 0.02, 16, 32]} />
          <meshStandardMaterial color={bronzeGold} roughness={0.15} metalness={0.9} />
        </mesh>

        {/* Cream Top Dome Accent */}
        <mesh position={[0, 0.28, 0]} castShadow>
          <sphereGeometry args={[0.62, 36, 36, 0, Math.PI * 2, 0, Math.PI * 0.35]} />
          <meshStandardMaterial
            color={creamWhite}
            roughness={0.2}
            metalness={0.1}
          />
        </mesh>

        {/* Glossy Dark Hero Visor Mask Base */}
        <mesh position={[0, 0.02, 0.22]} rotation={[0.1, 0, 0]}>
          <sphereGeometry args={[0.53, 36, 36, 0, Math.PI, 0, Math.PI * 0.7]} />
          <meshStandardMaterial
            color={visorColor}
            roughness={0.06}
            metalness={0.5}
          />
        </mesh>

        {/* Expressive Glowing White Eyes + Dark Metallic Frames */}
        <group position={[0, 0.06, 0.64]}>
          {/* Left Eye Dark Frame Border */}
          <mesh position={[-0.2, 0, -0.02]} scale={[1.15, 1.15, 1]}>
            <capsuleGeometry args={[0.085, 0.14, 16, 16]} />
            <meshStandardMaterial color={darkNavy} roughness={0.1} metalness={0.8} />
          </mesh>
          {/* Left Eye White Glowing Lens */}
          <mesh ref={leftEyeRef} position={[-0.2, 0, 0]}>
            <capsuleGeometry args={[0.075, 0.12, 16, 16]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#FFFFFF"
              emissiveIntensity={2.5}
              roughness={0.05}
            />
          </mesh>

          {/* Right Eye Dark Frame Border */}
          <mesh position={[0.2, 0, -0.02]} scale={[1.15, 1.15, 1]}>
            <capsuleGeometry args={[0.085, 0.14, 16, 16]} />
            <meshStandardMaterial color={darkNavy} roughness={0.1} metalness={0.8} />
          </mesh>
          {/* Right Eye White Glowing Lens */}
          <mesh ref={rightEyeRef} position={[0.2, 0, 0]}>
            <capsuleGeometry args={[0.075, 0.12, 16, 16]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#FFFFFF"
              emissiveIntensity={2.5}
              roughness={0.05}
            />
          </mesh>
        </group>

        {/* Bronze Telemetry Fins / Helmet Ear Horns */}
        <mesh position={[-0.68, 0.1, 0]} rotation={[0, 0, 0.4]}>
          <coneGeometry args={[0.09, 0.35, 16]} />
          <meshStandardMaterial color={bronzeGold} roughness={0.2} metalness={0.8} />
        </mesh>
        <mesh position={[0.68, 0.1, 0]} rotation={[0, 0, -0.4]}>
          <coneGeometry args={[0.09, 0.35, 16]} />
          <meshStandardMaterial color={bronzeGold} roughness={0.2} metalness={0.8} />
        </mesh>
      </group>

      {/* ─── 2. TINY HERO TORSO ─── */}
      <group position={[0, -0.15, 0]}>
        {/* Chest Suit */}
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.28, 0.45, 32]} />
          <meshStandardMaterial color={darkNavy} roughness={0.25} metalness={0.3} />
        </mesh>

        {/* Rust Red Chest Armor Plate */}
        <mesh position={[0, 0.04, 0.08]} castShadow>
          <boxGeometry args={[0.34, 0.28, 0.32]} />
          <meshStandardMaterial color={rustRed} roughness={0.2} metalness={0.2} />
        </mesh>

        {/* Gold Chest Trim Lines */}
        <mesh position={[0, 0.12, 0.25]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.36, 0.03, 0.03]} />
          <meshStandardMaterial color={bronzeGold} roughness={0.15} metalness={0.9} />
        </mesh>

        {/* Dark Navy Waist Belt & Trim */}
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.08, 32]} />
          <meshStandardMaterial color={darkNavy} roughness={0.3} metalness={0.3} />
        </mesh>

        {/* Belt Buckle */}
        <mesh position={[0, -0.18, 0.27]}>
          <boxGeometry args={[0.09, 0.07, 0.03]} />
          <meshStandardMaterial color={bronzeGold} roughness={0.2} metalness={0.9} />
        </mesh>

        {/* ─── CHEST COMPASS EMBLEM ─── */}
        <group position={[0, 0.06, 0.26]}>
          {/* Bronze Ring */}
          <mesh>
            <torusGeometry args={[0.085, 0.016, 16, 32]} />
            <meshStandardMaterial color={bronzeGold} roughness={0.15} metalness={0.95} />
          </mesh>
          {/* Compass Needle (Rotates) */}
          <group ref={compassNeedleRef}>
            <mesh position={[0, 0.035, 0.005]} rotation={[0, 0, 0]}>
              <coneGeometry args={[0.02, 0.07, 4]} />
              <meshStandardMaterial color={rustRed} roughness={0.2} metalness={0.5} />
            </mesh>
            <mesh position={[0, -0.035, 0.005]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.02, 0.07, 4]} />
              <meshStandardMaterial color={creamWhite} roughness={0.2} metalness={0.5} />
            </mesh>
          </group>
        </group>

        {/* ─── MINIATURE COLLEGE BACKPACK ─── */}
        <group position={[0, 0.02, -0.28]}>
          <mesh castShadow>
            <boxGeometry args={[0.26, 0.32, 0.16]} />
            <meshStandardMaterial color={darkNavy} roughness={0.4} metalness={0.1} />
          </mesh>
          {/* Pocket */}
          <mesh position={[0, -0.05, -0.09]}>
            <boxGeometry args={[0.2, 0.14, 0.06]} />
            <meshStandardMaterial color={bronzeGold} roughness={0.3} metalness={0.4} />
          </mesh>

          {/* ─── 4 MECHANICAL TELEMETRY GUIDANCE ARMS (Inspired by Mech Arms) ─── */}
          {/* Upper Left Wing */}
          <group ref={upperLeftWing} position={[-0.14, 0.12, -0.04]} rotation={[0.4, 0, 0.6]}>
            <mesh position={[-0.22, 0.18, 0]}>
              <boxGeometry args={[0.42, 0.04, 0.04]} />
              <meshStandardMaterial color={bronzeGold} roughness={0.2} metalness={0.9} />
            </mesh>
            <mesh position={[-0.42, 0.36, 0]} rotation={[0, 0, 0.5]}>
              <coneGeometry args={[0.05, 0.3, 16]} />
              <meshStandardMaterial color={rustRed} roughness={0.2} metalness={0.5} />
            </mesh>
          </group>

          {/* Upper Right Wing */}
          <group ref={upperRightWing} position={[0.14, 0.12, -0.04]} rotation={[0.4, 0, -0.6]}>
            <mesh position={[0.22, 0.18, 0]}>
              <boxGeometry args={[0.42, 0.04, 0.04]} />
              <meshStandardMaterial color={bronzeGold} roughness={0.2} metalness={0.9} />
            </mesh>
            <mesh position={[0.42, 0.36, 0]} rotation={[0, 0, -0.5]}>
              <coneGeometry args={[0.05, 0.3, 16]} />
              <meshStandardMaterial color={rustRed} roughness={0.2} metalness={0.5} />
            </mesh>
          </group>

          {/* Lower Left Wing */}
          <group ref={lowerLeftWing} position={[-0.12, -0.08, -0.04]} rotation={[-0.2, 0, 1.1]}>
            <mesh position={[-0.18, 0.14, 0]}>
              <boxGeometry args={[0.34, 0.035, 0.035]} />
              <meshStandardMaterial color={bronzeGold} roughness={0.2} metalness={0.9} />
            </mesh>
            <mesh position={[-0.34, 0.28, 0]} rotation={[0, 0, 0.4]}>
              <coneGeometry args={[0.04, 0.24, 16]} />
              <meshStandardMaterial color={rustRed} roughness={0.2} metalness={0.5} />
            </mesh>
          </group>

          {/* Lower Right Wing */}
          <group ref={lowerRightWing} position={[0.12, -0.08, -0.04]} rotation={[-0.2, 0, -1.1]}>
            <mesh position={[0.18, 0.14, 0]}>
              <boxGeometry args={[0.34, 0.035, 0.035]} />
              <meshStandardMaterial color={bronzeGold} roughness={0.2} metalness={0.9} />
            </mesh>
            <mesh position={[0.34, 0.28, 0]} rotation={[0, 0, -0.4]}>
              <coneGeometry args={[0.04, 0.24, 16]} />
              <meshStandardMaterial color={rustRed} roughness={0.2} metalness={0.5} />
            </mesh>
          </group>
        </group>

        {/* ─── FLUTTERING HERO CAPE ─── */}
        <mesh ref={capeRef} position={[0, 0.15, -0.22]} rotation={[0.35, 0, 0]}>
          <planeGeometry args={[0.42, 0.65, 12, 12]} />
          <meshStandardMaterial
            color={rustRed}
            side={THREE.DoubleSide}
            roughness={0.4}
            metalness={0.1}
          />
        </mesh>
      </group>

      {/* ─── 3. ARMS & HANDS ─── */}
      {/* Right Arm */}
      <group ref={rightArmGroup} position={[-0.32, 0.02, 0]}>
        <mesh position={[0, -0.12, 0]}>
          <capsuleGeometry args={[0.06, 0.16, 16, 16]} />
          <meshStandardMaterial color={rustRed} roughness={0.3} />
        </mesh>

        {/* Metallic Bronze Gauntlet Cuff */}
        <mesh position={[0, -0.16, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.06, 16]} />
          <meshStandardMaterial color={bronzeGold} roughness={0.15} metalness={0.9} />
        </mesh>

        {/* Glove */}
        <mesh position={[0, -0.22, 0]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color={creamWhite} roughness={0.2} />
        </mesh>
      </group>

      {/* Left Arm */}
      <group ref={leftArmGroup} position={[0.32, 0.02, 0]}>
        <mesh position={[0, -0.12, 0]}>
          <capsuleGeometry args={[0.06, 0.16, 16, 16]} />
          <meshStandardMaterial color={rustRed} roughness={0.3} />
        </mesh>

        {/* Metallic Bronze Gauntlet Cuff */}
        <mesh position={[0, -0.16, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.06, 16]} />
          <meshStandardMaterial color={bronzeGold} roughness={0.15} metalness={0.9} />
        </mesh>

        {/* Glove */}
        <mesh position={[0, -0.22, 0]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color={creamWhite} roughness={0.2} />
        </mesh>
      </group>

      {/* ─── 4. LEGS & BOOTS ─── */}
      <group position={[0, -0.48, 0]}>
        {/* Left Leg */}
        <mesh position={[-0.12, -0.08, 0]}>
          <capsuleGeometry args={[0.065, 0.14, 16, 16]} />
          <meshStandardMaterial color={darkNavy} roughness={0.3} />
        </mesh>
        {/* Left Boot */}
        <mesh position={[-0.12, -0.18, 0.03]}>
          <boxGeometry args={[0.11, 0.09, 0.16]} />
          <meshStandardMaterial color={bronzeGold} roughness={0.2} metalness={0.8} />
        </mesh>

        {/* Right Leg */}
        <mesh position={[0.12, -0.08, 0]}>
          <capsuleGeometry args={[0.065, 0.14, 16, 16]} />
          <meshStandardMaterial color={darkNavy} roughness={0.3} />
        </mesh>
        {/* Right Boot */}
        <mesh position={[0.12, -0.18, 0.03]}>
          <boxGeometry args={[0.11, 0.09, 0.16]} />
          <meshStandardMaterial color={bronzeGold} roughness={0.2} metalness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

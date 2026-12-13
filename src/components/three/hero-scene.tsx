'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

type Props = { src: string; aspect: number; onReady?: () => void; accent: string; accent2: string };

/* ── Shaders ──────────────────────────────────────────────────
   Portrait: samples the photo unchanged (identity preserved); only a rounded-rect alpha mask
   and a one-off reveal wipe are applied. Frame: animated holographic gradient ring with a
   highlight that follows the pointer. */

const portraitVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const portraitFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReveal;
  uniform float uAspect;
  uniform vec3 uEdge;
  varying vec2 vUv;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float d = roundedBox(p, vec2(uAspect * 0.5, 0.5), 0.07);
    float mask = 1.0 - smoothstep(-0.004, 0.0, d);

    vec4 tex = texture2D(uMap, vUv);

    // Bottom-to-top reveal with a thin glowing edge (only during the intro).
    float line = uReveal * 1.15 - 0.075;
    float shown = 1.0 - smoothstep(line - 0.02, line, vUv.y);
    float edge = (1.0 - smoothstep(0.0, 0.012, abs(vUv.y - line))) * (1.0 - step(0.999, uReveal));

    vec3 color = tex.rgb + uEdge * edge * 1.5;
    gl_FragColor = vec4(color, mask * max(shown, edge));
    #include <colorspace_fragment>
  }
`;

const frameFragment = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uAspect;
  uniform vec2 uMouse;
  uniform vec3 uA;
  uniform vec3 uB;
  uniform vec3 uC;
  varying vec2 vUv;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float d = roundedBox(p, vec2(uAspect * 0.5, 0.5) * 0.93, 0.075);
    float ring = 1.0 - smoothstep(0.0, 0.006, abs(d));
    float glow = exp(-abs(d) * 28.0) * 0.55;

    float ang = atan(p.y, p.x) / 6.28318 + 0.5;
    float t = fract(ang + uTime * 0.06);
    vec3 col = mix(uA, uB, smoothstep(0.0, 0.5, t));
    col = mix(col, uC, smoothstep(0.5, 1.0, t));

    // Pointer-following highlight on the nearest part of the frame.
    float m = exp(-length(p - uMouse * vec2(uAspect, 1.0) * 0.6) * 4.0);
    float sweep = smoothstep(0.0, 1.0, uReveal);
    float a = (ring + glow) * sweep * (0.75 + m * 1.4);
    gl_FragColor = vec4(col * (1.0 + m), a);
  }
`;

function Portrait({ src, aspect, onReady, accent }: { src: string; aspect: number; onReady?: () => void; accent: string }) {
  const texture = useTexture(src, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
  });
  const mat = useRef<THREE.ShaderMaterial>(null);
  const start = useRef<number | null>(null);

  const uniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uReveal: { value: 0 },
      uAspect: { value: aspect },
      uEdge: { value: new THREE.Color(accent) },
    }),
    [texture, aspect, accent],
  );

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  useFrame(({ clock }) => {
    if (!mat.current) return;
    start.current ??= clock.elapsedTime;
    const t = Math.min((clock.elapsedTime - start.current) / 1.6, 1);
    mat.current.uniforms.uReveal!.value = 1 - Math.pow(1 - t, 3);
  });

  const h = 3;
  return (
    <mesh position={[0, 0, 0.02]}>
      <planeGeometry args={[h * aspect, h]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={portraitVertex}
        fragmentShader={portraitFragment}
        transparent
        toneMapped={false}
      />
    </mesh>
  );
}

function Frame({ aspect, colors }: { aspect: number; colors: [string, string, string] }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const pointer = useThree((s) => s.pointer);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uAspect: { value: aspect },
      uMouse: { value: new THREE.Vector2() },
      uA: { value: new THREE.Color(colors[0]) },
      uB: { value: new THREE.Color(colors[1]) },
      uC: { value: new THREE.Color(colors[2]) },
    }),
    [aspect, colors],
  );
  useFrame(({ clock }, dt) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uTime!.value = clock.elapsedTime;
    u.uReveal!.value = Math.min(u.uReveal!.value + dt * 0.7, 1);
    (u.uMouse!.value as THREE.Vector2).lerp(pointer, 0.08);
  });
  const h = 3 / 0.93;
  return (
    <mesh position={[0, 0, -0.01]}>
      <planeGeometry args={[h * aspect * 1.12, h * 1.12]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={portraitVertex}
        fragmentShader={frameFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

/** Deterministic PRNG (mulberry32) — keeps render pure and the particle layout stable. */
function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ParticleOrbit({ count, colors }: { count: number; colors: [string, string, string] }) {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = colors.map((c) => new THREE.Color(c));
    const rand = seededRandom(2040);
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = 2.3 + rand() * 0.9 + (rand() < 0.15 ? rand() * 1.2 : 0);
      const y = (rand() - 0.5) * 0.35;
      pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
      const c = palette[i % 3]!;
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, [count, colors]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.12;
  });

  return (
    <group rotation={[0.42, 0, -0.18]}>
      <points ref={ref} geometry={geometry}>
        <pointsMaterial
          size={0.035}
          vertexColors
          transparent
          opacity={0.85}
          depthWrite={false}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

function OrbitRings({ color }: { color: string }) {
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (a.current) a.current.rotation.z += dt * 0.15;
    if (b.current) b.current.rotation.z -= dt * 0.1;
  });
  return (
    <group position={[0, 0, -0.6]}>
      <mesh ref={a} rotation={[1.2, 0.2, 0]}>
        <torusGeometry args={[2.55, 0.006, 8, 160]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh ref={b} rotation={[1.35, -0.35, 0.4]}>
        <torusGeometry args={[2.9, 0.004, 8, 160]} />
        <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={0.3} metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}

/** Pointer-following light + depth parallax + gentle float. */
function Rig({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const intro = useRef(0);
  useFrame(({ pointer, clock }, dt) => {
    intro.current = Math.min(intro.current + dt * 0.8, 1);
    const e = 1 - Math.pow(1 - intro.current, 3);
    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, pointer.x * 0.28, 0.06);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -pointer.y * 0.18, 0.06);
      group.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.06;
      group.current.scale.setScalar(0.86 + 0.14 * e);
    }
    if (light.current) {
      light.current.position.x = THREE.MathUtils.lerp(light.current.position.x, pointer.x * 3, 0.1);
      light.current.position.y = THREE.MathUtils.lerp(light.current.position.y, pointer.y * 3, 0.1);
    }
  });
  return (
    <>
      <pointLight ref={light} position={[0, 0, 2.5]} intensity={14} distance={9} color="#7dd3fc" />
      <group ref={group}>{children}</group>
    </>
  );
}

/** Pauses rendering when the hero is scrolled out of view or the tab is hidden. */
function VisibilityLoop({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setFrameloop(entry?.isIntersecting ? 'always' : 'never'), {
      threshold: 0.01,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [target, setFrameloop]);
  return null;
}

export default function HeroScene({ src, aspect, onReady, accent, accent2 }: Props) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [mobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches);
  const colors = useMemo<[string, string, string]>(() => ['#22d3ee', accent, accent2], [accent, accent2]);

  return (
    <div ref={wrapper} className="absolute inset-0">
      <Canvas
        dpr={[1, mobile ? 1.5 : 1.75]}
        camera={{ position: [0, 0, 6.2], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        aria-hidden
      >
        <VisibilityLoop target={wrapper} />
        <ambientLight intensity={0.25} />
        <Rig>
          <OrbitRings color={accent} />
          <ParticleOrbit count={mobile ? 500 : 1400} colors={colors} />
          <Frame aspect={aspect} colors={colors} />
          <Portrait src={src} aspect={aspect} onReady={onReady} accent={accent} />
        </Rig>
      </Canvas>
    </div>
  );
}

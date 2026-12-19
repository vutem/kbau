"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { heroProgress } from "@/lib/heroProgress";

/* ---------- geometrias procedurais ---------- */

function lathe(points: [number, number][], seg = 96) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}

function bunTopGeo() {
  // de baixo para cima, para as normais apontarem para fora
  const pts: [number, number][] = [[0, 0], [1.35, 0], [1.5, 0.02]];
  const n = 28;
  for (let i = n; i >= 0; i--) {
    const t = (i / n) * (Math.PI / 2);
    pts.push([Math.max(0.0001, Math.sin(t) * 1.52), Math.pow(Math.cos(t), 0.75) * 0.95 + 0.08]);
  }
  return lathe(pts);
}

function slabGeo(r: number, h: number, bevel: number) {
  const pts: [number, number][] = [[0, 0]];
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (i / n) * Math.PI;
    pts.push([r - bevel + Math.cos(a) * bevel, h / 2 + Math.sin(a) * (h / 2)]);
  }
  pts.push([0, h]);
  return lathe(pts);
}

function pattyGeo() {
  const g = slabGeo(1.6, 0.4, 0.2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = Math.sin(x * 9.1 + z * 4.3) * Math.cos(z * 7.7 - y * 3) * 0.025 + Math.sin(x * 23 + z * 19) * 0.012;
    const r = Math.hypot(x, z);
    if (r > 0.01) {
      p.setX(i, x * (1 + n));
      p.setZ(i, z * (1 + n));
    }
    p.setY(i, y + n * 0.6);
  }
  g.computeVertexNormals();
  return g;
}

function cheeseGeo() {
  const g = new THREE.PlaneGeometry(2.9, 2.9, 48, 48);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const r = Math.hypot(x, z);
    const droop = Math.max(0, r - 1.35);
    p.setY(i, -droop * droop * 1.6 - droop * 0.2);
    const k = r > 1.35 ? 1 - droop * 0.18 : 1;
    p.setX(i, x * k);
    p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

function lettuceGeo() {
  const g = new THREE.CircleGeometry(1.85, 160, 0, Math.PI * 2);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const r = Math.hypot(x, z);
    const a = Math.atan2(z, x);
    const edge = Math.max(0, (r - 1.2) / 0.65);
    p.setY(i, Math.sin(a * 13) * 0.09 * edge + Math.sin(a * 5 + 1) * 0.05 * edge - edge * 0.12);
    const rr = 1 + Math.sin(a * 7) * 0.04 * edge;
    p.setX(i, x * rr);
    p.setZ(i, z * rr);
  }
  g.computeVertexNormals();
  return g;
}

/* ---------- burger ---------- */

type Part = { key: string; y: number; node: React.ReactNode };

function Burger({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const parts = useRef<(THREE.Object3D | null)[]>([]);

  const geos = useMemo(
    () => ({
      bunTop: bunTopGeo(),
      bunBottom: slabGeo(1.5, 0.5, 0.22),
      patty: pattyGeo(),
      cheese: cheeseGeo(),
      lettuce: lettuceGeo(),
      tomato: slabGeo(0.78, 0.14, 0.06),
      sauce: slabGeo(1.42, 0.06, 0.03),
      seed: new THREE.SphereGeometry(0.045, 10, 8),
    }),
    []
  );

  const mats = useMemo(
    () => ({
      bun: new THREE.MeshPhysicalMaterial({ color: "#d88a35", roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.4, sheenColor: new THREE.Color("#ffcf8a") }),
      bunIn: new THREE.MeshStandardMaterial({ color: "#f0c486", roughness: 0.9 }),
      patty: new THREE.MeshStandardMaterial({ color: "#3b1a0c", roughness: 0.85, metalness: 0.05 }),
      cheese: new THREE.MeshPhysicalMaterial({ color: "#ffb321", roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide }),
      lettuce: new THREE.MeshStandardMaterial({ color: "#7fc243", roughness: 0.6, side: THREE.DoubleSide }),
      tomato: new THREE.MeshPhysicalMaterial({ color: "#d8352a", roughness: 0.3, clearcoat: 0.8 }),
      sauce: new THREE.MeshPhysicalMaterial({ color: "#fff0c4", roughness: 0.25, clearcoat: 1 }),
      seed: new THREE.MeshStandardMaterial({ color: "#fff3d6", roughness: 0.6 }),
    }),
    []
  );

  const seeds = useMemo(() => {
    const arr: { p: [number, number, number]; r: [number, number, number] }[] = [];
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 46; i++) {
      const t = Math.acos(1 - rnd() * 0.72);
      const a = rnd() * Math.PI * 2;
      const r = Math.sin(t) * 1.52;
      const y = Math.pow(Math.cos(t), 0.75) * 0.95 + 0.085;
      arr.push({ p: [Math.cos(a) * r, y, Math.sin(a) * r], r: [rnd() * 3, a, t] });
    }
    return arr;
  }, []);

  // pilha (posição base em y, de baixo para cima)
  const stack: Part[] = [
    { key: "bunBottom", y: 0, node: <mesh geometry={geos.bunBottom} material={mats.bun} /> },
    { key: "lettuce", y: 0.52, node: <mesh geometry={geos.lettuce} material={mats.lettuce} position={[0, 0.06, 0]} /> },
    {
      key: "tomato",
      y: 0.64,
      node: (
        <group>
          {[0, 1, 2].map((i) => (
            <mesh key={i} geometry={geos.tomato} material={mats.tomato} position={[Math.cos(i * 2.1) * 0.75, 0, Math.sin(i * 2.1) * 0.75]} />
          ))}
        </group>
      ),
    },
    { key: "patty", y: 0.8, node: <mesh geometry={geos.patty} material={mats.patty} /> },
    { key: "cheese", y: 1.22, node: <mesh geometry={geos.cheese} material={mats.cheese} rotation={[0, Math.PI / 4, 0]} /> },
    { key: "sauce", y: 1.26, node: <mesh geometry={geos.sauce} material={mats.sauce} /> },
    {
      key: "bunTop",
      y: 1.32,
      node: (
        <group>
          <mesh geometry={geos.bunTop} material={mats.bun} />
          {seeds.map((sd, i) => (
            <mesh key={i} geometry={geos.seed} material={mats.seed} position={sd.p} rotation={sd.r} scale={[1.6, 0.7, 0.9]} />
          ))}
        </group>
      ),
    },
  ];

  const smooth = useRef(0);
  useFrame((state, dt) => {
    const target = reduced ? 0 : heroProgress.value;
    smooth.current += (target - smooth.current) * Math.min(1, dt * 5);
    const p = smooth.current;
    // explode: abre até 0.75, fecha de novo no final
    const open = Math.sin(Math.min(1, p / 0.85) * Math.PI) ** 0.8;
    stack.forEach((s, i) => {
      const o = parts.current[i];
      if (!o) return;
      o.position.y = s.y + (i - 3) * open * 0.55 - 0.6;
      o.rotation.y = (i - 3) * open * 0.12;
    });
    if (group.current) {
      const t = state.clock.elapsedTime;
      group.current.rotation.y = (reduced ? 0 : t * 0.18) + p * Math.PI * 1.6;
      group.current.rotation.x = 0.32 - open * 0.12 + Math.sin(t * 0.6) * 0.02;
      group.current.position.y = Math.sin(t * 0.9) * 0.05;
    }
  });

  return (
    <group ref={group} scale={0.82}>
      {stack.map((s, i) => (
        <group key={s.key} ref={(el) => { parts.current[i] = el; }} position={[0, s.y - 0.6, 0]}>
          {s.node}
        </group>
      ))}
    </group>
  );
}

/* ---------- brasas ---------- */

function Embers({ count = 260 }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = Math.random() * 7 - 3.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
      speeds[i] = 0.2 + Math.random() * 0.6;
    }
    return { positions, speeds };
  }, [count]);

  useFrame((state, dt) => {
    const pts = ref.current;
    if (!pts) return;
    const a = pts.geometry.attributes.position as THREE.BufferAttribute;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      let y = a.getY(i) + speeds[i] * dt;
      if (y > 3.6) y = -3.5;
      a.setY(i, y);
      a.setX(i, a.getX(i) + Math.sin(t + i) * dt * 0.08);
    }
    a.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#ff7a1a" transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation />
    </points>
  );
}

export default function Burger3D({ reduced = false, active = true }: { reduced?: boolean; active?: boolean }) {
  const small = typeof window !== "undefined" && window.innerWidth < 768;
  return (
    <Canvas
      dpr={small ? [1, 1.5] : [1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 1.1, 7.2], fov: 34 }}
      gl={{ antialias: !small, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
      className="animate-[fadein_.8s_ease-out]"
    >
      <ambientLight intensity={0.35} color="#ffd9b0" />
      <hemisphereLight args={["#ffe2c0", "#200800", 0.6]} />
      <directionalLight position={[3, 5, 4]} intensity={2.6} color="#fff1dc" castShadow />
      <pointLight position={[-4, 1, -2]} intensity={30} color="#ff5a1f" distance={12} />
      <pointLight position={[4, -2, 2]} intensity={12} color="#ff8a3d" distance={10} />
      <spotLight position={[0, 6, 2]} angle={0.5} penumbra={1} intensity={40} color="#ffd29a" />
      <Burger reduced={reduced} />
      {!reduced && <Embers count={small ? 120 : 220} />}
    </Canvas>
  );
}

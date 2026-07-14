"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TerritoryId } from "@/lib/territory";

const themes: Record<TerritoryId, {
  sky: string;
  fog: string;
  ground: string;
  accent: string;
  water: string;
  light: string;
}> = {
  jardin: { sky: "#567d93", fog: "#b9c8a9", ground: "#345b38", accent: "#e2a56a", water: "#4f8f98", light: "#ffe2a6" },
  foret: { sky: "#162f32", fog: "#4d6655", ground: "#173c2b", accent: "#7d9b63", water: "#315e65", light: "#c7dfa4" },
  fleuve: { sky: "#2d526c", fog: "#9cb0a4", ground: "#315443", accent: "#d7c18b", water: "#3f8498", light: "#d6f4ff" },
  observatoire: { sky: "#07152e", fog: "#1e2f4f", ground: "#222e3b", accent: "#7388c9", water: "#263b58", light: "#a9cbff" },
  sommets: { sky: "#587793", fog: "#c8d6d3", ground: "#6e7f83", accent: "#e5ece7", water: "#729aa3", light: "#fff3cf" },
  temple: { sky: "#382d47", fog: "#8e7963", ground: "#4f5840", accent: "#b9915b", water: "#5e7475", light: "#ffe0a0" },
  volcan: { sky: "#2c1016", fog: "#5f2e28", ground: "#2c2522", accent: "#d76132", water: "#71352c", light: "#ff9a50" },
  ciel: { sky: "#11103a", fog: "#2c2b61", ground: "#31345b", accent: "#a887dd", water: "#384f7d", light: "#dbcaff" }
};

type Props = {
  territory: TerritoryId;
  reducedMotion?: boolean;
};

type PlayerState = {
  position: { x: number; y: number };
  direction: "front" | "back" | "left" | "right";
  moving: boolean;
};

const defaultPlayer: PlayerState = { position: { x: 50, y: 78 }, direction: "front", moving: false };

function MountainRange({ color, z, scale = 1 }: { color: string; z: number; scale?: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.035 + z) * 0.012;
  });
  const peaks = useMemo(() => Array.from({ length: 9 }, (_, index) => ({
    x: (index - 4) * 2.5,
    y: 0.6 + ((index * 37) % 5) * 0.23,
    s: 1.4 + ((index * 19) % 7) * 0.18
  })), []);
  return <group ref={group} position={[0, -1.3, z]} scale={scale}>
    {peaks.map((peak, index) => <mesh key={index} position={[peak.x, peak.y, 0]} rotation={[0, 0, index % 2 ? -0.05 : 0.05]}>
      <coneGeometry args={[peak.s, peak.s * 2.4, 4]} />
      <meshStandardMaterial color={color} roughness={1} metalness={0} />
    </mesh>)}
  </group>;
}

function Tree({ x, z, scale, color }: { x: number; z: number; scale: number; color: string }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.45 + x) * 0.012;
  });
  return <group ref={group} position={[x, -1.2, z]} scale={scale}>
    <mesh position={[0, 0.9, 0]}>
      <cylinderGeometry args={[0.09, 0.14, 1.8, 7]} />
      <meshStandardMaterial color="#4a3426" roughness={1} />
    </mesh>
    {[0, 0.48, 0.88].map((y, index) => <mesh key={index} position={[0, 1.65 + y, 0]}>
      <coneGeometry args={[0.72 - index * 0.12, 1.25, 8]} />
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>)}
  </group>;
}

function Forest({ theme }: { theme: typeof themes[TerritoryId] }) {
  const trees = useMemo(() => Array.from({ length: 42 }, (_, index) => ({
    x: -7 + ((index * 29) % 140) / 10,
    z: -4 - ((index * 43) % 85) / 10,
    scale: 0.55 + ((index * 17) % 45) / 100
  })), []);
  return <>{trees.map((tree, index) => <Tree key={index} {...tree} color={index % 3 === 0 ? theme.accent : theme.ground} />)}</>;
}

function Water({ color }: { color: string }) {
  const material = useRef<THREE.MeshPhysicalMaterial>(null);
  useFrame((state) => {
    if (!material.current) return;
    material.current.roughness = 0.18 + Math.sin(state.clock.elapsedTime * 0.7) * 0.04;
  });
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.31, 1.4]}>
    <planeGeometry args={[18, 7, 32, 18]} />
    <meshPhysicalMaterial ref={material} color={color} transparent opacity={0.62} roughness={0.18} metalness={0.08} clearcoat={0.8} clearcoatRoughness={0.2} />
  </mesh>;
}

function Temple({ theme }: { theme: typeof themes[TerritoryId] }) {
  return <group position={[0, -1.15, -3.6]}>
    <mesh position={[0, 1.45, 0]}>
      <boxGeometry args={[4.4, 2.8, 2.4]} />
      <meshStandardMaterial color="#75644f" roughness={0.85} />
    </mesh>
    {[-1.55, -0.52, 0.52, 1.55].map((x) => <mesh key={x} position={[x, 1.35, 1.35]}>
      <cylinderGeometry args={[0.18, 0.22, 2.7, 16]} />
      <meshStandardMaterial color="#b49a72" roughness={0.75} />
    </mesh>)}
    <mesh position={[0, 3.18, 0.2]} rotation={[0, 0, Math.PI / 4]}>
      <boxGeometry args={[2.5, 2.5, 0.35]} />
      <meshStandardMaterial color="#8d7556" roughness={0.9} />
    </mesh>
    <pointLight position={[0, 1.4, 2]} color={theme.light} intensity={9} distance={8} decay={2} />
  </group>;
}

function FloatingIsland({ theme }: { theme: typeof themes[TerritoryId] }) {
  const island = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!island.current) return;
    island.current.position.y = Math.sin(state.clock.elapsedTime * 0.42) * 0.12;
    island.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.08;
  });
  return <group ref={island} position={[0, 0.1, -3.3]}>
    <mesh rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[2.2, 2.5, 9]} />
      <meshStandardMaterial color={theme.ground} roughness={0.92} />
    </mesh>
    <mesh position={[0, 0.4, 0]}>
      <cylinderGeometry args={[2.2, 2.1, 0.55, 12]} />
      <meshStandardMaterial color={theme.accent} roughness={0.85} />
    </mesh>
  </group>;
}

function Stars({ color }: { color: string }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(900);
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = (Math.random() - 0.5) * 28;
      positions[i + 1] = Math.random() * 12;
      positions[i + 2] = -4 - Math.random() * 16;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);
  useFrame((state) => {
    if (points.current) points.current.rotation.y = state.clock.elapsedTime * 0.006;
  });
  return <points ref={points} geometry={geometry}>
    <pointsMaterial color={color} size={0.055} transparent opacity={0.8} sizeAttenuation />
  </points>;
}



type ObjectPulseProps = {
  id: string;
  activeId: string | null;
  x: number;
  y: number;
  color: string;
  kind: "door" | "water" | "telescope" | "altar" | "tree" | "boat" | "star" | "forge";
};

function ObjectPulse({ id, activeId, x, y, color, kind }: ObjectPulseProps) {
  const group = useRef<THREE.Group>(null);
  const active = id === activeId;
  const worldX = (x - 50) / 7.2;
  const worldZ = (y - 60) / 7.5 + 1.2;
  useFrame((state, delta) => {
    if (!group.current) return;
    const targetScale = active ? 1.18 : 1;
    group.current.scale.x = THREE.MathUtils.damp(group.current.scale.x, targetScale, 8, delta);
    group.current.scale.y = THREE.MathUtils.damp(group.current.scale.y, targetScale, 8, delta);
    group.current.scale.z = THREE.MathUtils.damp(group.current.scale.z, targetScale, 8, delta);
    if (kind === "door") group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, active ? -1.05 : 0, 5, delta);
    if (kind === "boat") group.current.rotation.z = Math.sin(state.clock.elapsedTime * (active ? 2.4 : 1.1)) * (active ? 0.09 : 0.035);
    if (kind === "telescope") group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, active ? 0.75 : -0.25, 4, delta);
    if (kind === "star") group.current.rotation.y += delta * (active ? 1.6 : 0.25);
    if (kind === "tree") group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.8) * (active ? 0.045 : 0.012);
  });

  const emissive = active ? 2.6 : 0.45;
  return <group ref={group} position={[worldX, -1.05, worldZ]}>
    {kind === "door" && <mesh position={[0, 0.85, 0]} castShadow>
      <boxGeometry args={[0.65, 1.7, 0.12]} />
      <meshStandardMaterial color="#6f4d31" emissive={color} emissiveIntensity={emissive * 0.18} roughness={0.75} />
    </mesh>}
    {kind === "water" && <>
      {[0.45, 0.75, 1.05].map((radius, index) => <mesh key={radius} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03 + index * 0.005, 0]}>
        <ringGeometry args={[radius - 0.025, radius, 40]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.55 - index * 0.12 : 0.14} />
      </mesh>)}
    </>}
    {kind === "telescope" && <>
      <mesh position={[0, 0.65, 0]} rotation={[0, 0, -0.45]} castShadow>
        <cylinderGeometry args={[0.12, 0.16, 1.3, 18]} />
        <meshStandardMaterial color="#665d72" emissive={color} emissiveIntensity={emissive * 0.2} metalness={0.45} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.06, 0.1, 1.1, 12]} /><meshStandardMaterial color="#463c3b" /></mesh>
    </>}
    {kind === "altar" && <mesh position={[0, 0.35, 0]} castShadow>
      <cylinderGeometry args={[0.52, 0.65, 0.7, 8]} />
      <meshStandardMaterial color="#8f795d" emissive={color} emissiveIntensity={emissive * 0.25} roughness={0.82} />
    </mesh>}
    {kind === "tree" && <>
      <mesh position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.16, 0.24, 1.5, 10]} /><meshStandardMaterial color="#4c3525" roughness={1} /></mesh>
      <mesh position={[0, 1.7, 0]} castShadow><sphereGeometry args={[0.72, 18, 15]} /><meshStandardMaterial color="#497747" emissive={color} emissiveIntensity={emissive * 0.12} roughness={0.9} /></mesh>
    </>}
    {kind === "boat" && <mesh position={[0, 0.22, 0]} castShadow>
      <boxGeometry args={[1.15, 0.25, 0.45]} />
      <meshStandardMaterial color="#735138" emissive={color} emissiveIntensity={emissive * 0.12} roughness={0.76} />
    </mesh>}
    {kind === "star" && <mesh position={[0, 1.2, 0]}>
      <octahedronGeometry args={[0.38, 0]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={emissive} roughness={0.16} />
    </mesh>}
    {kind === "forge" && <>
      <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.9, 0.55, 0.75]} /><meshStandardMaterial color="#332925" roughness={0.95} /></mesh>
      <pointLight position={[0, 0.9, 0]} color="#ff713c" intensity={active ? 8 : 2.3} distance={4} decay={2} />
    </>}
    <pointLight position={[0, 1.2, 0]} color={color} intensity={active ? 5.2 : 0.45} distance={active ? 4.6 : 2.1} decay={2} />
  </group>;
}

const objectLandmarks: Record<TerritoryId, Array<{id:string;x:number;y:number;kind:ObjectPulseProps["kind"]}>> = {
  jardin:[{id:"tree",x:28,y:48,kind:"tree"},{id:"pond",x:68,y:62,kind:"water"}],
  foret:[{id:"cabin",x:74,y:43,kind:"door"}],
  fleuve:[{id:"boat",x:64,y:58,kind:"boat"},{id:"stone",x:31,y:68,kind:"water"}],
  observatoire:[{id:"telescope",x:66,y:42,kind:"telescope"},{id:"star",x:78,y:24,kind:"star"}],
  sommets:[{id:"summit",x:69,y:31,kind:"star"}],
  temple:[{id:"altar",x:52,y:42,kind:"altar"},{id:"pool",x:30,y:72,kind:"water"},{id:"archive",x:77,y:62,kind:"door"}],
  volcan:[{id:"forge",x:27,y:68,kind:"forge"},{id:"crater",x:56,y:32,kind:"forge"}],
  ciel:[{id:"comet",x:78,y:24,kind:"star"},{id:"constellation",x:24,y:34,kind:"star"}],
};

function PlayerAvatar3D({ player, color }: { player: PlayerState; color: string }) {
  const group = useRef<THREE.Group>(null);
  const targetX = (player.position.x - 50) / 7.2;
  const targetZ = (player.position.y - 60) / 7.5 + 1.2;
  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, targetX, 8, delta);
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, targetZ, 8, delta);
    const bob = player.moving ? Math.abs(Math.sin(state.clock.elapsedTime * 8)) * 0.08 : Math.sin(state.clock.elapsedTime * 1.7) * 0.025;
    group.current.position.y = -1.1 + bob;
    const rotations = { front: 0, back: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 };
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, rotations[player.direction], 10, delta);
  });
  return <group ref={group} position={[targetX, -1.1, targetZ]}>
    <mesh position={[0, 0.55, 0]} castShadow>
      <capsuleGeometry args={[0.13, 0.62, 8, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} roughness={0.35} />
    </mesh>
    <mesh position={[0, 1.03, 0]} castShadow>
      <sphereGeometry args={[0.16, 18, 18]} />
      <meshStandardMaterial color="#fff5dc" emissive={color} emissiveIntensity={1.6} roughness={0.22} />
    </mesh>
    <pointLight position={[0, 0.72, 0.2]} color={color} intensity={2.4} distance={3.2} decay={2} />
  </group>;
}

function WorldScene({ territory, reducedMotion = false, player, activeObject }: Props & { player: PlayerState; activeObject: string | null }) {
  const theme = themes[territory];
  const cameraRig = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!cameraRig.current) return;
    const playerX = (player.position.x - 50) / 7.2;
    const playerZ = (player.position.y - 60) / 7.5 + 1.2;
    if (!reducedMotion) {
      const pointerX = state.pointer.x * 0.12;
      const pointerY = state.pointer.y * 0.055;
      cameraRig.current.rotation.y = THREE.MathUtils.damp(cameraRig.current.rotation.y, pointerX, 4, delta);
      cameraRig.current.rotation.x = THREE.MathUtils.damp(cameraRig.current.rotation.x, -pointerY, 4, delta);
    }
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, playerX * 0.2, 2.6, delta);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, 7.4 + playerZ * 0.08, 2.6, delta);
    state.camera.lookAt(playerX * 0.12, 0.25, playerZ - 2.4);
  });

  return <>
    <color attach="background" args={[theme.sky]} />
    <fog attach="fog" args={[theme.fog, 7, 23]} />
    <ambientLight intensity={1.25} color={theme.light} />
    <directionalLight position={[6, 10, 6]} intensity={2.6} color={theme.light} castShadow />
    <hemisphereLight args={[theme.sky, theme.ground, 1.4]} />
    <group ref={cameraRig}>
      <MountainRange color={theme.fog} z={-12} scale={1.65} />
      <MountainRange color={theme.ground} z={-8} scale={1.2} />
      {(territory === "jardin" || territory === "foret" || territory === "fleuve") && <Forest theme={theme} />}
      {(territory === "jardin" || territory === "fleuve") && <Water color={theme.water} />}
      {territory === "temple" && <Temple theme={theme} />}
      {territory === "ciel" && <><FloatingIsland theme={theme} /><Stars color={theme.light} /></>}
      {territory === "observatoire" && <Stars color={theme.light} />}
      {objectLandmarks[territory].map((object)=><ObjectPulse key={object.id} {...object} activeId={activeObject} color={theme.light}/>)}
      <PlayerAvatar3D player={player} color={theme.light} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.35, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color={theme.ground} roughness={1} />
      </mesh>
    </group>
  </>;
}

export function ThreeTerritoryWorld({ territory, reducedMotion = false }: Props) {
  const [player, setPlayer] = useState<PlayerState>(defaultPlayer);
  const [activeObject,setActiveObject]=useState<string|null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(`prisme.player.${territory}`);
    if (raw) {
      try {
        setPlayer((current) => ({ ...current, position: JSON.parse(raw) }));
      } catch {}
    }
    function onMove(event: Event) {
      const detail = (event as CustomEvent<{ territory: TerritoryId } & PlayerState>).detail;
      if (detail.territory !== territory) return;
      setPlayer({ position: detail.position, direction: detail.direction, moving: detail.moving });
    }
    function onInteract(event: Event) {
      const detail=(event as CustomEvent<{territory:TerritoryId;objectId:string}>).detail;
      if(detail.territory!==territory)return;
      setActiveObject(detail.objectId);
      window.setTimeout(()=>setActiveObject(null),1200);
    }
    window.addEventListener("prisme:player-move", onMove);
    window.addEventListener("prisme:object-interact", onInteract);
    return () => {
      window.removeEventListener("prisme:player-move", onMove);
      window.removeEventListener("prisme:object-interact", onInteract);
    };
  }, [territory]);

  return <div className={`three-territory-world three-territory-${territory}`} aria-hidden="true">
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 1.8, 7.6], fov: 52, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      shadows={!reducedMotion}
    >
      <Suspense fallback={null}>
        <WorldScene territory={territory} reducedMotion={reducedMotion} player={player} activeObject={activeObject} />
      </Suspense>
    </Canvas>
  </div>;
}

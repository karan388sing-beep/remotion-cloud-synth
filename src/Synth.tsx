// Synthetic stand-in for the production features that matter for WebGL compatibility: PBR materials, procedural (canvas) textures,
// shadow maps, a flat 2D card character with a transparent texture, fog, a camera push-in. No project code or assets.
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

const canvasTex = (draw: (g: CanvasRenderingContext2D) => void, w = 512, h = 512) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const Synth: React.FC = () => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig();
  const floor = useMemo(() => { const t = canvasTex((g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#8a6a48" : "#a07d58"; g.fillRect(x * 64, y * 64, 64, 64); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return t; }, []);
  const card = useMemo(() => canvasTex((g) => { g.clearRect(0, 0, 256, 512); g.lineWidth = 10; g.strokeStyle = "#271c22"; g.fillStyle = "#fdfaf7";
    g.beginPath(); g.ellipse(128, 110, 80, 62, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.moveTo(128, 172); g.lineTo(128, 360); g.moveTo(128, 360); g.lineTo(80, 500); g.moveTo(128, 360); g.lineTo(176, 500); g.moveTo(128, 230); g.lineTo(60, 320); g.moveTo(128, 230); g.lineTo(196, 320); g.stroke(); }, 256, 512), []);
  const z = interpolate(f, [0, 89], [7, 5.2]); // push-in
  return (
    <ThreeCanvas width={width} height={height} shadows camera={{ fov: 50, position: [0, 1.6, z], near: 0.1, far: 100 }} gl={{ antialias: true, preserveDrawingBuffer: true }} onCreated={({ gl }) => { const c = gl.getContext(); const e = c.getExtension("WEBGL_debug_renderer_info"); console.log("GLINFO " + JSON.stringify({ version: c.getParameter(c.VERSION), renderer: e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : c.getParameter(c.RENDERER), maxTex: c.getParameter(c.MAX_TEXTURE_SIZE) })); }}>
      <color attach="background" args={["#9fb7d8"]} />
      <fog attach="fog" args={["#9fb7d8", 8, 30]} />
      <hemisphereLight args={["#cfe0ff", "#5a4a3a", 0.6]} />
      <directionalLight position={[4, 6, 3]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[30, 30]} /><meshStandardMaterial map={floor} roughness={0.9} /></mesh>
      {[-2.2, 2.4, -1.2].map((x, i) => <mesh key={i} position={[x, 0.5 + i * 0.2, -1.5 - i]} castShadow receiveShadow><boxGeometry args={[1, 1 + i * 0.4, 1]} /><meshStandardMaterial color={["#9e353e", "#68913c", "#3674d4"][i]} roughness={0.7} metalness={i === 2 ? 0.6 : 0} /></mesh>)}
      <mesh position={[0.3, 1.0, 0]} castShadow><planeGeometry args={[1, 2]} /><meshBasicMaterial map={card} transparent alphaTest={0.5} side={THREE.DoubleSide} /></mesh>
    </ThreeCanvas>
  );
};

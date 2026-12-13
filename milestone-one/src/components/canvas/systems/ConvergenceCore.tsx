import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useCursor } from '@react-three/drei';
import {
  AdditiveBlending, BoxGeometry, Color, CylinderGeometry, ExtrudeGeometry, Group,
  InstancedMesh, MathUtils, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  Object3D, Path, ShaderMaterial, Shape,
} from 'three';

export interface ConvergenceCoreProps {
  progress: MutableRefObject<number>;
  inspecting: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
  quality: 'high' | 'balanced';
}

function chamferedPath(size: number, bevel: number, hole = false) {
  const path = new Path();
  const s = size / 2;
  const points = [[-s + bevel, -s], [s - bevel, -s], [s, -s + bevel], [s, s - bevel], [s - bevel, s], [-s + bevel, s], [-s, s - bevel], [-s, -s + bevel]];
  if (hole) points.reverse();
  points.forEach(([x, y], i) => i === 0 ? path.moveTo(x, y) : path.lineTo(x, y));
  path.closePath();
  return path;
}

function plate(size: number, depth: number, hole?: number, bevel = .035) {
  const shape = new Shape(chamferedPath(size, size * .045).getPoints());
  if (hole) shape.holes.push(chamferedPath(hole, hole * .06, true));
  const geometry = new ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelSegments: 2, steps: 1,
    bevelSize: bevel, bevelThickness: bevel, curveSegments: 1,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

function createAssets() {
  return {
    board: plate(2.46, .13, .94, .022),
    glass: plate(2.39, .025, .98, .008),
    frame: plate(2.52, .065, 2.37, .012),
    lightFrame: plate(2.385, .014, 2.365, 0),
    aperture: plate(1.055, .095, .915, .015),
    apertureLight: plate(.929, .016, .912, 0),
    innerFrame: plate(1.64, .068, 1.515, .012),
    innerLight: plate(1.54, .012, 1.521, 0),
    chip: new BoxGeometry(1, 1, 1),
    block: plate(1, 1, undefined, .045),
    bolt: new CylinderGeometry(1, 1, 1, 6),
    seed: plate(.7, .7, undefined, .055),
    dark: new MeshStandardMaterial({ color: '#0b1626', metalness: .88, roughness: .34 }),
    panel: new MeshStandardMaterial({ color: '#142c44', metalness: .82, roughness: .36 }),
    chipMetal: new MeshStandardMaterial({ color: '#1c3145', metalness: .86, roughness: .27 }),
    chrome: new MeshStandardMaterial({ color: '#36566e', metalness: .96, roughness: .21 }),
    trace: new MeshStandardMaterial({ color: '#087aff', emissive: '#0873ed', emissiveIntensity: 1.75, roughness: .35, metalness: .35 }),
    cyan: new MeshStandardMaterial({ color: '#63d9ff', emissive: '#168fff', emissiveIntensity: 2.9, roughness: .25, metalness: .25 }),
    glassMaterial: new MeshStandardMaterial({ color: '#13508c', roughness: .22, metalness: .3, transparent: true, opacity: .18, depthWrite: false }),
    cageMaterial: new MeshBasicMaterial({ color: '#0963dc', wireframe: true, transparent: true, opacity: .10, blending: AdditiveBlending, depthWrite: false }),
    seedMaterial: new ShaderMaterial({
      toneMapped: false,
      uniforms: { uTime: { value: 0 }, uEnergy: { value: 2.6 } },
      vertexShader: /* glsl */`
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vView;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
          vView = normalize(-viewPosition.xyz);
          gl_Position = projectionMatrix * viewPosition;
        }
      `,
      fragmentShader: /* glsl */`
        uniform float uTime;
        uniform float uEnergy;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vView;
        void main() {
          float facing = abs(dot(normalize(vNormal), normalize(vView)));
          float edge = pow(1.0 - facing, 2.0);
          float scan = pow(0.5 + 0.5 * sin(vPosition.y * 61.0 - uTime * 1.4), 12.0);
          vec3 color = mix(vec3(0.012, 0.17, 0.9), vec3(0.19, 0.74, 1.0), facing * 0.6 + edge * 0.4);
          color += vec3(0.08, 0.3, 0.45) * scan;
          gl_FragColor = vec4(color * uEnergy, 1.0);
        }
      `,
    }),
  };
}
type Assets = ReturnType<typeof createAssets>;
type Part = { position: [number, number, number]; scale: [number, number, number]; rotation?: [number, number, number] };

function populate(mesh: InstancedMesh | null, parts: Part[], colors?: Color[]) {
  if (!mesh) return;
  const object = new Object3D();
  parts.forEach((part, index) => {
    object.position.set(...part.position);
    object.scale.set(...part.scale);
    object.rotation.set(...(part.rotation ?? [0, 0, 0]));
    object.updateMatrix();
    mesh.setMatrixAt(index, object.matrix);
    if (colors) mesh.setColorAt(index, colors[index]);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

function facadeLayout(index: number, quality: ConvergenceCoreProps['quality']) {
  const chips: Part[] = [], traces: Part[] = [], fins: Part[] = [], blocks: Part[] = [], bolts: Part[] = [];
  const colors: Color[] = [];
  const grid = quality === 'high' ? 12 : 10;
  const pitch = 2.16 / (grid - 1);
  for (let row = 0; row < grid; row++) {
    for (let col = 0; col < grid; col++) {
      const x = -1.08 + col * pitch, y = -1.08 + row * pitch;
      if (Math.abs(x) < .54 && Math.abs(y) < .54) continue;
      const seed = (row * 17 + col * 31 + index * 13) % 23;
      const width = pitch * (seed % 3 === 0 ? .66 : .79);
      const height = .038 + (seed % 5) * .019;
      if (seed % 7 !== 0) {
        chips.push({ position: [x, y, .084 + height / 2], scale: [width, pitch * .72, height] });
        colors.push(new Color(seed % 4 === 0 ? '#316080' : seed % 3 === 0 ? '#133755' : '#203449'));
      }
      const z = .095;
      traces.push({ position: [x - pitch * .47, y, z], scale: [.008, pitch * .85, .006] });
      if (seed % 3 !== 0) traces.push({ position: [x, y + pitch * .47, z], scale: [pitch * .88, .007, .006] });
      if (seed % 5 === 0) {
        traces.push({ position: [x + pitch * .39, y, .093], scale: [.006, pitch * .51, .006] });
      }
    }
  }
  // Larger processors produce a deliberate stepped silhouette within the microchip field.
  const processors = [[-.84, -.81, .29, .33], [.81, -.84, .4, .29], [.82, .8, .31, .43], [-.8, .85, .37, .3], [0, .87, .43, .21], [0, -.86, .33, .24], [-.87, 0, .21, .41], [.88, 0, .23, .39]];
  processors.forEach(([x, y, sx, sy], i) => {
    const h = .10 + (i % 3) * .045;
    blocks.push({ position: [x, y, .12 + h / 2], scale: [sx, sy, h] });
    const finCount = quality === 'high' ? 11 : 7;
    for (let f = 0; f < finCount; f++) {
      fins.push({ position: [x - sx * .39 + f * sx * .78 / (finCount - 1), y, .14 + h], scale: [.011, sy * .76, .024] });
    }
  });
  const fasteners = [[-1.125, -1.125], [1.125, -1.125], [1.125, 1.125], [-1.125, 1.125], [-.52, -.52], [.52, -.52], [.52, .52], [-.52, .52]];
  fasteners.forEach(([x, y]) => bolts.push({ position: [x, y, .10], scale: [.027, .025, .027], rotation: [Math.PI / 2, 0, 0] }));
  return { chips, traces, fins, blocks, bolts, colors };
}

function FacadeDetail({ index, assets, quality }: { index: number; assets: Assets; quality: ConvergenceCoreProps['quality'] }) {
  const layout = useMemo(() => facadeLayout(index, quality), [index, quality]);
  const chips = useRef<InstancedMesh>(null), traces = useRef<InstancedMesh>(null), fins = useRef<InstancedMesh>(null), blocks = useRef<InstancedMesh>(null), bolts = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    populate(chips.current, layout.chips, layout.colors);
    populate(traces.current, layout.traces);
    populate(fins.current, layout.fins);
    populate(blocks.current, layout.blocks);
    populate(bolts.current, layout.bolts);
  }, [layout]);
  return <>
    <instancedMesh ref={chips} args={[assets.chip, assets.chipMetal, layout.chips.length]} />
    <instancedMesh ref={traces} args={[assets.chip, assets.trace, layout.traces.length]} />
    <instancedMesh ref={fins} args={[assets.chip, assets.chrome, layout.fins.length]} />
    <instancedMesh ref={blocks} args={[assets.block, assets.dark, layout.blocks.length]} />
    <instancedMesh ref={bolts} args={[assets.bolt, assets.chrome, layout.bolts.length]} />
  </>;
}

const FACE_ROTATIONS: [number, number, number][] = [[0, 0, 0], [0, Math.PI, 0], [0, Math.PI / 2, 0], [0, -Math.PI / 2, 0], [-Math.PI / 2, 0, 0], [Math.PI / 2, 0, 0]];
const FACE_NORMALS: [number, number, number][] = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];

function CircuitFacade({ index, assets, progress, inspecting, reducedMotion, quality }: { index: number; assets: Assets } & Pick<ConvergenceCoreProps, 'progress' | 'inspecting' | 'reducedMotion' | 'quality'>) {
  const face = useRef<Group>(null);
  const expansion = useRef(0);
  useFrame((_, delta) => {
    if (!face.current) return;
    const p = MathUtils.smoothstep(progress.current, .13 + index * .035, .70 + index * .045);
    expansion.current = reducedMotion ? Number(inspecting) : MathUtils.damp(expansion.current, Number(inspecting), 4.2, Math.min(delta, .1));
    const offset = 1.23 + (1 - p) * 1.05 + expansion.current * .78;
    const normal = FACE_NORMALS[index];
    face.current.position.set(normal[0] * offset, normal[1] * offset, normal[2] * offset);
    face.current.scale.setScalar(Math.max(.001, MathUtils.smoothstep(progress.current, .12, .42)));
  });
  return <group ref={face} rotation={FACE_ROTATIONS[index]}>
    <mesh geometry={assets.board} material={assets.panel} />
    <mesh geometry={assets.frame} material={assets.chrome} position={[0, 0, .035]} />
    <mesh geometry={assets.lightFrame} material={assets.trace} position={[0, 0, .088]} />
    <mesh geometry={assets.aperture} material={assets.dark} position={[0, 0, .039]} />
    <mesh geometry={assets.apertureLight} material={assets.cyan} position={[0, 0, .092]} />
    <FacadeDetail index={index} assets={assets} quality={quality} />
    <mesh geometry={assets.glass} material={assets.glassMaterial} position={[0, 0, .12]} />
  </group>;
}

function InnerCage({ assets }: { assets: Assets }) {
  const rods = useRef<InstancedMesh>(null);
  const channels = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const bars: Part[] = [], light: Part[] = [];
    for (const x of [-.755, .755]) for (const y of [-.755, .755]) {
      bars.push({ position: [x, y, 0], scale: [.058, .058, 1.59] });
      light.push({ position: [x * .955, y * .955, 0], scale: [.012, .012, 1.45] });
    }
    populate(rods.current, bars); populate(channels.current, light);
  }, []);
  return <>
    {[-.755, .755].map(z => <group key={z} position={[0, 0, z]}>
      <mesh geometry={assets.innerFrame} material={assets.dark} />
      <mesh geometry={assets.innerLight} material={assets.cyan} position={[0, 0, z > 0 ? .038 : -.038]} />
    </group>)}
    <instancedMesh ref={rods} args={[assets.chip, assets.chrome, 4]} />
    <instancedMesh ref={channels} args={[assets.chip, assets.cyan, 4]} />
  </>;
}

/** A computational sculpture. Its animated signals are visual art, not deployed AI. */
export function ConvergenceCore({ progress, inspecting, reducedMotion, onSelect, quality }: ConvergenceCoreProps) {
  const assets = useMemo(createAssets, []);
  const root = useRef<Group>(null), heart = useRef<Group>(null), cage = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered, 'pointer', 'default');
  useEffect(() => () => { Object.values(assets).forEach(asset => asset.dispose()); }, [assets]);
  useFrame(({ clock }, delta) => {
    const time = reducedMotion ? 0 : clock.elapsedTime;
    const dt = Math.min(delta, .1);
    if (root.current) {
      const x = .28 + Math.sin(time * .12) * .018;
      const y = -.48 + Math.sin(time * .1) * .035 + (inspecting ? .09 : 0);
      root.current.rotation.x = reducedMotion ? x : MathUtils.damp(root.current.rotation.x, x, 4, dt);
      root.current.rotation.y = reducedMotion ? y : MathUtils.damp(root.current.rotation.y, y, 4, dt);
      root.current.rotation.z = -.045;
    }
    if (heart.current) heart.current.scale.setScalar(Math.max(.001, MathUtils.smoothstep(progress.current, 0, .22)));
    if (cage.current) cage.current.scale.setScalar(Math.max(.001, MathUtils.smoothstep(progress.current, .04, .46)));
    assets.seedMaterial.uniforms.uTime.value = time;
    const energy = inspecting || hovered ? 3.1 : 2.4;
    assets.seedMaterial.uniforms.uEnergy.value = reducedMotion ? energy : MathUtils.damp(assets.seedMaterial.uniforms.uEnergy.value, energy, 4, dt);
  });
  const select = (event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); if (event.delta < 6) onSelect(); };
  return <group ref={root} onClick={select} onPointerOver={(event) => { event.stopPropagation(); setHovered(true); }} onPointerOut={() => setHovered(false)}>
    <group ref={heart}>
      <mesh geometry={assets.seed} material={assets.seedMaterial} />
      <mesh geometry={assets.seed} material={assets.cageMaterial} scale={1.3} />
      <mesh geometry={assets.seed} material={assets.cageMaterial} scale={1.7} rotation={[.03, .04, 0]} />
    </group>
    <group ref={cage}><InnerCage assets={assets} /></group>
    {FACE_NORMALS.map((_, index) => <CircuitFacade key={index} index={index} assets={assets} progress={progress} inspecting={inspecting} reducedMotion={reducedMotion} quality={quality} />)}
  </group>;
}

export default ConvergenceCore;

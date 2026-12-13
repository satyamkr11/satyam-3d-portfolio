import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import gsap from 'gsap';
import { ACESFilmicToneMapping, AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, HalfFloatType, MathUtils, PMREMGenerator, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ConvergenceCore } from './ConvergenceCore';

export interface SystemsOpeningProps {
  intro: boolean; introVersion: number; inspecting: boolean; reducedMotion: boolean;
  quality: 'high' | 'balanced'; orbit: MutableRefObject<{ x: number; y: number; zoom: number }>;
  onReady: () => void; onIntroComplete: () => void; onSelect: () => void; onUnavailable: () => void;
}

function StudioEnvironment({ onReady }: { onReady: () => void }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const generator = new PMREMGenerator(gl), studio = new RoomEnvironment();
    const target = generator.fromScene(studio, .08);
    studio.dispose(); generator.dispose();
    scene.environment = target.texture; scene.environmentIntensity = .8;
    scene.background = new Color('#02050a'); onReady();
    return () => { scene.environment = null; target.dispose(); };
  }, [gl, scene, onReady]);
  return null;
}

function CinematicBloom({ quality }: Pick<SystemsOpeningProps, 'quality'>) {
  const { gl, scene, camera, size } = useThree();
  const composer = useRef<EffectComposer | null>(null);
  useEffect(() => {
    const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 0 });
    const effects = new EffectComposer(gl, target);
    effects.setPixelRatio(quality === 'high' ? Math.min(gl.getPixelRatio(), 1.25) : 1);
    const render = new RenderPass(scene, camera);
    const bloom = new UnrealBloomPass(new Vector2(1, 1), .42, .45, 1.25), output = new OutputPass();
    effects.addPass(render); effects.addPass(bloom); effects.addPass(output); effects.setSize(size.width, size.height);
    composer.current = effects;
    return () => { composer.current = null; bloom.dispose(); output.dispose(); effects.dispose(); };
  }, [gl, scene, camera, quality]);
  useEffect(() => { composer.current?.setSize(size.width, size.height); }, [size.width, size.height, quality]);
  useFrame((_, delta) => { if (composer.current) composer.current.render(delta); else gl.render(scene, camera); }, 1);
  return null;
}

function CameraRig({ progress, ...props }: SystemsOpeningProps & { progress: MutableRefObject<number> }) {
  const { camera, size } = useThree();
  const look = useRef(new Vector3());
  const desired = useMemo(() => new Vector3(), []), desiredLook = useMemo(() => new Vector3(), []);
  useFrame((_, frameDelta) => {
    const mobile = size.width < 760, p = MathUtils.smoothstep(progress.current, 0, 1), orbit = props.orbit.current;
    const dist = (mobile ? 13 : 11.6) + (1 - p) * 5 + orbit.zoom;
    desired.set((1 - p) * 1.3 + orbit.x * 3.1 + (props.inspecting && !mobile ? 1.3 : 0), .28 + (1 - p) * 1.0 + orbit.y * 2.3, dist);
    desiredLook.set(props.inspecting && !mobile ? 1.0 : 0, mobile ? -.3 : 0, 0);
    const speed = props.reducedMotion ? 1 : 1 - Math.exp(-Math.min(frameDelta, .08) * 3);
    camera.position.lerp(desired, speed); look.current.lerp(desiredLook, speed); camera.lookAt(look.current);
  });
  return null;
}

const passVertex = /* glsl */`varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
function CoreAtmosphere({ progress }: { progress: MutableRefObject<number> }) {
  const material = useMemo(() => new ShaderMaterial({ vertexShader: passVertex, fragmentShader: /* glsl */`
    varying vec2 vUv; uniform float uProgress;
    void main(){ float d=length(vUv-.5)*2.; float g=exp(-d*d*5.)*(1.-smoothstep(.18,1.,d)); gl_FragColor=vec4(vec3(.004,.055,.16),g*uProgress*.6); }
  `, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uProgress: { value: 0 } } }), []);
  useFrame(() => { material.uniforms.uProgress.value = progress.current; });
  useEffect(() => () => material.dispose(), [material]);
  return <Billboard position={[0, 0, -1.5]}><mesh material={material}><planeGeometry args={[10, 10]} /></mesh></Billboard>;
}

function ConvergingParticles({ progress, reducedMotion, quality }: { progress: MutableRefObject<number> } & Pick<SystemsOpeningProps, 'reducedMotion' | 'quality'>) {
  const count = quality === 'high' ? 360 : 150;
  const assets = useMemo(() => {
    let seed = 7149;
    const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const positions = new Float32Array(count * 3), phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2, y = random() * 2 - 1, r = 3.8 + random() * 4;
      positions.set([Math.cos(angle) * Math.sqrt(1 - y * y) * r, y * r, Math.sin(angle) * Math.sqrt(1 - y * y) * r], i * 3); phases[i] = random();
    }
    const geometry = new BufferGeometry(); geometry.setAttribute('position', new BufferAttribute(positions, 3)); geometry.setAttribute('aPhase', new BufferAttribute(phases, 1));
    const material = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: { uProgress: { value: 0 }, uTime: { value: 0 }, uDpr: { value: 1 } },
      vertexShader: /* glsl */`
        attribute float aPhase; uniform float uProgress; uniform float uTime; uniform float uDpr; varying float vAlpha;
        void main(){ float a=smoothstep(.02,.75,uProgress); vec3 p=position*mix(1.,.43,a); p.y+=sin(uTime*.13+aPhase*6.283)*.07; vec4 mv=modelViewMatrix*vec4(p,1.); gl_PointSize=(1.+aPhase*1.8)*uDpr*(12./max(1.,-mv.z)); gl_Position=projectionMatrix*mv; vAlpha=mix(.05,.4,a)*(.35+aPhase*.65); }`,
      fragmentShader: /* glsl */`varying float vAlpha; void main(){float d=length(gl_PointCoord-.5)*2.; if(d>1.)discard; gl_FragColor=vec4(vec3(.1,.48,1.),(1.-d)*vAlpha);}`,
    });
    return { geometry, material };
  }, [count]);
  useFrame(({ clock, gl }) => { assets.material.uniforms.uProgress.value = progress.current; assets.material.uniforms.uTime.value = reducedMotion ? 0 : clock.elapsedTime; assets.material.uniforms.uDpr.value = gl.getPixelRatio(); });
  useEffect(() => () => { assets.geometry.dispose(); assets.material.dispose(); }, [assets]);
  return <points geometry={assets.geometry} material={assets.material} frustumCulled={false} />;
}

function SceneContent(props: SystemsOpeningProps) {
  const progress = useRef(props.reducedMotion || !props.intro ? 1 : 0);
  const stage = useRef<Group>(null);
  const { size, gl } = useThree(), mobile = size.width < 760;
  useFrame((_, delta) => {
    if (!stage.current) return;
    const target = mobile ? (props.inspecting ? .65 : .78) : 1.12;
    stage.current.scale.setScalar(props.reducedMotion ? target : MathUtils.damp(stage.current.scale.x, target, 3.8, Math.min(delta, .08)));
  });
  useEffect(() => {
    props.onReady();
  }, [props.onReady]);
  useEffect(() => {
    const canvas = gl.domElement, onLost = (event: Event) => { event.preventDefault(); props.onUnavailable(); };
    canvas.addEventListener('webglcontextlost', onLost);
    return () => canvas.removeEventListener('webglcontextlost', onLost);
  }, [gl, props.onUnavailable]);
  useLayoutEffect(() => {
    if (!props.intro || props.reducedMotion) { progress.current = 1; if (props.intro) props.onIntroComplete(); return; }
    progress.current = 0;
    const timeline = gsap.to(progress, { current: 1, duration: 7.8, delay: .3, ease: 'power2.inOut', onComplete: props.onIntroComplete });
    return () => { timeline.kill(); };
  }, [props.intro, props.introVersion, props.reducedMotion, props.onIntroComplete]);
  return <>
    <StudioEnvironment onReady={props.onReady} /><CameraRig {...props} progress={progress} />
    <ambientLight intensity={.3} color="#6181a6" />
    <directionalLight position={[1, 6, 6]} intensity={2.4} color="#8eb3df" />
    <directionalLight position={[-4, 0, 3]} intensity={1.8} color="#226aff" />
    <directionalLight position={[6, 3, -3]} intensity={3.5} color="#43adff" />
    <pointLight position={[3, 0, 1]} intensity={10} distance={8} decay={2} color="#168eff" />
    <group ref={stage} position={[mobile ? 0 : 2.65, mobile ? 1.55 : .1, 0]} scale={mobile ? .78 : 1.12}>
      <CoreAtmosphere progress={progress} /><ConvergingParticles progress={progress} reducedMotion={props.reducedMotion} quality={props.quality} />
      <ConvergenceCore progress={progress} inspecting={props.inspecting} reducedMotion={props.reducedMotion} onSelect={props.onSelect} quality={props.quality} />
    </group>
    <CinematicBloom quality={props.quality} />
  </>;
}

export default function SystemsOpening(props: SystemsOpeningProps) {
  return <Canvas camera={{ position: [1.3, 1.3, 17], fov: 38, near: .1, far: 80 }} dpr={[1, props.quality === 'high' ? 1.5 : 1]} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.05 }} onCreated={({ gl }) => {
    gl.domElement.setAttribute('aria-label', 'Interactive computational structure. Drag or use arrow keys to orbit. Press I to inspect; Escape to return.'); gl.domElement.setAttribute('role', 'img');
  }} fallback={<p className="webgl-fallback">3D graphics are unavailable. Select the 2D version to explore Satyam’s profile.</p>}><SceneContent {...props} /></Canvas>;
}

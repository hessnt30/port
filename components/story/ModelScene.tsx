"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, useGLTF } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import { createPlaceholderModel } from "./placeholderModel";
import { FRAME, type Scene } from "./scenes";
import {
  coverRect,
  damp,
  easeInOutCubic,
  lerp,
  resolve,
  smoothstep,
} from "./timeline";

const TAU = Math.PI * 2;
/** Matches the thrown football's spin as it hands off. */
const ENTRY_SPIN = 12;
/** Spring stiffness for the spin-down; higher settles faster. */
const SETTLE_OMEGA = 1.8;
const PRESENT_ANGLE = -0.6;
const PRESENT_TILT = 0.42;

type Part = { object: THREE.Object3D; base: THREE.Vector3; delta: THREE.Vector3 };
type PreparedModel = { object: THREE.Object3D; parts: Part[] };

type RigProps = {
  progress: MotionValue<number>;
  scenes: Scene[];
  modelIndex: number;
};

/**
 * Centers the model, scales it to a unit bounding sphere, and works out where
 * each top-level part goes in the exploded view. Parts can override their
 * offset with `userData.explode = [x, y, z]` (model units, e.g. GLB extras).
 */
function prepareModel(source: THREE.Object3D): PreparedModel {
  source.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(source);
  const center = box.getCenter(new THREE.Vector3());
  const radius = box.getBoundingSphere(new THREE.Sphere()).radius || 1;

  let container = source;
  while (container.children.length === 1 && container.children[0].children.length > 0) {
    container = container.children[0];
  }
  const toContainer = container.matrixWorld.clone().invert();

  const parts = container.children.map((object, i) => {
    const authored = object.userData.explode;
    let offset: THREE.Vector3;
    if (Array.isArray(authored)) {
      offset = new THREE.Vector3(...(authored as [number, number, number]));
    } else {
      const partBox = new THREE.Box3().setFromObject(object);
      const away = partBox.isEmpty()
        ? object.getWorldPosition(new THREE.Vector3()).sub(center)
        : partBox.getCenter(new THREE.Vector3()).sub(center);
      const distance = away.length();
      if (distance < radius * 0.05) away.set(0, i % 2 ? -1 : 1, 0);
      else away.divideScalar(distance);
      offset = away.multiplyScalar(radius * (0.45 + 0.6 * Math.min(1, distance / radius)));
    }
    const end = object
      .getWorldPosition(new THREE.Vector3())
      .add(offset)
      .applyMatrix4(toContainer);
    return {
      object,
      base: object.position.clone(),
      delta: end.sub(object.position),
    };
  });

  const centered = new THREE.Group();
  centered.position.copy(center).negate();
  centered.add(source);
  const normalized = new THREE.Group();
  normalized.scale.setScalar(1 / radius);
  normalized.add(centered);

  return { object: normalized, parts };
}

function Rig({ model, progress, scenes, modelIndex }: RigProps & { model: PreparedModel }) {
  const place = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const sim = useRef({ angle: 0, velocity: 0, settling: false, target: 0, explode: 0 });

  const before = scenes[modelIndex - 1];
  const handoff = before?.kind === "frames" ? before.transition?.handoff : undefined;

  useFrame((state, delta) => {
    if (!place.current || !tilt.current || !spin.current) return;
    const dt = Math.min(delta, 1 / 20);
    const p = progress.get();
    const rel = p - modelIndex;
    const pt = resolve(p, scenes);
    const inHold = pt.scene === modelIndex && pt.phase === "hold";
    const s = sim.current;

    // Spin: free spin while arriving, then a critically damped spring onto a
    // presentation angle far enough ahead that it never spins backwards.
    if (rel < 0) {
      s.settling = false;
      s.velocity = damp(s.velocity, ENTRY_SPIN, 4, dt);
    } else {
      if (!s.settling) {
        s.settling = true;
        const reach = s.angle + s.velocity / SETTLE_OMEGA - PRESENT_ANGLE;
        s.target = PRESENT_ANGLE + TAU * Math.ceil(reach / TAU);
      }
      const accel =
        SETTLE_OMEGA * SETTLE_OMEGA * (s.target - s.angle) - 2 * SETTLE_OMEGA * s.velocity;
      s.velocity += accel * dt;
    }
    s.angle += s.velocity * dt;
    spin.current.rotation.y = s.angle;

    // Placement: glide from where the football was in the last photo frame to the presentation spot.
    const { width: W, height: H } = state.size;
    const { width: vw, height: vh } = state.viewport;
    const mobile = W < 768;
    const present = mobile
      ? { x: 0.5 * W, y: 0.34 * H, r: 0.17 * W }
      : { x: 0.62 * W, y: 0.46 * H, r: 0.16 * Math.min(W, H) };
    let from = present;
    if (handoff) {
      const rect = coverRect(FRAME, W, H);
      from = {
        x: rect.x + handoff.x * rect.w,
        y: rect.y + handoff.y * rect.h,
        r: handoff.r * rect.h,
      };
    }
    const m = rel < 0 ? 0 : inHold ? easeInOutCubic(smoothstep(0, 0.35, pt.t)) : 1;
    const x = lerp(from.x, present.x, m);
    const y = lerp(from.y, present.y, m);
    const r = lerp(from.r, present.r, m);
    place.current.position.set((x / W - 0.5) * vw, -(y / H - 0.5) * vh, 0);
    place.current.scale.setScalar(r * (vh / H));
    tilt.current.rotation.set(m * PRESENT_TILT, 0, (1 - m) * 0.5);

    // Exploded view, driven by scroll through the rest of the hold.
    const explodeTarget =
      rel < 0 ? 0 : inHold ? easeInOutCubic(smoothstep(0.35, 0.95, pt.t)) : 1;
    s.explode = damp(s.explode, explodeTarget, 10, dt);
    for (const part of model.parts) {
      part.object.position.copy(part.base).addScaledVector(part.delta, s.explode);
    }
  });

  return (
    <group ref={place}>
      <group ref={tilt}>
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.4} floatingRange={[-0.06, 0.06]}>
          <group ref={spin}>
            <primitive object={model.object} />
          </group>
        </Float>
      </group>
    </group>
  );
}

function GltfModel({ url, ...props }: RigProps & { url: string }) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => prepareModel(scene.clone(true)), [scene]);
  return <Rig model={model} {...props} />;
}

function PlaceholderModel(props: RigProps) {
  const model = useMemo(() => prepareModel(createPlaceholderModel()), []);

  useEffect(
    () => () => {
      model.object.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          (child.material as THREE.Material).dispose();
        }
      });
    },
    [model],
  );

  return <Rig model={model} {...props} />;
}

export default function ModelScene({
  active,
  ...props
}: RigProps & { active: boolean }) {
  const scene = props.scenes[props.modelIndex];
  const url = scene?.kind === "model" ? scene.url : undefined;

  return (
    <Canvas
      aria-hidden="true"
      frameloop={active ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ fov: 35, position: [0, 0, 10] }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 5]} intensity={2.4} />
      <directionalLight position={[-5, -3, -4]} intensity={0.7} color="#bcd4ff" />
      <Suspense fallback={null}>
        {url ? <GltfModel url={url} {...props} /> : <PlaceholderModel {...props} />}
      </Suspense>
    </Canvas>
  );
}

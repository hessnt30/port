import * as THREE from "three";

function gearShape(radius: number, teeth: number, depth: number) {
  const shape = new THREE.Shape();
  const steps = teeth * 4;
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const r = i % 4 < 2 ? radius : radius - depth;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * 0.25, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

function part(
  name: string,
  geometry: THREE.BufferGeometry,
  color: string,
  position: [number, number, number],
  explode: [number, number, number],
  metalness = 0.15,
) {
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness }),
  );
  mesh.name = name;
  mesh.position.set(...position);
  mesh.userData.explode = explode;
  return mesh;
}

/**
 * Stand-in "designed part" so the spin-down and exploded view work before a
 * real GLB exists. `userData.explode` is the exploded offset in model units.
 */
export function createPlaceholderModel() {
  const root = new THREE.Group();

  const gear = new THREE.ExtrudeGeometry(gearShape(1.2, 16, 0.16), {
    depth: 0.22,
    bevelEnabled: false,
    curveSegments: 4,
  });
  gear.rotateX(-Math.PI / 2);
  gear.translate(0, -0.11, 0);

  root.add(
    part("base", new THREE.BoxGeometry(3, 0.35, 2), "#d2d2d7", [0, -1, 0], [0, -1.1, 0]),
    part("housing", new THREE.CylinderGeometry(0.9, 0.9, 1.2, 48), "#0071e3", [0, -0.22, 0], [0, 0, 0]),
    part("gear", gear, "#ff9f0a", [0, 0.5, 0], [0, 1, 0]),
    part("shaft", new THREE.CylinderGeometry(0.14, 0.14, 2.6, 24), "#8e8e93", [0, 0.45, 0], [0, 2.1, 0], 0.6),
    part("cap", new THREE.CylinderGeometry(0.5, 0.5, 0.25, 40), "#1d1d1f", [0, 0.9, 0], [0, 3, 0]),
  );

  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    root.add(
      part(
        `bolt-${sx}-${sz}`,
        new THREE.CylinderGeometry(0.09, 0.09, 0.6, 16),
        "#636366",
        [sx * 1.2, -0.85, sz * 0.7],
        [sx * 0.7, -2.1, sz * 0.5],
        0.6,
      ),
    );
  }

  return root;
}

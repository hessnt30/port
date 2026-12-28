// Generates stick-figure placeholder frames for the scroll story.
// Run: node scripts/story-placeholders.mjs
// Replace them with real photo frames (see components/story/scenes.ts).
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1280;
const H = 720;
const CX = 800;
const INK = "#1d1d1f";
const OUT = join(process.cwd(), "public", "story", "placeholder");

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rad = (deg) => (deg * Math.PI) / 180;
const dir = (deg) => [Math.sin(rad(deg)), Math.cos(rad(deg))];
const f1 = (n) => n.toFixed(1);

// Pose: L/R = [upperArmAngle, forearmAngle] in degrees, 0 = hanging down, 90 = screen right, 180 = up.
function arm(shoulder, [a1, a2]) {
  const [ux, uy] = dir(a1);
  const elbow = [shoulder[0] + ux * 60, shoulder[1] + uy * 60];
  const [fx, fy] = dir(a2);
  const hand = [elbow[0] + fx * 55, elbow[1] + fy * 55];
  return { elbow, hand };
}

function shoulderOf(bob) {
  return [CX, 360 + bob];
}

function figure({ L, R, bob = 0 }) {
  const s = shoulderOf(bob);
  const l = arm(s, L);
  const r = arm(s, R);
  const line = (pts) =>
    `<polyline points="${pts.map((p) => p.map(f1).join(",")).join(" ")}" />`;
  return `
  <ellipse cx="${CX}" cy="604" rx="90" ry="10" fill="rgba(0,0,0,0.06)" />
  <g fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
    ${line([[CX - 38, 600], [CX, 460 + bob], [CX + 38, 600]])}
    ${line([[CX, 332 + bob], [CX, 460 + bob]])}
    ${line([s, l.elbow, l.hand])}
    ${line([s, r.elbow, r.hand])}
  </g>
  <circle cx="${CX}" cy="${296 + bob}" r="34" fill="#fff" stroke="${INK}" stroke-width="10" />
  <path d="M ${CX - 12} ${304 + bob} Q ${CX} ${314 + bob} ${CX + 12} ${304 + bob}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" />`;
}

function football({ x, y, scale = 1, rot = 0, squash = 1 }) {
  const rx = 26 * scale;
  const ry = 15 * scale * squash;
  const lace = 11 * scale;
  const stitches = [-6, 0, 6]
    .map(
      (dx) =>
        `<line x1="${f1(dx * scale)}" y1="${f1(-3 * scale * squash)}" x2="${f1(dx * scale)}" y2="${f1(3 * scale * squash)}" />`,
    )
    .join("");
  return `
  <g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})">
    <ellipse rx="${f1(rx)}" ry="${f1(ry)}" fill="#8a4b2a" stroke="#5c2f17" stroke-width="${f1(2.5 * scale)}" />
    <g stroke="#fff" stroke-width="${f1(2 * scale)}" stroke-linecap="round">
      <line x1="${f1(-lace)}" y1="0" x2="${f1(lace)}" y2="0" />${stitches}
    </g>
  </g>`;
}

function laptop() {
  return `
  <rect x="${CX - 78}" y="418" width="156" height="96" rx="8" fill="#d2d2d7" stroke="${INK}" stroke-width="6" />
  <text x="${CX}" y="476" text-anchor="middle" font-family="monospace" font-size="30" font-weight="700" fill="${INK}">&lt;/&gt;</text>
  <line x1="${CX - 96}" y1="518" x2="${CX + 96}" y2="518" stroke="${INK}" stroke-width="8" stroke-linecap="round" />`;
}

function guitar() {
  return `
  <g transform="translate(${CX - 8} 448) rotate(-28)">
    <ellipse cx="18" cy="8" rx="46" ry="34" fill="#c4a46a" stroke="${INK}" stroke-width="6" />
    <circle cx="18" cy="8" r="11" fill="#5c3d1e" />
    <rect x="-78" y="-7" width="86" height="14" rx="4" fill="#8a5a32" stroke="${INK}" stroke-width="5" />
    <rect x="-108" y="-16" width="34" height="32" rx="5" fill="#6b4423" stroke="${INK}" stroke-width="5" />
  </g>`;
}

function drums(hit = 0) {
  const lift = hit * 10;
  return `
  <g>
    <ellipse cx="${CX}" cy="548" rx="78" ry="22" fill="#d2d2d7" stroke="${INK}" stroke-width="6" />
    <rect x="${CX - 78}" y="500" width="156" height="48" fill="#e8e8ed" stroke="${INK}" stroke-width="6" />
    <ellipse cx="${CX}" cy="500" rx="78" ry="22" fill="#f5f5f7" stroke="${INK}" stroke-width="6" />
    <ellipse cx="${CX - 92}" cy="468" rx="36" ry="14" fill="#d2d2d7" stroke="${INK}" stroke-width="5" />
    <ellipse cx="${CX + 96}" cy="462" rx="42" ry="12" fill="#c7c7cc" stroke="${INK}" stroke-width="5" />
    <line x1="${CX - 70}" y1="${478 - lift}" x2="${CX - 28}" y2="${508 - lift}" stroke="${INK}" stroke-width="6" stroke-linecap="round" />
    <line x1="${CX + 70}" y1="${472 + lift}" x2="${CX + 28}" y2="${502 + lift}" stroke="${INK}" stroke-width="6" stroke-linecap="round" />
  </g>`;
}

function notes(phase) {
  const spots = [
    [CX + 118, 250, "♪"],
    [CX + 148, 292, "♫"],
    [CX - 150, 270, "♪"],
  ];
  return spots
    .map(([x, y, glyph], i) => {
      const bob = Math.sin(phase + i) * 8;
      return `<text x="${x}" y="${f1(y + bob)}" font-size="28" fill="${INK}" opacity="0.55">${glyph}</text>`;
    })
    .join("");
}

function svg(body, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}
  <text x="24" y="${H - 22}" font-family="monospace" font-size="16" fill="#86868b">placeholder · ${label}</text>
</svg>
`;
}

// Interpolates angle keyframes [{at, L, R}] with eased segments.
function poseAt(keys, f) {
  let i = 0;
  while (i < keys.length - 2 && f > keys[i + 1].at) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const t = ease(clamp((f - a.at) / (b.at - a.at)));
  const mix = (p, q) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  return { L: mix(a.L, b.L), R: mix(a.R, b.R) };
}

const HOLD_POSE = { L: [-40, 110], R: [40, -110] };
const HOLD_BALL = [CX, 388];
const WAVE = (forearm) => ({ L: [-15, -10], R: [130, forearm] });

function write(dir, frames) {
  const path = join(OUT, dir);
  mkdirSync(path, { recursive: true });
  frames.forEach((content, i) => {
    writeFileSync(join(path, `${String(i + 1).padStart(3, "0")}.svg`), content);
  });
  console.log(`${dir}: ${frames.length} frames`);
}

rmSync(OUT, { recursive: true, force: true });

// Scene 1 idle: waving. Frame 1 matches the first catch frame.
write(
  "wave",
  [160, 185, 210].map((a, i) => svg(figure(WAVE(a)), `wave ${i + 1}/3`)),
);

// Scene 1 transition: catch a football thrown in from the left.
{
  const n = 36;
  const catchKeys = [
    { at: 0, ...WAVE(160) },
    { at: 0.5, L: [-100, -105], R: [-60, -80] },
    { at: 0.75, ...HOLD_POSE },
    { at: 1, ...HOLD_POSE },
  ];
  const catchPoint = [CX - 112, 358];
  const frames = [];
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1);
    const pose = poseAt(catchKeys, f);
    const bob = 8 * Math.sin(Math.PI * clamp((f - 0.5) / 0.3));
    let ball;
    if (f <= 0.5) {
      const u = f / 0.5;
      const p0 = [-80, 140];
      const c = [320, -40];
      const x = (1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * c[0] + u * u * catchPoint[0];
      const y = (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * c[1] + u * u * catchPoint[1];
      ball = { x, y, rot: u * 540 };
    } else {
      const u = ease(clamp((f - 0.5) / 0.25));
      ball = {
        x: lerp(catchPoint[0], HOLD_BALL[0], u),
        y: lerp(catchPoint[1], HOLD_BALL[1], u) + bob,
        rot: lerp(540, 720, u),
      };
    }
    frames.push(svg(figure({ ...pose, bob }) + football(ball), `catch ${i + 1}/${n}`));
  }
  write("catch", frames);
}

// Scene 2 idle: holding the ball, a two-photo bounce.
write(
  "hold",
  [0, 6].map((bob, i) =>
    svg(
      figure({ ...HOLD_POSE, bob }) + football({ x: HOLD_BALL[0], y: HOLD_BALL[1] + bob }),
      `hold ${i + 1}/2`,
    ),
  ),
);

// Scene 2 transition: wind up and throw at the camera. Ends on a big spinning ball.
{
  const n = 40;
  const throwKeys = [
    { at: 0, ...HOLD_POSE },
    { at: 0.3, L: [-95, -120], R: [120, 200] },
    { at: 0.42, L: [-70, -60], R: [95, 120] },
    { at: 0.6, L: [-30, -20], R: [-10, -50] },
    { at: 1, L: [-15, -10], R: [15, 10] },
  ];
  const release = 0.42;
  const target = [760, 300];
  const releaseHand = arm(shoulderOf(0), poseAt(throwKeys, release).R).hand;
  const frames = [];
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1);
    const pose = poseAt(throwKeys, f);
    const hand = arm(shoulderOf(0), pose.R).hand;
    let ball;
    if (f <= 0.3) {
      const u = ease(f / 0.3);
      ball = { x: lerp(HOLD_BALL[0], hand[0], u), y: lerp(HOLD_BALL[1], hand[1] - 8, u), rot: lerp(0, -60, u) };
    } else if (f <= release) {
      ball = { x: hand[0], y: hand[1] - 8, rot: -60 };
    } else {
      const u = (f - release) / (1 - release);
      const out = 1 - Math.pow(1 - u, 2);
      const spin = u * 1260;
      ball = {
        x: lerp(releaseHand[0], target[0], out),
        y: lerp(releaseHand[1] - 8, target[1], out) - Math.sin(Math.PI * u) * 40,
        scale: lerp(1, 90 / 26, u * u),
        rot: -60 + spin,
        squash: 0.55 + 0.45 * Math.abs(Math.cos(rad(spin * 0.5))),
      };
    }
    frames.push(svg(figure(pose) + football(ball), `throw ${i + 1}/${n}`));
  }
  write("throw", frames);
}

const GUITAR_POSE = (strum) => ({ L: [-95, -35], R: [28, -55 + strum] });
const DRUM_POSE = (hit) => ({ L: [-55, 35 + hit], R: [55, -35 - hit] });
const CODE_POSE = { L: [-35, 60], R: [35, -60] };

// Music idle: strumming a guitar. Frame 1 matches the first music-transition frame
// and the pose the 3D scene fades into.
write(
  "guitar",
  [-16, 0, 16, 0].map((strum, i) =>
    svg(
      guitar() + figure(GUITAR_POSE(strum)) + notes(i),
      `guitar ${i + 1}/4`,
    ),
  ),
);

// Music transition: guitar, then drums, then sit down at the laptop.
{
  const n = 40;
  const keys = [
    { at: 0, ...GUITAR_POSE(-16) },
    { at: 0.22, ...GUITAR_POSE(16) },
    { at: 0.4, L: [-40, 10], R: [40, -10] },
    { at: 0.55, ...DRUM_POSE(18) },
    { at: 0.72, ...DRUM_POSE(-18) },
    { at: 0.86, L: [-20, 20], R: [20, -20] },
    { at: 1, ...CODE_POSE },
  ];
  const frames = [];
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1);
    const pose = poseAt(keys, f);
    const guitarAlpha = 1 - ease(clamp((f - 0.28) / 0.18));
    const drumAlpha = ease(clamp((f - 0.38) / 0.14)) * (1 - ease(clamp((f - 0.78) / 0.14)));
    const laptopAlpha = ease(clamp((f - 0.82) / 0.18));
    const hit = Math.sin(f * Math.PI * 10);
    const body =
      (guitarAlpha > 0.02 ? `<g opacity="${guitarAlpha.toFixed(2)}">${guitar()}</g>` : "") +
      (drumAlpha > 0.02 ? `<g opacity="${drumAlpha.toFixed(2)}">${drums(hit)}</g>` : "") +
      figure(pose) +
      (laptopAlpha > 0.02 ? `<g opacity="${laptopAlpha.toFixed(2)}">${laptop()}</g>` : "") +
      (f < 0.28 ? notes(f * 8) : "");
    frames.push(svg(body, `music ${i + 1}/${n}`));
  }
  write("music", frames);
}

// Last scene idle: typing on a laptop. Frame 1 matches the end of the music transition.
write(
  "code",
  [0, 1, 2, 3].map((k, i) => {
    const wiggle = [0, 14, 0, -14][k];
    const pose = { L: [-35, 60 + wiggle], R: [35, -60 + wiggle] };
    return svg(figure(pose) + laptop(), `code ${i + 1}/4`);
  }),
);

// The 3D Khmer sword (ព្រះខ័ន) standing between the text card and the photo in the About section.
// Built from three.js shapes (no model file). The canvas is transparent, so the page background stays as it is.
// When the section comes into view the sword rises and spins once; after that it only sways.
// Dragging sideways spins it along its length; three full turns the same way release its power (burning blade, sparks,
// lightning). Dragging up or down turns it in the page, all the way round, and a throw keeps it going; once it
// has stopped it swings back upright.

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const FOV = 35;
const HEIGHT = 11; // scene units the sword needs, top to bottom, and the canvas is this tall
const RISE = 1.1; // seconds it takes to rise
const TURNS = 3; // full turns that release the power
const POWER = 3000; // ms the power lasts
const SPIN = 0.025; // radians of spin per pixel dragged

/** A soft round glow (or a dot), drawn once and used as a texture */
function disc(inner: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fill.addColorStop(0, inner);
  fill.addColorStop(1, outer);
  g.fillStyle = fill;
  g.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export async function createKhan(box: HTMLElement) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = box.querySelector("canvas")!;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;
  scene.environmentIntensity = 0.8;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  box.classList.add("is-3d");

  const gold = new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 1, roughness: 0.26 });
  const steel = new THREE.MeshStandardMaterial({ color: "#c9d1da", metalness: 1, roughness: 0.3 });

  const rig = new THREE.Group(); // sword and soft light
  const sword = new THREE.Group();
  rig.add(sword);
  scene.add(rig);

  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    sword.add(mesh);
    return mesh;
  };
  const extrude = (shape: THREE.Shape, depth: number) => {
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 1, curveSegments: 40 });
    geometry.translate(0, 0, -depth / 2);
    return geometry;
  };

  // straight two-edged blade, a little wider near the point
  const blade = new THREE.Shape();
  blade.moveTo(-0.27, -2.6);
  blade.bezierCurveTo(-0.27, -0.5, -0.34, 2.4, -0.42, 3.9);
  blade.lineTo(0, 5.25);
  blade.lineTo(0.42, 3.9);
  blade.bezierCurveTo(0.34, 2.4, 0.27, -0.5, 0.27, -2.6);
  const bladeGeometry = extrude(blade, 0.03);
  add(bladeGeometry, steel);
  add(new THREE.CylinderGeometry(0.004, 0.035, 6.2, 4), steel, 0, 1.6, 0.08); // ridge down the middle

  // gold sleeve over the foot of the blade, ending in a point
  const sleeve = new THREE.Shape();
  sleeve.moveTo(-0.31, -2.6);
  sleeve.lineTo(-0.34, -1.8);
  sleeve.quadraticCurveTo(-0.3, -1.3, 0, -0.95);
  sleeve.quadraticCurveTo(0.3, -1.3, 0.34, -1.8);
  sleeve.lineTo(0.31, -2.6);
  const sleeveGeometry = extrude(sleeve, 0.12);
  add(sleeveGeometry, gold);

  // turned gold hilt: [radius, height] from the tip of the pommel upwards
  const profile = [
    [0, -5.3], [0.09, -5.18], [0.06, -5.07], [0.17, -5.02], [0.12, -4.92], [0.25, -4.86], [0.19, -4.73],
    [0.31, -4.68], [0.31, -4.58], [0.2, -4.53], [0.2, -4.42], [0.28, -4.1], [0.31, -3.85], [0.23, -3.5],
    [0.19, -3.25], [0.21, -3.12], [0.31, -3.09], [0.31, -2.97], [0.22, -2.94], [0.22, -2.86], [0.33, -2.82],
    [0.33, -2.7], [0.25, -2.66], [0.25, -2.56], [0, -2.56],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(profile, 48), gold);
  for (const [r, y] of [[0.31, -4.63], [0.21, -4.45], [0.2, -3.28], [0.31, -3.03], [0.33, -2.76]]) {
    add(new THREE.TorusGeometry(r, 0.028, 10, 48), gold, 0, y).rotation.x = Math.PI / 2;
  }

  // embers drifting up beside it
  const EMBERS = 28;
  const emberPositions = new Float32Array(EMBERS * 3);
  const emberGeometry = new THREE.BufferGeometry();
  emberGeometry.setAttribute("position", new THREE.BufferAttribute(emberPositions, 3));
  rig.add(
    new THREE.Points(
      emberGeometry,
      new THREE.PointsMaterial({ map: disc("rgba(255,190,50,1)", "rgba(255,90,0,0)"), size: 0.14, transparent: true, opacity: 0.8, depthWrite: false }),
    ),
  );

  // a turning circle on the ground under the sword while it stands, drawn in fine gold lines:
  // an outer band of rings, ticks, dots and small diamonds, and an inner pair of turning stars
  const fineMap = (draw: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const g = c.getContext("2d")!;
    g.translate(512, 512);
    g.strokeStyle = g.fillStyle = "#e08600";
    g.shadowColor = "#ffb020";
    g.shadowBlur = 16; // a glow, then the same lines again sharp on top
    draw(g);
    g.shadowBlur = 3;
    draw(g);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  };
  const ring = (g: CanvasRenderingContext2D, r: number, width: number) => {
    g.lineWidth = width;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.stroke();
  };
  const polygon = (g: CanvasRenderingContext2D, points: number, step: number, r: number, turn = -Math.PI / 2) => {
    g.beginPath();
    for (let i = 0; i <= points; i++) {
      const a = turn + ((i * step) / points) * Math.PI * 2;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.stroke();
  };
  const outer = fineMap((g) => {
    ring(g, 500, 3);
    ring(g, 484, 1.2);
    ring(g, 404, 1.2);
    ring(g, 392, 2.5);
    for (let i = 0; i < 144; i++) {
      const a = (i / 144) * Math.PI * 2;
      const long = i % 12 === 0;
      const mid = i % 4 === 0;
      g.lineWidth = long ? 2.5 : 1;
      g.beginPath();
      g.moveTo(Math.cos(a) * 404, Math.sin(a) * 404);
      g.lineTo(Math.cos(a) * (long ? 440 : mid ? 428 : 418), Math.sin(a) * (long ? 440 : mid ? 428 : 418));
      g.stroke();
    }
    for (let i = 0; i < 72; i++) {
      const a = ((i + 0.5) / 72) * Math.PI * 2;
      g.beginPath();
      g.arc(Math.cos(a) * 463, Math.sin(a) * 463, 2.6, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 12; i++) {
      g.save();
      g.rotate((i / 12) * Math.PI * 2);
      g.translate(0, -463);
      g.rotate(Math.PI / 4);
      g.lineWidth = 1.6;
      g.strokeRect(-8, -8, 16, 16);
      g.restore();
    }
    g.lineWidth = 1.2;
    polygon(g, 12, 5, 392); // a twelve-pointed star inside the band
    ring(g, 300, 1.2);
    ring(g, 290, 2);
  });
  const inner = fineMap((g) => {
    ring(g, 480, 2.5);
    ring(g, 470, 1);
    g.lineWidth = 1.8;
    polygon(g, 3, 1, 470);
    polygon(g, 3, 1, 470, Math.PI / 2);
    g.lineWidth = 1.2;
    polygon(g, 8, 3, 470);
    polygon(g, 6, 1, 235);
    polygon(g, 6, 1, 235, 0);
    ring(g, 235, 1.4);
    ring(g, 120, 2);
    ring(g, 108, 1);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.beginPath();
      g.arc(Math.cos(a) * 470, Math.sin(a) * 470, 5, 0, Math.PI * 2);
      g.fill();
    }
    g.beginPath();
    g.arc(0, 0, 10, 0, Math.PI * 2);
    g.fill();
  });
  const circles = [
    [outer, 1.55],
    [inner, 1.05],
  ].map(([map, radius]) => {
    const circle = new THREE.Mesh(
      new THREE.PlaneGeometry((radius as number) * 2, (radius as number) * 2),
      new THREE.MeshBasicMaterial({ map: map as THREE.Texture, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, opacity: 0 }),
    );
    circle.rotation.x = -Math.PI / 2 + 0.5; // lying down, tipped towards the viewer
    circle.position.y = -5.55;
    scene.add(circle);
    return circle;
  });

  // the power, shown while it is turned fast: a burning edge, sparks and small lightning
  const edge = new THREE.MeshBasicMaterial({ color: "#ff7a00", side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  for (const geometry of [bladeGeometry, sleeveGeometry]) add(geometry, edge).scale.set(1.12, 1.004, 2.5);
  const SPARKS = 90;
  const sparkPositions = new Float32Array(SPARKS * 3);
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMaterial = new THREE.PointsMaterial({ map: disc("rgba(255,220,80,1)", "rgba(255,50,0,0)"), size: 0.22, transparent: true, depthWrite: false, opacity: 0 });
  rig.add(new THREE.Points(sparkGeometry, sparkMaterial));
  // each bolt is a chain of thin rods that jumps to a new shape many times a second
  const STEPS = 7;
  const rod = new THREE.CylinderGeometry(1, 1, 1, 5);
  const boltBlue = new THREE.MeshBasicMaterial({ color: "#1d4ed8", transparent: true, opacity: 0.85, toneMapped: false });
  const boltWhite = new THREE.MeshBasicMaterial({ color: "#a5f3fc", toneMapped: false });
  const bolts = Array.from({ length: 5 }, () =>
    Array.from({ length: STEPS }, () => {
      const outer = new THREE.Mesh(rod, boltBlue);
      const inner = new THREE.Mesh(rod, boltWhite);
      inner.scale.set(0.4, 1.01, 0.4);
      outer.add(inner);
      outer.visible = false;
      rig.add(outer);
      return outer;
    }),
  );
  const UP = new THREE.Vector3(0, 1, 0);
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  const along = new THREE.Vector3();
  const strike = () => {
    for (const bolt of bolts) {
      from.set((Math.random() - 0.5) * 0.3, -3 + Math.random() * 8, 0.1);
      const angle = Math.random() * Math.PI * 2;
      const end = new THREE.Vector3(Math.cos(angle) * (0.7 + Math.random() * 0.4), from.y + Math.sin(angle) * 1.2, 0.1);
      const origin = from.clone();
      bolt.forEach((segment, i) => {
        to.lerpVectors(origin, end, (i + 1) / STEPS);
        if (i < STEPS - 1) to.add(along.set((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0));
        along.subVectors(to, from);
        const width = 0.02 * (1 - i / STEPS) + 0.006;
        segment.position.addVectors(from, to).multiplyScalar(0.5);
        segment.scale.set(width, along.length(), width);
        segment.quaternion.setFromUnitVectors(UP, along.normalize());
        from.copy(to);
      });
    }
  };
  let heat = 0; // 0 calm … 1 power released
  let struck = 0;
  let powerUntil = 0; // when the released power ends
  let turned = 0; // radians spun the same way, so far

  // drag to turn the sword
  let yaw = 0; // spin along its length
  let tilt = 0; // turned in the page: 0 upright, ±90° flat, 180° upside down, and on round
  let tiltSpeed = 0; // keeps it turning after a throw
  let freeSince = 0; // when it was let go
  let velocity = 0; // keeps spinning a little after a throw
  let dragging = false;
  let last = { x: 0, y: 0 };
  let began = -1; // when it started to rise, -1 = waiting for the section
  box.addEventListener("pointerdown", (event) => {
    dragging = true;
    velocity = 0;
    turned = 0;
    tiltSpeed = 0;
    last = { x: event.clientX, y: event.clientY };
    place(); // the page may have moved since
    box.setPointerCapture(event.pointerId);
  });
  box.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    velocity = (event.clientX - last.x) * SPIN;
    yaw += velocity;
    spun(velocity);
    tiltSpeed = (event.clientY - last.y) * 0.012;
    tilt += tiltSpeed;
    last = { x: event.clientX, y: event.clientY };
    if (still) draw(0);
  });
  // count turns in one direction; turning back starts again
  const spun = (step: number) => {
    turned = Math.sign(step) === Math.sign(turned) ? turned + step : step;
    if (Math.abs(turned) >= TURNS * Math.PI * 2) {
      turned = 0;
      powerUntil = performance.now() + POWER;
    }
  };
  const release = () => {
    dragging = false;
    freeSince = performance.now();
  };
  box.addEventListener("pointerup", release);
  box.addEventListener("pointercancel", release);

  let before = 0;
  const draw = (ms: number) => {
    const delta = Math.min(0.05, (ms - before) / 1000) || 0;
    before = ms;
    const time = still ? 0 : ms / 1000;
    const rise = still ? 1 : began < 0 ? 0 : Math.min(1, (performance.now() - began) / 1000 / RISE);
    const jump = 1 - (1 - rise) ** 3;

    const now = performance.now();
    const powered = now < powerUntil;
    // the turns so far show as a faint glow; the power itself is the full glow
    heat = THREE.MathUtils.damp(heat, powered ? 1 : Math.min(1, Math.abs(turned) / (TURNS * Math.PI * 2)) * 0.4, 5, delta);
    if (dragging) {
      velocity *= 0.9; // a pause while still holding means it is not being turned
      tiltSpeed *= 0.9;
    } else {
      tilt += tiltSpeed;
      tiltSpeed *= 0.97;
      yaw += velocity;
      spun(velocity);
      velocity *= 0.94;
      if (Math.abs(velocity) < 0.02) {
        turned *= 0.97; // it slowed down, so the turns are forgotten
        yaw -= Math.round(yaw / (Math.PI * 2)) * Math.PI * 2; // a whole turn looks the same
        yaw = THREE.MathUtils.damp(yaw, 0, 0.8, delta);
      }
      if (now - freeSince > 1500 && Math.abs(tiltSpeed) < 0.01) {
        tilt -= Math.round(tilt / (Math.PI * 2)) * Math.PI * 2; // the nearest upright, however many turns it made
        tilt = THREE.MathUtils.damp(tilt, 0, 1.2, delta); // and swings back to it
      }
    }
    // the circle shows while the sword stands, and turns faster when the power is out
    circles.forEach((circle, i) => {
      circle.rotation.z = time * (powered ? 1.4 : 0.35) * (i ? -1.6 : 1);
      circle.material.opacity = jump * Math.max(0, Math.cos(tilt)) ** 2 * (powered ? 1 : 1);
    });
    // it spins once as it rises, then only sways
    sword.rotation.y = Math.sin(time * 0.6) * 0.4 + jump * Math.PI * 2 + yaw;
    rig.rotation.set(0, 0, tilt);
    rig.position.y = (jump - 1) * 4 + Math.sin(time * 0.9) * 0.1;
    rig.scale.setScalar(0.6 + 0.4 * jump);
    rig.visible = rise > 0;
    steel.emissive.set("#ff8a1f");
    steel.emissiveIntensity = 0.04 + heat * 0.5;
    edge.opacity = heat * (0.75 + 0.2 * Math.sin(time * 40));
    sparkMaterial.opacity = powered ? 1 : heat;
    for (let i = 0; i < SPARKS; i++) {
      const life = (time * (0.5 + (i % 7) * 0.07) + i / SPARKS) % 1;
      const angle = i * 2.4;
      const reach = 0.5 + life * 0.7;
      sparkPositions.set([Math.cos(angle) * reach, -4 + ((i * 37) % 80) / 10 + life * 0.8, Math.sin(angle) * reach], i * 3);
    }
    sparkGeometry.attributes.position.needsUpdate = true;
    const storm = powered;
    if (storm && ms - struck > 70) {
      struck = ms;
      strike();
    }
    bolts.forEach((bolt) => bolt.forEach((segment) => (segment.visible = storm)));
    // laid flat, it slides left so its whole length stays inside the page
    rig.position.x = -Math.abs(Math.sin(tilt)) * 5.8 + (Math.random() - 0.5) * (powered ? 0.06 : 0);
    for (let i = 0; i < EMBERS; i++) {
      const lift = (time * (0.04 + (i % 6) * 0.008) + i / EMBERS) % 1;
      const angle = i * 2.4 + time * 0.3;
      const radius = 0.7 + (i % 5) * 0.12;
      emberPositions.set([Math.cos(angle) * radius, -5 + lift * 10, Math.sin(angle) * radius], i * 3);
    }
    emberGeometry.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  };

  // the canvas covers the row and room below it for the circle; the sword is scaled to the row and kept over its box
  const place = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    const here = box.getBoundingClientRect();
    if (!width || !height || !here.height) return;
    const shot = canvas.getBoundingClientRect();
    const unitsPerPixel = HEIGHT / here.height;
    camera.position.x = (shot.left + width / 2 - (here.left + here.width / 2)) * unitsPerPixel;
    camera.position.y = -(shot.top + height / 2 - (here.top + here.height / 2)) * unitsPerPixel;
    camera.position.z = (height * unitsPerPixel) / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
  };
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    place();
    camera.updateProjectionMatrix();
    if (still) draw(0);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(box);
  observer.observe(canvas);
  resize();
  if (still) return;

  // draw only while it is on screen; rise when it comes into view, and again after it has left
  new IntersectionObserver(
    ([entry]) => {
      renderer.setAnimationLoop(entry.isIntersecting ? draw : null);
      if (!entry.isIntersecting) began = -1;
      else if (began < 0 && entry.intersectionRatio >= 0.3) began = performance.now();
    },
    { threshold: [0, 0.3] },
  ).observe(box);
}

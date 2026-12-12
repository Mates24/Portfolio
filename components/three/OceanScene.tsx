'use client'
import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/* ─────────────────────────────────────────────────────────────
   Shared wave function — the GLSL and JS versions must match so
   the boat rides exactly on the particle surface.
   ───────────────────────────────────────────────────────────── */
const WAVE_GLSL = /* glsl */ `
float wave(vec2 p, float t) {
  float h = 0.0;
  h += sin(p.x * 0.16 + t * 0.80) * 0.42;
  h += sin(p.y * 0.21 + t * 0.62) * 0.34;
  h += sin((p.x + p.y) * 0.33 + t * 1.25) * 0.17;
  h += sin((p.x * 0.8 - p.y * 0.6) * 1.1 + t * 1.9) * 0.06;
  return h;
}
`
function wave(x: number, z: number, t: number) {
  return (
    Math.sin(x * 0.16 + t * 0.8) * 0.42 +
    Math.sin(z * 0.21 + t * 0.62) * 0.34 +
    Math.sin((x + z) * 0.33 + t * 1.25) * 0.17 +
    Math.sin((x * 0.8 - z * 0.6) * 1.1 + t * 1.9) * 0.06
  )
}

// Seeded PRNG keeps geometry generation pure/deterministic across renders.
function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* Palette: the site's flag blue for the sea, signal yellow for moonlight. */
const SEA_DEEP  = new THREE.Color('#0b2152')
const SEA_MID   = new THREE.Color('#1f4fa8')
const SEA_LIGHT = new THREE.Color('#6b95dc')
const MOONLIGHT = new THREE.Color('#f2c230')
const HORIZON   = new THREE.Color('#0c1a38')

/* ── Faceted ocean ──────────────────────────────────────────
   A solid low-poly surface: every triangle is flat-shaded by its own
   normal (from screen-space derivatives), so the swell reads as facets. */
function Ocean({ dense, speed, moonX }: { dense: boolean; speed: number; moonX: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(90, 70, dense ? 120 : 70, dense ? 90 : 56)
    g.rotateX(-Math.PI / 2)
    g.translate(0, 0, -18)
    return g
  }, [dense])

  const uniforms = useMemo(() => ({
    uTime:    { value: 0 },
    uDeep:    { value: SEA_DEEP },
    uMid:     { value: SEA_MID },
    uLight:   { value: SEA_LIGHT },
    uMoon:    { value: MOONLIGHT },
    uHorizon: { value: HORIZON },
    uMoonX:   { value: moonX },
  }), [moonX])

  useFrame((_, dt) => {
    if (!mat.current) return
    mat.current.uniforms.uTime.value += dt * speed
  })

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          ${WAVE_GLSL}
          uniform float uTime;
          varying vec3 vWorld; varying float vH; varying float vDist;
          void main() {
            vec3 p = position;
            float h = wave(p.xz, uTime);
            p.y += h;
            vH = h;
            vec4 w = modelMatrix * vec4(p, 1.0);
            vWorld = w.xyz;
            vec4 mv = viewMatrix * w;
            vDist = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uLight; uniform vec3 uMoon; uniform vec3 uHorizon; uniform float uMoonX;
          varying vec3 vWorld; varying float vH; varying float vDist;
          void main() {
            vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
            if (n.y < 0.0) n = -n;
            // low light from the moon's side: a level facet gets ~0.3, tilted ones swing either way
            vec3 L = normalize(vec3(uMoonX * 0.02, 0.3, -1.0));
            float lit = smoothstep(0.0, 0.62, dot(n, L));
            vec3 col = mix(uDeep, uMid, smoothstep(0.25, 0.6, lit));
            col = mix(col, uLight, smoothstep(0.68, 0.95, lit) * 0.75);
            // moon path: facets turned toward the moon catch yellow, in a lane that narrows to the horizon
            float lane = exp(-pow((vWorld.x - uMoonX * smoothstep(5.0, 55.0, vDist)) / mix(1.2, 5.0, 1.0 - smoothstep(10.0, 55.0, vDist)), 2.0));
            col = mix(col, uMoon, lane * smoothstep(0.42, 0.8, lit) * 0.95);
            col = mix(col, uHorizon, smoothstep(28.0, 62.0, vDist));
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }
        `}
      />
    </mesh>
  )
}

/* ── Night sky ───────────────────────────────────────────────
   Real star positions (RA°, Dec°, visual magnitude) for the circumpolar
   constellations you see looking north: Big Dipper, Little Dipper + Polaris,
   Cassiopeia. Projected stereographically around the celestial pole. */
const NORTH_SKY: [number, number, number, number][] = [
  // Ursa Major — Big Dipper (Veľký voz)
  [165.93, 61.75, 1.8, 0.3], [165.46, 56.38, 2.4, 0], [178.46, 53.69, 2.4, 0], [183.86, 57.03, 3.3, 0],
  [193.51, 55.96, 1.8, 0], [200.98, 54.93, 2.2, 0], [206.89, 49.31, 1.9, 0],
  // Ursa Minor — Little Dipper (Malý voz) with Polaris
  [37.95, 89.26, 2.0, 0.15], [263.05, 86.59, 4.4, 0], [251.49, 82.04, 4.2, 0], [236.01, 77.79, 4.3, 0],
  [222.68, 74.16, 2.1, 0.8], [230.18, 71.83, 3.0, 0], [244.38, 75.76, 5.0, 0],
  // Cassiopeia
  [2.29, 59.15, 2.3, 0.1], [10.13, 56.54, 2.2, 0.7], [14.18, 60.72, 2.4, 0], [21.45, 60.24, 2.7, 0], [28.6, 63.67, 3.4, 0],
]

const magToSize = (mag: number) => 12.5 * Math.pow(10, -0.17 * mag)

function Stars({ mobile }: { mobile: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null)

  const geometry = useMemo(() => {
    const pos: number[] = [], size: number[] = [], phase: number[] = [], tint: number[] = []
    const random = rng(42)

    // Constellations, placed on a plane far behind the horizon
    // Oriented like an autumn evening: Big Dipper low and level, Cassiopeia high on the other side of Polaris.
    // Placed in the empty sky above the headline, clear of the boat.
    const S = mobile ? 12 : 26
    const cx = mobile ? 3 : -18, cy = mobile ? 19 : 18, z = -72
    const rot = (45 * Math.PI) / 180
    for (const [ra, dec, mag, warm] of NORTH_SKY) {
      const r = 2 * Math.tan(((90 - dec) * Math.PI) / 360)
      const a = (ra * Math.PI) / 180 + rot
      pos.push(cx - r * Math.sin(a) * S, cy + r * Math.cos(a) * S, z)
      size.push(magToSize(mag)); phase.push(random()); tint.push(warm)
    }

    // Faint background stars: most are dim, a few are bright
    const count = mobile ? 450 : 850
    for (let i = 0; i < count; i++) {
      const r = 75 + random() * 15
      const theta = random() * Math.PI * 2
      const phi = random() * Math.PI * 0.44
      pos.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) * 0.55 + 1, r * Math.sin(phi) * Math.sin(theta) - 30)
      const mag = 6.4 - 3.6 * Math.pow(random(), 5)
      size.push(magToSize(mag)); phase.push(random()); tint.push(random() < 0.15 ? random() * 0.6 : 0)
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 1))
    g.setAttribute('aPhase', new THREE.Float32BufferAttribute(phase, 1))
    g.setAttribute('aTint', new THREE.Float32BufferAttribute(tint, 1))
    return g
  }, [mobile])

  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPR: { value: 1 } }), [])

  useFrame((state, dt) => {
    if (!mat.current) return
    mat.current.uniforms.uTime.value += dt
    mat.current.uniforms.uPR.value = state.viewport.dpr
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={/* glsl */ `
          uniform float uPR;
          attribute float aSize; attribute float aPhase; attribute float aTint;
          varying float vPhase; varying float vTint; varying float vY;
          void main() {
            vPhase = aPhase; vTint = aTint; vY = position.y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * 1.1 * uPR;
          }
        `}
        fragmentShader={/* glsl */ `
          uniform float uTime;
          varying float vPhase; varying float vTint; varying float vY;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float core = 1.0 - smoothstep(0.28, 0.5, d);
            float twinkle = 0.82 + 0.18 * sin(uTime * (1.2 + vPhase * 2.0) + vPhase * 40.0);
            vec3 col = mix(vec3(0.84, 0.91, 1.0), vec3(1.0, 0.8, 0.6), vTint);
            float haze = smoothstep(0.5, 7.0, vY); // dimmer near the horizon
            gl_FragColor = vec4(col, core * twinkle * haze);
          }
        `}
      />
    </points>
  )
}

/* Sail as a subdivided triangle with a belly (luff = tack→head, leech = clew→head).
   `trim` swings the finished sail (e.g. around the mast); the outline is traced from
   the same grid so the glowing edge always sits exactly on the sail. */
function makeSail(
  tack: THREE.Vector3,
  head: THREE.Vector3,
  clew: THREE.Vector3,
  belly: number,
  trim: (p: THREE.Vector3) => THREE.Vector3 = (p) => p,
  R = 14,
  C = 10,
) {
  const grid: THREE.Vector3[] = []
  for (let r = 0; r <= R; r++) {
    const v = r / R
    const L = tack.clone().lerp(head, v)
    const E = clew.clone().lerp(head, v)
    for (let c = 0; c <= C; c++) {
      const u = c / C
      const p = L.clone().lerp(E, u)
      p.x += belly * (1 - v) * Math.sin(Math.PI * u)
      grid.push(trim(p))
    }
  }
  const idx: number[] = []
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      const a = r * (C + 1) + c, b = a + C + 1
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const g = new THREE.BufferGeometry().setFromPoints(grid)
  g.setIndex(idx)
  g.computeVertexNormals()

  const at = (r: number, c: number) => grid[r * (C + 1) + c]
  const edge: THREE.Vector3[] = []
  for (let r = 0; r <= R; r++) edge.push(at(r, 0))       // luff, up
  for (let r = R; r >= 0; r--) edge.push(at(r, C))       // leech, down
  for (let c = C; c >= 0; c--) edge.push(at(0, c))       // foot, back to tack
  return { surface: g, outline: new THREE.BufferGeometry().setFromPoints(edge) }
}

const MAST_Z = 0.25
const MAIN_TRIM = 0.22 // boom angle off the centreline
const JIB_TRIM = 0.18

/** Rotate around the mast (vertical axis through z = MAST_Z). */
const aroundMast = (angle: number) => {
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle)
  return (p: THREE.Vector3) => { p.z -= MAST_Z; p.applyQuaternion(q); p.z += MAST_Z; return p }
}
/** Rotate around the line a→b (used for the jib, which pivots on the forestay). */
const aroundLine = (a: THREE.Vector3, b: THREE.Vector3, angle: number) => {
  const q = new THREE.Quaternion().setFromAxisAngle(b.clone().sub(a).normalize(), angle)
  return (p: THREE.Vector3) => p.sub(a).applyQuaternion(q).add(a)
}

function makeHull(widthSeg: number, heightSeg: number) {
  // Lower half of a sphere, pinched toward a sharp bow.
  const g = new THREE.SphereGeometry(1, widthSeg, heightSeg, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const bow = Math.max(z, 0)
    const pinch = 1 - Math.pow(bow, 1.6) * 0.92
    const stern = z < 0 ? 1 - Math.pow(-z, 3) * 0.25 : 1
    p.setXYZ(i, x * 0.62 * pinch * stern, y * 0.48, z * 2.1)
  }
  g.computeVertexNormals()
  return g
}

/* ── Holographic sailboat ───────────────────────────────────── */
const YAW = -0.95       // heading, radians
const FREEBOARD = 0.42  // deck height above the mean surface under the hull
const HEEL = 0.05       // slight lean from the wind
function Sailboat({ position, speed, scale = 1 }: { position: [number, number, number]; speed: number; scale?: number }) {
  const time  = useRef(0)

  const hullMat = useMemo(() => new THREE.MeshLambertMaterial({ color: '#0b0f16' }), [])
  const sparMat = useMemo(() => new THREE.MeshLambertMaterial({ color: '#c9ced6' }), [])
  const sailMat = useMemo(() => new THREE.MeshLambertMaterial({ color: '#eceff2', side: THREE.DoubleSide }), [])

  const geo = useMemo(() => {
    const hull = makeHull(40, 14)
    // Both sails bulge to leeward (−x), the same side the boom swings to.
    const main = makeSail(
      new THREE.Vector3(0, 0.5, MAST_Z), new THREE.Vector3(0, 3.6, MAST_Z), new THREE.Vector3(0, 0.55, -1.75),
      -0.32, aroundMast(MAIN_TRIM),
    )
    // The jib hangs on the forestay (stemhead → mast), so its luff and tack sit on the rig.
    const stem = new THREE.Vector3(0, 0.03, 1.98)
    const hounds = new THREE.Vector3(0, 3.45, MAST_Z + 0.02)
    const onForestay = (t: number) => stem.clone().lerp(hounds, t)
    const jibTack = onForestay(0.04)
    const jibHead = onForestay(0.93)
    const jibTrim = aroundLine(jibTack, jibHead, JIB_TRIM)
    const jib = makeSail(jibTack, jibHead, new THREE.Vector3(0, 0.32, 0.62), -0.22, jibTrim)

    // Standing and running rigging, as line segment pairs
    const jibClew = jibTrim(new THREE.Vector3(0, 0.32, 0.62))
    const boomEnd = aroundMast(MAIN_TRIM)(new THREE.Vector3(0, 0.52, -1.75))
    const masthead = new THREE.Vector3(0, 3.8, MAST_Z)
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
    const rigging = new THREE.BufferGeometry().setFromPoints([
      stem, hounds,                                   // forestay
      masthead, V(0, 0.03, -1.95),                    // backstay
      V(0, 3.3, MAST_Z), V(0.56, 0.03, 0.12),         // starboard shroud
      V(0, 3.3, MAST_Z), V(-0.56, 0.03, 0.12),        // port shroud
      jibClew, V(-0.5, 0.03, 0.05),                   // jib sheet to the deck
      boomEnd, V(-0.12, 0.03, -1.55),                 // mainsheet to the cockpit
    ])
    const deckCap = new THREE.CircleGeometry(1, 40).scale(0.61, 2.08, 1).rotateX(-Math.PI / 2)
    // match the hull's pinched bow so the cap doesn't poke out past the outline
    const dp = deckCap.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < dp.count; i++) {
      const zn = dp.getZ(i) / 2.08
      const bow = Math.max(zn, 0)
      const stern = zn < 0 ? 1 - Math.pow(-zn, 3) * 0.25 : 1
      dp.setX(i, dp.getX(i) * (1 - Math.pow(bow, 1.6) * 0.92) * stern)
    }
    const deck = new THREE.EdgesGeometry(deckCap)
    const edgeMat = (opacity: number) =>
      new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity })
    const mainLine = new THREE.Line(main.outline, edgeMat(0.9))
    const jibLine  = new THREE.Line(jib.outline, edgeMat(0.75))
    const rig = new THREE.LineSegments(
      rigging,
      new THREE.LineBasicMaterial({ color: '#c9ced6', transparent: true, opacity: 0.6 }),
    )
    return { hull, main: main.surface, jib: jib.surface, mainLine, jibLine, deck, deckCap, rig }
  }, [])

  const float = useRef<THREE.Group>(null)
  const hull  = useRef<THREE.Group>(null)
  const pose  = useRef<{ y: number; pitch: number; roll: number } | null>(null)

  useFrame((_, dt) => {
    time.current += dt * speed
    const t = time.current
    if (!float.current || !hull.current) return

    // Sample the swell under bow, stern and both sides along the boat's own axes,
    // so it pitches and rolls like a hull resting on the water.
    const [x, , z] = position
    const fx = Math.sin(YAW), fz = Math.cos(YAW)   // forward
    const sx = Math.cos(YAW), sz = -Math.sin(YAW)  // starboard (+x local)
    const L = 1.9 * scale, B = 0.6 * scale
    const bow   = wave(x + fx * L, z + fz * L, t)
    const stern = wave(x - fx * L, z - fz * L, t)
    const right = wave(x + sx * B, z + sz * B, t)
    const left  = wave(x - sx * B, z - sz * B, t)
    const mid   = wave(x, z, t)

    const target = {
      y:     (bow + stern + right + left + mid) / 5 + FREEBOARD,
      pitch: -Math.atan2(bow - stern, 2 * L),
      roll:  Math.atan2(right - left, 2 * B) * 0.5 + HEEL,
    }
    // Start already floating at the right height instead of rising out of the water on load.
    if (!pose.current) pose.current = { ...target }
    const k = 1 - Math.exp(-dt * 2.5)
    const p = pose.current
    p.y     += (target.y - p.y) * k
    p.pitch += (target.pitch - p.pitch) * k
    p.roll  += (target.roll - p.roll) * k

    float.current.position.y = p.y / scale // parent group is scaled; wave heights are world units
    hull.current.rotation.set(p.pitch, YAW, p.roll, 'YXZ')
  })

  return (
    <group position={[position[0], 0, position[2]]} scale={scale}>
      <group ref={float}>
        <group ref={hull} rotation={[0, YAW, 0]}>
          <mesh geometry={geo.hull} material={hullMat} />
          <mesh geometry={geo.deckCap}>
            <meshLambertMaterial color="#1a2230" side={THREE.DoubleSide} />
          </mesh>
          <lineSegments geometry={geo.deck}>
            <lineBasicMaterial color="#f2c230" />
          </lineSegments>
          {/* mast + boom */}
          <mesh position={[0, 1.9, MAST_Z]} material={sparMat}>
            <cylinderGeometry args={[0.022, 0.03, 3.8, 8]} />
          </mesh>
          {/* boom: pivots at the mast together with the mainsail */}
          <group position={[0, 0.52, MAST_Z]} rotation={[0, MAIN_TRIM, 0]}>
            <mesh position={[0, 0, -1.0]} rotation={[Math.PI / 2, 0, 0]} material={sparMat}>
              <cylinderGeometry args={[0.02, 0.02, 2.0, 6]} />
            </mesh>
          </group>
          <mesh geometry={geo.main} material={sailMat} />
          <primitive object={geo.mainLine} />
          <mesh geometry={geo.jib} material={sailMat} />
          <primitive object={geo.jibLine} />
          <primitive object={geo.rig} />
        </group>
      </group>
    </group>
  )
}

/* ── Moon: a flat signal-yellow disc ───────────────────────── */
function Moon({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={position}>
      <circleGeometry args={[1.5, 64]} />
      <meshBasicMaterial color="#f2c230" toneMapped={false} />
    </mesh>
  )
}

/* ── Camera rig: mouse parallax + scroll dolly ──────────────── */
function Rig({ pointer, mobile }: { pointer: React.RefObject<{ x: number; y: number }>; mobile: boolean }) {
  const look = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera }) => {
    const p = pointer.current ?? { x: 0, y: 0 }
    const s = Math.min(window.scrollY / window.innerHeight, 1.2)
    const tx = p.x * 1.4
    const ty = 2.1 - p.y * 0.6 + s * 2.2
    const tz = 9.5 - s * 3.5
    camera.position.x += (tx - camera.position.x) * 0.04
    camera.position.y += (ty - camera.position.y) * 0.04
    camera.position.z += (tz - camera.position.z) * 0.04
    // On phones the copy sits low, so aim the camera down to lift the horizon into the empty top half.
    look.set(p.x * 0.4, (mobile ? -1.6 : 0.9) - s * 0.6, -4)
    camera.lookAt(look)
  })
  return null
}

export default function OceanScene({ active }: { active: boolean }) {
  const pointer = useRef({ x: 0, y: 0 })
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const speed = reduce ? 0.25 : 1

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX / window.innerWidth - 0.5
      pointer.current.y = e.clientY / window.innerHeight - 0.5
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      // Phones already have dense screens: cap the pixel ratio and skip MSAA to save battery.
      dpr={isMobile ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: !isMobile, alpha: true, powerPreference: isMobile ? 'default' : 'high-performance' }}
      camera={{ position: [0, 2.1, 9.5], fov: isMobile ? 62 : 48, near: 0.1, far: 200 }}
    >
      <ambientLight intensity={1.6} />
      <directionalLight position={isMobile ? [-7, 9.5, -46] : [30, 14, -46]} intensity={1.6} color="#fff4d6" />
      <directionalLight position={[-6, 8, 10]} intensity={0.9} color="#9db8ec" />
      <Stars mobile={isMobile} />
      <Moon position={isMobile ? [-7, 9.5, -46] : [30, 14, -46]} />
      <Ocean dense={!isMobile} speed={speed} moonX={isMobile ? -7 : 30} />
      <Sailboat position={isMobile ? [0.9, 0.15, -3.5] : [4.2, 0.15, -1.2]} scale={isMobile ? 0.8 : 0.82} speed={speed} />
      <Rig pointer={pointer} mobile={isMobile} />
    </Canvas>
  )
}

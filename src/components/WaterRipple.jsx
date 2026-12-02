import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard, Html } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { logo } from "../assets";
import { themes } from "../data";
import { openCompact } from "./CompactPortal";

/* ------------------------------------------------------------------ */
/* helpers                                                              */
/* ------------------------------------------------------------------ */

// Raw sRGB -> vec3 (canvas runs `linear flat`, so values are shown as-is)
const hexToVec3 = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

// cached and read-only: callers clone before mutating
const vecCache = {};
export const themeVectors = (name) => {
  if (vecCache[name]) return vecCache[name];
  const t = themes[name] || themes.teal;
  vecCache[name] = {
    deep: hexToVec3(t.deep),
    mid: hexToVec3(t.mid),
    far: hexToVec3(t.far),
    glow: hexToVec3(t.glow),
  };
  return vecCache[name];
};

const NOISE_GLSL = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
`;

// Follows the same `md` breakpoint as the banner copy.
const useMediaQuery = (query) => {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
};

// Where things sit.
// Wide (md+): text on the left of the banner, scene on the right.
// Narrow (mobile): scene sits centred under the text.
const useLayout = () => {
  const { size } = useThree();
  const wide = useMediaQuery("(min-width: 768px)");
  const aspect = size.width / Math.max(size.height, 1);
  return useMemo(() => {
    const fov = 32;
    const camZ = 9;
    const halfH = camZ * Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const halfW = halfH * aspect;
    const girlH = wide ? (aspect > 1.8 ? 3.7 : 3.3) : 3.1;
    return {
      wide,
      halfW,
      girl: [wide ? halfW * (aspect > 1.8 ? 0.56 : 0.6) : halfW * 0.3, -0.14, 0],
      girlH,
      // on desktop the cube lives in its own dock in the bottom-left corner of the page
      showCube: !wide,
      cube: wide ? [halfW * 0.2, 2.45, -0.9] : [-halfW * 0.42, 2.3, -0.8],
      cam: [0, 1.55, camZ],
      look: [0, 1.65, 0],
    };
  }, [aspect, wide]);
};

// Rasterise the SVG logo at a high resolution for a crisp texture.
const useLogoTexture = () => {
  const [tex, setTex] = useState(null);
  useEffect(() => {
    let alive = true;
    const img = new Image();
    img.onload = () => {
      if (!alive) return;
      const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 0.82;
      const h = 1024;
      const w = Math.round(h * ratio);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      const t = new THREE.CanvasTexture(c);
      t.anisotropy = 4;
      t.userData.ratio = ratio;
      t.needsUpdate = true;
      setTex(t);
    };
    img.src = logo;
    return () => {
      alive = false;
    };
  }, []);
  return tex;
};

/* ------------------------------------------------------------------ */
/* Scene pieces                                                         */
/* ------------------------------------------------------------------ */

const Water = ({ u, layout, girlTex }) => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: u.uTime,
          uDeep: u.uDeep,
          uMid: u.uMid,
          uFar: u.uFar,
          uGlow: u.uGlow,
          uCube: { value: new THREE.Vector3() },
          uCubeOn: { value: 1 },
          uRipple: { value: new THREE.Vector2() },
          uGirl: { value: null },
          uHasGirl: { value: 0 },
          uGirlRect: { value: new THREE.Vector4() },
          uGirlZ: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uDeep, uMid, uFar, uGlow;
          uniform vec3 uCube;
          uniform float uCubeOn;
          uniform vec2 uRipple;
          uniform sampler2D uGirl;
          uniform float uHasGirl;
          uniform vec4 uGirlRect; // centre x, bottom y, width, height
          uniform float uGirlZ;
          varying vec3 vWorld;
          ${NOISE_GLSL}

          void main() {
            vec3 P = vWorld;
            vec2 d = P.xz - uRipple;
            float dist = length(d);
            float n = noise(P.xz * 0.7 + vec2(uTime * 0.15, uTime * 0.05));
            float n2 = noise(P.xz * 2.3 - vec2(uTime * 0.25, 0.0));

            // rings spreading out from where she sits
            float phase = dist * 3.0 - uTime * 1.4 + n * 1.3;
            float fall = exp(-dist * 0.2);

            vec2 dir = d / max(dist, 1e-3);
            vec2 grad = dir * cos(phase) * fall * 0.16;
            grad += (vec2(n2, noise(P.zx * 2.3 + uTime * 0.2)) - 0.5) * 0.14;
            vec3 N = normalize(vec3(-grad.x, 1.0, -grad.y));

            vec3 V = normalize(cameraPosition - P);
            vec3 R = reflect(-V, N);

            // cel-shaded depth bands: deep near, pale far
            float camDist = length(cameraPosition.xz - P.xz);
            float depthT = smoothstep(2.5, 24.0, camDist);
            float qT = floor(depthT * 6.0 + 0.5) / 6.0;
            qT = mix(qT, depthT, 0.35);
            vec3 col = mix(uDeep, uMid, smoothstep(0.0, 0.45, qT));
            col = mix(col, uFar, smoothstep(0.35, 1.0, qT));

            float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
            col = mix(col, uFar, fres * 0.45);

            // light pool under the cube (posterised)
            vec2 toCube = P.xz - uCube.xz;
            float pool = exp(-dot(toCube, toCube) * 0.28);
            float poolBand = floor(pool * 4.0 + 0.35) / 4.0;
            col = mix(col, uGlow, poolBand * 0.5 * uCubeOn);

            // reflection of the girl silhouette
            if (uHasGirl > 0.5 && R.z < -0.001) {
              float s = (uGirlZ - P.z) / R.z;
              if (s > 0.0) {
                vec3 Q = P + s * R;
                vec2 guv = vec2((Q.x - uGirlRect.x) / uGirlRect.z + 0.5, (Q.y - uGirlRect.y) / uGirlRect.w);
                guv.x += (n2 - 0.5) * 0.05;
                if (guv.x > 0.0 && guv.x < 1.0 && guv.y > 0.0 && guv.y < 1.0) {
                  vec4 g = texture2D(uGirl, guv);
                  float a = smoothstep(0.35, 0.6, g.a) * (1.0 - guv.y * 0.75);
                  col = mix(col, mix(g.rgb, uGlow, 0.4), a * 0.6);
                }
              }
            }

            // reflection of the cube (ray vs sphere)
            vec3 oc = P - uCube;
            float b = dot(oc, R);
            float c = dot(oc, oc) - 0.34;
            float h = b * b - c;
            if (uCubeOn > 0.5 && h > 0.0 && b < 0.0) col = mix(col, vec3(1.0), 0.7);

            // dashed anime light streak from the cube towards the viewer
            float along = P.z - uCube.z;
            float streakW = 0.28 + along * 0.05;
            float streak = smoothstep(streakW, 0.0, abs(P.x - uCube.x + (n2 - 0.5) * 0.7));
            streak *= step(0.0, along) * exp(-along * 0.22);
            streak *= step(0.42, fract(P.z * 2.2 + n * 0.9 - uTime * 0.12));
            col = mix(col, vec3(1.0), streak * 0.65 * uCubeOn);

            // thin white crests on the rings
            float crest = smoothstep(0.88, 0.98, sin(phase)) * exp(-dist * 0.3) * 1.5;
            col = mix(col, vec3(1.0), clamp(crest, 0.0, 1.0) * 0.75);

            // horizontal glints
            float glint = step(0.8, noise(vec2(P.x * 0.9 + uTime * 0.08, P.z * 7.0)));
            col = mix(col, vec3(1.0), glint * (1.0 - depthT) * 0.35);

            // foam ring where she meets the water
            float ring = length((P.xz - uRipple) * vec2(1.0, 2.4));
            float foam = smoothstep(0.12, 0.0, abs(ring - 1.0 - 0.06 * sin(uTime * 2.0 + n * 6.0)));
            col = mix(col, vec3(1.0), foam * 0.6);

            float alpha = 1.0 - smoothstep(14.0, 32.0, camDist);
            gl_FragColor = vec4(col, alpha);
          }
        `,
      }),
    [u]
  );

  useEffect(() => {
    const un = material.uniforms;
    un.uCube.value.set(...layout.cube);
    un.uCubeOn.value = layout.showCube ? 1 : 0;
    un.uRipple.value.set(layout.girl[0], layout.girl[2] + 0.15);
    if (girlTex) {
      const ratio = girlTex.userData.ratio || 0.82;
      un.uGirl.value = girlTex;
      un.uHasGirl.value = 1;
      un.uGirlRect.value.set(layout.girl[0], layout.girl[1], layout.girlH * ratio, layout.girlH);
      un.uGirlZ.value = layout.girl[2];
    }
  }, [material, layout, girlTex]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -14]} material={material} renderOrder={1}>
      <planeGeometry args={[90, 60, 1, 1]} />
    </mesh>
  );
};

const Girl = ({ u, layout, tex }) => {
  const ratio = tex.userData.ratio || 0.82;
  const w = layout.girlH * ratio;
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, layout.girlH);
    g.translate(0, layout.girlH / 2, 0);
    return g;
  }, [w, layout.girlH]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: tex },
          uInk: u.uDeep,
          uTexel: { value: new THREE.Vector2(1 / tex.image.width, 1 / tex.image.height) },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        // soft ink outline around the silhouette, like anime line art
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap;
          uniform vec3 uInk;
          uniform vec2 uTexel;
          varying vec2 vUv;
          void main() {
            vec4 c = texture2D(uMap, vUv);
            float o = 0.0;
            for (int i = 0; i < 8; i++) {
              float a = float(i) * 0.7853981;
              o = max(o, texture2D(uMap, vUv + vec2(cos(a), sin(a)) * uTexel * 4.0).a);
            }
            float outline = clamp(o - c.a, 0.0, 1.0);
            float alpha = max(c.a, outline);
            if (alpha < 0.3) discard;
            vec3 ink = uInk * 0.75;
            gl_FragColor = vec4(mix(ink, c.rgb, smoothstep(0.2, 0.8, c.a)), 1.0);
          }
        `,
      }),
    [tex, u]
  );

  return <mesh geometry={geometry} material={material} position={layout.girl} renderOrder={0} />;
};

export const ToonCube = ({ u, position, glowSize = 4.2, bubble = true, interactive = true, hovered: hoveredProp }) => {
  const group = useRef();
  const spin = useRef();
  const [hoveredLocal, setHovered] = useState(false);
  const hovered = hoveredProp ?? hoveredLocal;

  const toon = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uMid: u.uMid, uFar: u.uFar },
        vertexShader: /* glsl */ `
          varying vec3 vN;
          varying vec3 vView;
          void main() {
            vN = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vView = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uMid, uFar;
          varying vec3 vN;
          varying vec3 vView;
          void main() {
            vec3 n = normalize(vN);
            float d = dot(n, normalize(vec3(-0.45, 0.75, 0.6)));
            vec3 col = d > 0.45 ? vec3(1.0) : (d > -0.05 ? mix(vec3(1.0), uFar, 0.75) : mix(uFar, uMid, 0.6));
            float rim = 1.0 - max(dot(n, normalize(vView)), 0.0);
            col = mix(col, vec3(1.0), step(0.72, rim) * 0.6);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [u]
  );

  const outline = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        uniforms: { uDeep: u.uDeep },
        vertexShader: /* glsl */ `void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `uniform vec3 uDeep; void main() { gl_FragColor = vec4(uDeep * 0.6, 1.0); }`,
      }),
    [u]
  );

  const glow = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uGlow: u.uGlow, uTime: u.uTime },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uGlow;
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vec2 p = vUv - 0.5;
            float r = length(p) * 2.0;
            float pulse = 0.9 + 0.1 * sin(uTime * 2.0);
            float a = pow(max(1.0 - r, 0.0), 1.5) * 0.95 * pulse;
            // thin "moon ring" + four-point anime star flare
            a += smoothstep(0.025, 0.0, abs(r - 0.5 - 0.01 * sin(uTime))) * 0.55;
            float star = max(0.0, 1.0 - abs(p.x) * 90.0) * pow(max(0.0, 1.0 - abs(p.y) * 2.0), 2.0)
                       + max(0.0, 1.0 - abs(p.y) * 90.0) * pow(max(0.0, 1.0 - abs(p.x) * 2.0), 2.0);
            a = clamp(max(a, star), 0.0, 1.0);
            gl_FragColor = vec4(mix(uGlow, vec3(1.0), 0.5), a);
          }
        `,
      }),
    [u]
  );

  useFrame((state, dt) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    spin.current.rotation.y -= dt * 0.35;
    spin.current.rotation.z += dt * 0.2;
    spin.current.rotation.x += dt * 0.1;
    group.current.position.y = position[1] + Math.sin(t * 1.2) * 0.08;
    const s = THREE.MathUtils.lerp(group.current.scale.x, hovered ? 1.18 : 1, 0.12);
    group.current.scale.setScalar(s);
  });

  useEffect(() => () => {
    document.body.style.cursor = "";
  }, []);

  return (
    <group ref={group} position={position}>
      <Billboard>
        <mesh material={glow} renderOrder={2}>
          <planeGeometry args={[glowSize, glowSize]} />
        </mesh>
      </Billboard>
      <group ref={spin}>
        <mesh
          material={toon}
          {...(interactive && {
            onClick: (e) => {
              e.stopPropagation();
              openCompact();
            },
            onPointerOver: (e) => {
              e.stopPropagation();
              setHovered(true);
              document.body.style.cursor = "pointer";
            },
            onPointerOut: () => {
              setHovered(false);
              document.body.style.cursor = "";
            },
          })}
        >
          <boxGeometry args={[0.8, 0.8, 0.8]} />
        </mesh>
        <mesh material={outline} scale={1.08}>
          <boxGeometry args={[0.8, 0.8, 0.8]} />
        </mesh>
      </group>
      {bubble && (
        <Html position={[0, 0.85, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div
            className={`whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-ink shadow-card transition-all duration-300 ${
              hovered ? "scale-110 opacity-100" : "opacity-90"
            }`}
          >
            {hovered ? "Open compact CV ✦" : "click me ✦"}
          </div>
        </Html>
      )}
    </group>
  );
};

const Snow = ({ u, halfW }) => {
  const count = 110;
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() * 2 - 1) * (halfW + 1);
      pos[i * 3 + 1] = Math.random() * 4.6;
      pos[i * 3 + 2] = -4 + Math.random() * 6;
      seed[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [halfW]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: u.uTime, uDpr: { value: Math.min(window.devicePixelRatio, 2) } },
        vertexShader: /* glsl */ `
          attribute float aSeed;
          uniform float uTime;
          uniform float uDpr;
          varying float vSeed;
          void main() {
            vec3 p = position;
            p.y = mod(p.y - uTime * (0.1 + aSeed * 0.14), 4.6) + 0.05;
            p.x += sin(uTime * 0.6 + aSeed * 12.0) * 0.25;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = (20.0 + aSeed * 30.0) * uDpr / -mv.z;
            gl_Position = projectionMatrix * mv;
            vSeed = aSeed;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying float vSeed;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.05, d);
            a *= 0.55 + 0.45 * sin(uTime * 2.0 + vSeed * 30.0);
            gl_FragColor = vec4(vec3(1.0), a);
          }
        `,
      }),
    [u]
  );

  return <points geometry={geometry} material={material} renderOrder={3} />;
};

const Rig = ({ layout }) => {
  const { camera } = useThree();
  const look = useMemo(() => new THREE.Vector3(...layout.look), [layout]);
  useFrame((state) => {
    const tx = layout.cam[0] + state.pointer.x * 0.45;
    const ty = layout.cam[1] + state.pointer.y * 0.18;
    camera.position.x += (tx - camera.position.x) * 0.04;
    camera.position.y += (ty - camera.position.y) * 0.04;
    camera.position.z = layout.cam[2];
    camera.lookAt(look);
  });
  return null;
};

const KEYS = ["deep", "mid", "far", "glow"];
const UNIFORM = { deep: "uDeep", mid: "uMid", far: "uFar", glow: "uGlow" };

// Shared, smoothly-animated colour uniforms. `blendRef.current = { to, t }`
// pulls the colours part-way towards another theme (used while swiping).
export const useThemeUniforms = (theme, blendRef) => {
  const u = useMemo(() => {
    const v = themeVectors(theme);
    return {
      uTime: { value: 0 },
      uDeep: { value: v.deep.clone() },
      uMid: { value: v.mid.clone() },
      uFar: { value: v.far.clone() },
      uGlow: { value: v.glow.clone() },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const target = useMemo(() => themeVectors(theme), [theme]);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    u.uTime.value = state.clock.elapsedTime;
    const b = blendRef?.current;
    const other = b && b.t > 0 && b.to ? themeVectors(b.to) : null;
    const k = 1 - Math.exp(-dt * (other ? 9 : 2.5));
    KEYS.forEach((key) => {
      tmp.copy(target[key]);
      if (other) tmp.lerp(other[key], b.t);
      u[UNIFORM[key]].value.lerp(tmp, k);
    });
  });

  return u;
};

const Scene = ({ theme, blendRef }) => {
  const layout = useLayout();
  const girlTex = useLogoTexture();
  const u = useThemeUniforms(theme, blendRef);

  return (
    <>
      <Rig layout={layout} />
      {girlTex && <Girl u={u} layout={layout} tex={girlTex} />}
      {layout.showCube && <ToonCube u={u} position={layout.cube} />}
      <Water u={u} layout={layout} girlTex={girlTex} />
      <Snow u={u} halfW={layout.halfW} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Canvas wrapper                                                       */
/* ------------------------------------------------------------------ */

const WaterRippleCanvas = ({ theme = "teal", blendRef, className = "", style }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(true);

  // stop rendering when the hero is off-screen
  useEffect(() => {
    if (!ref.current) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} style={style}>
      <Canvas
        linear
        flat
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 1.55, 9], fov: 32 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
      >
        <Suspense fallback={null}>
          <Scene theme={theme} blendRef={blendRef} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default WaterRippleCanvas;

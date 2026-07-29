/* Cena do herói: um anel de espectro sobre um "chão" de partículas, com bloom.

   O que faz a diferença aqui não é a geometria — é a LUZ. Materiais emissivos
   passando por UnrealBloom transformam caixas simples em algo que parece um
   equipamento ligado no escuro. Sem o bloom, isto vira o que era antes: barras
   chapadas.

   ⚠️ TRÊS TRAVAS OBRIGATÓRIAS numa página pública:
   1. `prefers-reduced-motion` → desenha um quadro e para. Não "mais devagar".
   2. pausa fora da tela / aba sem foco → animação invisível é bateria do visitante.
   3. sem WebGL → nada monta e o gradiente do CSS assume. Nunca tela preta.
*/
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

const host = document.getElementById("cena");
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
} catch { /* sem WebGL: o CSS resolve */ }

if (renderer && host) {
  const VERDE = new THREE.Color("#4ade80");
  const AZUL = new THREE.Color("#60a5fa");
  const CIANO = new THREE.Color("#7dd3fc");

  const cena = new THREE.Scene();
  cena.fog = new THREE.FogExp2(0x04070d, 0.045);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
  camera.position.set(0, 3.0, 10.5);

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.appendChild(renderer.domElement);

  /* ---------- anel de espectro ---------- */
  const N = 96;
  const RAIO = 5.2;
  const barras = [];
  const anel = new THREE.Group();
  const geoBarra = new THREE.BoxGeometry(0.16, 1, 0.16);

  for (let i = 0; i < N; i++) {
    const t = i / N;
    // o degradê verde→azul percorre o anel: é a mixagem virando cor
    const cor = VERDE.clone().lerp(AZUL, Math.abs(Math.sin(t * Math.PI)));
    const mat = new THREE.MeshBasicMaterial({ color: cor });
    const m = new THREE.Mesh(geoBarra, mat);
    const ang = t * Math.PI * 2;
    m.position.set(Math.cos(ang) * RAIO, 0, Math.sin(ang) * RAIO);
    m.lookAt(0, 0, 0);
    anel.add(m);
    barras.push({ m, mat, base: cor });
  }
  anel.position.y = -1.6; // o anel vive ABAIXO do título, como um palco
  cena.add(anel);

  /* reflexo: o mesmo anel espelhado e apagado, dá chão sem precisar de plano real */
  const reflexo = anel.clone(true);
  reflexo.scale.y = -0.55;
  reflexo.position.y = -1.66;
  reflexo.traverse((o) => {
    if (o.isMesh) o.material = o.material.clone(), (o.material.transparent = true), (o.material.opacity = 0.16);
  });
  cena.add(reflexo);

  /* ---------- núcleo pulsante ---------- */
  const nucleo = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 3),
    new THREE.MeshBasicMaterial({ color: CIANO, wireframe: true, transparent: true, opacity: 0.45 }),
  );
  nucleo.position.y = -1.6;
  cena.add(nucleo);

  /* ---------- poeira ---------- */
  const QTD = 900;
  const pos = new Float32Array(QTD * 3);
  const vel = new Float32Array(QTD);
  for (let i = 0; i < QTD; i++) {
    const r = 6 + Math.random() * 22;
    const a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = (Math.random() - 0.35) * 16;
    pos[i * 3 + 2] = Math.sin(a) * r;
    vel[i] = 0.004 + Math.random() * 0.012;
  }
  const geoP = new THREE.BufferGeometry();
  geoP.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const poeira = new THREE.Points(
    geoP,
    new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.055, transparent: true, opacity: 0.55, depthWrite: false }),
  );
  cena.add(poeira);

  /* ---------- pós-processamento ---------- */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(cena, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 1.15, 0.62, 0.12);
  composer.addPass(bloom);

  function redimensionar() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  redimensionar();
  addEventListener("resize", redimensionar);

  /* o mouse inclina a cena de leve — dá volume sem exigir interação de ninguém */
  let alvoX = 0, alvoY = 0;
  addEventListener("pointermove", (e) => {
    alvoX = (e.clientX / innerWidth - 0.5) * 0.6;
    alvoY = (e.clientY / innerHeight - 0.5) * 0.35;
  });

  let rodando = false, t = 0;

  function quadro() {
    if (!rodando) return;
    t += 0.016;

    // a "cabeça de mixagem" corre o anel: o pico de energia migra de A para B
    const cabeca = ((Math.sin(t * 0.28) + 1) / 2) * N;

    for (let i = 0; i < N; i++) {
      const { m, mat, base } = barras[i];
      const d = Math.min(Math.abs(i - cabeca), N - Math.abs(i - cabeca)) / (N * 0.5);
      const foco = Math.pow(1 - d, 2.2);
      const pulso = 0.5 + Math.abs(Math.sin(t * 3.1 + i * 0.42)) * 0.9 + Math.sin(t * 1.3 + i) * 0.18;
      const alt = 0.35 + pulso * (0.6 + foco * 3.4);
      m.scale.y = alt;
      m.position.y = (alt * 1) / 2 - 0.5;
      // quem está no foco brilha branco: é o que o bloom transforma em luz
      mat.color.copy(base).lerp(new THREE.Color(0xffffff), foco * 0.75);
    }
    reflexo.children.forEach((c, i) => {
      c.scale.y = -barras[i].m.scale.y * 0.55;
      c.position.y = 0;
    });

    anel.rotation.y += 0.0016;
    reflexo.rotation.y = anel.rotation.y;

    const bater = 1 + Math.sin(t * 3.1) * 0.06;
    nucleo.scale.setScalar(bater);
    nucleo.rotation.y += 0.004;
    nucleo.rotation.x += 0.002;

    const p = geoP.attributes.position.array;
    for (let i = 0; i < QTD; i++) {
      p[i * 3 + 1] += vel[i];
      if (p[i * 3 + 1] > 11) p[i * 3 + 1] = -6;
    }
    geoP.attributes.position.needsUpdate = true;

    camera.position.x += (alvoX * 3.2 - camera.position.x) * 0.045;
    camera.position.y += (3.0 - alvoY * 2.2 - camera.position.y) * 0.045;
    camera.lookAt(0, -1.2, 0);

    composer.render();
    requestAnimationFrame(quadro);
  }

  const ligar = () => { if (!rodando && !semMovimento) { rodando = true; requestAnimationFrame(quadro); } };
  const desligar = () => { rodando = false; };

  new IntersectionObserver(
    ([e]) => (e.isIntersecting && document.visibilityState === "visible" ? ligar() : desligar()),
    { threshold: 0.02 },
  ).observe(host);
  document.addEventListener("visibilitychange", () =>
    document.visibilityState === "visible" ? ligar() : desligar(),
  );

  if (semMovimento) composer.render();
}

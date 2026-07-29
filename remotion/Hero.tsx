import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/* Teaser do produto, 7 s.

   ⚠️ A PRIMEIRA VERSÃO ERA ABSTRATA (barras coloridas) e foi refeita: a cena
   Three.js do herói já faz o abstrato, e melhor, com bloom. Repetir isso no vídeo
   gastava 7 segundos dizendo o que já estava dito e não mostrava o produto. Aqui o
   trabalho é outro — mostrar a TELA REAL e nomear o que ela faz.

   `staticFile` lê de `public/`, que é a mesma pasta publicada no site: as capturas
   servem ao vídeo e à página sem duplicata. */

const VERDE = "#4ade80";
const AZUL = "#60a5fa";
const CIANO = "#7dd3fc";
const FUNDO = "#04070d";

const fonte =
  "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif";

/** Tela do app entrando: sobe, cresce de leve e ganha brilho. */
const Tela: React.FC<{ src: string; frame: number; fps: number; desloca: number }> = ({
  src,
  frame,
  fps,
  desloca,
}) => {
  const e = spring({ frame, fps, config: { damping: 200, mass: 0.6 } });
  const y = interpolate(e, [0, 1], [70, 0]);
  const escala = interpolate(e, [0, 1], [0.94, 1]);
  // deriva lenta durante toda a cena: parado parece captura, movendo parece vídeo
  const deriva = interpolate(frame, [0, 90], [0, desloca], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        transform: `translateY(${y + deriva}px) scale(${escala})`,
        opacity: e,
        borderRadius: 18,
        overflow: "hidden",
        border: "1px solid #1e293b",
        boxShadow: "0 40px 120px rgba(0,0,0,.65), 0 0 90px rgba(96,165,250,.16)",
        width: 1420,
      }}
    >
      <Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
    </div>
  );
};

/** Legenda que entra por baixo, com uma barra de acento. */
const Legenda: React.FC<{ frame: number; fps: number; cor: string; titulo: string; sub: string }> = ({
  frame,
  fps,
  cor,
  titulo,
  sub,
}) => {
  const e = spring({ frame: frame - 8, fps, config: { damping: 200 } });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 20,
        opacity: e,
        transform: `translateY(${interpolate(e, [0, 1], [26, 0])}px)`,
      }}
    >
      <div style={{ width: 6, height: 58, borderRadius: 3, background: cor }} />
      <div style={{ textAlign: "left" }}>
        <div style={{ color: "#f8fafc", fontSize: 46, fontWeight: 800, letterSpacing: -1 }}>
          {titulo}
        </div>
        <div style={{ color: "#94a3b8", fontSize: 27, fontWeight: 500 }}>{sub}</div>
      </div>
    </div>
  );
};

export const Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // brilho de fundo que acompanha a cena ativa
  const tom = interpolate(frame, [0, 60, 130, 210], [0, 1, 1, 0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: FUNDO, fontFamily: fonte, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1300px 800px at 50% 46%, rgba(18,35,61,${0.35 + tom * 0.55}) 0%, ${FUNDO} 68%)`,
        }}
      />

      {/* 1 — marca */}
      <Sequence durationInFrames={52}>
        <Abertura />
      </Sequence>

      {/* 2 — o player */}
      <Sequence from={46} durationInFrames={72}>
        <Cena
          src="media/player.jpg"
          cor={VERDE}
          titulo="Dois decks, uma virada"
          sub="Enquanto A toca, B já carregou — o crossfade acontece sozinho"
          desloca={-26}
        />
      </Sequence>

      {/* 3 — a biblioteca */}
      <Sequence from={118} durationInFrames={62}>
        <Cena
          src="media/biblioteca.jpg"
          cor={AZUL}
          titulo="BPM medido, voz separada"
          sub="ffmpeg mede a faixa; a IA prepara a versão sem vocal"
          desloca={22}
        />
      </Sequence>

      {/* 4 — fecho */}
      <Sequence from={178}>
        <Fecho />
      </Sequence>
    </AbsoluteFill>
  );
};

const Cena: React.FC<{
  src: string;
  cor: string;
  titulo: string;
  sub: string;
  desloca: number;
}> = ({ src, cor, titulo, sub, desloca }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = interpolate(frame, [56, 70], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        gap: 44,
        opacity: saida,
      }}
    >
      <Tela src={src} frame={frame} fps={fps} desloca={desloca} />
      <Legenda frame={frame} fps={fps} cor={cor} titulo={titulo} sub={sub} />
    </AbsoluteFill>
  );
};

const Abertura: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame, fps, config: { damping: 200 } });
  const saida = interpolate(frame, [38, 50], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: saida }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 26,
          transform: `scale(${interpolate(e, [0, 1], [0.86, 1])})`,
          opacity: e,
        }}
      >
        <span style={{ color: CIANO, fontSize: 96, lineHeight: 1 }}>▲</span>
        <span style={{ color: "#f8fafc", fontSize: 132, fontWeight: 800, letterSpacing: -3.4 }}>
          AutoDJ
        </span>
      </div>
    </AbsoluteFill>
  );
};

const Fecho: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame, fps, config: { damping: 200 } });
  const linha = interpolate(frame, [12, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 20 }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          opacity: e,
          transform: `translateY(${interpolate(e, [0, 1], [22, 0])}px)`,
        }}
      >
        <span style={{ color: CIANO, fontSize: 82, lineHeight: 1 }}>▲</span>
        <span style={{ color: "#f8fafc", fontSize: 112, fontWeight: 800, letterSpacing: -3 }}>
          AutoDJ
        </span>
      </div>
      <div style={{ color: "#cbd5e1", fontSize: 38, fontWeight: 600, opacity: linha }}>
        Suas músicas tocando sozinhas, com mixagem de DJ.
      </div>
      <div
        style={{
          marginTop: 10,
          color: "#64748b",
          fontSize: 26,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          opacity: linha,
        }}
      >
        github.com/andrebassi/autodj · MIT
      </div>
    </AbsoluteFill>
  );
};

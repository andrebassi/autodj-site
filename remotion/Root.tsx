import { Composition } from "remotion";
import { Hero } from "./Hero";

/* Vídeo do herói da landing page.

   ~7 segundos a 30 fps em 1920×1080: cabe marca + duas telas do produto + fecho,
   e ainda vira um MP4 pequeno que toca em loop sem pesar o carregamento.
   Quem edita: `pnpm studio` abre o preview ao vivo. */
export const Root: React.FC = () => (
  <Composition
    id="hero"
    component={Hero}
    durationInFrames={215}
    fps={30}
    width={1920}
    height={1080}
  />
);

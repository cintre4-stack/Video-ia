import { Composition, Folder, Still } from "remotion";
import { ReelAnfield } from "./ReelAnfield/ReelAnfield";
import { REEL_ANFIELD_FRAMES } from "./ReelAnfield/timeline";
import { Reel9320 } from "./Reel9320/Reel9320";
import { Polemicas } from "./Polemicas/Polemicas";
import { POLEMICAS_FRAMES } from "./Polemicas/timeline";
import { Thumbnail } from "./Polemicas/Thumbnail";
import { REEL_9320_FRAMES } from "./Reel9320/timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="YouTube">
        <Composition
          id="Polemicas-Arbitrales"
          component={Polemicas}
          durationInFrames={POLEMICAS_FRAMES}
          fps={30}
          width={1920}
          height={1080}
        />
        <Still
          id="Polemicas-Miniatura"
          component={Thumbnail}
          width={1280}
          height={720}
        />
      </Folder>
      <Folder name="Reels">
        <Composition
          id="Reel-Aguero-9320"
          component={Reel9320}
          durationInFrames={REEL_9320_FRAMES}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Reel-Anfield-2019"
          component={ReelAnfield}
          durationInFrames={REEL_ANFIELD_FRAMES}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
    </>
  );
};

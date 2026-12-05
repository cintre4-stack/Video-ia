import { Composition, Folder } from "remotion";
import { ReelAnfield } from "./ReelAnfield/ReelAnfield";
import { REEL_ANFIELD_FRAMES } from "./ReelAnfield/timeline";
import { LogoAvatar, LogoWordmark } from "./Logo/Logo";
import { ReelPisos } from "./ReelPisos/ReelPisos";
import { REEL_PISOS_FRAMES } from "./ReelPisos/timeline";
import { ReelPueblo } from "./ReelPueblo/ReelPueblo";
import { REEL_PUEBLO_FRAMES } from "./ReelPueblo/timeline";
import { Reel9320 } from "./Reel9320/Reel9320";
import { REEL_9320_FRAMES } from "./Reel9320/timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
        <Composition
          id="Reel-Pueblo-Numero"
          component={ReelPueblo}
          durationInFrames={REEL_PUEBLO_FRAMES}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Reel-Pisos-Don-Chuy"
          component={ReelPisos}
          durationInFrames={REEL_PISOS_FRAMES}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Logo">
        <Composition
          id="Logo-Avatar"
          component={LogoAvatar}
          durationInFrames={1}
          fps={30}
          width={1080}
          height={1080}
        />
        <Composition
          id="Logo-Wordmark"
          component={LogoWordmark}
          durationInFrames={1}
          fps={30}
          width={1920}
          height={720}
        />
      </Folder>
    </>
  );
};

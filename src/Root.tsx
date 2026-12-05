import { Composition, Folder, Still } from "remotion";
import { Logo } from "./Logo/Logo";
import { ReelAnfield } from "./ReelAnfield/ReelAnfield";
import { REEL_ANFIELD_FRAMES } from "./ReelAnfield/timeline";
import { ShortViceCityClasico } from "./ShortViceCityClasico/ShortViceCity";
import { ShortViceCity } from "./ShortViceCity/ShortViceCity";
import { SHORT_VICE_CITY_FRAMES } from "./ShortViceCity/timeline";
import { Reel9320 } from "./Reel9320/Reel9320";
import { REEL_9320_FRAMES } from "./Reel9320/timeline";

export const RemotionRoot: React.FC = () => {
  return (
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
        id="Short-ViceCity-Cap1-Clasico"
        component={ShortViceCityClasico}
        durationInFrames={SHORT_VICE_CITY_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Short-ViceCity-Cap1"
        component={ShortViceCity}
        durationInFrames={SHORT_VICE_CITY_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Still id="Logo-Canal" component={Logo} width={1080} height={1080} defaultProps={{ line1: "CAPÍTULO", line2: "UNO" }} />
    </Folder>
  );
};

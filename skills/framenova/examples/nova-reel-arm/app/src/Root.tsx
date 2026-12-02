import { Composition } from "remotion";
import { Bloqueo, BLOQUEO_FRAMES } from "./Bloqueo";
import { MesaTest } from "./MesaTest";
import { Landing, LANDING_FRAMES } from "./Landing";
import { ReelARM, ARM_FRAMES } from "./arm/Reel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Horizontal" component={Landing} durationInFrames={LANDING_FRAMES} fps={30} width={1920} height={1080} defaultProps={{ audio: "todo" as const }} />
    <Composition id="Vertical" component={Landing} durationInFrames={LANDING_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ audio: "todo" as const }} />
    <Composition id="Bloqueo" component={Bloqueo} durationInFrames={BLOQUEO_FRAMES} fps={30} width={736} height={1480} />
    <Composition id="MesaH" component={MesaTest} durationInFrames={420} fps={30} width={1920} height={1080} />
    <Composition id="MesaV" component={MesaTest} durationInFrames={420} fps={30} width={1080} height={1920} />
    <Composition id="ReelARM" component={ReelARM} durationInFrames={ARM_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ audio: "todo" as const }} />
  </>
);

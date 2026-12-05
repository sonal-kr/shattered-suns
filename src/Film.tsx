import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Grain, SceneFade, Vignette } from "./fx";
import { SCENES, SceneKey } from "./timeline";
import { AzureWorld, ColdOpen, PilotIntro, SolariWorld, WarMap } from "./scenes/Act1";
import { Battle, Dogfight, Duel, WarpArrival } from "./scenes/Act2";
import { Aftermath, Climax, EndTitle, Fall } from "./scenes/Act3";

const SCENE_COMPONENTS: Record<SceneKey, { C: React.FC; fadeIn?: number; fadeOut?: number }> = {
  cold: { C: ColdOpen, fadeIn: 40 },
  solari: { C: SolariWorld },
  azure: { C: AzureWorld },
  map: { C: WarMap },
  pilot: { C: PilotIntro },
  warp: { C: WarpArrival },
  battle: { C: Battle, fadeIn: 6 },
  dogfight: { C: Dogfight, fadeIn: 6 },
  duel: { C: Duel },
  fall: { C: Fall, fadeIn: 0 },
  climax: { C: Climax },
  after: { C: Aftermath, fadeIn: 30 },
  end: { C: EndTitle, fadeOut: 60 },
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {(Object.keys(SCENE_COMPONENTS) as SceneKey[]).map((k) => {
      const { C, fadeIn, fadeOut } = SCENE_COMPONENTS[k];
      const s = SCENES[k];
      return (
        <Sequence key={k} from={s.from} durationInFrames={s.dur} name={k}>
          <SceneFade dur={s.dur} fadeIn={fadeIn} fadeOut={fadeOut}>
            <C />
          </SceneFade>
        </Sequence>
      );
    })}
    <Vignette />
    <Grain />
  </AbsoluteFill>
);

import React from "react";
import {getAudioDurationInSeconds} from "@remotion/media-utils";
import {Composition, staticFile} from "remotion";
import {FPS, H, W} from "./config";
import {Video} from "./Video";

export const Root: React.FC = () => (
  <Composition
    id="Baburam" component={Video} width={W} height={H} fps={FPS} durationInFrames={1}
    calculateMetadata={async () => ({
      durationInFrames: Math.ceil((await getAudioDurationInSeconds(staticFile("audio.wav"))) * FPS),
    })}
  />
);
import {useMemo} from "react";
import {MediaUtilsAudioData, useAudioData} from "@remotion/media-utils";
import {staticFile} from "remotion";

const rms = (a: MediaUtilsAudioData, t: number) => {
  const d = a.channelWaveforms[0];
  const from = Math.max(0, Math.floor((t - 0.03) * a.sampleRate));
  const to = Math.min(d.length, Math.floor((t + 0.03) * a.sampleRate));
  let sum = 0;
  for (let i = from; i < to; i++) sum += d[i] * d[i];
  return to > from ? Math.sqrt(sum / (to - from)) : 0;
};

/** Loudness 0..1 at time t. */
export const useLevel = (t: number) => {
  const audio = useAudioData(staticFile("audio.wav"));
  const peak = useMemo(() => {
    let max = 0.001;
    if (audio) for (let s = 0; s < audio.durationInSeconds; s += 0.05) max = Math.max(max, rms(audio, s));
    return max;
  }, [audio]);
  return audio ? Math.min(1, (rms(audio, t - 0.016) + rms(audio, t) + rms(audio, t + 0.016)) / 3 / peak) : 0;
};
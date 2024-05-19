import { defineFunction } from "@aws-amplify/backend";

export const playbackHandler = defineFunction({
  name: "playback",
  entry: "./handler.ts",
});

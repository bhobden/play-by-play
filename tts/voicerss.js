import fetch from "node-fetch";
import fs from "fs";
import config from "../config.js";

export async function ttsVoiceRss(text) {
  const params = new URLSearchParams({
    key: config.voicerssKey,
    hl: "en-us",
    src: text,
    c: "MP3"
  });

  const res = await fetch(`https://api.voicerss.org/?${params}`);
  const buf = await res.arrayBuffer();
  fs.writeFileSync("commentary.mp3", Buffer.from(buf));
  return "commentary.mp3";
}

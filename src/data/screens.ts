import type { StaticImageData } from "next/image";
import authforge from "@/screens/authforge.webp";
import barabar from "@/screens/barabar.webp";
import bitebox from "@/screens/bitebox.webp";
import hashwire from "@/screens/hashwire.webp";
import listzero from "@/screens/listzero.webp";
import luckbox from "@/screens/luckbox.webp";
import plainplay from "@/screens/plainplay.webp";
import playpace from "@/screens/playpace.webp";
import satscope from "@/screens/satscope.webp";
import skycast from "@/screens/skycast.webp";
import tensorwire from "@/screens/tensorwire.webp";
import tidytext from "@/screens/tidytext.webp";
import whisperbox from "@/screens/whisperbox.webp";
import zaproom from "@/screens/zaproom.webp";
import hashwireHome from "@/screens/pages/hashwire-home.webp";
import listzeroHome from "@/screens/pages/listzero-home.webp";
import luckboxHome from "@/screens/pages/luckbox-home.webp";
import plainplayWatch from "@/screens/pages/plainplay-watch.webp";
import playpaceHome from "@/screens/pages/playpace-home.webp";
import skycastHome from "@/screens/pages/skycast-home.webp";
import tensorwireHome from "@/screens/pages/tensorwire-home.webp";
import tidytextHome from "@/screens/pages/tidytext-home.webp";
import whisperboxWall from "@/screens/pages/whisperbox-wall.webp";
import zaproomCall from "@/screens/pages/zaproom-call.webp";

/** A real screen of each live project, by its slug. Taken in dark mode on 2026-12-25. */
export const screens: Record<string, StaticImageData> = {
  authforge,
  barabar,
  bitebox,
  hashwire,
  listzero,
  luckbox,
  plainplay,
  playpace,
  satscope,
  skycast,
  tensorwire,
  tidytext,
  whisperbox,
  zaproom,
};

/**
 * The larger screens the home page turns through, after the three on the laptop. The order
 * keeps screens of the same colour apart. A project that isn't here comes last, with its usual picture.
 */
export const deckScreens: Record<string, StaticImageData> = {
  skycast: skycastHome,
  luckbox: luckboxHome,
  tensorwire: tensorwireHome,
  whisperbox: whisperboxWall,
  authforge,
  listzero: listzeroHome,
  plainplay: plainplayWatch,
  hashwire: hashwireHome,
  tidytext: tidytextHome,
  playpace: playpaceHome,
  zaproom: zaproomCall,
};

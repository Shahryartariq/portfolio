import type { Picture } from "./project-pages";
import { deckScreens, screens } from "./screens";
import authforgeAdminDark from "@/screens/pages/authforge-admin-dark.webp";
import authforgeAdminLight from "@/screens/pages/authforge-admin-light.webp";
import authforgePhone from "@/screens/pages/authforge-phone.webp";
import barabarEnDark from "@/screens/pages/barabar-en-dark.webp";
import barabarEnLight from "@/screens/pages/barabar-en-light.webp";
import barabarGroupDark from "@/screens/pages/barabar-group-dark.webp";
import barabarGroupLight from "@/screens/pages/barabar-group-light.webp";
import barabarHomeLight from "@/screens/pages/barabar-home-light.webp";
import barabarUrDark from "@/screens/pages/barabar-ur-dark.webp";
import barabarUrLight from "@/screens/pages/barabar-ur-light.webp";
import biteboxSwapCard from "@/screens/pages/bitebox-swap-card.webp";
import hashwirePhone from "@/screens/pages/hashwire-phone.webp";
import listzeroPhone from "@/screens/pages/listzero-phone.webp";
import luckboxSudoku from "@/screens/pages/luckbox-sudoku.webp";
import plainplayPhone from "@/screens/pages/plainplay-phone.webp";
import playpacePhone from "@/screens/pages/playpace-phone.webp";
import satscopeCoins from "@/screens/pages/satscope-coins.webp";
import satscopePhone from "@/screens/pages/satscope-phone.webp";
import skycastPhone from "@/screens/pages/skycast-phone.webp";
import tensorwirePhone from "@/screens/pages/tensorwire-phone.webp";
import tidytextPhone from "@/screens/pages/tidytext-phone.webp";
import whisperboxLink from "@/screens/pages/whisperbox-link.webp";
import zaproomPhone from "@/screens/pages/zaproom-phone.webp";

/** What stands in a project's picture on the projects page: a large screen, with phones or a card in front. */
export type Scene = { screen: Picture; phones?: Picture[]; card?: Picture };

/** The screen of a project in the 3D row, in the theme of the page when the app has both. */
export const rowScreen = (slug: string): Picture => ({
  src: deckScreens[slug] ?? screens[slug],
  light: slug === "barabar" ? barabarHomeLight : undefined,
  alt: "",
});

/** A tile's pictures sit beside its name and say nothing more, so they have no text of their own. */
const tile = (slug: string, front: Omit<Scene, "screen">): Scene => ({ screen: rowScreen(slug), ...front });

/** The pictures of every project on the projects page, by its slug. */
export const scenes: Record<string, Scene> = {
  barabar: {
    screen: {
      src: barabarGroupDark,
      light: barabarGroupLight,
      alt: "An example trip in Barabar: you get back Rs 8,300. You pay Sara Rs 700, and Ali and Omar pay you",
    },
    phones: [
      { src: barabarEnDark, light: barabarEnLight, alt: "Barabar on a phone in English" },
      { src: barabarUrDark, light: barabarUrLight, alt: "Barabar on a phone in Urdu, laid out from right to left" },
    ],
  },
  satscope: {
    screen: { src: satscopeCoins, alt: "Satscope’s coin map: 21 circles, some marked as holding inscriptions or Runes" },
    phones: [{ src: satscopePhone, alt: "A wallet checkup in Satscope on a phone" }],
  },
  authforge: {
    screen: { src: authforgeAdminDark, light: authforgeAdminLight, alt: "The admin panel in Authforge, with example users" },
    phones: [{ src: authforgePhone, alt: "Creating an account in Authforge on a phone" }],
  },
  bitebox: {
    screen: { src: screens.bitebox, alt: "Recipe search in Bitebox, next to photos of biryani and karahi" },
    card: { src: biteboxSwapCard, alt: "Bitebox suggests heavy cream or sour cream in place of yogurt" },
  },
  zaproom: tile("zaproom", { phones: [{ src: zaproomPhone, alt: "" }] }),
  skycast: tile("skycast", { phones: [{ src: skycastPhone, alt: "" }] }),
  hashwire: tile("hashwire", { phones: [{ src: hashwirePhone, alt: "" }] }),
  listzero: tile("listzero", { phones: [{ src: listzeroPhone, alt: "" }] }),
  whisperbox: tile("whisperbox", { card: { src: whisperboxLink, alt: "" } }),
  tensorwire: tile("tensorwire", { phones: [{ src: tensorwirePhone, alt: "" }] }),
  tidytext: tile("tidytext", { phones: [{ src: tidytextPhone, alt: "" }] }),
  playpace: tile("playpace", { phones: [{ src: playpacePhone, alt: "" }] }),
  plainplay: tile("plainplay", { phones: [{ src: plainplayPhone, alt: "" }] }),
  luckbox: tile("luckbox", { card: { src: luckboxSudoku, alt: "" } }),
};

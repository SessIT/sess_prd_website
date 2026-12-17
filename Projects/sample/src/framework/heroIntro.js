// Homepage only: starts the first hero machine turning as soon as the photo
// is painted, before React has loaded (see startIntro in machineCore.js).
// Loaded as its own small script from the homepage's HTML (vite.config.js).
import { startIntro } from "./machineCore";

if (location.pathname === "/") startIntro("battery");

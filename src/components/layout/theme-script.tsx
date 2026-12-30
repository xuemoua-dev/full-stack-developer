import { barColors, THEME_STORAGE_KEY } from "@/lib/theme";

const script = `(function(){var t;try{t=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}
if(t!=="light")t="dark";
document.documentElement.dataset.theme=t;
var m=document.createElement("meta");m.name="theme-color";m.content=${JSON.stringify(barColors)}[t];document.head.append(m)})()`;

/** Sets the theme before the first paint, so a light page never flashes dark. */
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

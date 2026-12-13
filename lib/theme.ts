/** Light = lamp on (cream and orange). Dark = lamp off (navy and violet, the original logo's colours). */
export type Theme = "light" | "dark";
export const THEME_KEY = "theme";
export const THEME_COLOR: Record<Theme, string> = { light: "#FBF6EF", dark: "#0F1C35" };

/** Runs inline at the top of <body>, before first paint. New visitors get the light theme. */
export const THEME_SCRIPT = `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

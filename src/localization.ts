import english from "./messages.en.json" with { type: "json" };

const messages: Record<string, string> = english;
const languages = typeof window === "undefined"
  ? []
  : [new URLSearchParams(window.location.search).get("lang"), ...navigator.languages];
export const uiLocale = languages.find((language) => language && /^(en|zh)(?:-|$)/i.test(language))
  ?.toLowerCase().startsWith("zh") ? "zh-CN" : "en";

export function translateUi(source: string, ...values: unknown[]): string {
  const message = uiLocale === "en" && Object.hasOwn(messages, source)
    ? messages[source] : source;
  return message.replace(/\{(\d+)\}/g, (token, position: string) =>
    Number(position) <= values.length ? String(values[Number(position) - 1]) : token);
}

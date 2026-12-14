import { translateUi } from "./localization.ts"
import { encodeCamap, decodeCamap, type CamapDocument } from "@campura/camap";
import { invoke, isTauri } from "@tauri-apps/api/core";
export async function openDocument(): Promise<CamapDocument | null> {
  if (isTauri()) {
    try {
      const bytes = await invoke<number[] | null>("open_camap", { fileType: translateUi("校园地图") });
      return bytes ? await decodeCamap(new Uint8Array(bytes)) : null;
    } catch (error) {
      throw typeof error === "string" ? new Error(translateUi(error)) : error;
    }
  }
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".camap";
    input.oncancel = () => resolve(null);
    input.onchange = async () => {
      try {
        const f = input.files?.[0];
        if (f && f.size > 20 * 1024 * 1024) throw Error(translateUi("文件超过 20 MiB"));
        resolve(
          f ? await decodeCamap(new Uint8Array(await f.arrayBuffer())) : null,
        );
      } catch (e) {
        reject(e);
      }
    };
    input.click();
  });
}
export async function saveDocument(doc: CamapDocument): Promise<boolean> {
  const bytes = await encodeCamap(doc),
    name = doc.title.replace(/[\\/:*?"<>|]/g, "_") + ".camap";
  if (isTauri()) {
    try {
      return await invoke<boolean>("save_camap", { name, bytes: Array.from(bytes), fileType: translateUi("校园地图") });
    } catch (error) {
      throw typeof error === "string" ? new Error(translateUi(error)) : error;
    }
  }
  const url = URL.createObjectURL(
      new Blob([new Uint8Array(bytes).buffer], {
        type: "application/vnd.campura.camap",
      }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  return true;
}

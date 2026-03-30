import { strokeCount } from "./kanjiData";

export type KakuResult = {
  ten: number;   // 天格 (surname total strokes)
  chi: number;   // 地格 (given name total strokes)
  jin: number;   // 人格 (last char of surname + first char of given name)
  gai: number;   // 外格 (total - jin)
  so: number;    // 総格 (total of all strokes)
  sc: number[];  // stroke counts for each surname character
  gc: number[];  // stroke counts for each given name character
};

/** 五格を計算する */
export function calcKaku(sur: string, giv: string): KakuResult {
  const sc = [...sur].map(strokeCount);
  const gc = [...giv].map(strokeCount);
  const ten = sc.reduce((a, b) => a + b, 0);
  const chi = gc.reduce((a, b) => a + b, 0);
  const jin = sc[sc.length - 1] + gc[0];
  const so = ten + chi;
  const gai = so - jin;
  return { ten, chi, jin, gai, so, sc, gc };
}

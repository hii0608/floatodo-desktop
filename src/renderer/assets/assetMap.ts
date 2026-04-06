import type { AssetKey } from '../../shared/types'

/**
 * PNG 파일을 src/renderer/assets/images/ 에 아래 이름으로 저장하면 됩니다.
 *
 *   idle.png          — 기본 상태 (할 일 1-4개)
 *   motivated.png     — 파이팅 상태 (할 일 5-9개)
 *   burning.png       — 불타는 상태 (할 일 10개 이상)
 *   almost_done.png   — 거의 완료 상태 (오늘 최고 10개 이상이었고 1개 남음)
 *   exhausted.png     — 완료 상태 (0개 남음)
 *   speech_bubble.png — 말풍선 오버레이 (선택 사항)
 *
 * Vite의 import.meta.url 방식을 사용하므로 dev / production 모두 동작합니다.
 * PNG가 없는 상태에서는 각 컴포넌트가 emoji 플레이스홀더를 대신 표시합니다.
 */

function img(filename: string): string {
  return new URL(`./images/${filename}`, import.meta.url).href
}

export const ASSET_MAP: Record<AssetKey, string> = {
  idle:          img('idle.png'),
  motivated:     img('motivated.png'),
  burning:       img('burning.png'),
  almost_done:   img('almost_done.png'),
  exhausted:     img('exhausted.png'),
  speech_bubble: img('speech_bubble.png'),
}

export function getAssetPath(key: AssetKey): string {
  return ASSET_MAP[key] ?? ASSET_MAP.idle
}

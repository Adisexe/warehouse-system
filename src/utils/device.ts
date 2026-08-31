export function isMobileDevice(): boolean {
  const ua = navigator.userAgent;

  if (/Android|iPhone|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    return true;
  }

  if (/iPad/i.test(ua)) {
    return true;
  }

  // iPadOS 13+ reports itself as a Mac
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

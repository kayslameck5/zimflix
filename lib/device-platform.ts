export type DevicePlatform = 'android' | 'ios' | 'desktop';

/** Browser-only. Call from an effect, never during server rendering. */
export function detectDevicePlatform(): DevicePlatform {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return 'android';
  if (
    /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  ) {
    return 'ios';
  }
  return 'desktop';
}

/**
 * Muted video autoplay helpers for mobile browsers.
 * Safari only allows muted inline video without a gesture when both the modern
 * `playsinline` property and the older `webkit-playsinline` attribute are set.
 */
const armed = new WeakSet<HTMLVideoElement>();

export function prepareVideo(video: HTMLVideoElement): void {
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');
}

function armFirstGesture(video: HTMLVideoElement): void {
  if (armed.has(video)) return;
  armed.add(video);

  const events = ['touchstart', 'pointerdown', 'click'] as const;
  const retry = () => {
    prepareVideo(video);
    void video.play().catch(() => {});
    events.forEach((event) => window.removeEventListener(event, retry, true));
    armed.delete(video);
  };
  events.forEach((event) => window.addEventListener(event, retry, true));
}

export function playVideo(video: HTMLVideoElement | null | undefined): void {
  if (!video) return;
  prepareVideo(video);
  const result = video.play();
  if (result) void result.catch(() => armFirstGesture(video));
}

export function pauseVideo(video: HTMLVideoElement | null | undefined): void {
  if (!video) return;
  video.pause();
}

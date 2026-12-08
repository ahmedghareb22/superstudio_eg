/** Draws the wordmark (alpha only) so the shader can read it. Auto-fits width and height. */
export function drawWordmark(
  target: HTMLCanvasElement,
  w: number,
  h: number,
  lines: readonly string[],
  family: string
): void {
  target.width = w;
  target.height = h;
  const ctx = target.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const PROBE = 100,
    CAP = 0.727,
    PITCH = 0.85,
    SPACING = -0.045; // Inter cap-height, line pitch, tight poster tracking (em)
  const setFont = (size: number) => {
    ctx.font = `900 ${size}px ${family}`;
    if ("letterSpacing" in ctx)
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        `${SPACING * size}px`;
  };
  setFont(PROBE);
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width), 1);
  const byWidth = (0.93 * w * PROBE) / widest;
  const byHeight = (0.62 * h) / ((lines.length - 1) * PITCH + CAP);
  const size = Math.min(byWidth, byHeight);
  setFont(size);

  const block = (lines.length - 1) * size * PITCH + size * CAP;
  const top = h * 0.5 - block / 2 + h * 0.02;
  lines.forEach((line, i) =>
    ctx.fillText(line, w / 2, top + size * CAP + i * size * PITCH)
  );
}

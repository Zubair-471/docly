import { describe, expect, it } from "vitest";
import {
  computeZoomedCoverCrop,
  getPassportPreset,
} from "@/lib/media/passport-canvas";

describe("passport photo helpers", () => {
  it("computes centered and zoomed cover crops cleanly", () => {
    const unzoomed = computeZoomedCoverCrop({
      srcWidth: 1000,
      srcHeight: 1000,
      dstWidth: 413,
      dstHeight: 531,
      focalX: 0.5,
      focalY: 0.5,
      zoom: 1,
    });
    expect(unzoomed.sh).toBe(1000);
    expect(unzoomed.sw).toBeLessThan(1000);

    const zoomed = computeZoomedCoverCrop({
      srcWidth: 1000,
      srcHeight: 1000,
      dstWidth: 413,
      dstHeight: 531,
      focalX: 0.5,
      focalY: 0.5,
      zoom: 2,
    });
    expect(zoomed.sw).toBeCloseTo(unzoomed.sw / 2, 0);
    expect(zoomed.sh).toBe(500);
  });

  it("returns exact dimensions for official presets", () => {
    expect(getPassportPreset("pk-passport")).toMatchObject({
      widthPx: 413,
      heightPx: 531,
    });
    expect(getPassportPreset("us-visa")).toMatchObject({
      widthPx: 600,
      heightPx: 600,
    });
  });
});

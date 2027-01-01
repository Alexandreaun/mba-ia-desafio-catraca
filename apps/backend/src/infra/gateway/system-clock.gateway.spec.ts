import { describe, expect, it } from "vitest";
import { SystemClockGateway } from "./system-clock.gateway";

describe("SystemClockGateway", () => {
  it("returns the current instant", () => {
    const before = Date.now();
    const now = new SystemClockGateway().now().getTime();

    expect(now).toBeGreaterThanOrEqual(before);
    expect(now).toBeLessThanOrEqual(Date.now());
  });
});

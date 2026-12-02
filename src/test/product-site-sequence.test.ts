import { describe, expect, it } from 'vitest';
import {
  REACTIVITY_LOW_BATTERY_THRESHOLD,
  REACTIVITY_REPEAT,
  REACTIVITY_SEQUENCE,
} from '@/components/leritos/reactivity-sequence';

function step(id: string) {
  const found = REACTIVITY_SEQUENCE.find((item) => item.id === id);
  expect(found).toBeDefined();
  if (!found) throw new Error(`Missing reactivity step: ${id}`);
  return found;
}

describe('Leritos reactivity exhibit', () => {
  it('starts the running Cargo build with CPU and memory under high load', () => {
    const build = step('build-running');

    expect(build.cpu).toBeGreaterThanOrEqual(85);
    expect(build.memoryUsed / build.memoryTotal).toBeGreaterThan(0.85);
    expect(build.buildOutput).toContain('Compiling leritos');
  });

  it('lets battery fall while the build is still running, then restores resources when it finishes', () => {
    const batteryFalling = step('battery-falling');
    const buildComplete = step('build-complete');

    expect(batteryFalling.testStatus).toBe('running');
    expect(batteryFalling.battery).toBeLessThan(step('build-running').battery);
    expect(buildComplete.atSeconds).toBeGreaterThan(batteryFalling.atSeconds);
    expect(buildComplete.cpu).toBeLessThan(40);
    expect(buildComplete.memoryUsed).toBeLessThan(8);
    expect(buildComplete.buildOutput).toContain('Finished release profile');
  });

  it('crosses the low-battery threshold before the separate program fails', () => {
    const lowBattery = step('low-battery');
    const failedTest = step('test-failed');

    expect(lowBattery.battery).toBe(14);
    expect(lowBattery.battery).toBeLessThan(REACTIVITY_LOW_BATTERY_THRESHOLD);
    expect(failedTest.atSeconds).toBeGreaterThan(lowBattery.atSeconds);
    expect(failedTest.testStatus).toBe('failed');
    expect(failedTest.testOutput).toContain('code 101');
  });

  it('plays once automatically rather than looping', () => {
    expect(REACTIVITY_REPEAT).toBe(0);
    expect(new Set(REACTIVITY_SEQUENCE.map((item) => item.id)).size).toBe(REACTIVITY_SEQUENCE.length);
    expect(REACTIVITY_SEQUENCE.at(-1)?.id).toBe('test-failed');
  });
});
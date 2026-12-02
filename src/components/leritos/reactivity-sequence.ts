export type ReactivitySequenceStep = {
  id: string;
  atSeconds: number;
  mode: 'load' | 'normal' | 'success' | 'warning' | 'failure';
  label: string;
  cpu: number;
  memoryUsed: number;
  memoryTotal: number;
  battery: number;
  buildOutput: string;
  testStatus: 'running' | 'failed';
  testOutput: string;
};

export const REACTIVITY_LOW_BATTERY_THRESHOLD = 15;
export const REACTIVITY_REPEAT = 0;

export const REACTIVITY_SEQUENCE = [
  {
    id: 'build-running',
    atSeconds: 0,
    mode: 'load',
    label: 'Build in progress · system under load',
    cpu: 92,
    memoryUsed: 14.6,
    memoryTotal: 16,
    battery: 18,
    buildOutput: 'Compiling leritos v0.2.0 · release profile',
    testStatus: 'running',
    testOutput: 'running 18 tests · 17 passed',
  },
  {
    id: 'battery-falling',
    atSeconds: 1.7,
    mode: 'load',
    label: 'Build still running · battery trending down',
    cpu: 89,
    memoryUsed: 14.2,
    memoryTotal: 16,
    battery: 16,
    buildOutput: 'Compiling leritos v0.2.0 · release profile',
    testStatus: 'running',
    testOutput: 'running 18 tests · 17 passed',
  },
  {
    id: 'build-complete',
    atSeconds: 3.4,
    mode: 'success',
    label: 'Build complete · resources back to normal',
    cpu: 28,
    memoryUsed: 6.9,
    memoryTotal: 16,
    battery: 16,
    buildOutput: 'Finished release profile · 18.42s',
    testStatus: 'running',
    testOutput: 'running 18 tests · 17 passed',
  },
  {
    id: 'low-battery',
    atSeconds: 5.2,
    mode: 'warning',
    label: 'Low-power threshold crossed · 14%',
    cpu: 26,
    memoryUsed: 6.7,
    memoryTotal: 16,
    battery: 14,
    buildOutput: 'Finished release profile · 18.42s',
    testStatus: 'running',
    testOutput: 'running 18 tests · 17 passed',
  },
  {
    id: 'test-failed',
    atSeconds: 6.9,
    mode: 'failure',
    label: 'A separate test process exits badly · code 101',
    cpu: 31,
    memoryUsed: 7.2,
    memoryTotal: 16,
    battery: 14,
    buildOutput: 'Finished release profile · 18.42s',
    testStatus: 'failed',
    testOutput: '1 test failed · process exited with code 101',
  },
] as const satisfies readonly ReactivitySequenceStep[];
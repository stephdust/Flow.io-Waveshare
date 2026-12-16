import { describe, expect, it } from 'vitest';
import { powerBindings } from '../src/firmware-model';

describe('INA226 firmware bindings', () => {
  it('uses the published voltage, current and instantaneous power units', () => {
    expect(powerBindings('flowio')).toEqual([
      { id: 'sensor.flowio_io_voltage', label: 'Tension', unit: 'V' },
      { id: 'sensor.flowio_io_current', label: 'Courant', unit: 'mA' },
      { id: 'sensor.flowio_io_a08', label: 'Puissance', unit: 'W' }
    ]);
  });
});

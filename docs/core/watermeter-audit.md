# WaterMeter I01 diagnostic branch

Temporary instrumentation for the cumulative WaterMeter on logical input I01.
The measurement, calibration, GPIO edge selection, filtering, rate timeout and
checkpoint policy are unchanged. No extra hardware reads or ISR logs are added.

## Capture

Set the IOModule runtime logging level to INFO (or DEBUG) and capture/export
the runtime logs continuously for 24–72 hours. Filter on `WM_AUDIT`.
Record the mechanical meter index at the beginning and end, any reboot and
known water usage. Test a normal draw first, then leave the installation idle.
Do not change K, edge or debounce during the capture.

With a normally-open dry contact to ground, an external pull-up and active-low
logical rising edge, PCNT increments on the physical falling edge. Verify the
actual settings in the startup messages. The requested debounce in microseconds
and effective PCNT glitch filter in nanoseconds are reported separately.

| Event | Interpretation |
|---|---|
| pcnt start / filter | Physical GPIO, polarity, pull mode, physical edges, filter |
| pcnt baseline / event / heartbeat | Sampled electrical level, logical state, hardware count, sampled transitions, negative count deltas and folds |
| pcnt counts / stats | Monotonic raw and accepted totals, deltas since the previous report, ignored pulses and last accepted time |
| pcnt read_failed / recovered | Failed hardware read / resumed sampling |
| total baseline / event / heartbeat | Raw driver count, cumulative uint64 pulse count, reset generation, validity |
| rate | Rate, validity, elapsed time since last pulse, last observed interval, overflow |
| publish | Calibration K, exact double total, rounded float display, endpoint, change and notification flags, successful registry operations |
| restore / reset_token / manual | Restored cumulative count or explicit reset/set |
| nvs loaded / queued / confirmed / failed | Confirmed and pending checkpoints, including migration or failure |

Steady-state heartbeats are emitted every five minutes; events during fast flow
are aggregated at most every 250 ms per stage. The first samples and recovery
are reported immediately. timestamps (ms) are device uptime and wrap.
A sampled GPIO transition is not an interrupt edge count: short transitions
can occur between samples. The PCNT count is the hardware evidence. A held
contact should give one increment on closure and none on opening with the
configuration above. A rate of zero after 60 seconds is independent of the
cumulative count. The existing checkpoint interval is one hour; an unplanned
power loss can lose increments not yet persisted.

If the mechanical index increments but PCNT does not, investigate the contact,
wiring, pulse shape or edge/filter configuration before changing software.
If PCNT raw changes but accepted does not, inspect the counter stage. If accepted
changes but cumulative or displayed values do not, compare the total and
publish logs. If the total rolls back after reboot, compare NVS confirmation
with the next restore. The logs do not establish whether a physical edge occurred
between samples when PCNT did not see it.

## Targeted tests

```sh
python scripts/tests/test_values.py ValueTests.test_runtime
python scripts/tests/test_pulse_persistence.py
python scripts/tests/test_pulse_flow_rate.py
pio run -e Flowio-waveshare-esp32-s3
```

The native simulation includes active-low I01, one isolated pulse per day,
held contact, opening, zero-rate timeout, millis rollover, bursts and PCNT read
failure/recovery. It is not a physical validation of the reed contact or ESP32.
This firmware is diagnostic only, not a change to Nextion or RemoteDisplay.

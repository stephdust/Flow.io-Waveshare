import './flowio-header-card';
import './flowio-filtration-card';
import './flowio-treatment-card';
import './flowio-equipment-card';
import './flowio-modes-card';
import './flowio-probes-card';
import './flowio-probe-card';
import './flowio-alarms-card';
import './flowio-status-card';
import './flowio-override-card';
import './flowio-graph-card';
import './flowio-pool-card';
import './flowio-history-card';
import './flowio-state-history-card';
import './flowio-actuator-card';
import './flowio-alarm-detail-card';

import './flowio-anim-card';

// Keep legacy custom elements registered for existing dashboards, but hide
// superseded cards from the HA card picker.
const registry = (window as Window & { customCards?: Array<Record<string, unknown>> }).customCards;
const hidden = new Set(["flowio-header-card","flowio-filtration-card","flowio-treatment-card","flowio-equipment-card","flowio-modes-card","flowio-probes-card","flowio-probe-card","flowio-alarms-card","flowio-status-card","flowio-override-card","flowio-graph-card","flowio-pool-card","flowio-history-card","flowio-state-history-card","flowio-actuator-card","flowio-alarm-detail-card","flowio-anim-card"]);
if (registry) {
  for (let i = registry.length - 1; i >= 0; i--) {
    const card = registry[i];
    if (typeof card.type === 'string' && hidden.has(card.type)) registry.splice(i, 1);
    else if (typeof card.type === 'string' && /^flowio-.+-anim-card$/.test(card.type) && typeof card.name === 'string') card.name = card.name.replace(/ Anim$/, '');
  }
}

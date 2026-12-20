// Bot proof: autopilot flies 1,000 icing sorties through the same
// world physics the browser game uses.
import { simBot, DEPTH } from './game/src/world.js';

const r = simBot(1000);
console.log(
  `RIMEWING sim: ${DEPTH.sorties} sorties x ${DEPTH.fronts} fronts x ` +
  `${DEPTH.airframes} airframes x ${DEPTH.winds} winds = ${DEPTH.flights} flights, ` +
  `${DEPTH.gates} gates, ${DEPTH.refits} refits, ${DEPTH.medals} medals`,
);
console.log(
  `1000 sorties: gate rate ${(r.gateRate * 100).toFixed(1)}%, ` +
  `safe ${(r.safeRate * 100).toFixed(1)}%, avg score ${r.avgScore}`,
);

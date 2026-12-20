// Staged screenshot states: cover gameplay, sortie board, hangar, debrief.
export function stageShot(name, world) {
  const s = world.state;
  if (name === 'cover') {
    Object.assign(s, { screen:'fly', t: 16.4, sortie: 7, stage: 3, score: 21260, combo: 8, heading: 268,
      speed: 70, alt: 618, vs: 120, bank: -9, ice: 6.4, fuel: 118, load: 260, bootAir: 82,
      gatesDone: 8, gateDist: 240, clock: 375, decision: true, callTimer: 12,
      x: 0, y: 0, messageT: 0, boots: 0, throttle: 0.68, flaps: 1, front: 4, wind: 2 });
  } else if (name === 'board') {
    Object.assign(s, { screen:'board', t: 4, sortie: 7, sel: 7, front: 4, wind: 2, ice: 6.4, fuel: 118, load: 260, clock: 375 });
  } else if (name === 'hangar') {
    Object.assign(s, { screen:'hangar', t: 8, sortie: 7, front: 4, wind: 2, ice: 6.4, fuel: 118, load: 260, bank: 0, x: 0, y: 0 });
  } else {
    Object.assign(s, { screen:'debrief', t: 20, sortie: 7, front: 4, ice: 1.8, fuel: 54, load: 260, score: 34980 });
  }
  return s;
}

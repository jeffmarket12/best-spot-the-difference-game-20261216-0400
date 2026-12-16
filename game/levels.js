export const POS = {
  sail: { x: 0.32, y: 0.42 },
  lantern: { x: 0.72, y: 0.62 },
  bird: { x: 0.48, y: 0.18 },
  window: { x: 0.84, y: 0.48 },
  flag: { x: 0.32, y: 0.28 },
  cat: { x: 0.58, y: 0.72 },
  crate: { x: 0.65, y: 0.75 },
  stripe: { x: 0.15, y: 0.36 },
  star: { x: 0.62, y: 0.12 },
  boatStripe: { x: 0.28, y: 0.58 },
  lighthouse: { x: 0.15, y: 0.40 },
  houses: { x: 0.82, y: 0.50 },
  pier: { x: 0.60, y: 0.78 }
};

export const DIFF_POS = POS;

export const LEVELS = [
  {
    name: "Level 1: Dusk Harbor Breeze",
    time: 60,
    diffs: [
      { id: 'sailColor', x: POS.sail.x, y: POS.sail.y, r: 0.08 },
      { id: 'lanternGone', x: POS.lantern.x, y: POS.lantern.y, r: 0.06 },
      { id: 'extraBird', x: POS.bird.x, y: POS.bird.y, r: 0.06 },
      { id: 'windowDark', x: POS.window.x, y: POS.window.y, r: 0.06 },
      { id: 'flagColor', x: POS.flag.x, y: POS.flag.y, r: 0.06 }
    ]
  },
  {
    name: "Level 2: Twilight Dockside",
    time: 45,
    diffs: [
      { id: 'sailColor', x: POS.sail.x, y: POS.sail.y, r: 0.08 },
      { id: 'lanternGone', x: POS.lantern.x, y: POS.lantern.y, r: 0.06 },
      { id: 'extraBird', x: POS.bird.x, y: POS.bird.y, r: 0.06 },
      { id: 'windowDark', x: POS.window.x, y: POS.window.y, r: 0.06 },
      { id: 'flagColor', x: POS.flag.x, y: POS.flag.y, r: 0.06 },
      { id: 'catMoved', x: POS.cat.x, y: POS.cat.y, r: 0.07 },
      { id: 'extraCrate', x: POS.crate.x, y: POS.crate.y, r: 0.07 }
    ]
  },
  {
    name: "Level 3: Nightfall Beacon",
    time: 30,
    diffs: [
      { id: 'sailColor', x: POS.sail.x, y: POS.sail.y, r: 0.08 },
      { id: 'lanternGone', x: POS.lantern.x, y: POS.lantern.y, r: 0.06 },
      { id: 'extraBird', x: POS.bird.x, y: POS.bird.y, r: 0.06 },
      { id: 'windowDark', x: POS.window.x, y: POS.window.y, r: 0.06 },
      { id: 'flagColor', x: POS.flag.x, y: POS.flag.y, r: 0.06 },
      { id: 'catMoved', x: POS.cat.x, y: POS.cat.y, r: 0.07 },
      { id: 'extraCrate', x: POS.crate.x, y: POS.crate.y, r: 0.07 },
      { id: 'stripeGone', x: POS.stripe.x, y: POS.stripe.y, r: 0.08 },
      { id: 'starGone', x: POS.star.x, y: POS.star.y, r: 0.05 },
      { id: 'boatStripe', x: POS.boatStripe.x, y: POS.boatStripe.y, r: 0.07 }
    ]
  }
];

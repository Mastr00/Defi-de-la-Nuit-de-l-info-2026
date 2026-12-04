const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../js/basement.js');

test('stair tread and basement cells form one continuous walkable route', () => {
  for (let z = B.door - 0.32; z < B.features.S.z; z += 0.04) assert.ok(B.fits(0, z), String(z));
  assert.equal(B.elevation(B.door), 0 * B.floor);
  assert.equal(B.elevation(B.landing), B.floor);
  assert.equal(B.fits(1.48, B.door + 2), false);
  for (const goal of Object.values(B.features)) {
    let pos = B.features.S;
    for (let i = 0; i < 80 && B.distance(pos, goal) > 0.01; i++) {
      const next = B.nextCell(pos, goal);
      assert.ok(next && B.fits((pos.x + next.x) / 2, (pos.z + next.z) / 2));
      pos = next;
    }
    assert.deepEqual(pos, goal);
  }
});
test('Linus wakes, follows the player, and resets at the stair', () => {
  const chase = B.createChase();
  chase.state.active = true;
  const player = B.features.S;
  for (let i = 0; i < 110; i++) assert.equal(chase.step(player, 0.05), false);
  assert.equal(chase.state.visible, false);
  let caught = false;
  for (let i = 0; i < 100 && !caught; i++) caught = chase.step(player, 0.05);
  assert.equal(caught, true);
  chase.reset();
  assert.equal(chase.state.visible, false);
  assert.equal(chase.state.active, false);
});

const game = require('../js/bunker-mission.js');
test('either key order unlocks the lift, captures keep inventory, the bonus defeats the boss once', () => {
  for (const [first, second] of [
    ['amber', 'cyan'],
    ['cyan', 'amber'],
  ]) {
    const mission = game.create(),
      chase = B.createChase();
    assert.equal(mission.board(), false);
    assert.equal(mission.fire(), false);
    assert.equal(mission.collect('unknown'), false);
    assert.ok(mission.collect(first));
    assert.equal(mission.collect(first), false);
    assert.equal(mission.board(), false);
    chase.reset();
    assert.equal(mission.count, 1);
    assert.ok(mission.collect(second));
    assert.ok(mission.board());
    assert.equal(mission.board(), false);
    assert.equal(mission.advance(0.7, false), null);
    assert.equal(mission.advance(0.71, false), 'chamber');
    mission.backToQuay();
    assert.equal(mission.count, 2);
    assert.ok(mission.board());
    assert.equal(mission.advance(0, true), 'chamber');
    assert.ok(mission.fire());
    assert.equal(mission.fire(), false);
    assert.equal(mission.advance(1, false), null);
    assert.equal(mission.advance(1.7, false), 'won');
    assert.equal(mission.advance(3, false), null);
    mission.reset();
    assert.equal(mission.count, 0);
    assert.equal(mission.phase, 'search');
  }
});
test('launch chamber is on a separate deck beyond a solid gap and the viewing rail', () => {
  assert.equal(B.elevation(game.arrival.z), B.chamber.floor);
  assert.ok(B.fits(game.arrival.x, game.arrival.z));
  const gap = B.landing + (B.layout.length + 1) * B.tile;
  for (let x = -25; x <= 25; x += 0.5) assert.equal(B.fits(x, gap), false);
  assert.equal(B.fits(game.boss.x, game.boss.z), false);
  assert.notDeepEqual(game.keys.amber.point, game.keys.cyan.point);
});

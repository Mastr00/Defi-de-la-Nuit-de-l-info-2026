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
  assert.equal(chase.state.power, false);
  assert.equal(chase.state.active, false);
});

const assert = require('node:assert/strict')
const { daily, state, solve } = require('../docs/garden.js')
const patterns = new Set()
let wrongTurn = false
for (let d = 0; d < 4096; d++) {
  const day = new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10)
  const game = daily(day)
  const { rocks, shapes, options } = game
  patterns.add(JSON.stringify([rocks, shapes]))
  assert.deepEqual(daily(day), game)
  assert.deepEqual(shapes.map((s) => s.length).sort(), [3, 3, 5, 5, 6])
  const route = solve(game, [])
  assert.equal(route?.length, 5, day)
  const seen = new Set(rocks)
  for (const [step, { id, at }] of route.entries()) {
    assert.equal(solve(game, route.slice(0, step)).length, 5 - step)
    for (const [dx, dy] of shapes[id]) {
      const x = (at % 5) + dx,
        y = Math.floor(at / 5) + dy
      assert(x >= 0 && x < 5 && y >= 0 && y < 5)
      assert(!seen.has(5 * y + x))
      seen.add(5 * y + x)
    }
  }
  assert.equal(seen.size, 25)
  assert.deepEqual(state(game, route).remaining, [])
  assert.equal(state(game, [route[0], route[0]]), null)
  assert.equal(state(game, [{ id: 0, at: 25 }]), null)
  assert.equal(state(game, [null]), null)
  wrongTurn ||= options.some((fits, id) => fits.some(({ at }) => !solve(game, [{ id, at }])))
}
assert(wrongTurn)
console.log('4096 consecutive dates solved in five moves. Distinct layouts:', patterns.size)

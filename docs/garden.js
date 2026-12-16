// The first flower in reading order is the planting point.
const Garden = (() => {
  const cells = Array.from({ length: 25 }, (_, i) => i)
  const x = (i) => i % 5
  const y = (i) => Math.floor(i / 5)
  const nearby = cells.map((i) =>
    cells.filter((j) => Math.abs(x(i) - x(j)) + Math.abs(y(i) - y(j)) === 1),
  )
  const bit = (i) => 1 << i
  const mask = (list) => list.reduce((n, i) => n | bit(i), 0)

  function daily(day) {
    let seed = Number(day.replaceAll('-', '')) || 1
    function pick(list) {
      seed ^= seed << 13
      seed ^= seed >>> 17
      seed ^= seed << 5
      return list[Math.floor(((seed >>> 0) / 4294967296) * list.length)]
    }

    // Grow five connected patches. Unused squares become garden ornaments.
    for (let attempt = 0; attempt < 500; ++attempt) {
      const free = new Set(cells)
      const groups = []
      for (const size of [6, 5, 5, 3, 3]) {
        const group = [pick([...free])]
        free.delete(group[0])
        while (group.length < size) {
          const next = pick(group.flatMap((i) => nearby[i]).filter((i) => free.has(i)))
          if (next === undefined) break
          group.push(next)
          free.delete(next)
        }
        if (group.length !== size) break
        groups.push(group)
      }
      if (groups.length === 5) {
        const order = Array.from({ length: 5 }, () => {
          const group = pick(groups)
          groups.splice(groups.indexOf(group), 1)
          return group
        })
        const game = prepare(order, [...free])
        if (new Set(game.shapes.map((s) => JSON.stringify(s))).size === 5) return game
      }
    }
    return prepare(
      [
        [0, 1, 2, 5, 6, 10],
        [3, 4, 9, 13, 14],
        [11, 12, 16, 17, 18],
        [19, 23, 24],
        [15, 20, 21],
      ],
      [7, 8, 22],
    )
  }

  function prepare(groups, rocks) {
    const shapes = groups.map((group) => {
      const first = Math.min(...group)
      return group
        .slice()
        .sort((a, b) => a - b)
        .map((i) => [x(i) - x(first), y(i) - y(first)])
    })
    const options = shapes.map((shape) =>
      cells.flatMap((at) => {
        const tile = []
        for (const [dx, dy] of shape) {
          const col = x(at) + dx,
            row = y(at) + dy
          if (col < 0 || col >= 5 || row >= 5) return []
          tile.push(row * 5 + col)
        }
        const bits = mask(tile)
        return bits & mask(rocks) ? [] : [{ at, tile, bits }]
      }),
    )
    return { shapes, rocks, options }
  }

  // Replay from untrusted storage, rejecting the entire record on any illegal move.
  function state(game, moves) {
    if (!Array.isArray(moves) || moves.length > 5) return null
    const remaining = [0, 1, 2, 3, 4]
    let used = 0
    const flowers = Array(25).fill(null)
    for (const move of moves) {
      if (!remaining.includes(move?.id)) return null
      const choice = game.options[move.id].find((c) => c.at === move.at)
      if (!choice || used & choice.bits) return null
      used |= choice.bits
      for (const i of choice.tile) flowers[i] = move.id
      remaining.splice(remaining.indexOf(move.id), 1)
    }
    return { used, remaining, flowers }
  }

  // Choose the most constrained patch first. Search never needs the construction.
  function solve(game, moves) {
    const current = state(game, moves)
    if (!current) return null
    function search(ids, used) {
      if (!ids.length) return []
      const choices = ids.map((id) => ({ id, fits: game.options[id].filter((o) => !(o.bits & used)) }))
      const { id, fits } = choices.sort((a, b) => a.fits.length - b.fits.length)[0]
      for (const { at, bits } of fits) {
        const tail = search(
          ids.filter((n) => n !== id),
          used | bits,
        )
        if (tail) return [{ id, at }, ...tail]
      }
      return null
    }
    return search(current.remaining, current.used)
  }
  return { daily, state, solve }
})()
if (typeof module !== 'undefined') module.exports = Garden

'use strict'

// Draw small clay stamps at high resolution once, for both the board and the print.
function canvas(size) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  return c
}

function stamp(id) {
  const face = canvas(216)
  const ctx = face.getContext('2d')
  ctx.scale(2.16, 2.16)
  function oval(x, y, w, h, colors, angle = 0) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(w, h)
    const light = ctx.createRadialGradient(-0.34, -0.4, 0, 0, 0, 1)
    colors.forEach((color, i) => light.addColorStop(i / (colors.length - 1), color))
    ctx.fillStyle = light
    ctx.beginPath()
    ctx.arc(0, 0, 1, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  const green = ['#e0ff84', '#91cb32', '#427825']
  const black = ['#705347', '#513935', '#301a1d']
  const red = ['#ffc0a0', '#ff6151', '#c63122']
  const yellow = ['#fff9ac', '#ffcd32', '#d77413']
  const white = ['#fff', '#fffaea', '#e7c6a3']
  const shades = [
    red,
    yellow,
    ['#efe2ff', '#bca1ff', '#7446bf'],
    white,
    ['#ffdcea', '#ff87bb', '#d63773'],
  ]
  if (id < 5) {
    oval(23, 70, 22, 12, green, 0.6)
    oval(77, 70, 22, 12, green, -0.6)
    const n = [5, 9, 6, 8, 5][id]
    for (let j = 0; j < n; j++) {
      const a = (2 * Math.PI * j) / n + (id === 4 ? 0.64 : 0)
      oval(50 + 25 * Math.sin(a), 47 - 25 * Math.cos(a), [19, 11, 16, 12, 20][id], 21, shades[id], a)
    }
    oval(50, 47, id === 1 ? 21 : 17, id === 1 ? 21 : 17, id === 1 ? black : yellow)
    for (const [x, y] of [
      [43, 44],
      [54, 42],
      [51, 52],
    ])
      oval(x, y, 2.7, 2.7, id === 1 ? yellow : white)
  } else {
    oval(50, 51, 44, 38, ['#fff5dc', '#d7c5a7', '#958672'], -0.4)
    if (id === 5) {
      oval(36, 34, 14, 14, black)
      oval(51, 51, 20, 24, red, -0.7)
      for (const [x, y] of [
        [40, 47],
        [55, 40],
        [52, 61],
        [65, 52],
      ])
        oval(x, y, 4, 4, black)
    } else if (id === 6) {
      oval(35, 46, 20, 11, green, 0.78)
      oval(63, 39, 13, 22, green, 0.79)
      oval(56, 64, 15, 8, green, -0.6)
    } else {
      oval(53, 53, 14, 19, ['#ebffff', '#7bdfef', '#3e9cbf'], 0.4)
      oval(32, 44, 6, 7, ['#ebffff', '#7bdfef', '#3e9cbf'])
      oval(50, 46, 4, 5, white)
    }
  }
  return face
}
const stamps = Array.from({ length: 8 }, (_, id) => stamp(id))
const urls = stamps.map((c) => c.toDataURL())

function patch(id) {
  const shape = game.shapes[id]
  const icon = canvas(240)
  const ctx = icon.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  const cols = shape.map(([dx]) => dx)
  const left = Math.min(...cols)
  const width = Math.max(...cols) - left + 1
  const height = shape.at(-1)[1] + 1
  const step = 213 / Math.max(width, height)
  for (const [dx, dy] of shape) {
    const x = 120 + (dx - left - width / 2 + 0.5) * step,
      y = 120 + (dy - height / 2 + 0.5) * step
    ctx.drawImage(stamps[id], x - step / 2, y - step / 2, step, step)
    if (!dx && !dy) {
      ctx.lineWidth = 6
      ctx.strokeStyle = '#335936'
      ctx.fillStyle = '#fffbd4'
      ctx.beginPath()
      ctx.arc(x, y, step * 0.155 + 2, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }
  }
  return icon
}

const $ = (selector) => document.querySelector(selector)
const now = new Date()
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  .map((v) => String(v).padStart(2, '0'))
  .join('-')
const game = Garden.daily(date)
const key = 'formfall.daily.1.' + date
const langKey = 'formfall.language'
let en = !navigator.language.startsWith('zh')
let moves = [],
  collected = false,
  persistent = true
try {
  const pref = localStorage.getItem(langKey)
  if (pref) en = pref === 'en'
  const old = JSON.parse(localStorage.getItem(key))
  if (Garden.state(game, old?.moves)) {
    moves = old.moves
    collected = moves.length === 5 && old.collected === true
  }
} catch {
  persistent = false
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify({ moves, collected }))
    localStorage.setItem(langKey, en ? 'en' : 'zh')
    persistent = true
  } catch {
    persistent = false
  }
}

const t = (zh, eng) => (en ? eng : zh)
let selected = Garden.state(game, moves).remaining[0]
let hint = null
const pots = Array.from({ length: 25 }, (_, index) => {
  const b = document.createElement('button')
  $('#bed').append(b)
  b.onclick = () => plant(index)
  return b
})
const packets = game.shapes.map((_, id) => {
  const b = document.createElement('button')
  b.append(patch(id))
  $('#picks').append(b)
  b.onclick = () => {
    selected = id
    hint = null
    paint()
  }
  return b
})

function labels() {
  document.documentElement.lang = en ? 'en' : 'zh-CN'
  $('h1').textContent = t('方块花园', 'Formfall Garden')
  $('#subtitle').textContent = t('每日花阵', 'DAILY BLOOMS')
  $('#help').ariaLabel = t('怎么玩', 'How to play')
  $('#language').textContent = t('EN', '中文')
  $('time').dateTime = date
  $('time').textContent = date.replaceAll('-', ' · ')
  $('#undo').textContent = t('悔步', 'Undo')
  $('#hint').textContent = t('提示', 'Hint')
  $('#guide h2').textContent = t('五步种满花田', 'Five patches, one garden')
  $('#guide ol').replaceChildren(
    ...[
      t('选一组花，白点标记了这组花的起点。', 'Choose a patch. The white dot marks its planting point.'),
      t(
        '点一格空土，让白点落在这里。其余花会按原样种下，不能压住石头或别的花。',
        'Tap empty soil for the dot. The rest follows in the same orientation. Keep clear of stones and flowers.',
      ),
      t(
        '用完五组花，点「收花」保存今天的纪念卡。卡住时可悔步或看提示。',
        'Fill the bed and tap Harvest for a keepsake. Try Undo or Hint if you get stuck.',
      ),
      t('每天按本地日期出题，跨日后刷新换题。', 'Reload after local midnight for a fresh puzzle.'),
      ...(persistent ? [] : [t('浏览器未能保存进度。', 'Browser storage is unavailable.')]),
    ].map((line) => {
      const item = document.createElement('li')
      item.textContent = line
      return item
    }),
  )
  $('#guide button').textContent = t('回花田', 'Back to the garden')
  $('#back').textContent = t('返回', 'Back')
  $('#save').textContent = t('保存图片', 'Save PNG')
  $('#post').ariaLabel = t('纪念卡', 'Keepsake')
  $('#guide').ariaLabel = $('#help').ariaLabel
}

function paint(message = '', fresh = -1) {
  const { remaining, flowers } = Garden.state(game, moves)
  const names = t(
    ['山茶', '向日葵', '紫罗兰', '雏菊', '樱花', '瓢虫', '嫩叶', '露珠'],
    ['Camellia', 'Sunflower', 'Violet', 'Daisy', 'Cherry blossom', 'Ladybird', 'Leaves', 'Dew'],
  )
  $('#count').textContent = t('已种 ', 'Planted ') + moves.length + ' / 5'
  $('#undo').disabled = !moves.length
  $('#hint').disabled = !remaining.length
  $('#harvest').disabled = !!remaining.length
  $('#harvest').textContent = collected ? t('纪念卡', 'Card') : t('收花', 'Harvest')
  $('#harvest').classList.toggle('green', !remaining.length)
  pots.forEach((b, i) => {
    const stone = game.rocks.indexOf(i)
    const id = stone >= 0 ? 5 + stone : flowers[i]
    b.disabled = id !== null
    b.className = id === null ? (hint === i ? 'empty target' : 'empty') : stone < 0 ? 'planted' : 'rock'
    if (id === fresh) b.classList.add('fresh')
    const row = Math.floor(i / 5) + 1,
      col = (i % 5) + 1
    b.ariaLabel =
      t(row + ' 行 ' + col + ' 列 ', 'Row ' + row + ' column ' + col + ' ') +
      (names[id] ?? (hint === i ? t('提示位置', 'Hint') : t('空土', 'Empty')))
    if (b.dataset.id === String(id)) return
    b.dataset.id = id
    b.replaceChildren()
    if (id !== null) {
      const img = new Image()
      img.src = urls[id]
      img.alt = ''
      b.append(img)
    }
  })
  packets.forEach((b, id) => {
    b.disabled = !remaining.includes(id)
    b.setAttribute('aria-pressed', String(id === selected))
    b.ariaLabel = names[id] + t('，共 ', ' · ') + game.shapes[id].length + t(' 朵', ' flowers')
  })
  $('#notice').textContent =
    message ||
    (!remaining.length
      ? collected
        ? t('今日已收花，明天见！', 'Harvested! See you tomorrow.')
        : t('花开满了，收下今天的纪念卡吧', 'All in bloom! Harvest your card.')
      : t('选一组花，点空土放下白点', 'Pick a patch. Tap soil for its white dot.'))
}

function plant(at) {
  const next = [...moves, { id: selected, at }]
  const after = Garden.state(game, next)
  if (!after) return paint(t('这里放不下，换个位置试试', 'No room here. Try another spot.'))
  const fresh = selected
  moves = next
  selected = after.remaining[0]
  hint = null
  persist()
  paint('', fresh)
}
$('#hint').onclick = () => {
  const route = Garden.solve(game, moves)
  if (!route) {
    let n = 1
    while (!Garden.solve(game, moves.slice(0, -n))) n++
    return paint(
      t('当前无法铺满，请悔步 ' + n + ' 次', 'No fit. Undo ' + n + ' move' + (n > 1 ? 's' : '') + '.'),
    )
  }
  selected = route[0].id
  hint = route[0].at
  paint(t('已选好花，点亮起的白点', 'Tap the lit dot to plant this patch.'))
}
$('#undo').onclick = () => {
  selected = moves.pop().id
  hint = null
  collected = false
  persist()
  paint()
}
$('#language').onclick = () => {
  en = !en
  hint = null
  persist()
  labels()
  paint()
}
$('#help').onclick = () => {
  labels()
  $('#guide').showModal()
}
$('#guide button').onclick = () => $('#guide').close()
$('#back').onclick = () => $('#post').close()
labels()
paint()

function postcard() {
  const card = $('#post canvas')
  const ctx = card.getContext('2d')
  const wash = ctx.createLinearGradient(0, 0, 0, 1350)
  wash.addColorStop(0, '#fff3cd')
  wash.addColorStop(1, '#f6d99d')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, 1080, 1350)
  function box(x, y, w, h, r, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }
  box(46, 46, 988, 1258, 62, '#fffbe9')
  ctx.textAlign = 'center'
  function line(text, y, size, color) {
    ctx.fillStyle = color
    ctx.font = 'bold ' + size + 'px "Trebuchet MS", "Microsoft YaHei", sans-serif'
    ctx.fillText(text, 540, y)
  }
  line(date.replaceAll('-', '  ·  '), 155, 40, '#987451')
  line(t('今日花开', 'In full bloom'), 267, 86, '#3b6c38')
  box(120, 341, 840, 840, 76, '#82a556')
  box(120, 324, 840, 840, 76, '#b7d66d')
  const { flowers } = Garden.state(game, moves)
  flowers.forEach((id, i) => {
    const x = 155 + (i % 5) * 154,
      y = 359 + Math.floor(i / 5) * 154
    box(x + 3, y + 3, 148, 148, 36, id === null ? '#acbb64' : '#77a345')
    ctx.drawImage(stamps[id ?? 5 + game.rocks.indexOf(i)], x, y, 154, 154)
  })
  line(t('方块花园  ·  每日花阵', 'FORMFALL GARDEN  ·  DAILY BLOOMS'), 1259, 35, '#557348')
  $('#save').href = card.toDataURL('image/png')
  $('#save').download = 'formfall-' + date + '.png'
}
$('#harvest').onclick = () => {
  postcard()
  collected = true
  persist()
  paint()
  $('#post').showModal()
}

import { isDown, leftOf, warmOf } from '@quorum/simulation/life'
import { Container, Graphics, NineSliceSprite, Sprite, Text, Texture } from 'pixi.js'
import { COMPONENTS, POOLS, type BuildGroup, type ComponentId } from '@quorum/simulation/catalog'
import { POOL_ICONS } from '../game/pool-visuals.ts'
import { type Ledger, type NodeStatus } from '@quorum/simulation/ledger'
import { type Game, type GameNode, type RegionId } from '@quorum/simulation/state'
import { partsUnlocked } from '@quorum/simulation/parts'
import {
  CARD_W,
  HEAD,
  ROW,
  SLOT_W,
  heightOf,
  layoutOf,
  rowMid,
  rowTop,
  slotLeft,
  slotTop,
  type Pt,
} from './geometry.ts'
import { FOOT_ICONS, ROW_ICONS, footerOf, rowsOf, sizePips, slotsOf, type RowTone } from './card.ts'
import { COMPONENT_ICONS } from '../game/component-icons.ts'
import { type Palette, mix } from './palette.ts'
import { silhouette, badgeGlyph } from './shapes.ts'
import { easeOut, ENTER_S, EXIT_S, reducedMotion, follow } from './motion.ts'
import { glyph, paint, paintLogo } from './glyphs.ts'
import {
  footerRect,
  BADGE_X,
  BADGE_Y,
  BADGE_R,
  TITLE_X,
  pipOff,
  titleInk,
  WINDOW_RIGHT,
  pipsWidth,
} from './card-parts.ts'
import { MONO, SANS, fitText, label } from './text.ts'
import { OFF_PATH_ALPHA } from './belt-view.ts'
import { MASK_PAD, MASK_SLICE, place, slotHue, type CardArt } from './card-art.ts'

export const MIN_FIT_SCALE = 0.85
export const MIN_FIT_SCALE_PHONE = 0.85

export class NodeView {
  readonly root = new Container()
  private readonly art = new Container()
  private readonly shell = new Sprite()
  private readonly downTint = mask()
  private readonly key = new Sprite()
  private readonly edge = mask()
  private readonly outline = mask()
  private readonly chips: Array<Sprite> = []
  private readonly medal = new Sprite()
  private readonly statusMark = new Sprite()
  private readonly inPort = new Sprite()
  private readonly outPort = new Sprite()
  private readonly pipLayer = new Container()
  private readonly meters: Array<readonly [NineSliceSprite, NineSliceSprite]> = []
  private readonly markHalo = new Sprite()
  private readonly shadow = new Graphics()
  private readonly ring = new Graphics()
  private readonly bars = new Container()
  private readonly trends = new Graphics()
  private readonly ports = new Container()
  private readonly mark = glyph(12)
  private readonly chip = new Graphics()
  private readonly chipTitle = label(15, SANS, '600')
  private chipKey = ''
  private chipName = ''
  private chipHue = 0
  private chipStatus: NodeStatus = 'idle'
  private chipLoad = 0
  private readonly title = label(14, SANS, '600')
  private readonly glyphs: Array<Sprite> = []
  private readonly names: Array<Text> = []
  private readonly values: Array<Text> = []
  private readonly valueMarks: Array<Sprite> = []
  private readonly rows = new Container()
  private readonly live = new Container()
  private readonly slotsLayer = new Container()
  private readonly slotNames: Array<Text> = []
  private readonly slotValues: Array<Text> = []
  private readonly chipLayer = new Container()
  private readonly foot = label(12, SANS, '600')
  private readonly footMark = glyph(14)
  private footed = false
  private readonly markRing = new Container()
  private readonly holdArc = new Graphics()
  private ringAt: Readonly<{ x: number; y: number; ink: number }> | null = null
  private ringKey = ''
  private holdShare = 0
  private readonly holdFill = new Graphics()
  private holdKey = -1
  private cheer = -1
  private readonly burst = new Graphics()
  private digest = ''
  private barsKey = ''
  private stranded: boolean | null = null
  private crossInDrawn = false
  crossIn = false
  private shadowDrawn = false
  private age = Number.POSITIVE_INFINITY
  private leaving = -1

  private readonly group: BuildGroup
  readonly height: number
  at: Pt | null = null
  private target: Pt = { x: 0, y: 0 }
  lifted = false
  private lift = 0
  held = false
  private hold = 0
  private selected = false
  dim = false
  private selection = 0
  private accent = 0

  constructor(
    readonly type: ComponentId,
    enter: boolean,
    private readonly arts: CardArt,
  ) {
    const layout = layoutOf(type)
    this.group = COMPONENTS[type].group
    this.height = heightOf(type)
    this.root.pivot.set(CARD_W / 2, this.height / 2)
    if (enter) {
      this.age = 0
      this.root.alpha = 0
      if (!reducedMotion()) this.root.scale.set(ENTER_FROM_SCALE)
    }
    this.shadow.alpha = 0
    for (const part of [
      this.shadow,
      this.ring,
      this.chip,
      this.holdFill,
      this.burst,
      this.trends,
      this.holdArc,
    ])
      part.context.batchMode = 'batch'
    this.chipLayer.addChild(this.chip)
    place(this.shell, arts.shell(type))
    place(this.medal, arts.medal(this.group, false))
    for (const [part, kind] of [
      [this.downTint, 'fill'],
      [this.edge, 'edge'],
      [this.outline, 'select'],
    ] as const) {
      part.texture = arts.mask(this.group, kind)
      part.setSize(CARD_W + MASK_PAD * 2, this.height + MASK_PAD * 2)
      part.position.set(-MASK_PAD, -MASK_PAD)
      part.visible = false
    }
    this.statusMark.visible = false
    this.key.visible = false
    this.art.addChild(this.shell, this.downTint, this.key, this.edge, this.outline)
    if (layout.slots)
      for (let index = 0; index < 3; index += 1) {
        const chip = new Sprite()
        this.chips.push(chip)
        this.art.addChild(chip)
      }
    this.art.addChild(this.medal, this.statusMark)
    this.inPort.visible = layout.inRow !== null
    this.outPort.visible = layout.outRow !== null
    this.ports.addChild(this.inPort, this.outPort)
    this.markHalo.alpha = 0.35
    this.markHalo.visible = false
    this.markRing.addChild(this.markHalo, this.holdArc)
    this.root.addChild(
      this.shadow,
      this.ring,
      this.art,
      this.chipLayer,
      this.holdFill,
      this.burst,
      this.ports,
      this.mark,
      this.title,
      this.foot,
      this.footMark,
      this.markRing,
      this.chipTitle,
    )
    this.chipTitle.anchor.set(0.5, 0.5)
    this.chipLayer.visible = false
    this.chipTitle.visible = false
    const glyphSize = badgeGlyph(this.group, BADGE_R) + 2
    this.mark.setSize(glyphSize)
    this.mark.position.set(BADGE_X - glyphSize / 2, BADGE_Y - glyphSize / 2)
    this.title.anchor.set(0, 0.5)
    this.title.position.set(TITLE_X, HEAD / 2)
    for (let index = 0; index < layout.rows; index += 1) {
      const mark = glyph(13)
      const name = label(11, SANS, '500')
      const value = label(11, MONO, '500')
      name.anchor.set(0, 0.5)
      value.anchor.set(1, 0.5)
      mark.position.set(13, rowMid(index) - 7.5)
      name.position.set(32, rowMid(index) - 1)
      value.position.set(CARD_W - 14, rowMid(index) - 1)
      const valueMark = glyph(13)
      valueMark.visible = false
      this.glyphs.push(mark)
      this.names.push(name)
      this.values.push(value)
      this.valueMarks.push(valueMark)
      this.rows.addChild(mark, name, value, valueMark)
      const track = meter(arts.bar)
      const fill = meter(arts.bar)
      track.position.set(14, rowTop(index) + ROW - 4)
      track.width = CARD_W - 28
      fill.position.set(14, rowTop(index) + ROW - 4)
      track.visible = false
      fill.visible = false
      this.meters.push([track, fill])
      this.bars.addChild(track, fill)
    }
    this.bars.addChild(this.trends, this.pipLayer)
    this.live.addChild(this.bars, this.rows)
    this.root.addChild(this.live)
    this.foot.anchor.set(0, 0.5)
    if (layout.slots) {
      for (let index = 0; index < 3; index += 1) {
        const name = label(8, SANS, '600')
        const value = label(13, MONO, '700')
        name.anchor.set(0.5, 0.5)
        value.anchor.set(0.5, 0.5)
        this.slotNames.push(name)
        this.slotValues.push(value)
        this.slotsLayer.addChild(name, value)
      }
      this.root.addChild(this.slotsLayer)
    }
  }

  detail(rows: number, chip: number, colors: Palette): void {
    const full = 1 - chip
    this.live.visible = full > 0
    this.rows.visible = rows > 0
    this.rows.alpha = rows * full
    this.bars.alpha = full
    for (const part of [this.art, this.title, this.foot, this.markRing, this.slotsLayer]) {
      part.visible = full > 0
      part.alpha = full
    }
    this.footMark.visible = full > 0 && this.footed
    this.footMark.alpha = full
    this.chipLayer.visible = chip > 0
    this.chip.alpha = chip
    this.chipTitle.visible = chip > 0
    this.chipTitle.alpha = chip
    if (chip > 0) this.drawChip(colors)
  }

  private drawChip(colors: Palette): void {
    const load = Math.round(this.chipLoad * 20) / 20
    const key = `${this.chipName}:${this.chipHue}:${this.chipStatus}:${load}:${colors.card}:${colors.shade}`
    if (key === this.chipKey) return
    this.chipKey = key
    this.chip.clear()
    silhouette(this.chip, this.group, 0, 0, CARD_W, this.height).fill(
      mix(colors.card, this.chipHue, 0.08),
    )
    silhouette(this.chip, this.group, 0, 0, CARD_W, this.height).stroke({
      color: mix(this.chipHue, colors.shade, 0.25),
      width: 1.5,
      alignment: 1,
    })
    const ring = BADGE_R + 3
    this.chip.circle(BADGE_X, BADGE_Y, ring).stroke({ color: colors.well, width: 3 })
    if (load > 0)
      this.chip
        .moveTo(BADGE_X, BADGE_Y - ring)
        .arc(BADGE_X, BADGE_Y, ring, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * load)
        .stroke({
          color:
            this.chipStatus === 'danger' || this.chipStatus === 'down'
              ? colors.danger
              : load >= 0.9
                ? colors.danger
                : load >= 0.7
                  ? colors.warn
                  : colors.accent,
          width: 3,
          cap: 'round',
        })
    this.chipTitle.style.fill = this.chipStatus === 'down' ? colors.danger : colors.ink
    this.chipTitle.position.set(CARD_W / 2, this.height / 2)
    fitText(this.chipTitle, this.chipName, CARD_W - 24)
  }

  leave(): void {
    this.leaving = 0
  }

  private drawMarkRing(): void {
    const at = this.ringAt
    const key = at ? `${at.x}:${at.y}:${at.ink}:${this.holdShare}` : ''
    if (key === this.ringKey) return
    this.ringKey = key
    this.markHalo.visible = at !== null
    this.holdArc.clear()
    if (!at) return
    place(this.markHalo, this.arts.ring, at.x, at.y)
    this.markHalo.tint = at.ink
    if (this.holdShare > 0)
      this.holdArc
        .moveTo(at.x, at.y - 12)
        .arc(at.x, at.y, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.holdShare)
        .stroke({ color: at.ink, width: 2.5 })
  }

  setHold(share: number): void {
    const key = Math.round(share * 200)
    if (key === this.holdKey) return
    this.holdKey = key
    this.holdShare = share
    this.drawMarkRing()
    this.holdFill.clear()
    if (share <= 0) return
    const { x, y, w, h } = footerRect(this.type)
    this.holdFill
      .roundRect(x, y + 2, Math.max(16, w * share), h, 8)
      .fill({ color: 0xffffff, alpha: 0.32 })
  }

  celebrate(): void {
    this.cheer = 0
  }

  private drawCheer(seconds: number, still: boolean): void {
    if (this.cheer < 0) return
    this.cheer += seconds
    const t = Math.min(1, this.cheer / CHEER_S)
    this.burst.clear()
    if (t >= 1 || still) {
      this.cheer = -1
      return
    }
    const out = easeOut(t)
    const fade = 1 - t
    const grow = 6 + 34 * out
    silhouette(
      this.burst,
      this.group,
      -grow,
      -grow,
      CARD_W + grow * 2,
      this.height + grow * 2,
      4 + grow / 2,
    ).stroke({
      color: 0xf5b82e,
      width: 4 * fade + 0.5,
      alpha: 0.9 * fade,
    })
    const { x, y, w, h } = footerRect(this.type)
    this.burst.roundRect(x, y + 2, w, h, 8).fill({ color: 0xffe08a, alpha: 0.7 * fade * fade })
  }

  tick(seconds: number, still: boolean): boolean {
    let scale = 1
    if (this.leaving >= 0) {
      this.leaving += seconds
      const t = easeOut(Math.min(1, this.leaving / EXIT_S))
      this.root.alpha = 1 - t
      scale = 1 - 0.04 * t
    } else if (this.age < ENTER_S) {
      this.age += seconds
      const t = easeOut(Math.min(1, this.age / ENTER_S))
      this.root.alpha = t
      scale = ENTER_FROM_SCALE + (1 - ENTER_FROM_SCALE) * t
    }
    if (this.leaving < 0 && this.age >= ENTER_S)
      this.root.alpha +=
        ((this.dim ? OFF_PATH_ALPHA : 1) - this.root.alpha) * follow(seconds, 16, still)
    const at = this.at ?? this.target
    const k = follow(seconds, this.lifted ? 38 : 16, still)
    const x = at.x + (this.target.x - at.x) * k
    const y = at.y + (this.target.y - at.y) * k
    this.at = {
      x: Math.abs(this.target.x - x) < 0.1 ? this.target.x : x,
      y: Math.abs(this.target.y - y) < 0.1 ? this.target.y : y,
    }
    this.root.position.set(this.at.x + CARD_W / 2, this.at.y + this.height / 2)
    this.drawCheer(seconds, still)
    this.lift += ((this.lifted ? 1 : 0) - this.lift) * follow(seconds, 20, still)
    this.hold += ((this.held ? 1 : 0) - this.hold) * follow(seconds, 32, still)
    this.shadow.alpha = this.lift
    /* A shadow at zero alpha is invisible, but still costs a full-card fill. */
    this.shadow.visible = this.lift > 0.002
    if (!still) scale *= 1 + 0.03 * this.lift - 0.02 * this.hold
    this.root.scale.set(still ? 1 : scale)
    const selection =
      this.selection + ((this.selected ? 1 : 0) - this.selection) * follow(seconds, 24, still)
    if (Math.abs(selection - this.selection) > 0.001) {
      this.selection =
        Math.abs(selection - (this.selected ? 1 : 0)) < 0.01 ? (this.selected ? 1 : 0) : selection
      this.drawRing()
    }
    return this.leaving < EXIT_S
  }

  private drawRing(): void {
    const e = this.selection
    this.ring.clear()
    this.ring.alpha = e
    if (e <= 0) return
    const pad = 2.5 + 5 * (1 - e)
    silhouette(this.ring, this.group, 0, 0, CARD_W, this.height, pad + 2).fill({
      color: this.accent,
      alpha: 0.07,
    })
    silhouette(this.ring, this.group, 0, 0, CARD_W, this.height, pad).stroke({
      color: this.accent,
      width: 2,
    })
  }

  update(
    game: Game,
    node: GameNode,
    ledger: Ledger,
    selected: boolean,
    pressed: boolean,
    colors: Palette,
    history: ReadonlyArray<number>,
    ordinal: number,
    region: RegionId | null,
    locale: string,
    t: (text: string) => string,
  ): void {
    const own = ledger.nodes[node.id]
    if (!own) return
    const def = COMPONENTS[node.type]
    const layout = layoutOf(node.type)
    const rows = rowsOf(game, node, ledger, history, region, ordinal)
    const footer = footerOf(game, node)
    const slots = slotsOf(node, own, partsUnlocked(game))
    this.chipName = t(def.name)
    this.chipHue = colors.groups[this.group]
    this.chipStatus = own.status
    this.chipLoad = Math.min(1, own.utilization)
    this.target = { x: node.x, y: node.y }
    this.at ??= this.target
    if (this.selected !== selected || this.accent !== colors.accent) {
      this.selected = selected
      this.accent = colors.accent
      this.drawRing()
    }
    const digest = JSON.stringify([
      locale,
      pressed,
      rows,
      footer,
      slots,
      own.limit,
      own.status,
      selected,
      Math.ceil(leftOf(node.life)),
      warmOf(node.life) < 1,
      ordinal,
      colors.card,
      colors.shade,
    ])
    if (digest === this.digest) return
    this.digest = digest

    const height = heightOf(node.type)
    const toneOf = (tone: RowTone | undefined) =>
      tone === 'danger'
        ? colors.danger
        : tone === 'warn'
          ? colors.warn
          : tone === 'ok'
            ? colors.ok
            : tone === 'muted'
              ? colors.muted
              : colors.ink
    const edge = own.status === 'danger' || own.status === 'down' ? colors.danger : colors.border

    const group = this.group
    const hue = colors.groups[group]
    const badgeTone = node.life._tag === 'Stopped' ? colors.muted : hue
    const rect = footerRect(node.type)
    const sink = footer && pressed && footer.enabled && footer.tone !== 'muted' ? 2 : 0
    const down = isDown(node.life)
    this.downTint.visible = down
    this.downTint.tint = colors.danger
    this.downTint.alpha = 0.07
    this.key.visible = footer !== null
    if (footer) place(this.key, this.arts.footer(footer.tone, sink), rect.x, rect.y)
    this.edge.visible = edge !== colors.border
    this.edge.tint = colors.danger
    this.edge.alpha = 0.8
    this.outline.visible = selected
    this.outline.tint = colors.accent
    this.outline.alpha = 0.55
    slots?.forEach((slot, index) => {
      const chip = this.chips[index]
      if (chip)
        place(
          chip,
          this.arts.slot(slot.kind, slot.empty, slot.tone),
          slotLeft(index),
          slotTop(node.type),
        )
    })
    place(this.medal, this.arts.medal(group, node.life._tag === 'Stopped'))
    const mark = this.arts.status(own.status)
    this.statusMark.visible = mark !== null
    if (mark) place(this.statusMark, mark)
    this.footed = Boolean(footer)
    if (footer) {
      const { x, y, w, h } = rect
      const ink =
        footer.tone === 'muted' ? colors.muted : footer.tone === 'accent' ? colors.onFill : 0xffffff
      this.foot.text = t(footer.text)
      const ringed = footer.enabled && (footer.glyph === 'resize' || footer.glyph === 'more')
      const pad = ringed ? 5 : 0
      const start = x + pad + (w - (14 + 6 + this.foot.width + pad * 2)) / 2
      const mid = y + h / 2 + (footer.tone === 'muted' ? 1 : sink)
      paint(this.footMark, FOOT_ICONS[footer.glyph], ink)
      this.footMark.position.set(start, mid - 7)
      this.ringAt = ringed ? { x: start + 7, y: mid, ink } : null
      this.drawMarkRing()
      this.foot.position.set(start + 20 + pad, mid)
      this.foot.style.fill = ink
    } else {
      this.foot.text = ''
      this.ringAt = null
      this.drawMarkRing()
    }
    slots?.forEach((slot, index) => {
      const name = this.slotNames[index]
      const value = this.slotValues[index]
      if (!name || !value) return
      const x = slotLeft(index)
      const y = slotTop(node.type)
      const hue = slotHue(slot.kind, colors)
      const alert =
        slot.tone === 'danger' ? colors.danger : slot.tone === 'warn' ? colors.warn : null
      name.text = t(slot.label)
      name.style.fill = slot.empty ? colors.muted : mix(0xffffff, hue, 0.18)
      name.position.set(x + SLOT_W / 2, y + 12)
      value.text = t(slot.value)
      value.style.fill = slot.empty ? (alert ?? colors.muted) : 0xffffff
      value.position.set(x + SLOT_W / 2, y + 27)
    })
    if (!this.shadowDrawn) {
      this.shadowDrawn = true
      silhouette(this.shadow, group, 6, 18, CARD_W - 12, height - 6, 10).fill({
        color: colors.shade,
        alpha: 0.05,
      })
      silhouette(this.shadow, group, 2, 9, CARD_W - 4, height - 2, 3).fill({
        color: colors.shade,
        alpha: 0.08,
      })
    }

    paint(this.mark, COMPONENT_ICONS[node.type], 0xffffff)
    const title =
      node.life._tag === 'Stopped'
        ? t(`${def.name} · failed`)
        : node.life._tag === 'Restarting'
          ? t(`${def.name} · restart`)
          : warmOf(node.life) < 1 && (def.sized || node.type === 'cache')
            ? t(`${def.name} · cold`)
            : t(def.name)
    this.title.style.fill = isDown(node.life) ? colors.danger : titleInk(badgeTone, colors)
    const size = sizePips(node)
    const barsKey = JSON.stringify([size, badgeTone, rows.map((row) => row.trend ?? row.bar)])
    const bars = barsKey !== this.barsKey
    this.barsKey = barsKey
    if (bars) {
      this.trends.clear()
      for (const [track, fill] of this.meters) {
        track.visible = false
        fill.visible = false
      }
    }
    let right = WINDOW_RIGHT - 8
    this.pipLayer.visible = size !== null
    if (size) {
      const width = pipsWidth(size.total)
      if (bars) this.drawPips(right - width, size.filled, size.total, badgeTone, colors)
      right -= width + 8
    }
    this.title.text = title
    this.title.scale.set(1)
    if (size && right - 4 - TITLE_X < this.title.width) {
      right = WINDOW_RIGHT - 8
      this.pipLayer.visible = false
    }
    fitText(this.title, title, right - 4 - this.title.x)

    rows.forEach((row, index) => {
      const mark = this.glyphs[index]
      const name = this.names[index]
      const value = this.values[index]
      const valueMark = this.valueMarks[index]
      if (!mark || !name || !value || !valueMark) return
      if (row.logo) paintLogo(mark, row.logo, colors.ink)
      else if (row.pool) paint(mark, POOL_ICONS[row.pool], POOLS[row.pool].color)
      else paint(mark, ROW_ICONS[row.glyph], colors.muted)
      name.style.fill = row.logo ? colors.ink : colors.muted
      value.text = t(row.value)
      value.style.fill = toneOf(row.tone)
      fitText(name, t(row.name), value.x - value.width - (row.valueLogo ? 22 : 0) - 10 - name.x)
      valueMark.visible = row.valueLogo !== undefined
      if (row.valueLogo) {
        paintLogo(valueMark, row.valueLogo, colors.ink)
        valueMark.position.set(value.x - value.width - 18, rowMid(index) - 7.5)
      }
      if (!bars) return
      if (row.trend) {
        const bottom = rowTop(index) + ROW - 1
        const width = CARD_W - 28
        const points = row.trend
        const at = (i: number) => {
          const x = 14 + (width * i) / (points.length - 1)
          return [x, bottom - 6 * Math.min(1, points[i] ?? 0)] as const
        }
        const [x0, y0] = at(0)
        this.trends.moveTo(x0, y0)
        for (let i = 1; i < points.length; i += 1) this.trends.lineTo(...at(i))
        const peak = Math.max(...points)
        this.trends.stroke({
          color: peak > 0.95 ? colors.danger : peak > 0.8 ? colors.warn : colors.accent,
          width: 1.25,
        })
      } else if (row.bar !== undefined) {
        const meter = this.meters[index]
        if (!meter) return
        const [track, fill] = meter
        const share = Math.max(0, Math.min(1, row.bar))
        track.visible = true
        track.tint = colors.well
        fill.visible = share > 0
        fill.tint = row.bar > 0.95 ? colors.danger : row.bar > 0.8 ? colors.warn : colors.accent
        fill.width = Math.max(3, (CARD_W - 28) * share)
      }
    })

    const stranded = own.stranded > 0.01
    if (stranded === this.stranded && this.crossIn === this.crossInDrawn) return
    this.stranded = stranded
    this.crossInDrawn = this.crossIn
    if (layout.inRow !== null)
      place(this.inPort, this.arts.inPort(this.crossIn), 0, rowMid(layout.inRow))
    if (layout.outRow !== null)
      place(
        this.outPort,
        this.arts.outPort(stranded ? 'stranded' : this.group),
        CARD_W,
        rowMid(layout.outRow),
      )
  }

  private drawPips(x: number, filled: number, total: number, tone: number, colors: Palette): void {
    const piece = this.arts.pip(total > 5)
    const step = (total > 5 ? 3.5 : 5) + 2
    while (this.pipLayer.children.length < total) this.pipLayer.addChild(new Sprite())
    this.pipLayer.children.forEach((pip, index) => {
      pip.visible = index < total
      if (!(pip instanceof Sprite) || index >= total) return
      place(pip, piece, x + index * step, HEAD / 2 - 4.5)
      pip.tint = index < filled ? tone : pipOff(tone, colors)
    })
  }
}

const mask = (): NineSliceSprite =>
  new NineSliceSprite({
    texture: Texture.EMPTY,
    leftWidth: MASK_SLICE.left,
    topHeight: MASK_SLICE.top,
    rightWidth: MASK_SLICE.right,
    bottomHeight: MASK_SLICE.bottom,
  })

const meter = (texture: Texture): NineSliceSprite =>
  new NineSliceSprite({ texture, leftWidth: 1.5, rightWidth: 1.5, topHeight: 0, bottomHeight: 0 })

const CHEER_S = 0.8
const ENTER_FROM_SCALE = 0.96

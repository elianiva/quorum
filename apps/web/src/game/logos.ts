import { Schema } from 'effect'

export const LOGO_IDS = [
  'orbit',
  'bolt',
  'layers',
  'spark',
  'wave',
  'cube',
  'signal',
  'bracket',
  'mesh',
  'flame',
  'leaf',
  'shield',
  'target',
  'loop',
  'peak',
  'globe',
] as const
export type LogoId = (typeof LOGO_IDS)[number]
export const LogoId = Schema.Literals(LOGO_IDS)

export const DEFAULT_LOGO: LogoId = 'orbit'

export type LogoDef = Readonly<{
  id: LogoId
  name: string
  hue: number
  paths: ReadonlyArray<string>
}>

/* A circle as a path, to cut rings and holes with the even-odd rule. */
const circle = (cx: number, cy: number, r: number): string =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`

const ellipse = (cx: number, cy: number, rx: number, ry: number): string =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`

/* Each glyph is filled shapes on a 24-unit grid: a mark reads as one solid
   silhouette, and holes cut with the even-odd rule carry the detail. */
export const LOGOS: ReadonlyArray<LogoDef> = [
  {
    id: 'orbit',
    name: 'Orbit',
    hue: 240,
    paths: [
      circle(12, 12, 5.5),
      'M2.03 16.65A11 4 -25 1 0 21.97 7.35 11 4 -25 1 0 2.03 16.65zM3.84 15.8A9 2.4 -25 1 0 20.16 8.2 9 2.4 -25 1 0 3.84 15.8z',
    ],
  },
  { id: 'bolt', name: 'Bolt', hue: 75, paths: ['M14 1 4 13.5h7L9.5 23 20 10h-7.2z'] },
  {
    id: 'layers',
    name: 'Layers',
    hue: 290,
    paths: [
      'M12 2l10 5-10 5L2 7z',
      'M2 12l2.6-1.3L12 14.4l7.4-3.7L22 12l-10 5z',
      'M2 17l2.6-1.3L12 19.4l7.4-3.7L22 17l-10 5z',
    ],
  },
  {
    id: 'spark',
    name: 'Spark',
    hue: 165,
    paths: ['M12 1c.7 6 5 10.3 11 11-6 .7-10.3 5-11 11-.7-6-5-10.3-11-11 6-.7 10.3-5 11-11z'],
  },
  {
    id: 'wave',
    name: 'Wave',
    hue: 210,
    paths: [
      'M3 10.5a9 9 0 0 1 18 0c-3-2.5-6-2.5-9 0s-6 2.5-9 0z',
      'M3 13.5c3 2.5 6 2.5 9 0s6-2.5 9 0a9 9 0 0 1-18 0z',
    ],
  },
  {
    id: 'cube',
    name: 'Cube',
    hue: 20,
    paths: [
      'M12 1.5l9 4.9-9 4.9-9-4.9z',
      'M2.2 7.8l8.9 4.9V23l-8.9-4.9z',
      'M21.8 7.8v10.3L12.9 23V12.7z',
    ],
  },
  {
    id: 'signal',
    name: 'Signal',
    hue: 340,
    paths: [
      'M2 15.5a2.5 2.5 0 0 1 5 0V22H2z',
      'M9.5 9.5a2.5 2.5 0 0 1 5 0V22h-5z',
      'M17 4.5a2.5 2.5 0 0 1 5 0V22h-5z',
    ],
  },
  {
    id: 'bracket',
    name: 'Bracket',
    hue: 140,
    paths: [
      'M8.5 3.5 11.3 6.3 5.6 12l5.7 5.7-2.8 2.8L0 12z',
      'M15.5 3.5 24 12l-8.5 8.5-2.8-2.8 5.7-5.7-5.7-5.7z',
    ],
  },
  {
    id: 'mesh',
    name: 'Mesh',
    hue: 265,
    paths: [
      'M5 5.5h14l-7 13zM8.4 7.5h7.2L12 14.2z',
      circle(5, 5.5, 3.5),
      circle(19, 5.5, 3.5),
      circle(12, 19, 3.5),
    ],
  },
  {
    id: 'flame',
    name: 'Flame',
    hue: 45,
    paths: [
      'M12 23c-4.7 0-8-3.3-8-7.7 0-4.2 2.7-6.7 4.5-9.3.3 1.8 1.2 3.2 2.5 3.9C11 6 12.8 3 15.5 1c.1 4 4.5 7.2 4.5 13.9 0 4.6-3.4 8.1-8 8.1zM12 20.5c1.9 0 3.4-1.5 3.4-3.4 0-2.1-1.6-3.4-3.4-5.6-1.8 2.2-3.4 3.5-3.4 5.6 0 1.9 1.5 3.4 3.4 3.4z',
    ],
  },
  {
    id: 'leaf',
    name: 'Leaf',
    hue: 130,
    paths: ['M2 22C2 10 8 2 22 2c0 14-8 20-20 20zM5.4 17.7 16.9 6.2l.9.9L6.3 18.6z'],
  },
  {
    id: 'shield',
    name: 'Shield',
    hue: 225,
    paths: [
      'M12 1l9.5 3.5v7.2c0 5.6-3.9 10-9.5 11.8C6.4 21.7 2.5 17.3 2.5 11.7V4.5zM7.3 12.2l1.8-1.8 2 2 4.6-4.6 1.8 1.8-6.4 6.4z',
    ],
  },
  {
    id: 'target',
    name: 'Target',
    hue: 5,
    paths: [circle(12, 12, 11) + circle(12, 12, 7.5), circle(12, 12, 4)],
  },
  {
    id: 'loop',
    name: 'Loop',
    hue: 310,
    paths: [circle(8, 12, 7) + circle(8, 12, 4), circle(16, 12, 7) + circle(16, 12, 4)],
  },
  {
    id: 'peak',
    name: 'Peak',
    hue: 155,
    paths: ['M0 21.5 8.5 6l5.2 9.4 3.3-5L24 21.5z', circle(19, 4.5, 2.5)],
  },
  {
    id: 'globe',
    name: 'Globe',
    hue: 185,
    paths: [circle(12, 12, 11) + ellipse(12, 12, 5.5, 11), ellipse(12, 12, 3, 11)],
  },
]

export const logoOf = (id: LogoId): LogoDef => LOGOS.find((logo) => logo.id === id) ?? LOGOS[0]!

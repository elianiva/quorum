/* Styles for the title screen (src/game/title.ts): the clock-in splash and the menu, drawn as a device of molded keys and sheets, with the shared Panda tokens only. */
import { css, cx } from '@quorum/styled-system/css'

export const ROOT = css({
  position: 'relative',
  height: '100%',
  overflow: 'hidden',
  backgroundColor: 'var(--canvas)',
  color: 'var(--foreground)',
  fontFamily: 'var(--sans)',
})

export const ICON = cx('qm-icon', css({ width: '16px', height: '16px', flexShrink: '0' }))

const RIM = '0 0 0 2px var(--lcd), 0 0 16px color-mix(in oklab, var(--lcd) 35%, transparent)'

/* What lights when the panel powers on: each module a beat after the last. */
const POWER = {
  animation: 'qm-power 520ms var(--ease-out) both',
  animationDelay: 'calc(160ms + var(--i, 0) * 70ms)',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  ':root[data-motion="reduce"] &': { animation: 'none' },
}

export const MARK = cx(
  'qm-mark',
  css({
    display: 'block',
    height: 'auto',
    overflow: 'visible',
    '& path': { fill: 'none', stroke: 'currentColor', strokeWidth: '22' },
    '& circle': { fill: 'var(--signal)' },
    '@media (prefers-reduced-motion: reduce)': {
      '& path': { strokeDasharray: 'none !important', animation: 'none !important' },
    },
    ':root[data-motion="reduce"] &': { '& path': { strokeDasharray: 'none', animation: 'none' } },
  }),
)

export const EYEBROW = cx(
  'qm-eyebrow',
  css({
    margin: '0',
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-10-5)',
    fontWeight: 'var(--quorum-font-weights-medium)',
    letterSpacing: 'var(--quorum-letter-spacings-eyebrow)',
    textTransform: 'uppercase',
  }),
)

export const FRAME = css({
  position: 'absolute',
  inset: '0',
  display: 'grid',
  gridTemplateRows: 'minmax(0, 1fr)',
  padding:
    'max(12px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left))',
  /* On a phone the menu and every page are the whole screen, edge to edge. */
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { padding: '0' },
})

/* The links out of the menu: icons only, at the start of the foot's row. */
export const TOOLS = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2px',
  marginRight: 'auto',
  marginLeft: '-6px',
})

export const TOOL = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  minWidth: '36px',
  height: '36px',
  padding: '0 8px',
  borderRadius: 'var(--radius-lg)',
  color: 'var(--muted-foreground)',
  fontSize: 'var(--type-12-5)',
  fontWeight: 'var(--quorum-font-weights-medium)',
  textDecoration: 'none',
  transition: 'background-color 120ms ease, color 120ms ease',
  '&:hover': { background: 'var(--primary-soft)', color: 'var(--foreground)' },
  '&:focus-visible': {
    outline: '2px solid var(--foreground)',
    outlineOffset: '1px',
    color: 'var(--foreground)',
  },
  '&[aria-pressed="true"]': { background: 'var(--foreground)', color: 'var(--background)' },
  /* A finger is wider than a pointer: every tool grows to 44px. */
  '@media (pointer: coarse), (max-width: 900px)': { minWidth: '44px', height: '44px' },
})

/* The foot of the menu, under a rule: one row of links, build and time,
   then the disclaimer as fine print. On a phone it sits at the bottom of the
   screen. */
export const MENU_FOOT = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
  marginTop: '4px',
  paddingTop: '6px',
  borderTop: '1px solid var(--hairline-soft)',
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { marginTop: 'auto' },
})

export const DISCLAIMER = css({
  color: 'var(--muted-foreground)',
  fontSize: 'var(--type-10-5)',
  lineHeight: '1.45',
  opacity: '0.8',
  textDecoration: 'none',
  '&:hover': { color: 'var(--foreground)', opacity: '1', textDecoration: 'underline' },
  '&:focus-visible': {
    outline: '2px solid var(--foreground)',
    outlineOffset: '2px',
    borderRadius: '4px',
  },
})

/* The links, the build and the time, on one row. */
export const META = css({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  color: 'var(--muted-foreground)',
  fontFamily: 'var(--mono)',
  fontSize: 'var(--type-11)',
  fontVariantNumeric: 'tabular-nums',
})

export const BUILD = css({
  color: 'inherit',
  textDecoration: 'none',
  '&:hover': { color: 'var(--foreground)', textDecoration: 'underline' },
  '&:focus-visible': {
    outline: '2px solid var(--foreground)',
    outlineOffset: '2px',
    borderRadius: '4px',
  },
})

export const CLOCK = css({ color: 'var(--foreground)' })

/* Device materials: one molded shell per theme. Light is pale plastic with
   soft wells pressed into it; dark is graphite with deep wells. Displays
   are wells in the same shell, so nothing on the device changes material
   between themes, and the readouts are lit ink on that well. */
const MATERIALS = {
  '--steel': 'linear-gradient(180deg, oklch(0.975 0.003 255), oklch(0.945 0.004 255))',
  '--steel-edge':
    'inset 0 1px 0 oklch(1 0 0), 0 0 0 1px oklch(0.4 0.02 255 / 0.05), 0 2px 4px oklch(0.4 0.02 255 / 0.06), 0 22px 44px -22px oklch(0.4 0.03 255 / 0.35)',
  '--key': 'linear-gradient(180deg, oklch(0.99 0.002 255), oklch(0.955 0.004 255))',
  '--key-edge':
    'inset 0 1px 0 oklch(1 0 0), 0 0 0 1px oklch(0.4 0.02 255 / 0.06), 0 1px 2px oklch(0.4 0.02 255 / 0.1), 0 8px 16px -8px oklch(0.4 0.03 255 / 0.3)',
  '--key-pressed': 'linear-gradient(180deg, oklch(0.92 0.004 255), oklch(0.95 0.004 255))',
  '--key-pressed-edge': 'inset 0 2px 4px oklch(0.4 0.02 255 / 0.18), inset 0 -1px 0 oklch(1 0 0)',
  '--glass': 'linear-gradient(180deg, oklch(0.925 0.005 255), oklch(0.948 0.004 255))',
  '--glass-edge':
    'inset 0 2px 6px oklch(0.4 0.02 255 / 0.16), inset 0 0 0 1px oklch(0.4 0.02 255 / 0.05), 0 1px 0 oklch(1 0 0)',
  '--glass-rule': 'oklch(0.4 0.02 255 / 0.08)',
  '--glass-ink': 'var(--foreground)',
  '--glass-dim': 'var(--muted-foreground)',
  '--lcd': 'oklch(0.58 0.14 238)',
  '--lcd-glow': '0 0 10px oklch(0.7 0.14 238 / 0.3)',
  '--lcd-ok': 'oklch(0.56 0.14 155)',
  '--led-amber': 'oklch(0.72 0.16 65)',
  '--skirt': 'oklch(0.84 0.006 255)',
}

const MATERIALS_DARK = {
  '--steel': 'linear-gradient(180deg, oklch(0.27 0.006 260), oklch(0.215 0.005 260))',
  '--steel-edge':
    'inset 0 1px 0 oklch(1 0 0 / 0.09), 0 0 0 1px oklch(0 0 0 / 0.5), 0 2px 4px oklch(0 0 0 / 0.4), 0 24px 48px -20px oklch(0 0 0 / 0.85)',
  '--key': 'linear-gradient(180deg, oklch(0.32 0.006 260), oklch(0.26 0.005 260))',
  '--key-edge':
    'inset 0 1px 0 oklch(1 0 0 / 0.1), 0 0 0 1px oklch(0 0 0 / 0.55), 0 8px 16px -8px oklch(0 0 0 / 0.8)',
  '--key-pressed': 'linear-gradient(180deg, oklch(0.18 0.004 260), oklch(0.22 0.005 260))',
  '--key-pressed-edge': 'inset 0 2px 4px oklch(0 0 0 / 0.6), 0 1px 0 oklch(1 0 0 / 0.06)',
  '--glass': 'linear-gradient(180deg, oklch(0.165 0.004 260), oklch(0.195 0.005 260))',
  '--glass-top': 'oklch(0.165 0.004 260)',
  '--glass-bottom': 'oklch(0.195 0.005 260)',
  '--glass-edge':
    'inset 0 2px 6px oklch(0 0 0 / 0.6), inset 0 0 0 1px oklch(0 0 0 / 0.35), 0 1px 0 oklch(1 0 0 / 0.06)',
  '--glass-rule': 'oklch(1 0 0 / 0.05)',
  '--glass-ink': 'oklch(0.94 0.002 260)',
  '--glass-dim': 'oklch(0.66 0.004 260)',
  '--lcd': 'var(--signal)',
  '--lcd-glow': '0 0 8px oklch(0.8 0.12 225 / 0.55)',
  '--lcd-ok': 'oklch(0.78 0.15 155)',
  '--led-amber': 'oklch(0.78 0.15 70)',
  '--skirt': 'oklch(0.17 0.004 260)',
}

/* The device materials on their own, for a device that stands outside the
   title screen, such as the settings in a game. */
export const MATERIAL = css({ ...MATERIALS, _dark: { ...MATERIALS_DARK } })

/* The deck: the main menu, then one sheet per page
   The main menu stands alone on the stage. A page opens as a sheet that
   slides up over it; the pages it came from stay above it as tabs, each a
   little narrower the further back it sits, and a tab is the way back to
   its page. Only the open sheet scrolls. */

export const STAGE = css({
  /* Every surface on the menu is one of the device's materials: a module
     is a molded key standing on the chassis, a well is pressed into it, and
     the keyboard's module is pushed in with a lit signal rim. */
  '--lip': 'oklch(0.26 0.01 260 / 0.1)',
  '--raise': 'var(--key)',
  '--sheet': 'var(--well)',
  '--sunk': 'var(--glass)',
  '--depth': 'var(--key-edge)',
  '--depth-lifted':
    'inset 0 1px 0 oklch(1 0 0), 0 0 0 1px oklch(0.4 0.02 255 / 0.06), 0 2px 4px oklch(0.4 0.02 255 / 0.1), 0 14px 26px -10px oklch(0.4 0.03 255 / 0.35)',
  '--depth-well': 'var(--glass-edge)',
  '--focus-face': 'var(--key-pressed)',
  '--focus-ink': 'var(--foreground)',
  '--focus-edge':
    'var(--key-pressed-edge), 0 0 0 2px var(--lcd), 0 0 16px color-mix(in oklab, var(--lcd) 35%, transparent)',
  ...MATERIALS,
  _dark: {
    ...MATERIALS_DARK,
    '--lip': 'oklch(0 0 0 / 0.35)',
    '--sheet': 'var(--card)',
    '--depth-lifted':
      'inset 0 1px 0 oklch(1 0 0 / 0.12), 0 0 0 1px oklch(0 0 0 / 0.55), 0 14px 26px -10px oklch(0 0 0 / 0.85)',
  },
  position: 'relative',
  display: 'flex',
  justifyContent: 'center',
  minHeight: '0',
  overflow: 'clip',
})

export const DECK = cx(
  'qm-deck',
  css({
    '--col': 'min(400px, 100%)',
    display: 'flex',
    flexDirection: 'column',
    width: 'min(760px, 100%)',
    height: '100%',
    paddingTop: '12px',
    /* The main menu is centred on the stage when it fits, and scrolls when it does not. */
    '&[data-depth="0"]': {
      width: 'min(1120px, 100%)',
      paddingTop: '0',
      overflowY: 'auto',
      overscrollBehavior: 'contain',
      scrollbarWidth: 'none',
    },
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { width: '100%', paddingTop: '0' },
  }),
)

export const PAGE = cx(
  'qm-page',
  css({
    '&.is-main': {
      flexShrink: '0',
      marginBlock: 'auto',
      animation: 'qm-fade 200ms var(--ease-out) both',
    },
    /* Uncovered by a closing sheet, the board was there all along. */
    '&.is-main.is-under, &.is-main.is-under :is(.qm-menu, .qm-mark path)': {
      animation: 'none',
    },
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
      '&.is-main': { display: 'flex', flexGrow: '1', marginBlock: '0' },
    },
  }),
)

/* A parent page, folded to its title. The nearer the open sheet, the wider. */
export const PEEK = css({
  position: 'relative',
  display: 'flex',
  flexShrink: '0',
  alignItems: 'center',
  gap: '12px',
  height: '44px',
  marginBottom: '-10px',
  marginInline: 'calc(var(--k) * 14px)',
  padding: '0 20px 10px',
  border: '0',
  borderRadius: '14px 14px 0 0',
  background: 'color-mix(in oklab, var(--sheet), var(--canvas))',
  boxShadow: 'inset 0 1px 0 var(--highlight)',
  color: 'var(--muted-foreground)',
  font: 'inherit',
  fontSize: 'var(--type-13)',
  textAlign: 'left',
  cursor: 'pointer',
  animation: 'qm-fade 200ms var(--ease-out) both',
  '& .qm-peek-figure': {
    marginLeft: 'auto',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-11)',
    fontVariantNumeric: 'tabular-nums',
  },
  '& .qm-peek-brand': {
    color: 'var(--foreground)',
    fontWeight: 'var(--quorum-font-weights-semibold)',
    letterSpacing: '-0.03em',
  },
  '@media (hover: hover) and (pointer: fine)': {
    '&:hover': { color: 'var(--foreground)', background: 'var(--card)' },
  },
  '&:focus-visible': {
    outline: '2px solid var(--foreground)',
    outlineOffset: '-4px',
    color: 'var(--foreground)',
  },
  /* A full-screen page has its own back button, so its tabs fold away. */
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { display: 'none' },
})

/* The open page. It rises when it opens; a sheet uncovered by closing the
   one above it was there all along, so it does not. */
export const SHEET = cx(
  'qm-sheet',
  css({
    position: 'relative',
    flex: '1',
    minHeight: '0',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    padding: '4px 20px 0',
    borderRadius: '16px 16px 0 0',
    background: 'var(--steel)',
    boxShadow: 'var(--steel-edge)',
    animation: 'qm-sheet-in 280ms var(--ease-drawer) both',
    '&.is-under': { animation: 'none' },
    /* On a phone the sheet is the screen: no card, and its content keeps
       the deck's width in the middle of a wider one. */
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
      paddingTop: 'max(4px, env(safe-area-inset-top))',
      paddingBottom: 'env(safe-area-inset-bottom)',
      paddingLeft: 'max(12px, env(safe-area-inset-left), calc((100% - 760px) / 2))',
      paddingRight: 'max(12px, env(safe-area-inset-right), calc((100% - 760px) / 2))',
      borderRadius: '0',
      boxShadow: 'none',
    },
    '@media (prefers-reduced-motion: reduce)': { animationName: 'qm-fade' },
    ':root[data-motion="reduce"] &': { animationName: 'qm-fade' },
  }),
)

/* A closed sheet drops away over the page it uncovers. */
export const GHOSTS = cx(
  'qm-ghosts',
  css({
    position: 'absolute',
    inset: '0',
    pointerEvents: 'none',
    '& > .qm-sheet': {
      position: 'absolute',
      animation: 'qm-sheet-out 220ms var(--ease-out) both',
      '@media (prefers-reduced-motion: reduce)': { animationName: 'qm-leave-fade' },
    },
  }),
)

/* Four screws, one in each corner of a section. */
const SCREWS =
  'radial-gradient(circle at 9px 9px, var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at calc(100% - 9px) 9px, var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at 9px calc(100% - 9px), var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at calc(100% - 9px) calc(100% - 9px), var(--screw) 0 2px, transparent 2.6px)'

/* Root: the main menu
   As Factorio draws it: the world fills the screen, and one framed column
   stands in front of it. The world is the Company's server room, which grows
   with its Era and drifts slowly. The column holds the wordmark, the save you
   play on, the one coloured key that plays, and a button for every page. */

export const CONSOLE = cx(
  'qm-console',
  css({
    display: 'flex',
    justifyContent: 'center',
    width: '100%',
    padding: '12px 0 16px',
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { flex: '1', padding: '0' },
  }),
)

/* The surface behind the menu: the device's own molded shell, lit from
   above the column and falling off toward the edges, with a fine grain so
   it reads as a material, not a flat fill. Nothing on it moves. */
export const BACKDROP = css({
  position: 'absolute',
  inset: '0',
  overflow: 'hidden',
  pointerEvents: 'none',
  /* Light is pearl plastic: a bright pool over the column, a faint cool
     sheen from one corner and a warm one from the other, deepening to a
     blue-gray at the edges. */
  background:
    'radial-gradient(ellipse 42% 48% at 50% 44%, oklch(1 0 0 / 0.95), oklch(1 0 0 / 0) 72%), radial-gradient(ellipse 55% 60% at 12% 100%, oklch(0.86 0.06 235 / 0.55), transparent 70%), radial-gradient(ellipse 50% 55% at 92% 0%, oklch(0.93 0.04 60 / 0.5), transparent 70%), radial-gradient(ellipse 110% 85% at 50% 45%, transparent 50%, oklch(0.45 0.03 250 / 0.16)), linear-gradient(180deg, oklch(0.97 0.004 250), oklch(0.92 0.01 245))',
  _dark: {
    background:
      'radial-gradient(ellipse 60% 55% at 50% 40%, oklch(1 0 0 / 0.045), transparent 75%), radial-gradient(ellipse 120% 90% at 50% 45%, transparent 50%, oklch(0 0 0 / 0.35)), linear-gradient(180deg, oklch(0.215 0.005 260), oklch(0.18 0.004 260))',
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: '0',
    backgroundImage:
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
    opacity: '0.05',
    mixBlendMode: 'multiply',
    _dark: { opacity: '0.08', mixBlendMode: 'screen' },
  },
})

/* The framed column. */
export const MENU = cx(
  'qm-menu',
  css({
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: 'min(460px, 100%)',
    padding: '16px',
    borderRadius: 'var(--radius-2xl)',
    background: 'var(--card)',
    boxShadow: 'var(--elev-card)',
    animation: 'qm-rise 420ms var(--ease-out) both',
    '@media (prefers-reduced-motion: reduce)': { animationName: 'qm-fade' },
    ':root[data-motion="reduce"] &': { animationName: 'qm-fade' },
    /* On a phone the column is the screen: no card, and its content keeps
       the card's width in the middle of a wider one. */
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
      width: '100%',
      paddingTop: 'max(14px, env(safe-area-inset-top))',
      paddingBottom: 'max(10px, env(safe-area-inset-bottom))',
      paddingLeft: 'max(16px, env(safe-area-inset-left), calc((100% - 460px) / 2))',
      paddingRight: 'max(16px, env(safe-area-inset-right), calc((100% - 460px) / 2))',
      borderRadius: '0',
      boxShadow: 'none',
      animationName: 'qm-fade',
    },
  }),
)

/* The wordmark, drawn in at the head of the column. Its letters fill the
   top half of the mark and the q's tail and dot hang below, so the top
   padding is a tail's height more than the bottom one: that centers the
   letters, not the box. */
export const BRAND = cx(
  'qm-hero-title',
  css({
    display: 'grid',
    placeItems: 'center',
    margin: '0',
    padding: '42px 0 18px',
    '& .qm-mark': { width: '176px', color: 'var(--foreground)' },
    '& .qm-mark path': {
      strokeDasharray: '1',
      animation: 'qm-draw 520ms var(--ease-out) both',
      animationDelay: 'calc(var(--i) * 45ms)',
    },
  }),
)

/* The save Continue opens, on one line like a save slot. */
export const SLOT = css({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gridTemplateRows: 'auto auto',
  columnGap: '10px',
  alignItems: 'center',
  margin: '0',
  padding: '6px 10px',
  borderRadius: 'var(--radius-xl)',
  background: 'var(--well)',
  boxShadow: 'var(--elev-well)',
  '& .qm-logo': { gridRow: 'span 2' },
  '& .qm-slot-name, & .qm-slot-line': {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  '& .qm-slot-name': {
    fontSize: 'var(--type-14)',
    fontWeight: 'var(--quorum-font-weights-semibold)',
  },
  '& .qm-slot-line': { color: 'var(--muted-foreground)', fontSize: 'var(--type-12)' },
})

/* The one primary button, the width of the column. Its fill, edge and
   press are the game's primary button; only its size is the menu's own. */
export const PLAY = cx(
  'qm-play',
  css({
    '&&': {
      width: '100%',
      height: '46px',
      gap: '10px',
      borderRadius: '12px',
      fontSize: 'var(--type-16)',
      fontWeight: 'var(--quorum-font-weights-semibold)',
    },
    '&& .qm-icon': { width: '14px', height: '14px', fill: 'currentColor' },
  }),
)

/* A group of buttons. The second group sits under a rule. */
export const ENTRIES = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  '& + &': { paddingTop: '10px', borderTop: '1px solid var(--hairline-soft)' },
  /* The Company buttons pair up, so the column stays short; an odd one out
     takes the whole row. */
  '&.is-pairs': {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    '& > :last-child:nth-child(odd)': { gridColumn: '1 / -1' },
    '& .qm-entry': { gap: '8px', fontSize: 'var(--type-13)' },
    '& .qm-entry-key': { display: 'none' },
  },
})

/* A menu button: the game's raised outline button at row height, with its
   glyph, its name, its count and the keycap that jumps to it. The recipe
   gives it its surface, edge, hover, press and focus ring. */
export const ENTRY = cx(
  'qm-entry',
  css({
    '&&': {
      display: 'grid',
      gridTemplateColumns: 'auto minmax(0, 1fr) auto auto',
      justifyContent: 'stretch',
      gap: '10px',
      width: '100%',
      height: '38px',
      paddingInline: '12px 8px',
      textAlign: 'left',
    },
    '& .qm-icon': { color: 'var(--muted-foreground)' },
    '& .qm-entry-name': { overflow: 'hidden', textOverflow: 'ellipsis' },
    '& .qm-entry-count': {
      color: 'var(--muted-foreground)',
      fontFamily: 'var(--mono)',
      fontSize: 'var(--type-12)',
      fontVariantNumeric: 'tabular-nums',
    },
    /* Something new behind this button: an amber lamp before its count. */
    '& .qm-entry-count.is-fresh::before': {
      content: '""',
      display: 'inline-block',
      width: '6px',
      height: '6px',
      marginInlineEnd: '6px',
      borderRadius: '50%',
      background: 'var(--led-amber)',
      boxShadow: '0 0 6px var(--led-amber)',
      verticalAlign: '1px',
    },
    '& .qm-entry-key': {
      '@media (pointer: coarse), (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
        display: 'none',
      },
    },
    '@media (pointer: coarse)': { '&&': { height: '44px' } },
  }),
)

/* A company mark is a node on the canvas: a hairline ring around the glyph,
   no plate. The glyph keeps its hue, pulled toward the ink so it reads on
   light and dark. */
export const LOGO = cx(
  'qm-logo',
  css({
    width: '36px',
    height: '36px',
    flexShrink: '0',
    padding: '7px',
    borderRadius: '50%',
    background: 'transparent',
    boxShadow: 'inset 0 0 0 1px var(--edge-solid)',
    '& path': { stroke: 'color-mix(in oklch, currentColor, var(--foreground) 45%)' },
    '&.is-small': { width: '28px', height: '28px', padding: '5px' },
    '&.is-large': { width: '56px', height: '56px', padding: '12px' },
  }),
)

export const LOGO_SMALL = cx(LOGO, 'is-small')
export const LOGO_LARGE = cx(LOGO, 'is-large')

/* The raise bar and the achievements meter span their column. */
export const FULL = css({ width: '100%' })

export const VITALS = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  margin: '0',
  borderTop: '1px solid var(--hairline)',
  '&.is-file': { flex: '1' },
})

export const VITAL = css({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: '8px',
  padding: '8px 0',
  borderBottom: '1px solid var(--hairline)',
  '&:nth-child(odd)': { paddingRight: '14px' },
  '&:nth-child(even)': { paddingLeft: '14px', borderLeft: '1px solid var(--hairline)' },
  '& dt': { color: 'var(--muted-foreground)', fontSize: 'var(--type-12)' },
  '& dd': {
    margin: '0',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-14)',
    fontWeight: 'var(--quorum-font-weights-medium)',
    fontVariantNumeric: 'tabular-nums',
  },
})

/* Sections and their rows
   On a sheet, as on the board, every choice is a raised card: lit on top,
   with a darker lip below. A row lifts under the mouse, turns
   to the primary fill under the keyboard, and sinks when pressed. */
/* A glass list: each line a row on the screen, the one under the keyboard
   or mouse lit with a signal edge. */
const SCREEN_ROWS = {
  gap: '0',
  padding: '4px 0',
  borderRadius: '12px',
  background: 'var(--glass)',
  boxShadow: 'var(--glass-edge)',
  '& > .qm-line.qm-line': {
    minHeight: '44px',
    borderRadius: '0',
    background: 'transparent',
    boxShadow: 'none',
    color: 'var(--glass-ink)',
    transform: 'none',
    transition: 'background-color 120ms var(--ease-out), box-shadow 120ms var(--ease-out)',
  },
  '& > .qm-line + .qm-line': { borderTop: '1px solid var(--glass-rule)' },
  '& > .qm-line.qm-line :is(.qm-detail, .qm-figure)': { color: 'var(--glass-dim)' },
  '& > .qm-line.qm-line:hover': {
    transform: 'none',
    background: 'color-mix(in oklab, var(--foreground) 4%, transparent)',
    boxShadow: 'none',
  },
  '& > .qm-line.qm-line:focus-visible': {
    transform: 'none',
    background: 'color-mix(in oklab, var(--lcd) 12%, transparent)',
    boxShadow: 'inset 3px 0 0 var(--lcd)',
    color: 'var(--glass-ink)',
  },
  '& > .qm-line.qm-line:focus-visible .qm-label': {
    color: 'var(--lcd)',
    textShadow: 'var(--lcd-glow)',
  },
  '& > .qm-line.qm-line:focus-visible :is(.qm-detail, .qm-figure)': {
    color: 'var(--glass-ink)',
  },
  '& > .qm-line.qm-line:active:not([aria-disabled="true"])': {
    transform: 'none',
    background: 'color-mix(in oklab, var(--lcd) 18%, transparent)',
    boxShadow: 'inset 3px 0 0 var(--lcd)',
  },
  '& > .qm-line.qm-line[aria-disabled="true"]': { boxShadow: 'none' },
  '& > .qm-line.qm-line.is-danger:focus-visible': {
    background: 'color-mix(in oklab, var(--danger) 14%, transparent)',
    boxShadow: 'inset 3px 0 0 var(--danger)',
  },
  '& > .qm-line.qm-line.is-danger:focus-visible .qm-label': {
    color: 'var(--danger)',
    textShadow: 'none',
  },
} as const

/* A section is a plate screwed to the sheet, its name engraved, holding a
   glass screen. */
export const SECTION = cx(
  'qm-section',
  css({
    '--screw': 'color-mix(in oklab, var(--foreground) 22%, transparent)',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '10px 12px 12px',
    borderRadius: '14px',
    background: `${SCREWS}, var(--key)`,
    boxShadow: 'var(--key-edge)',
    '& > .qm-eyebrow': { paddingLeft: '14px', fontSize: 'var(--type-10-5)' },
  }),
)

export const BUS = cx(
  'qm-bus',
  css({
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    margin: '0',
    padding: '0',
    listStyle: 'none',
    '&.is-screen': SCREEN_ROWS,
  }),
)

export const LINE = cx(
  'qm-line',
  css({
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: '28px minmax(0, 1fr) auto',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    minHeight: '44px',
    padding: '6px 14px 6px 10px',
    '@media (max-height: 800px)': { minHeight: '40px', paddingBlock: '4px' },
    border: '0',
    borderRadius: '14px',
    background: 'var(--raise)',
    boxShadow: 'var(--depth)',
    color: 'var(--foreground)',
    font: 'inherit',
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'transform 160ms var(--ease-out), box-shadow 160ms var(--ease-out)',
    '&.is-bare': { gridTemplateColumns: 'minmax(0, 1fr) auto', paddingLeft: '16px' },
    '&:focus-visible': {
      outline: 'none',
      transform: 'translateY(-1px)',
      background: 'var(--focus-face)',
      color: 'var(--focus-ink)',
      boxShadow: 'var(--focus-edge)',
    },
    '&:active:not([aria-disabled="true"])': {
      transform: 'translateY(0) scale(0.99)',
      boxShadow: 'var(--depth-well)',
    },
    '@media (hover: hover) and (pointer: fine)': {
      '&:not([aria-disabled="true"], .is-record):hover:not(:focus-visible)': {
        transform: 'translateY(-1px)',
        boxShadow: 'var(--depth-lifted)',
      },
    },
    '&[aria-disabled="true"]': { cursor: 'default', boxShadow: 'var(--depth-well)' },
    '&[aria-disabled="true"]:not(:focus-visible) .qm-label': { color: 'var(--muted-foreground)' },
    '&.is-danger': { color: 'var(--danger)' },
    '&.is-danger:focus-visible': {
      background: 'var(--danger)',
      color: 'var(--destructive-foreground)',
    },
    '&.is-record': { cursor: 'default' },
    '&:focus-visible :is(.qm-num, .qm-detail, .qm-figure)': {
      color: 'color-mix(in oklab, var(--focus-ink) 72%, transparent)',
    },
    '&:focus-visible .qm-pips > span': {
      background: 'color-mix(in oklab, var(--focus-ink) 30%, transparent)',
    },
    '&:focus-visible .qm-pips > span.is-on': { background: 'var(--focus-ink)' },
    '&:focus-visible[aria-checked="true"] .qm-tick': {
      background: 'var(--focus-ink)',
      color: 'var(--background)',
    },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none', transform: 'none !important' },
    ':root[data-motion="reduce"] &': { transform: 'none !important' },
  }),
)

/* The Sandbox instrument is a radio tuner on a brushed steel plate. The
   themes are stations on a backlit FM band, and a red needle swings to the
   one tuned in. The station's Sandboxes read out on a glass screen below,
   and one key along the foot starts a Free Sandbox. */
export const SANDBOX = css({
  position: 'relative',
  /* One grid column that can shrink to nothing, so the band's width never
     props open the sheet on a phone; the band scrolls instead. */
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '12px',
  padding: '18px 18px 16px',
  borderRadius: '20px',
  background: 'var(--steel)',
  boxShadow: 'var(--steel-edge)',
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { padding: '14px 10px 12px' },
})

/* The band window: dark glass sunk into the plate, with a glare across
   its top half and a warm lamp behind the scale. On a phone it scrolls
   sideways under the glass. */
export const DIAL = css({
  position: 'relative',
  minWidth: '0',
  borderRadius: '14px',
  background:
    'linear-gradient(180deg, oklch(1 0 0 / 0.5), oklch(1 0 0 / 0) 42%), radial-gradient(ellipse 70% 120% at 50% 0%, oklch(0.97 0.03 80 / 0.55), transparent 70%), var(--glass)',
  boxShadow:
    'var(--glass-edge), inset 0 0 0 1px oklch(0.4 0.02 255 / 0.06), inset 0 10px 18px -12px oklch(0.3 0.02 255 / 0.25)',
  overflowX: 'auto',
  scrollbarWidth: 'none',
  _dark: {
    background:
      'linear-gradient(180deg, oklch(1 0 0 / 0.05), oklch(1 0 0 / 0) 42%), radial-gradient(ellipse 70% 120% at 50% 0%, oklch(0.75 0.08 70 / 0.08), transparent 70%), var(--glass)',
  },
  '& .qm-band': {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: 'repeat(var(--n), minmax(80px, 1fr))',
    padding: '28px 8px 12px',
  },
  /* The scale: a hairline rail with a tick every quarter station. */
  '& .qm-band::before': {
    content: '""',
    position: 'absolute',
    top: '12px',
    left: '8px',
    right: '8px',
    height: '9px',
    background:
      'linear-gradient(var(--glass-dim), var(--glass-dim)) 0 100% / 100% 1px no-repeat, repeating-linear-gradient(90deg, var(--glass-dim) 0 1px, transparent 1px calc(100% / var(--n) / 4)) calc(100% / var(--n) / 8) 0 / 100% 5px no-repeat',
    opacity: '0.4',
    pointerEvents: 'none',
  },
  /* The needle: a red hairline from above the scale down past the rail,
     with a round cap. It swings past the station and settles,
     like one on a cord. */
  '& .qm-band::after': {
    content: '""',
    position: 'absolute',
    top: '6px',
    height: '24px',
    left: 'calc(8px + (100% - 16px) * (var(--at) + 0.5) / var(--n) - 1px)',
    width: '2px',
    borderRadius: '1px',
    background:
      'radial-gradient(circle at 50% 2px, oklch(0.63 0.21 28) 0 2px, transparent 2.5px), linear-gradient(oklch(0.63 0.21 28), oklch(0.63 0.21 28 / 0.15))',
    boxShadow: '0 0 10px oklch(0.63 0.21 28 / 0.45)',
    transition: 'left 520ms cubic-bezier(0.34, 1.4, 0.64, 1)',
    pointerEvents: 'none',
    zIndex: '1',
  },
  '@media (prefers-reduced-motion: reduce)': { '& .qm-band::after': { transition: 'none' } },
  ':root[data-motion="reduce"] &': { '& .qm-band::after': { transition: 'none' } },
})

/* A station: its tick on the scale, its name, and a pip per Sandbox, lit
   green once passed and amber for the next one. The tuned station's name
   lights up like the lamp is behind it. */
export const STATION = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '6px',
  minWidth: '0',
  padding: '4px 6px 6px',
  border: '0',
  borderRadius: '8px',
  background: 'transparent',
  color: 'var(--glass-dim)',
  font: 'inherit',
  textAlign: 'center',
  cursor: 'pointer',
  outline: 'none',
  transition: 'color 200ms var(--ease-out)',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: '-18px',
    left: 'calc(50% - 0.5px)',
    width: '1px',
    height: '9px',
    background: 'var(--glass-ink)',
    opacity: '0.55',
  },
  '& .qm-station-name': {
    fontSize: 'var(--type-12)',
    lineHeight: 'var(--quorum-line-heights-dense)',
    lineClamp: '3',
    textWrap: 'balance',
  },
  '& .qm-pips': {
    display: 'flex',
    justifyContent: 'center',
    gap: '3px',
    width: '100%',
    marginTop: 'auto',
    paddingTop: '2px',
  },
  '& .qm-pip': {
    width: '4px',
    height: '4px',
    borderRadius: '50%',
    background: 'color-mix(in oklab, var(--foreground) 14%, transparent)',
  },
  '& .qm-pip.is-done': {
    background: 'var(--lcd-ok)',
    boxShadow: '0 0 4px color-mix(in oklab, var(--lcd-ok) 60%, transparent)',
  },
  '& .qm-pip.is-next': { background: 'var(--led-amber)', boxShadow: '0 0 5px var(--led-amber)' },
  '&:hover': { color: 'var(--glass-ink)' },
  '&[aria-selected="true"]': { color: 'var(--glass-ink)' },
  '&[aria-selected="true"] .qm-station-name': {
    fontWeight: 'var(--quorum-font-weights-medium)',
    textShadow: '0 0 12px oklch(0.63 0.21 28 / 0.35)',
  },
  '&:focus-visible': { background: 'color-mix(in oklab, var(--lcd) 12%, transparent)' },
})

/* The glass screen: the theme's name and count, then one line per Sandbox
   with its number, name, and the whole goal. */
export const SCREEN = css({
  display: 'flex',
  flexDirection: 'column',
  minWidth: '0',
  padding: '6px',
  borderRadius: '12px',
  background: 'var(--glass)',
  boxShadow: 'var(--glass-edge)',
  '& .qm-screen-head': {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: '12px',
    margin: '0',
    padding: '10px 12px 8px',
    color: 'var(--glass-ink)',
    fontSize: 'var(--type-16)',
    fontWeight: 'var(--quorum-font-weights-semibold)',
    animation: 'qm-fade 200ms var(--ease-out) both',
  },
  '& .qm-screen-count': {
    color: 'var(--glass-dim)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-12)',
    fontWeight: 'var(--quorum-font-weights-normal)',
    fontVariantNumeric: 'tabular-nums',
  },
  '& .qm-screen-list': { display: 'flex', flexDirection: 'column', gap: '2px' },
})

export const RUN = css({
  display: 'grid',
  gridTemplateColumns: '26px minmax(0, 1fr) auto',
  gridTemplateRows: 'auto auto',
  columnGap: '10px',
  rowGap: '3px',
  alignItems: 'baseline',
  padding: '10px 12px',
  border: '0',
  borderRadius: '8px',
  background: 'transparent',
  color: 'var(--glass-ink)',
  font: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
  outline: 'none',
  animation: 'qm-fade 220ms var(--ease-out) both',
  animationDelay: 'calc(var(--i, 0) * 30ms)',
  transition: 'background-color 120ms var(--ease-out), box-shadow 120ms var(--ease-out)',
  '& .qm-run-no': {
    gridRow: '1',
    color: 'var(--glass-dim)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-11)',
    fontVariantNumeric: 'tabular-nums',
  },
  '& .qm-run-name': {
    gridColumn: '2',
    fontSize: 'var(--type-14)',
    fontWeight: 'var(--quorum-font-weights-medium)',
  },
  '& .qm-run-goal': {
    gridColumn: '2 / -1',
    color: 'var(--glass-dim)',
    fontSize: 'var(--type-12-5)',
    lineHeight: 'var(--quorum-line-heights-body)',
  },
  '& .qm-run-state': {
    gridColumn: '3',
    gridRow: '1',
    display: 'flex',
    alignItems: 'center',
    alignSelf: 'center',
  },
  '&.is-next .qm-run-state::before': {
    content: '""',
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'var(--led-amber)',
    boxShadow: '0 0 8px var(--led-amber)',
    animation: 'reader-blink 1.6s steps(1, end) infinite',
  },
  '&.is-done .qm-run-name': { color: 'var(--glass-dim)' },
  '@media (hover: hover) and (pointer: fine)': {
    '&:hover': { background: 'color-mix(in oklab, var(--foreground) 5%, transparent)' },
  },
  '&:focus-visible': {
    background: 'color-mix(in oklab, var(--lcd) 12%, transparent)',
    boxShadow: 'inset 3px 0 0 var(--lcd)',
  },
  '&:focus-visible .qm-run-name': { color: 'var(--lcd)', textShadow: 'var(--lcd-glow)' },
  '&:focus-visible .qm-run-goal': { color: 'var(--glass-ink)' },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
    '&.is-next .qm-run-state::before': { animation: 'none' },
  },
})

/* The Free Sandbox key along the plate's foot. */
export const FREE = css({
  '& .qm-line': { background: 'var(--key)', boxShadow: 'var(--key-edge)' },
})

/* A passed line's readout, lit green on the glass. */
export const STAMP = cx(
  'qm-stamp',
  css({
    color: 'var(--lcd-ok)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-10-5)',
    letterSpacing: 'var(--quorum-letter-spacings-stamp)',
    textTransform: 'uppercase',
    textShadow: '0 0 8px oklch(0.78 0.15 155 / 0.6)',
    pointerEvents: 'none',
  }),
)

export const NUM = cx(
  'qm-num',
  css({
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-11)',
    fontVariantNumeric: 'tabular-nums',
  }),
)

export const TEXT = css({ display: 'flex', flexDirection: 'column', gap: '1px', minWidth: '0' })

export const LABEL = cx(
  'qm-label',
  css({
    fontSize: 'var(--type-14-5)',
    fontWeight: 'var(--quorum-font-weights-medium)',
    lineHeight: 'var(--quorum-line-heights-dense)',
  }),
)

export const DETAIL = cx(
  'qm-detail',
  css({
    color: 'var(--muted-foreground)',
    fontSize: 'var(--type-12)',
    lineHeight: 'var(--quorum-line-heights-dense)',
  }),
)

export const FIGURE = cx(
  'qm-figure',
  css({
    display: 'inline-flex',
    alignItems: 'center',
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-12)',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  }),
)

export const NOTE = cx(
  'qm-note',
  css({ margin: '4px 0', color: 'var(--muted-foreground)', fontSize: 'var(--type-13)' }),
)

/* Legacy perks: one pip per level, filled as they are bought. */
export const PIPS = cx(
  'qm-pips',
  css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2px',
    width: '30px',
    '& > span': {
      width: '4px',
      height: '9px',
      borderRadius: '1.5px',
      background: 'color-mix(in oklab, var(--foreground) 12%, transparent)',
      boxShadow: 'inset 0 1px 1px oklch(0 0 0 / 0.2)',
    },
    '& > span.is-on': {
      background: 'var(--lcd-ok)',
      boxShadow: '0 0 5px color-mix(in oklab, var(--lcd-ok) 70%, transparent)',
    },
  }),
)

/* A choice's mark: a ring for one of many, a square for any of many. */
export const TICK = cx(
  'qm-tick',
  css({
    display: 'grid',
    placeItems: 'center',
    width: '16px',
    height: '16px',
    borderRadius: '50%',
    boxShadow: 'inset 0 0 0 1.5px var(--edge-solid)',
    '&.is-checkbox': { borderRadius: '4px' },
    '& .qm-icon': { width: '12px', height: '12px', strokeWidth: '3' },
    '[aria-checked="true"] &': {
      background: 'var(--foreground)',
      boxShadow: 'none',
      color: 'var(--background)',
    },
  }),
)

/* Sub pages */

export const SUB = css({ display: 'flex', flexDirection: 'column', width: '100%' })

export const SUB_HEAD = cx(
  'qm-sub-head',
  css({
    /* The back button, then the page's title, with its figure on the same line. */
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr) auto',
    alignItems: 'center',
    columnGap: '12px',
    padding: '12px 0 8px 2px',
  }),
)

export const SUB_TITLE = css({
  margin: '0',
  overflow: 'hidden',
  fontSize: 'var(--type-26)',
  fontWeight: 'var(--quorum-font-weights-semibold)',
  letterSpacing: 'var(--quorum-letter-spacings-title)',
  lineHeight: 'var(--quorum-line-heights-heading)',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { fontSize: 'var(--type-20)' },
})

export const SUB_FIGURE = css({
  color: 'var(--muted-foreground)',
  fontFamily: 'var(--mono)',
  fontSize: 'var(--type-13)',
  fontVariantNumeric: 'tabular-nums',
})

export const SUB_BODY = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  padding: '2px 2px 14px',
})

/* A plate of labels: an engraved name and count above a grid of spots. */
const PLATE = {
  '--screw': 'color-mix(in oklab, var(--foreground) 22%, transparent)',
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  padding: '16px 14px 10px',
  borderRadius: '14px',
  background: `${SCREWS}, var(--key)`,
  boxShadow: 'var(--key-edge)',
  '& .qm-board-head': {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px',
    margin: '0',
    paddingInline: '10px',
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-10-5)',
    fontWeight: 'var(--quorum-font-weights-medium)',
    letterSpacing: 'var(--quorum-letter-spacings-stamp)',
    textTransform: 'uppercase',
  },
  '& .qm-board-count': { fontVariantNumeric: 'tabular-nums' },
  '& .qm-board-spots': {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 210px), 1fr))',
    gap: '0 8px',
  },
} as const

/* Sandbox: the tuned station's Sandboxes on one plate. */
export const LABEL_PLATE = css({ ...PLATE, animation: 'qm-fade 200ms var(--ease-out) both' })

/* Achievements: a label board screwed to the sheet. Each group is a row with
   its name engraved above it and a rule between rows. */
export const BOARD = css({
  ...PLATE,
  '& .qm-board-row + .qm-board-row': {
    paddingTop: '10px',
    borderTop: '1px solid color-mix(in oklab, var(--foreground) 8%, transparent)',
  },
})

/* One spot on the board. Earned: the name is punched on a strip of label
   tape, stuck on a touch crooked, that straightens and lifts under the
   pointer. Unearned: an empty slot with the name pencilled in. */
export const LABEL_SPOT = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '8px',
  minWidth: '0',
  padding: '12px 8px 14px',
  border: '0',
  borderRadius: '10px',
  background: 'transparent',
  color: 'inherit',
  font: 'inherit',
  textAlign: 'left',
  outline: 'none',
  /* A spot that opens something, such as a Sandbox. */
  '&:is(button)': { cursor: 'pointer' },
  '& .qm-tape': {
    '--tape-color': 'oklch(0.5 0.08 30)',
    '--tape-ink': 'oklch(0.96 0.008 90)',
    '--tape-emboss': '0 -1px 0 oklch(0 0 0 / 0.25), 0 1px 0 oklch(1 0 0 / 0.16)',
    maxWidth: '100%',
    padding: '6px 10px 5px',
    borderRadius: '3px',
    background:
      'linear-gradient(180deg, oklch(1 0 0 / 0.14), transparent 40%, oklch(0 0 0 / 0.08)), repeating-linear-gradient(180deg, oklch(1 0 0 / 0.04) 0 1px, transparent 1px 3px), var(--tape-color)',
    boxShadow:
      'inset 0 0 0 0.5px oklch(0 0 0 / 0.18), 0 1px 1px oklch(0 0 0 / 0.14), 0 2px 4px -2px oklch(0 0 0 / 0.2)',
    color: 'var(--tape-ink)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-11-5)',
    fontWeight: 'var(--quorum-font-weights-semibold)',
    letterSpacing: '0.08em',
    lineHeight: '1.2',
    whiteSpace: 'nowrap',
    textShadow: 'var(--tape-emboss)',
    textTransform: 'uppercase',
    transform: 'rotate(calc(var(--tilt) * 0.25deg))',
    transition: 'transform 220ms var(--ease-out), box-shadow 220ms var(--ease-out)',
  },
  '& .qm-tape.is-tape-1': { '--tape-color': 'oklch(0.48 0.07 250)' },
  '& .qm-tape.is-tape-2': { '--tape-color': 'oklch(0.33 0.008 260)' },
  '& .qm-tape.is-tape-3': { '--tape-color': 'oklch(0.5 0.06 165)' },
  '& .qm-tape.is-tape-4': {
    '--tape-color': 'oklch(0.82 0.07 85)',
    '--tape-ink': 'oklch(0.3 0.02 85)',
    '--tape-emboss': '0 1px 0 oklch(1 0 0 / 0.4), 0 -1px 0 oklch(0 0 0 / 0.08)',
  },
  '.dark &': {
    '& .qm-tape': { filter: 'brightness(0.92)' },
    '& .qm-tape.is-tape-2': { '--tape-color': 'oklch(0.22 0.006 260)' },
    '&.is-done .qm-tape': {
      boxShadow:
        'inset 0 0 0 0.5px oklch(1 0 0 / 0.1), 0 1px 1px oklch(0 0 0 / 0.4), 0 2px 4px -2px oklch(0 0 0 / 0.5)',
    },
  },
  /* New since the last look: an amber tab clipped to the tape's end. */
  '& .qm-tape-new': {
    display: 'inline-block',
    marginInlineStart: '8px',
    padding: '1px 5px',
    borderRadius: '2px',
    background: 'var(--led-amber)',
    boxShadow: '0 0 8px color-mix(in oklab, var(--led-amber) 55%, transparent)',
    color: 'oklch(0.25 0.03 65)',
    fontSize: 'var(--type-10)',
    letterSpacing: '0.1em',
    textShadow: 'none',
    verticalAlign: '1px',
  },
  /* A counted goal: a segment per step, or a filled track, with the count. */
  '& .qm-tally': {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    width: '100%',
    paddingInline: '2px',
  },
  '& .qm-tally-track': {
    position: 'relative',
    flex: '1',
    height: '4px',
    overflow: 'hidden',
    borderRadius: '2px',
    background: 'color-mix(in oklab, var(--foreground) 10%, transparent)',
    boxShadow: 'inset 0 1px 1px oklch(0 0 0 / 0.12)',
  },
  '& .qm-tally:not(.is-steps) .qm-tally-track::after': {
    content: '""',
    position: 'absolute',
    inset: '0 auto 0 0',
    width: 'calc(var(--fill) * 100%)',
    borderRadius: 'inherit',
    background: 'var(--led-amber)',
  },
  '& .qm-tally.is-steps .qm-tally-track': {
    display: 'flex',
    gap: '3px',
    overflow: 'visible',
    background: 'none',
    boxShadow: 'none',
  },
  '& .qm-tally.is-steps .qm-tally-track > span': {
    flex: '1',
    borderRadius: '2px',
    background: 'color-mix(in oklab, var(--foreground) 10%, transparent)',
    boxShadow: 'inset 0 1px 1px oklch(0 0 0 / 0.12)',
  },
  '& .qm-tally.is-steps .qm-tally-track > span.is-on': {
    background: 'var(--led-amber)',
    boxShadow: 'none',
  },
  '& .qm-tally-count': {
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-11)',
    fontVariantNumeric: 'tabular-nums',
  },
  '& .qm-tape-why': {
    paddingInline: '2px',
    color: 'var(--muted-foreground)',
    fontSize: 'var(--type-12)',
    lineHeight: 'var(--quorum-line-heights-dense)',
  },
  '&.is-locked .qm-tape': {
    background: 'transparent',
    boxShadow: 'none',
    outline: '1.5px dashed color-mix(in oklab, var(--foreground) 20%, transparent)',
    outlineOffset: '-1.5px',
    color: 'color-mix(in oklab, var(--muted-foreground) 80%, transparent)',
    fontWeight: 'var(--quorum-font-weights-medium)',
    textShadow: 'none',
    transform: 'none',
  },
  '&.is-locked .qm-tape-why': {
    color: 'color-mix(in oklab, var(--muted-foreground) 75%, transparent)',
  },
  /* The next one to play: its slot inked in, with the amber tab. */
  '&.is-next .qm-tape': {
    color: 'var(--foreground)',
    outlineColor: 'color-mix(in oklab, var(--led-amber) 70%, transparent)',
  },
  '&.is-next .qm-tape-why': { color: 'var(--muted-foreground)' },
  '@media (hover: hover) and (pointer: fine)': {
    '&:is(button):hover': { background: 'color-mix(in oklab, var(--foreground) 4%, transparent)' },
    '&:is(button).is-locked:hover .qm-tape': {
      color: 'var(--foreground)',
      outlineColor: 'color-mix(in oklab, var(--foreground) 40%, transparent)',
    },
    '&.is-done:hover .qm-tape': {
      transform: 'translateY(-2px) rotate(0deg)',
      boxShadow:
        'inset 0 0 0 0.5px oklch(0 0 0 / 0.18), 0 2px 2px oklch(0 0 0 / 0.12), 0 8px 12px -6px oklch(0 0 0 / 0.28)',
    },
  },
  '&:focus-visible': {
    background: 'color-mix(in oklab, var(--foreground) 5%, transparent)',
    boxShadow: 'inset 0 0 0 2px var(--lcd)',
  },
  '&.is-done:focus-visible .qm-tape': { transform: 'translateY(-2px) rotate(0deg)' },
  '@media (prefers-reduced-motion: reduce)': {
    '& .qm-tape': { transition: 'none' },
  },
  ':root[data-motion="reduce"] &': {
    '& .qm-tape': { transition: 'none' },
  },
})

/* Tiles */

/* A grid of raised cards, as many to a row as fit. Logos stay a swatch grid:
   each choice is its mark and its name, with no card around it. */
export const GRID = cx(
  'qm-grid',
  css({
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
    gap: '8px',
    '&:has(.qm-logo)': {
      gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))',
      gap: '4px',
    },
    '&:has(.qm-logo) > .qm-tile': {
      alignItems: 'center',
      gap: '8px',
      minHeight: '0',
      padding: '6px 4px',
      borderRadius: 'var(--radius-md)',
      background: 'transparent',
      boxShadow: 'none',
      textAlign: 'center',
      transform: 'none',
    },
    '&:has(.qm-logo) > .qm-tile .qm-tile-head': {
      flexDirection: 'column',
      alignItems: 'center',
      gap: '8px',
    },
    /* The chosen mark carries the state, so the tick has no job here. */
    '&:has(.qm-logo) > .qm-tile .qm-tile-state': { display: 'none' },
    '&:has(.qm-logo) .qm-logo': {
      width: '40px',
      height: '40px',
      padding: '9px',
      background: 'var(--raise)',
      boxShadow: 'var(--depth)',
    },
    '&:has(.qm-logo) > .qm-tile .qm-tile-name': {
      color: 'var(--muted-foreground)',
      fontSize: 'var(--type-12)',
    },
    /* Chosen: the mark sits pressed in, with a signal dot of light around it. */
    '&:has(.qm-logo) > .qm-tile.is-on .qm-logo': {
      background: 'var(--sunk)',
      boxShadow: 'var(--depth-well), 0 0 0 3px color-mix(in oklab, var(--signal) 55%, transparent)',
    },
    '&:has(.qm-logo) > .qm-tile.is-on .qm-tile-name': {
      color: 'var(--foreground)',
      fontWeight: 'var(--quorum-font-weights-semibold)',
    },
    '&:has(.qm-logo) > .qm-tile:focus-visible': {
      outline: 'none',
      background: 'transparent',
      boxShadow: 'none',
      color: 'var(--foreground)',
    },
    '&:has(.qm-logo) > .qm-tile:focus-visible .qm-logo': {
      background: 'var(--focus-face)',
      boxShadow: 'var(--focus-edge)',
    },
    '&:has(.qm-logo) > .qm-tile:focus-visible .qm-tile-name': { color: 'var(--foreground)' },
    '@media (hover: hover) and (pointer: fine)': {
      '&.is-screen > .qm-tile:hover:not(:focus-visible)': {
        transform: 'none',
        background: 'color-mix(in oklab, var(--lcd) 7%, transparent)',
        boxShadow: 'inset 2px 0 0 color-mix(in oklab, var(--lcd) 60%, transparent)',
      },
      '&:has(.qm-logo) > .qm-tile:hover:not(.is-on, :focus-visible) .qm-logo': {
        boxShadow: 'var(--depth-lifted)',
      },
      '&:has(.qm-logo) > .qm-tile:hover:not(:focus-visible)': {
        background: 'transparent',
        boxShadow: 'none',
        transform: 'none',
      },
      '&:has(.qm-logo) > .qm-tile:hover .qm-tile-name': { color: 'var(--foreground)' },
    },
  }),
)

export const TILE = cx(
  'qm-tile',
  css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    minHeight: '44px',
    padding: '10px 12px',
    border: '0',
    borderRadius: '14px',
    background: 'var(--raise)',
    boxShadow: 'var(--depth)',
    color: 'var(--foreground)',
    font: 'inherit',
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'transform 160ms var(--ease-out), box-shadow 160ms var(--ease-out)',
    '&.is-done .qm-tile-state': { color: 'var(--ok)' },
    /* Locked or chosen: pressed into the sheet. */
    '&.is-locked': { background: 'var(--sunk)', boxShadow: 'var(--depth-well)' },
    '&.is-locked .qm-tile-name': { color: 'var(--muted-foreground)' },
    '&.is-on': { background: 'var(--sunk)', boxShadow: 'var(--depth-well)' },
    '&.is-badge': { cursor: 'default' },
    '@media (hover: hover) and (pointer: fine)': {
      '&:not(.is-badge, .is-locked, .is-on, [aria-disabled="true"]):hover:not(:focus-visible)': {
        transform: 'translateY(-1px)',
        boxShadow: 'var(--depth-lifted)',
      },
    },
    '&:focus-visible': {
      outline: 'none',
      transform: 'translateY(-1px)',
      background: 'var(--focus-face)',
      boxShadow: 'var(--focus-edge)',
      color: 'var(--focus-ink)',
    },
    '&:focus-visible :is(.qm-tile-detail, .qm-tile-figure, .qm-tile-state)': {
      color: 'color-mix(in oklab, var(--focus-ink) 80%, transparent)',
    },
    '&:focus-visible .qm-tile-name': { color: 'var(--focus-ink)' },
    '&:focus-visible[aria-checked="true"] .qm-tick': {
      background: 'var(--focus-ink)',
      color: 'var(--background)',
    },
    '&:active:not(.is-badge, [aria-disabled="true"])': {
      transform: 'translateY(0) scale(0.99)',
      boxShadow: 'var(--depth-well)',
    },
    '&[aria-disabled="true"]': { cursor: 'default' },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none', transform: 'none !important' },
    ':root[data-motion="reduce"] &': { transform: 'none !important' },
  }),
)

export const TILE_HEAD = cx(
  'qm-tile-head',
  css({ display: 'flex', alignItems: 'center', gap: '8px' }),
)

export const TILE_NAME = cx(
  'qm-tile-name',
  css({
    flex: '1',
    minWidth: '0',
    fontSize: 'var(--type-13-5)',
    fontWeight: 'var(--quorum-font-weights-medium)',
    lineHeight: 'var(--quorum-line-heights-dense)',
  }),
)

export const TILE_STATE = cx(
  'qm-tile-state',
  css({ display: 'inline-flex', color: 'var(--muted-foreground)' }),
)

export const TILE_DETAIL = cx(
  'qm-tile-detail',
  css({
    color: 'var(--muted-foreground)',
    fontSize: 'var(--type-12)',
    lineHeight: 'var(--quorum-line-heights-dense)',
  }),
)

export const TILE_FIGURE = cx(
  'qm-tile-figure',
  css({
    marginTop: 'auto',
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-11-5)',
    fontVariantNumeric: 'tabular-nums',
  }),
)

/* Founding form: three keys on the chassis
   A closed step is a key on the sheet's chassis; the open step stands out as
   a larger module holding its fields. Each step carries an LED: dark ahead,
   signal blue where you are, green once done. */

export const PHASES = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  margin: '0',
  padding: '0',
  listStyle: 'none',
})

export const PHASE = css({
  position: 'relative',
  borderRadius: '16px',
  '&.is-open': {
    padding: '10px 12px 12px',
    background: 'var(--raise)',
    boxShadow: 'var(--depth)',
  },
  '&.is-open .qm-phase-head': { cursor: 'default' },
  '&.is-done .qm-phase-node': {
    background: 'var(--lcd-ok)',
    boxShadow: '0 0 8px color-mix(in oklab, var(--lcd-ok) 60%, transparent)',
    color: 'var(--background)',
  },
  '&.is-open .qm-phase-node': {
    background: 'var(--lcd)',
    boxShadow: 'var(--lcd-glow)',
    color: 'var(--background)',
  },
  '&.is-open .qm-phase-label': { color: 'var(--foreground)' },
})

export const PHASE_HEAD = cx(
  'qm-phase-head',
  css({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    minHeight: '28px',
    padding: '0',
    border: '0',
    background: 'transparent',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'left',
    /* A closed step is a key. */
    '&:is(button)': {
      minHeight: '42px',
      padding: '0 12px 2px',
      borderRadius: '14px',
      background: 'var(--key)',
      boxShadow: 'var(--key-edge)',
      cursor: 'pointer',
      transition: 'transform 90ms var(--ease-out)',
    },
    '&:is(button):active': { transform: 'translateY(1px)' },
    '&:is(button):focus-visible': {
      outline: 'none',
      boxShadow:
        'var(--key-edge), 0 0 0 2px var(--lcd), 0 0 16px color-mix(in oklab, var(--lcd) 35%, transparent)',
    },
  }),
)

export const PHASE_NODE = cx(
  'qm-phase-node',
  css({
    display: 'grid',
    flex: '0 0 auto',
    placeItems: 'center',
    width: '22px',
    height: '22px',
    borderRadius: '50%',
    background: 'var(--glass)',
    boxShadow: 'var(--glass-edge)',
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-11)',
    fontVariantNumeric: 'tabular-nums',
    transition: 'background-color 160ms var(--ease-out), box-shadow 160ms var(--ease-out)',
    '& .qm-icon': { width: '12px', height: '12px', strokeWidth: '3' },
  }),
)

export const PHASE_LABEL = cx(
  'qm-phase-label',
  css({
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-11)',
    letterSpacing: 'var(--quorum-letter-spacings-stamp)',
    textTransform: 'uppercase',
  }),
)

/* What the step holds, on the key: the value, not a second label. */
export const PHASE_VALUE = css({
  flex: '1',
  minWidth: '0',
  textAlign: 'right',
  overflow: 'hidden',
  color: 'var(--foreground)',
  fontSize: 'var(--type-13-5)',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const PHASE_GO = css({
  display: 'inline-flex',
  flex: '0 0 auto',
  marginLeft: 'auto',
  color: 'var(--muted-foreground)',
  '& .qm-icon': { width: '14px', height: '14px' },
})

/* The open step's fields. Its choices sit as keys in a well. */
export const PHASE_BODY = cx(
  'qm-phase-body',
  css({
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginTop: '10px',
    '& > .qm-grid': {
      padding: '6px',
      borderRadius: '14px',
      background: 'var(--glass)',
      boxShadow: 'var(--glass-edge)',
      gap: '6px',
    },
    '& > .qm-grid > .qm-tile': { borderRadius: '10px' },
    '&[data-enter="branch"] > *': { animation: 'qm-branch 280ms var(--ease-out) 60ms both' },
    '@media (prefers-reduced-motion: reduce)': {
      '&[data-enter="branch"] > *': { animationName: 'qm-fade' },
    },
  }),
)

export const FIELD = css({ display: 'flex', flexDirection: 'column', gap: '4px' })

/* The founding strip: the company as it stands, and the key that goes on. */
export const FOOT = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  margin: '8px 0 12px',
  padding: '8px 8px 8px 12px',
  borderRadius: '18px',
  background: 'var(--raise)',
  boxShadow: 'var(--depth)',
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
})

export const PREVIEW = css({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  minWidth: '0',
  '& .qm-label': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
})

export const FOOT_ACTIONS = css({
  display: 'flex',
  gap: '8px',
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
    flexDirection: 'column-reverse',
    '& .qm-cta': { width: '100%' },
  },
})

export const FILE = css({
  display: 'flex',
  alignItems: 'center',
  gap: '18px',
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
})

/* Settings */

/* Settings is one device, on the title screen and in a game: a rack of
   module plates that swings open, then powers on. */
export const PANEL = cx(
  'qm-panel',
  css({
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
    alignItems: 'start',
    gap: '8px',
    transformOrigin: '50% 0',
    animation: 'qm-lid 380ms var(--ease-drawer) both',
    '@media (prefers-reduced-motion: reduce)': { animationName: 'qm-fade' },
    ':root[data-motion="reduce"] &': { animationName: 'qm-fade' },
  }),
)

/* A module plate, screwed to the rack at its corners, its name engraved.
   Each setting is a row on it: its name to read, its control to press. */
export const MODULE = css({
  '--screw': 'color-mix(in oklab, var(--foreground) 22%, transparent)',
  position: 'relative',
  padding: '8px 6px 6px',
  borderRadius: '14px',
  background:
    'radial-gradient(circle at 9px 9px, var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at calc(100% - 9px) 9px, var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at 9px calc(100% - 9px), var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at calc(100% - 9px) calc(100% - 9px), var(--screw) 0 2px, transparent 2.6px), var(--key)',
  boxShadow: 'var(--key-edge)',
  color: 'var(--foreground)',
  '&.is-wide': { gridColumn: '1 / -1' },
  '& .qm-module-name': {
    margin: '0 0 2px',
    paddingInline: '18px',
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-10-5)',
    fontWeight: 'var(--quorum-font-weights-medium)',
    letterSpacing: 'var(--quorum-letter-spacings-stamp)',
    textTransform: 'uppercase',
  },
  '& .qm-setting': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    width: '100%',
    minHeight: '52px',
    padding: '8px 12px',
    border: '0',
    background: 'transparent',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'left',
  },
  '& .qm-setting + .qm-setting': {
    boxShadow: 'inset 0 1px 0 var(--hairline-soft)',
  },
  '& .qm-setting.is-block': { flexDirection: 'column', alignItems: 'stretch' },
  '& .qm-setting-text': {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    minWidth: '0',
  },
  '& .qm-setting-label': {
    fontSize: 'var(--type-14)',
    fontWeight: 'var(--quorum-font-weights-medium)',
    lineHeight: 'var(--quorum-line-heights-dense)',
    cursor: 'default',
  },
  '& .qm-setting-control': {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexShrink: '0',
  },
  '& .qm-readout': {
    minWidth: '40px',
    padding: '2px 6px',
    borderRadius: '4px',
    background: 'var(--glass)',
    boxShadow: 'var(--glass-edge)',
    color: 'var(--lcd)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-12)',
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'center',
    ...POWER,
  },
})

/* A level is a knob: the knurled cap turns through 270°, and a lit ring
   shows how far. Drag up or down, scroll, or press left and right. */
export const KNOB = css({
  position: 'relative',
  width: '44px',
  height: '44px',
  borderRadius: '50%',
  cursor: 'ns-resize',
  outline: 'none',
  touchAction: 'none',
  userSelect: 'none',
  '& .qm-knob-ring': {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    fill: 'none',
    strokeWidth: '4.5',
    strokeLinecap: 'round',
    overflow: 'visible',
  },
  '& .qm-knob-track': { stroke: 'color-mix(in oklab, var(--foreground) 12%, transparent)' },
  '& .qm-knob-level': {
    stroke: 'var(--lcd)',
    filter: 'drop-shadow(0 0 3px color-mix(in oklab, var(--lcd) 55%, transparent))',
    transition: 'stroke-dasharray 120ms var(--ease-out)',
    ...POWER,
  },
  '& .qm-knob-cap': {
    position: 'absolute',
    inset: '7px',
    borderRadius: '50%',
    background:
      'repeating-conic-gradient(color-mix(in oklab, var(--foreground) 6%, transparent) 0 4deg, transparent 4deg 10deg), var(--key)',
    boxShadow: 'var(--key-edge)',
    transform: 'rotate(var(--turn))',
    transition: 'transform 120ms var(--ease-out), box-shadow 120ms var(--ease-out)',
  },
  /* The pointer line milled into the cap. */
  '& .qm-knob-cap::after': {
    content: '""',
    position: 'absolute',
    top: '3px',
    left: 'calc(50% - 1.25px)',
    width: '2.5px',
    height: '8px',
    borderRadius: '2px',
    background: 'var(--foreground)',
    opacity: '0.7',
  },
  '&:focus-visible .qm-knob-cap': { boxShadow: `var(--key-edge), ${RIM}` },
  '&[aria-disabled="true"]': { cursor: 'default' },
  '&[aria-disabled="true"] .qm-knob-level': { stroke: 'var(--muted-foreground)', filter: 'none' },
  '&[aria-disabled="true"] .qm-knob-cap': { opacity: '0.6' },
  '@media (prefers-reduced-motion: reduce)': {
    '& :is(.qm-knob-cap, .qm-knob-level)': { transition: 'none' },
  },
})

/* An on/off setting is a rocker, like a light switch on its side: a paddle
   in a shallow frame that tips toward the half pressed in. The right half
   pressed is on, and the slot in it lights. */
export const ROCKER = css({
  display: 'block',
  flexShrink: '0',
  width: '54px',
  height: '32px',
  padding: '3px',
  border: '0',
  borderRadius: '10px',
  background: 'var(--glass)',
  boxShadow: 'var(--glass-edge)',
  cursor: 'pointer',
  outline: 'none',
  perspective: '120px',
  '& .qm-rocker-paddle': {
    position: 'relative',
    display: 'block',
    width: '100%',
    height: '100%',
    borderRadius: '7px',
    /* Off: the left half is in, so the right catches the light. */
    background:
      'linear-gradient(90deg, color-mix(in oklab, var(--foreground) 9%, transparent) 0 48%, color-mix(in oklab, var(--foreground) 0%, transparent) 52% 100%), var(--key)',
    boxShadow: 'var(--key-edge)',
    transform: 'rotateY(14deg)',
    transformOrigin: '50% 50%',
    transition:
      'transform 120ms var(--ease-out), background 120ms var(--ease-out), box-shadow 120ms var(--ease-out)',
  },
  '&[aria-checked="true"] .qm-rocker-paddle': {
    background:
      'linear-gradient(90deg, color-mix(in oklab, var(--foreground) 0%, transparent) 0 48%, color-mix(in oklab, var(--foreground) 9%, transparent) 52% 100%), var(--key)',
    transform: 'rotateY(-14deg)',
  },
  '& .qm-rocker-led': {
    position: 'absolute',
    top: 'calc(50% - 6px)',
    right: '9px',
    width: '3px',
    height: '12px',
    borderRadius: '2px',
    background: 'color-mix(in oklab, var(--foreground) 16%, transparent)',
    boxShadow: 'inset 0 1px 1px oklch(0 0 0 / 0.25)',
    transition: 'background-color 120ms var(--ease-out), box-shadow 120ms var(--ease-out)',
  },
  '&[aria-checked="true"] .qm-rocker-led': {
    background: 'var(--lcd)',
    boxShadow: 'var(--lcd-glow), 0 0 6px var(--lcd)',
    ...POWER,
  },
  '&:focus-visible': { boxShadow: `var(--glass-edge), ${RIM}` },
  '@media (prefers-reduced-motion: reduce)': { '& .qm-rocker-paddle': { transition: 'none' } },
})

/* The language is a bank of interlocking preset keys in a well: one stays
   down, and pressing another releases it. */
export const PRESETS = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '4px',
  width: '100%',
  padding: '4px',
  borderRadius: '10px',
  background: 'var(--glass)',
  boxShadow: 'var(--glass-edge)',
  '& > button': {
    display: 'flex',
    flex: '1 1 auto',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '7px',
    height: '34px',
    paddingInline: '10px',
    border: '0',
    borderRadius: '7px',
    background: 'var(--key)',
    boxShadow: 'var(--key-edge)',
    color: 'var(--muted-foreground)',
    font: 'inherit',
    fontSize: 'var(--type-13)',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    outline: 'none',
    transition: 'transform 90ms var(--ease-out), box-shadow 120ms var(--ease-out)',
  },
  '& .qm-preset-led': {
    width: '5px',
    height: '5px',
    flexShrink: '0',
    borderRadius: '50%',
    background: 'color-mix(in oklab, var(--foreground) 16%, transparent)',
  },
  /* The chosen key stays up and lights from inside, like a backlit cap:
     a tint of the display's colour, its LED and its name lit. */
  '& > button[aria-checked="true"]': {
    background:
      'linear-gradient(180deg, color-mix(in oklab, var(--lcd) 14%, transparent), color-mix(in oklab, var(--lcd) 6%, transparent)), var(--key)',
    boxShadow: 'var(--key-edge), inset 0 0 0 1px color-mix(in oklab, var(--lcd) 45%, transparent)',
    color: 'var(--foreground)',
    fontWeight: 'var(--quorum-font-weights-medium)',
  },
  '& > button[aria-checked="true"] .qm-preset-led': {
    background: 'var(--lcd)',
    boxShadow: 'var(--lcd-glow), 0 0 5px var(--lcd)',
    ...POWER,
  },
  '& > button:hover': { color: 'var(--foreground)' },
  '& > button:active': {
    transform: 'translateY(1px)',
    background: 'var(--key-pressed)',
    boxShadow: 'var(--key-pressed-edge)',
  },
  '& > button:focus-visible': { boxShadow: `var(--key-edge), ${RIM}` },
})

/* Save is a bank of tall transport keys in one well, like a tape deck's:
   each key carries its glyph and prints its name on its own face. */
export const BANK = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(112px, 1fr))',
  gap: '4px',
  margin: '4px 6px 6px',
  padding: '5px',
  borderRadius: '12px',
  background: 'var(--glass)',
  boxShadow: 'var(--glass-edge)',
  '& > button': {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '14px',
    minHeight: '84px',
    padding: '10px 12px 9px',
    border: '0',
    borderRadius: '8px',
    background: 'var(--key)',
    boxShadow: 'var(--key-edge)',
    color: 'var(--foreground)',
    font: 'inherit',
    fontSize: 'var(--type-13)',
    lineHeight: 'var(--quorum-line-heights-dense)',
    textAlign: 'left',
    cursor: 'pointer',
    outline: 'none',
    transition: 'transform 90ms var(--ease-out), box-shadow 120ms var(--ease-out)',
  },
  '& .qm-bank-glyph': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    color: 'var(--muted-foreground)',
  },
  /* A dim indicator in the key's corner that flashes when it is pressed. */
  '& .qm-bank-led': {
    width: '5px',
    height: '5px',
    borderRadius: '50%',
    background: 'color-mix(in oklab, var(--foreground) 16%, transparent)',
    transition: 'background-color 200ms var(--ease-out), box-shadow 200ms var(--ease-out)',
  },
  '& > button:hover .qm-bank-glyph': { color: 'var(--foreground)' },
  '& > button:active': {
    transform: 'translateY(2px)',
    background: 'var(--key-pressed)',
    boxShadow: 'var(--key-pressed-edge)',
  },
  '& > button:active .qm-bank-led': {
    background: 'var(--lcd)',
    boxShadow: 'var(--lcd-glow), 0 0 5px var(--lcd)',
    transitionDuration: '0ms',
  },
  '& > button:focus-visible': { boxShadow: `var(--key-edge), ${RIM}` },
  '@media (prefers-reduced-motion: reduce)': { '& > button': { transition: 'none' } },
})

/* A one-shot action is a row that ends in a function key: pressing
   anywhere on the row presses the key. */
export const FKEY = css({
  '&&': { cursor: 'pointer', outline: 'none' },
  '& .qm-setting-label': { cursor: 'pointer' },
  '& .qm-fkey-cap': {
    display: 'grid',
    placeItems: 'center',
    flexShrink: '0',
    width: '44px',
    height: '32px',
    borderRadius: '8px',
    background: 'var(--key)',
    boxShadow: 'var(--key-edge)',
    color: 'var(--muted-foreground)',
    transition:
      'transform 90ms var(--ease-out), box-shadow 120ms var(--ease-out), color 120ms var(--ease-out)',
  },
  '&:hover .qm-fkey-cap': { color: 'var(--foreground)' },
  '&:active .qm-fkey-cap': {
    transform: 'translateY(1px)',
    background: 'var(--key-pressed)',
    boxShadow: 'var(--key-pressed-edge)',
  },
  '&:focus-visible .qm-fkey-cap': {
    boxShadow: `var(--key-edge), ${RIM}`,
    color: 'var(--foreground)',
  },
  '&:disabled': { cursor: 'default' },
})

/* Connecting */

export const CONNECT = cx(
  'qm-connect',
  css({
    position: 'absolute',
    inset: '0',
    zIndex: '5',
    display: 'grid',
    placeItems: 'center',
    background: 'color-mix(in oklab, var(--canvas) 80%, transparent)',
    animation: 'qm-fade 160ms var(--ease-out) both',
  }),
)

export const CONNECT_CARD = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  width: 'min(360px, calc(100vw - 32px))',
  padding: '16px 18px',
  borderRadius: 'var(--radius-xl)',
  background: 'var(--card)',
  boxShadow: 'var(--elev-float)',
  fontFamily: 'var(--mono)',
})

export const CONNECT_HOST = css({
  fontSize: 'var(--type-13)',
  fontWeight: 'var(--quorum-font-weights-medium)',
})

export const CONNECT_LINE = css({
  height: '2px',
  marginTop: '6px',
  overflow: 'hidden',
  borderRadius: '1px',
  background: 'var(--hairline)',
  '&::after': {
    content: '""',
    display: 'block',
    height: '100%',
    background: 'var(--signal)',
    transformOrigin: 'left',
    animation: 'qm-fill 1100ms linear both',
  },
})

export const CONNECT_OK = css({
  color: 'var(--ok)',
  fontSize: 'var(--type-12)',
  animation: 'qm-fade 120ms 1050ms both',
})

/* Clock-in splash */

/* A wall badge reader. The badge hangs out of the slot; on a click it slides
   in, the LED turns green, the screen says so, and the reader steps back for
   the menu. The plastic and the screen pressed into it follow the theme. */
export const SPLASH = css({
  position: 'absolute',
  inset: '0',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  padding: '24px',
})

export const READER = css({
  '--reader-shell': 'linear-gradient(170deg, oklch(0.985 0.001 260), oklch(0.9 0.003 260) 60%)',
  '--reader-shell-edge':
    'inset 0 1px 0 oklch(1 0 0 / 0.9), inset 0 -3px 0 oklch(0 0 0 / 0.08), 0 0 0 1px oklch(0 0 0 / 0.1), 0 40px 70px -24px oklch(0.3 0.01 260 / 0.35)',
  '--reader-screw':
    'radial-gradient(circle at 35% 30%, oklch(0.95 0.002 260), oklch(0.7 0.004 260))',
  '--reader-slot-lip': '0 1px 0 oklch(1 0 0 / 0.9), 0 -1px 0 oklch(0 0 0 / 0.12)',
  '--reader-card':
    'radial-gradient(ellipse 120% 70% at 50% 0%, oklch(0.8 0.12 225 / 0.12), transparent 70%), linear-gradient(170deg, oklch(0.995 0 0), oklch(0.93 0.003 260))',
  '--reader-card-edge':
    'inset 1px 0 0 oklch(1 0 0 / 0.9), inset -1px 0 0 oklch(0 0 0 / 0.06), inset 0 -2px 0 oklch(0 0 0 / 0.08), 0 14px 22px -8px oklch(0.3 0.01 260 / 0.35)',
  '--reader-card-ink': 'oklch(0.3 0.006 260)',
  '--reader-card-name': 'oklch(0.52 0.008 260)',
  '--reader-glass': 'linear-gradient(180deg, oklch(0.9 0.005 255), oklch(0.93 0.004 255))',
  '--reader-glass-edge':
    'inset 0 2px 6px oklch(0.4 0.02 255 / 0.2), inset 0 0 0 1px oklch(0.4 0.02 255 / 0.06), 0 1px 0 oklch(1 0 0)',
  '--reader-ink': 'oklch(0.52 0.14 238)',
  '--reader-glow': '0 0 10px oklch(0.7 0.14 238 / 0.3)',
  '--reader-ok': 'oklch(0.52 0.14 155)',
  '--reader-ok-glow': '0 0 10px oklch(0.6 0.14 155 / 0.3)',
  position: 'relative',
  width: '240px',
  height: '440px',
  animation: 'reader-in 500ms var(--ease-out) both',
  '.dark &': {
    '--reader-shell': 'linear-gradient(170deg, oklch(0.3 0.006 260), oklch(0.19 0.004 260) 60%)',
    '--reader-shell-edge':
      'inset 0 1px 0 oklch(1 0 0 / 0.14), inset 0 -3px 0 oklch(0 0 0 / 0.45), 0 0 0 1px oklch(0 0 0 / 0.6), 0 40px 70px -24px oklch(0 0 0 / 0.9)',
    '--reader-screw':
      'radial-gradient(circle at 35% 30%, oklch(0.5 0.004 260), oklch(0.22 0.004 260))',
    '--reader-slot-lip': '0 1px 0 oklch(1 0 0 / 0.12), 0 -1px 0 oklch(0 0 0 / 0.5)',
    '--reader-card':
      'radial-gradient(ellipse 120% 70% at 50% 0%, oklch(0.8 0.12 225 / 0.1), transparent 70%), linear-gradient(170deg, oklch(0.34 0.006 260), oklch(0.23 0.005 260))',
    '--reader-card-edge':
      'inset 1px 0 0 oklch(1 0 0 / 0.08), inset -1px 0 0 oklch(0 0 0 / 0.3), inset 0 -2px 0 oklch(0 0 0 / 0.35), 0 14px 22px -8px oklch(0 0 0 / 0.85)',
    '--reader-card-ink': 'oklch(0.88 0.004 260)',
    '--reader-card-name': 'oklch(0.7 0.006 260)',
    '--reader-glass':
      'repeating-linear-gradient(0deg, oklch(1 0 0 / 0.025) 0 1px, transparent 1px 3px), radial-gradient(ellipse at 50% 40%, oklch(0.24 0.04 220), oklch(0.13 0.02 230))',
    '--reader-glass-edge': 'inset 0 2px 8px oklch(0 0 0 / 0.8), 0 1px 0 oklch(1 0 0 / 0.1)',
    '--reader-ink': 'var(--signal)',
    '--reader-glow': '0 0 10px oklch(0.8 0.12 225 / 0.55)',
    '--reader-ok': 'oklch(0.74 0.15 155)',
    '--reader-ok-glow': '0 0 10px oklch(0.74 0.15 155 / 0.6)',
  },
  '&.is-in': { animation: 'reader-out 240ms var(--ease-out) 700ms both' },
  '@media (hover: hover)': {
    '&:not(.is-in) .reader-card:hover': { transform: 'translateY(-24px)' },
  },
})

export const READER_BODY = css({
  position: 'absolute',
  inset: '0 0 auto',
  height: '300px',
  borderRadius: '28px',
  background: 'var(--reader-shell)',
  boxShadow: 'var(--reader-shell-edge)',
})

export const READER_SCREW = css({
  position: 'absolute',
  width: '9px',
  height: '9px',
  borderRadius: '50%',
  background:
    'linear-gradient(135deg, transparent 42%, oklch(0 0 0 / 0.45) 42% 58%, transparent 58%), var(--reader-screw)',
  boxShadow: '0 1px 0 oklch(1 0 0 / 0.08)',
  '&.is-tl': { top: '12px', left: '12px' },
  '&.is-tr': { top: '12px', right: '12px' },
  '&.is-bl': { bottom: '12px', left: '12px' },
  '&.is-br': { bottom: '12px', right: '12px' },
})

export const READER_SCREEN = css({
  position: 'absolute',
  inset: '30px 26px auto',
  height: '112px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  borderRadius: '12px',
  background: 'var(--reader-glass)',
  boxShadow: 'var(--reader-glass-edge)',
  color: 'var(--reader-ink)',
  fontFamily: 'var(--mono)',
  textShadow: 'var(--reader-glow)',
})

export const READER_TIME = css({
  fontSize: 'var(--type-34)',
  fontVariantNumeric: 'tabular-nums',
  letterSpacing: 'var(--quorum-letter-spacings-label)',
})

export const READER_STATUS = css({
  display: 'grid',
  fontSize: 'var(--type-10-5)',
  letterSpacing: 'var(--quorum-letter-spacings-stamp)',
  textTransform: 'uppercase',
  '& > *': { gridArea: '1 / 1', textAlign: 'center' },
})

export const READER_STATUS_OUT = css({
  animation: 'reader-blink 1.6s steps(1, end) infinite',
  '.is-in &': { animation: 'reader-hide 0s 320ms forwards' },
})

export const READER_STATUS_IN = css({
  visibility: 'hidden',
  color: 'var(--reader-ok)',
  textShadow: 'var(--reader-ok-glow)',
  '.is-in &': { animation: 'reader-show 0s 320ms forwards' },
})

export const READER_LED = css({
  position: 'absolute',
  top: '168px',
  left: '50%',
  width: '8px',
  height: '8px',
  marginLeft: '-4px',
  borderRadius: '50%',
  background: 'oklch(0.78 0.15 70)',
  boxShadow: '0 0 10px oklch(0.78 0.15 70 / 0.8)',
  animation: 'reader-blink 1.6s steps(1, end) infinite',
  transition: 'background-color 120ms, box-shadow 120ms',
  '.is-in &': {
    animation: 'none',
    background: 'oklch(0.74 0.15 155)',
    boxShadow: '0 0 14px oklch(0.74 0.15 155 / 0.9)',
    transitionDelay: '300ms',
  },
})

/* The slot's mouth; the well below it starts at its middle, so the badge's
   top edge disappears into it. */
export const READER_SLOT = css({
  position: 'absolute',
  top: '228px',
  left: '30px',
  right: '30px',
  height: '14px',
  borderRadius: '7px',
  background: 'oklch(0.08 0 0)',
  boxShadow: 'inset 0 3px 4px oklch(0 0 0 / 0.9), var(--reader-slot-lip)',
})

export const READER_WELL = css({
  position: 'absolute',
  top: '235px',
  left: '40px',
  right: '40px',
  bottom: '0',
  overflow: 'hidden',
  padding: '0 10px 20px',
})

export const READER_CARD = cx(
  'reader-card',
  css({
    position: 'relative',
    display: 'block',
    width: '100%',
    height: '186px',
    overflow: 'hidden',
    padding: '0',
    border: '0',
    borderRadius: '0 0 14px 14px',
    background: 'var(--reader-card)',
    boxShadow: 'var(--reader-card-edge)',
    color: 'var(--reader-card-ink)',
    cursor: 'pointer',
    transform: 'translateY(-14px)',
    transition: 'transform 220ms var(--ease-out)',
    '&:focus-visible': { outline: '2px solid var(--signal)', outlineOffset: '3px' },
    '.is-in &': {
      transform: 'translateY(-100%)',
      transition: 'transform 300ms cubic-bezier(0.55, 0, 0.3, 1)',
    },
  }),
)

export const READER_CARD_MARK = css({
  position: 'absolute',
  top: '44px',
  left: '50%',
  width: '34px',
  marginLeft: '-17px',
  overflow: 'visible',
  '& circle': { filter: 'drop-shadow(0 0 4px oklch(0.8 0.12 225 / 0.8))' },
})

export const READER_CARD_CHIP = css({
  position: 'absolute',
  left: '16px',
  bottom: '18px',
  width: '30px',
  height: '22px',
  borderRadius: '5px',
  background:
    'linear-gradient(90deg, transparent 32%, oklch(0 0 0 / 0.3) 32% 36%, transparent 36% 64%, oklch(0 0 0 / 0.3) 64% 68%, transparent 68%), linear-gradient(0deg, transparent 46%, oklch(0 0 0 / 0.3) 46% 54%, transparent 54%), linear-gradient(160deg, oklch(0.72 0.006 260), oklch(0.5 0.006 260))',
  boxShadow: 'inset 0 1px 0 oklch(1 0 0 / 0.3)',
})

export const READER_CARD_NAME = css({
  position: 'absolute',
  right: '16px',
  bottom: '22px',
  color: 'var(--reader-card-name)',
  fontFamily: 'var(--mono)',
  fontSize: 'var(--type-10)',
  letterSpacing: 'var(--quorum-letter-spacings-stamp)',
  textTransform: 'uppercase',
})

/* The kit's primitives, sized for the menu
   Their own atomic classes set the same properties, so these win on a
   tripled class: a 48px main action, a 44px way back, a founding name field
   that is a rule on the canvas rather than a well, and the same ink outline
   every other focused line carries. */

export const CTA = cx(
  'qm-cta',
  css({
    '&&&': {
      height: '40px',
      gap: '10px',
      paddingInline: '14px',
      justifyContent: 'space-between',
      fontSize: 'var(--type-15)',
    },
    '&&&:focus-visible': { outline: '2px solid var(--foreground)', outlineOffset: '3px' },
  }),
)

export const NAME_INPUT = css({
  '&&&': {
    height: '44px',
    paddingInline: '14px',
    borderRadius: '10px',
    background: 'var(--glass)',
    boxShadow: 'var(--glass-edge)',
    fontSize: 'var(--type-18)',
    fontWeight: 'var(--quorum-font-weights-medium)',
  },
  '&&&:focus-visible': {
    borderColor: 'transparent',
    boxShadow: `var(--glass-edge), ${RIM}`,
  },
})

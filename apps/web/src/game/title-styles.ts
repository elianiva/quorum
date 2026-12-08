/* The title screen's styles (src/game/title.ts): the clock-in splash and the menu.

   The menu is a device: a console on the canvas, and a sheet per page that
   slides up over it. What the keyboard holds is a key pushed in, with a
   signal rim. Everything is one of the device's materials, set on STAGE.

   Motion has two jobs and no others: a page's sheet rises over its parent
   and drops away when it closes, and the focused node's stub wire draws in.
   Reduced motion keeps the fades and drops the movement.

   A rule that reaches into another element names it by its `qm-*` marker
   class, which carries no style of its own; title.ts's own code finds
   elements by the same markers. A rule that used to win on source order alone
   is written as `&&` so it still wins among atomic classes. The keyframes live
   in apps/web/panda.config.ts. */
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

/* What drifts while a plate is held: the loose parts of its drawing bob and
   its glints breathe. Reduced motion holds them still. */
const HELD = {
  '& .qm-art-float': { animation: 'qm-bob 2.6s ease-in-out infinite' },
  '& .qm-art-glint': { animation: 'qm-glint 1.8s ease-in-out infinite' },
}

/* A drawing carved into a plate's face: one ink, heavy strokes and solid
   shading, with a highlight under every cut and a shadow over it, so the
   drawing reads as pressed into the plastic. It sits at its own angle and is
   cropped by the plate's edge. */
const ART = {
  '--art-ink': 'color-mix(in oklab, var(--foreground) 30%, transparent)',
  '--art-shade': 'color-mix(in oklab, var(--foreground) 9%, transparent)',
  '--art-solid': 'color-mix(in oklab, var(--foreground) 20%, transparent)',
  '--carve-lo': 'oklch(1 0 0 / 0.95)',
  '--carve-hi': 'oklch(0.4 0.02 255 / 0.14)',
  _dark: {
    '--art-ink': 'color-mix(in oklab, var(--foreground) 24%, transparent)',
    '--art-shade': 'color-mix(in oklab, var(--foreground) 6%, transparent)',
    '--art-solid': 'color-mix(in oklab, var(--foreground) 14%, transparent)',
    '--carve-lo': 'oklch(1 0 0 / 0.07)',
    '--carve-hi': 'oklch(0 0 0 / 0.7)',
  },
  '& .qm-art': {
    position: 'absolute',
    zIndex: '0',
    pointerEvents: 'none',
    overflow: 'visible',
    filter: 'drop-shadow(0 1px 0 var(--carve-lo)) drop-shadow(0 -1px 0 var(--carve-hi))',
    transform: 'rotate(var(--tilt, 0deg))',
    transition: 'transform 420ms var(--ease-out)',
  },
  '& .qm-art path': {
    fill: 'none',
    stroke: 'var(--art-ink)',
    strokeWidth: '2.4',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    vectorEffect: 'non-scaling-stroke',
  },
  '& .qm-art path.qm-art-fill': { fill: 'var(--art-solid)', stroke: 'none' },
  '& .qm-art path.qm-art-accent': { fill: 'var(--art-shade)', fillRule: 'evenodd', stroke: 'none' },
  '& .qm-art path.qm-art-glint': {
    fill: 'var(--art-ink)',
    stroke: 'none',
    transformBox: 'fill-box',
    transformOrigin: 'center',
  },
  '& .qm-art circle': { fill: 'var(--art-ink)' },
} as const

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

/* ---- Frame ------------------------------------------------------------- */

export const FRAME = css({
  position: 'absolute',
  inset: '0',
  display: 'grid',
  gridTemplateRows: 'auto minmax(0, 1fr) auto',
  padding:
    'max(12px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left))',
})

export const BAR = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  minHeight: '44px',
})

export const TOOLS = css({ display: 'flex', alignItems: 'center', gap: '2px' })

/* The install offer: a tool and its dismiss, no louder than the toolbar. */
export const INSTALL = css({
  display: 'flex',
  alignItems: 'center',
  gap: '0',
  '& > :last-child': { minWidth: '28px', paddingInline: '4px' },
  animation: 'qm-fade 200ms var(--ease-out) 400ms both',
})

export const DOCK_TOOLS = cx(
  TOOLS,
  css({
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { justifyContent: 'space-between' },
  }),
)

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

export const TOOL_LABEL = cx(
  'qm-tool-label',
  css({ '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { display: 'none' } }),
)

export const BUILD = css({
  fontFamily: 'var(--mono)',
  fontVariantNumeric: 'tabular-nums',
  fontSize: 'var(--type-11)',
})

export const DOCK = css({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr) auto',
  alignItems: 'center',
  gap: '16px',
  minHeight: '44px',
  paddingTop: '8px',
  borderTop: '1px solid var(--hairline-soft)',
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
    gridTemplateColumns: '1fr',
    justifyItems: 'stretch',
    '& .qm-tool-label': { display: 'inline' },
  },
})

export const KEYS = css({
  display: 'flex',
  gap: '14px',
  color: 'var(--muted-foreground)',
  fontSize: 'var(--type-11-5)',
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { display: 'none' },
})

export const KEY = css({ display: 'inline-flex', alignItems: 'center', gap: '6px' })

export const DISCLAIMER = css({
  justifySelf: 'center',
  overflow: 'hidden',
  color: 'var(--muted-foreground)',
  fontSize: 'var(--type-11)',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  textDecoration: 'none',
  '&:hover': { color: 'var(--foreground)', textDecoration: 'underline' },
  '&:focus-visible': {
    outline: '2px solid var(--foreground)',
    outlineOffset: '2px',
    borderRadius: '4px',
  },
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { display: 'none' },
})

export const CLOCK = css({
  minWidth: '46px',
  paddingLeft: '6px',
  color: 'var(--foreground)',
  fontFamily: 'var(--mono)',
  fontSize: 'var(--type-12)',
  fontVariantNumeric: 'tabular-nums',
  textAlign: 'right',
})

/* ---- The deck: the main menu, then one sheet per page -------------------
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
  /* Device materials: one molded shell per theme. Light is pale plastic with
     soft wells pressed into it; dark is graphite with deep wells. Displays
     are wells in the same shell, so nothing on the device changes material
     between themes, and the readouts are lit ink on that well. */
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
  _dark: {
    '--steel': 'linear-gradient(180deg, oklch(0.27 0.006 260), oklch(0.215 0.005 260))',
    '--steel-edge':
      'inset 0 1px 0 oklch(1 0 0 / 0.09), 0 0 0 1px oklch(0 0 0 / 0.5), 0 2px 4px oklch(0 0 0 / 0.4), 0 24px 48px -20px oklch(0 0 0 / 0.85)',
    '--key': 'linear-gradient(180deg, oklch(0.32 0.006 260), oklch(0.26 0.005 260))',
    '--key-edge':
      'inset 0 1px 0 oklch(1 0 0 / 0.1), 0 0 0 1px oklch(0 0 0 / 0.55), 0 8px 16px -8px oklch(0 0 0 / 0.8)',
    '--key-pressed': 'linear-gradient(180deg, oklch(0.18 0.004 260), oklch(0.22 0.005 260))',
    '--key-pressed-edge': 'inset 0 2px 4px oklch(0 0 0 / 0.6), 0 1px 0 oklch(1 0 0 / 0.06)',
    '--glass': 'linear-gradient(180deg, oklch(0.165 0.004 260), oklch(0.195 0.005 260))',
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
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { paddingTop: '4px' },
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
    '&.is-main.is-under, &.is-main.is-under :is(.qm-bento > *, .qm-mark path)': {
      animation: 'none',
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
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
    height: '40px',
    marginInline: 'calc(var(--k) * 10px)',
    paddingInline: '16px',
  },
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
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { padding: '2px 10px 0' },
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

/* ---- Root: the console -------------------------------------------------
   The main menu is one device. Its shell carries the wordmark; on its face
   sit a display pressed into the shell, one coloured key that plays, four
   module plates, and a bed of function keys. The display shows the Company
   you play on the raise meter; each plate lights a lamp for everything done
   behind it, so the menu is also the founder's status page. The face is one
   arrow grid; a digit still jumps to its plate or key. */

export const CONSOLE = cx(
  'qm-console',
  css({
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    width: '100%',
    margin: '8px 0 28px',
    padding: '12px',
    borderRadius: '28px',
    background: 'var(--steel)',
    boxShadow: 'var(--steel-edge)',
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
      gap: '8px',
      padding: '10px',
      borderRadius: '22px',
    },
  }),
)

/* The wordmark, printed on the shell. */
export const BRAND = cx(
  'qm-hero-title',
  css({
    margin: '0',
    padding: '4px 8px 0',
    '& .qm-mark': { width: '84px', color: 'var(--foreground)' },
    '& .qm-mark path': {
      strokeDasharray: '1',
      animation: 'qm-draw 520ms var(--ease-out) both',
      animationDelay: 'calc(var(--i) * 45ms)',
    },
  }),
)

/* The face is uneven on purpose: Sandbox runs tall beside the display,
   Challenges and Achievements stack, and the Legacy shop lies wide along the
   foot. */
export const BENTO = cx(
  'qm-bento',
  css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, 1fr)',
    gridTemplateRows: 'minmax(150px, 1fr) minmax(150px, 1fr) auto',
    gridTemplateAreas:
      '"hero hero sandbox challenges" "hero hero sandbox achievements" "hero hero legacy legacy"',
    gap: '10px',
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      gridTemplateRows: 'auto',
      gridTemplateAreas: '"hero hero" "sandbox challenges" "sandbox achievements" "legacy legacy"',
      gap: '8px',
    },
    /* The face boots part by part after clocking in. */
    '& > *': {
      animation: 'qm-rise 420ms var(--ease-out) both',
      animationDelay: 'calc(var(--i, 0) * 55ms + 120ms)',
    },
    '@media (prefers-reduced-motion: reduce)': { '& > *': { animationName: 'qm-fade' } },
    ':root[data-motion="reduce"] &': { '& > *': { animationName: 'qm-fade' } },
  }),
)

/* The display and the key under it. */
export const TRANSPORT = cx(
  'qm-hero',
  css({
    gridArea: 'hero',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    minWidth: '0',
  }),
)

/* The display: a well in the shell, lit ink on the same material. */
export const DISPLAY = css({
  position: 'relative',
  overflow: 'hidden',
  '&.is-idle': { minHeight: '180px', alignItems: 'center' },
  flex: '1',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: '16px',
  padding: '16px 18px',
  borderRadius: '16px',
  background: 'var(--glass)',
  boxShadow: 'var(--glass-edge)',
  color: 'var(--glass-ink)',
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
    gap: '12px',
    padding: '14px',
  },
})

/* The wordmark stamped into the display's glass before there is a Company
   to show. */
export const EMBLEM = css({
  display: 'grid',
  placeItems: 'center',
  margin: '0',
  '& .qm-mark': {
    width: 'min(78%, 560px)',
    color: 'var(--stamp-ink)',
    filter: 'drop-shadow(0 2px 0 var(--carve-lo)) drop-shadow(0 -2px 0 var(--carve-hi))',
  },
  '& .qm-mark circle': { fill: 'var(--lcd)', filter: 'drop-shadow(0 0 6px var(--lcd))' },
  '--stamp-ink': 'oklch(0.88 0.005 255)',
  '--carve-lo': 'oklch(1 0 0 / 0.9)',
  '--carve-hi': 'oklch(0.4 0.02 255 / 0.22)',
  _dark: {
    '--stamp-ink': 'oklch(0.235 0.005 260)',
    '--carve-lo': 'oklch(1 0 0 / 0.06)',
    '--carve-hi': 'oklch(0 0 0 / 0.85)',
  },
})

/* The raise bar: the Era on the left, the users toward its raise on the
   right, one lit bar under both. */
export const RAISE = cx(
  'qm-raise',
  css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: '6px 12px',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-11)',
    '& .qm-raise-era': {
      color: 'var(--glass-ink)',
      letterSpacing: 'var(--quorum-letter-spacings-stamp)',
      textTransform: 'uppercase',
    },
    '& .qm-raise-of': { color: 'var(--glass-dim)', fontVariantNumeric: 'tabular-nums' },
    '& .qm-raise-track': {
      flexBasis: '100%',
      height: '6px',
      borderRadius: '3px',
      background: 'color-mix(in oklab, var(--foreground) 9%, transparent)',
      boxShadow: 'inset 0 1px 1px oklch(0 0 0 / 0.12)',
      overflow: 'hidden',
    },
    '& .qm-raise-track > span': {
      display: 'block',
      height: '100%',
      borderRadius: 'inherit',
      background: 'var(--lcd)',
      boxShadow: 'var(--lcd-glow)',
      ...POWER,
    },
  }),
)

export const READOUT_HEAD = css({ display: 'flex', alignItems: 'center', gap: '12px' })

export const READOUT_NAME = css({
  flex: '1',
  minWidth: '0',
  overflow: 'hidden',
  fontSize: 'var(--type-18)',
  fontWeight: 'var(--quorum-font-weights-semibold)',
  letterSpacing: 'var(--quorum-letter-spacings-title)',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const READOUT_ERA = css({
  color: 'var(--glass-dim)',
  fontFamily: 'var(--mono)',
  fontSize: 'var(--type-12)',
  fontVariantNumeric: 'tabular-nums',
})

/* The four figures under the meter, ruled apart like cells on an LCD. */
export const GAUGES = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  margin: '0',
  paddingTop: '12px',
  borderTop: '1px solid var(--glass-rule)',
  '& .qm-gauge': { display: 'flex', flexDirection: 'column', gap: '2px', paddingInline: '12px' },
  '& .qm-gauge:first-child': { paddingLeft: '0' },
  '& .qm-gauge + .qm-gauge': { borderLeft: '1px solid var(--glass-rule)' },
  '& dt': {
    color: 'var(--glass-dim)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-10-5)',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },
  '& dd': {
    margin: '0',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-15)',
    fontWeight: 'var(--quorum-font-weights-medium)',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },
  '& .is-ok dd': { color: 'var(--lcd-ok)' },
  '& .is-low dd': { color: 'var(--led-amber)' },
  '& .qm-gauge-of': { color: 'var(--glass-dim)', fontSize: 'var(--type-11)' },
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    rowGap: '10px',
    '& .qm-gauge:nth-child(odd)': { paddingLeft: '0', borderLeft: '0' },
  },
})

/* The one coloured key on the device: a pill that stands proud of the shell
   on a darker skirt, its play mark pressed into a dimple at the front. A
   sheen crosses it when the pointer arrives, and it sinks when pressed. */
export const PLAY = cx(
  'qm-play',
  css({
    '--play': 'linear-gradient(180deg, oklch(0.66 0.135 238), oklch(0.58 0.15 241))',
    '--play-ink': 'oklch(0.99 0.01 238)',
    '--play-skirt': 'oklch(0.45 0.13 243)',
    '--play-cast': 'oklch(0.5 0.14 240 / 0.55)',
    _dark: {
      '--play': 'linear-gradient(180deg, oklch(0.82 0.105 226), oklch(0.74 0.12 230))',
      '--play-ink': 'oklch(0.2 0.04 240)',
      '--play-skirt': 'oklch(0.5 0.1 236)',
      '--play-cast': 'oklch(0 0 0 / 0.8)',
    },
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    flexShrink: '0',
    width: '100%',
    height: '58px',
    padding: '0 24px 4px 12px',
    border: '0',
    borderRadius: '999px',
    background: 'var(--play)',
    boxShadow:
      'inset 0 1px 0 oklch(1 0 0 / 0.4), inset 0 -4px 0 var(--play-skirt), 0 10px 18px -10px var(--play-cast)',
    color: 'var(--play-ink)',
    font: 'inherit',
    fontSize: 'var(--type-18)',
    fontWeight: 'var(--quorum-font-weights-semibold)',
    letterSpacing: 'var(--quorum-letter-spacings-title)',
    cursor: 'pointer',
    outline: 'none',
    transition:
      'transform 120ms var(--ease-out), box-shadow 120ms var(--ease-out), padding 120ms var(--ease-out), filter 120ms ease',
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: '0',
      background:
        'linear-gradient(105deg, transparent 35%, oklch(1 0 0 / 0.28) 50%, transparent 65%)',
      transform: 'translateX(-100%)',
      pointerEvents: 'none',
    },
    '& .qm-play-go': {
      order: '-1',
      display: 'grid',
      placeItems: 'center',
      width: '36px',
      height: '36px',
      borderRadius: '50%',
      background: 'oklch(0 0 0 / 0.14)',
      boxShadow: 'inset 0 1px 3px oklch(0 0 0 / 0.3), 0 1px 0 oklch(1 0 0 / 0.25)',
      transition: 'transform 200ms var(--ease-out)',
    },
    '& .qm-play-go .qm-icon': { fill: 'currentColor', width: '14px', height: '14px' },
    '@media (hover: hover) and (pointer: fine)': {
      '&:hover': { filter: 'brightness(1.05)' },
      '&:hover::after': { animation: 'qm-sweep 900ms var(--ease-out)' },
      '&:hover .qm-play-go': { transform: 'translateX(3px)' },
    },
    '&:focus-visible': {
      boxShadow: `inset 0 1px 0 oklch(1 0 0 / 0.4), inset 0 -4px 0 var(--play-skirt), 0 0 0 2px var(--canvas), 0 0 0 4px var(--lcd), 0 0 18px color-mix(in oklab, var(--lcd) 45%, transparent)`,
    },
    '&:active': {
      transform: 'translateY(2px)',
      paddingBottom: '1px',
      boxShadow:
        'inset 0 1px 0 oklch(1 0 0 / 0.25), inset 0 -1px 0 var(--play-skirt), 0 2px 4px -2px var(--play-cast)',
      filter: 'brightness(0.97)',
    },
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
      '&::after': { display: 'none' },
    },
    ':root[data-motion="reduce"] &': { transition: 'none', '&::after': { display: 'none' } },
  }),
)

/* Four screws, one in each corner of a section. */
const SCREWS =
  'radial-gradient(circle at 9px 9px, var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at calc(100% - 9px) 9px, var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at 9px calc(100% - 9px), var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at calc(100% - 9px) calc(100% - 9px), var(--screw) 0 2px, transparent 2.6px)'

/* The digit that jumps to a plate, printed on a keycap. A screen with no
   keyboard does not print it. */
const KEYCAP = {
  display: 'inline-grid',
  placeItems: 'center',
  flexShrink: '0',
  minWidth: '22px',
  height: '22px',
  paddingBottom: '2px',
  borderRadius: '6px',
  background: 'var(--key)',
  boxShadow: 'inset 0 -2px 0 var(--skirt), var(--key-edge)',
  color: 'var(--muted-foreground)',
  fontFamily: 'var(--mono)',
  fontSize: 'var(--type-10-5)',
  '@media (pointer: coarse), (max-width: 900px), (max-aspect-ratio: 1 / 1)': { display: 'none' },
} as const

/* A module plate: one heavy molded key the size of its slot, screwed to the
   shell, standing on a thick skirt it sinks onto when pressed. Its name is
   engraved, its count is lit on a small readout, and its drawing is carved
   large into the face. Held, the drawing straightens and its loose parts
   drift. */
export const PLATE = cx(
  'qm-plate',
  css({
    ...ART,
    position: 'relative',
    overflow: 'hidden',
    isolation: 'isolate',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '4px',
    minWidth: '0',
    '--screw': 'color-mix(in oklab, var(--foreground) 24%, transparent)',
    minHeight: '150px',
    padding: '18px 22px 24px',
    border: '0',
    borderRadius: '20px',
    background: `${SCREWS}, var(--raise)`,
    boxShadow: 'inset 0 -5px 0 var(--skirt), var(--depth)',
    color: 'var(--foreground)',
    font: 'inherit',
    textAlign: 'left',
    cursor: 'pointer',
    outline: 'none',
    transition: 'transform 200ms var(--ease-out), box-shadow 200ms var(--ease-out)',
    '& > :not(.qm-art)': { position: 'relative', zIndex: '1' },
    '& > .qm-art': {
      right: '-18px',
      bottom: '-30px',
      width: '156px',
      height: '156px',
      transform:
        'rotate(calc(var(--tilt) * (1 - var(--held, 0)))) scale(calc(1 + var(--held, 0) * 0.06))',
    },
    '--tilt': '-8deg',
    '&[data-key="sandbox"]': { '--tilt': '-10deg' },
    '&[data-key="challenges"]': { '--tilt': '12deg' },
    '&[data-key="achievements"]': { '--tilt': '-6deg' },
    '&[data-key="legacy"]': { '--tilt': '14deg' },
    '&[data-key="sandbox"] .qm-art': {
      right: '-40px',
      bottom: '-34px',
      width: '230px',
      height: '230px',
    },
    '&[data-key="challenges"] .qm-art': { right: '-34px', bottom: '-40px' },
    '&[data-key="achievements"] .qm-art': { bottom: '-44px' },
    '&[data-key="legacy"] .qm-art': {
      right: '6%',
      bottom: '-62px',
      width: '190px',
      height: '190px',
    },
    '& .qm-plate-top': { display: 'flex', alignItems: 'center', gap: '8px', alignSelf: 'stretch' },
    '& .qm-plate-name': {
      flex: '1',
      minWidth: '0',
      overflow: 'hidden',
      color: 'color-mix(in oklab, var(--foreground) 72%, transparent)',
      fontFamily: 'var(--mono)',
      fontSize: 'var(--type-12-5)',
      fontWeight: 'var(--quorum-font-weights-semibold)',
      letterSpacing: 'var(--quorum-letter-spacings-stamp)',
      textOverflow: 'ellipsis',
      textTransform: 'uppercase',
      textShadow: '0 1px 0 var(--carve-lo)',
      whiteSpace: 'nowrap',
    },
    '& .qm-plate-key': KEYCAP,
    '& .qm-plate-detail': {
      maxWidth: '68%',
      color: 'var(--muted-foreground)',
      fontSize: 'var(--type-12-5)',
      lineHeight: '1.35',
      lineClamp: '2',
    },
    /* The count, lit on a readout set into the foot of the face. */
    '& .qm-plate-figure': {
      marginTop: 'auto',
      padding: '6px 11px 5px',
      borderRadius: '10px',
      background: 'var(--glass)',
      boxShadow: 'var(--glass-edge)',
      fontFamily: 'var(--mono)',
      fontSize: 'var(--type-22)',
      fontWeight: 'var(--quorum-font-weights-medium)',
      lineHeight: '1',
      fontVariantNumeric: 'tabular-nums',
      letterSpacing: '-0.02em',
    },
    '& .qm-plate-figure .qm-lit': {
      color: 'var(--lcd)',
      textShadow: 'var(--lcd-glow)',
      ...POWER,
    },
    '& .qm-plate-of': { color: 'var(--muted-foreground)', fontSize: 'var(--type-15)' },
    '@media (hover: hover) and (pointer: fine)': {
      '&:hover': {
        '--held': '1',
        transform: 'translateY(-2px)',
        boxShadow: 'inset 0 -5px 0 var(--skirt), var(--depth-lifted)',
        ...HELD,
      },
    },
    '&:focus-visible': {
      transform: 'translateY(3px)',
      background: `${SCREWS}, var(--focus-face)`,
      boxShadow: 'inset 0 -2px 0 var(--skirt), var(--focus-edge)',
      '--held': '1',
      ...HELD,
    },
    '&:active': {
      transform: 'translateY(4px)',
      boxShadow: 'inset 0 -1px 0 var(--skirt), var(--depth)',
    },
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
      minHeight: '124px',
      padding: '16px 16px 20px',
      borderRadius: '18px',
      '& .qm-plate-name': { fontSize: 'var(--type-11)', letterSpacing: '0.06em' },
      '& .qm-plate-detail': { maxWidth: '100%', fontSize: 'var(--type-12)' },
      '& .qm-plate-figure': { fontSize: 'var(--type-18)' },
      '& .qm-art': { width: '120px', height: '120px', right: '-22px', bottom: '-30px' },
      '&[data-key="sandbox"] .qm-art': { width: '170px', height: '170px', right: '-40px' },
      '&[data-key="legacy"] .qm-art': { width: '150px', height: '150px', bottom: '-52px' },
    },
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
      transform: 'none !important',
      '& .qm-art-float, & .qm-art-glint': { animation: 'none !important' },
    },
    ':root[data-motion="reduce"] &': {
      transform: 'none !important',
      '& .qm-art-float, & .qm-art-glint': { animation: 'none !important' },
    },
  }),
)

/* The round keys under Play: a row of caps with their names printed on the
   shell beneath. */
export const ROUND_KEYS = css({
  display: 'flex',
  justifyContent: 'space-around',
  gap: '4px',
  padding: '6px 4px 2px',
})

export const ROUND_KEY = cx(
  'qm-round-key',
  css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '7px',
    flex: '1',
    minWidth: '0',
    padding: '0',
    border: '0',
    background: 'transparent',
    color: 'var(--muted-foreground)',
    font: 'inherit',
    cursor: 'pointer',
    outline: 'none',
    '& .qm-cap': {
      position: 'relative',
      display: 'grid',
      placeItems: 'center',
      width: '48px',
      height: '48px',
      borderRadius: '50%',
      paddingBottom: '3px',
      background: 'var(--key)',
      boxShadow: 'inset 0 -4px 0 var(--skirt), var(--key-edge)',
      color: 'var(--foreground)',
      transition: 'transform 120ms var(--ease-out), box-shadow 120ms var(--ease-out)',
    },
    '& .qm-cap .qm-icon': {
      width: '19px',
      height: '19px',
      transition: 'transform 260ms var(--ease-out)',
    },
    '& .qm-key-count': {
      position: 'absolute',
      top: '-3px',
      right: '-5px',
      display: 'grid',
      placeItems: 'center',
      minWidth: '18px',
      height: '18px',
      padding: '0 5px',
      borderRadius: '9px',
      background: 'var(--lcd)',
      color: 'var(--canvas)',
      fontFamily: 'var(--mono)',
      fontSize: 'var(--type-10-5)',
      fontVariantNumeric: 'tabular-nums',
    },
    '& .qm-key-name': {
      maxWidth: '100%',
      overflow: 'hidden',
      fontSize: 'var(--type-12)',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    '@media (hover: hover) and (pointer: fine)': {
      '&:hover': { color: 'var(--foreground)' },
      '&:hover .qm-cap': {
        transform: 'translateY(-2px)',
        boxShadow: 'inset 0 -4px 0 var(--skirt), var(--depth-lifted)',
      },
      '&:hover .qm-cap .qm-icon': { transform: 'rotate(-14deg) scale(1.08)' },
    },
    '&:focus-visible': { color: 'var(--foreground)' },
    '&:focus-visible .qm-cap': {
      transform: 'translateY(2px)',
      paddingBottom: '0',
      background: 'var(--key-pressed)',
      boxShadow: `var(--key-pressed-edge), ${RIM}`,
    },
    '&:active .qm-cap': {
      transform: 'translateY(3px)',
      paddingBottom: '0',
      background: 'var(--key-pressed)',
      boxShadow: 'var(--key-pressed-edge)',
    },
    '@media (pointer: coarse)': { '& .qm-cap': { width: '46px', height: '46px' } },
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
      '& .qm-key-name': { fontSize: 'var(--type-11)' },
    },
    '@media (prefers-reduced-motion: reduce)': {
      '& .qm-cap, & .qm-cap .qm-icon': { transition: 'none', transform: 'none !important' },
    },
    ':root[data-motion="reduce"] &': {
      '& .qm-cap, & .qm-cap .qm-icon': { transform: 'none !important' },
    },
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

/* ---- Sections and their rows ------------------------------------------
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

/* The Sandbox instrument: a brushed steel plate screwed together like the
   clock-in reader, holding a glass tuning band, a glass screen, and a key. */
export const DEVICE = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  padding: '18px 18px 16px',
  borderRadius: '20px',
  background: 'var(--steel)',
  boxShadow: 'var(--steel-edge)',
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': { padding: '14px 10px 12px' },
})

/* The tuning band: every theme printed on the glass, its passed count under
   the name. The needle slides to the theme tuned in; the amber LED marks the
   theme that holds the next unpassed Sandbox; a full theme's count is green. */
export const BAND = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gridAutoRows: '48px',
  padding: '4px',
  borderRadius: '12px',
  background: 'var(--glass)',
  boxShadow: 'var(--glass-edge)',
  '&::after': {
    content: '""',
    position: 'absolute',
    top: 'calc(4px + var(--row) * 48px + 7px)',
    left: 'calc(4px + var(--col) * (100% - 8px) / 4 + 10px)',
    width: '2px',
    height: '34px',
    borderRadius: '1px',
    background: 'var(--lcd)',
    boxShadow: 'var(--lcd-glow)',
    transition: 'top 280ms var(--ease-out), left 280ms var(--ease-out)',
    pointerEvents: 'none',
  },
  '@media (prefers-reduced-motion: reduce)': { '&::after': { transition: 'none' } },
  /* A phone tunes along one row that scrolls; each station draws its own needle. */
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
    gridTemplateColumns: 'none',
    gridAutoFlow: 'column',
    gridAutoColumns: '140px',
    contain: 'inline-size',
    overflowX: 'auto',
    scrollbarWidth: 'none',
    '&::after': { display: 'none' },
  },
})

export const STATION = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: '3px',
  minWidth: '0',
  padding: '0 14px 0 20px',
  border: '0',
  borderRadius: '8px',
  background: 'transparent',
  color: 'var(--glass-dim)',
  font: 'inherit',
  fontFamily: 'var(--mono)',
  fontSize: 'var(--type-11)',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  textAlign: 'left',
  cursor: 'pointer',
  transition: 'color 160ms var(--ease-out), background-color 160ms var(--ease-out)',
  '& .qm-station-name': { lineHeight: '1.2', lineClamp: '2' },
  '& .qm-station-count': {
    color: 'color-mix(in oklab, var(--glass-dim) 70%, transparent)',
    fontVariantNumeric: 'tabular-nums',
  },
  '&.is-done .qm-station-count': { color: 'var(--lcd-ok)' },
  '&.is-next::after': {
    content: '""',
    position: 'absolute',
    top: '50%',
    right: '10px',
    width: '5px',
    height: '5px',
    marginTop: '-2.5px',
    borderRadius: '50%',
    background: 'var(--led-amber)',
    boxShadow: '0 0 6px var(--led-amber)',
  },
  '&[aria-selected="true"]': { color: 'var(--lcd)', textShadow: 'var(--lcd-glow)' },
  '@media (hover: hover) and (pointer: fine)': {
    '&[aria-selected="false"]:hover': { color: 'var(--glass-ink)' },
  },
  '&:focus-visible': {
    outline: 'none',
    background: 'color-mix(in oklab, var(--lcd) 12%, transparent)',
    color: 'var(--glass-ink)',
  },
  '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
    '&[aria-selected="true"]::before': {
      content: '""',
      position: 'absolute',
      top: '8px',
      bottom: '8px',
      left: '12px',
      width: '2px',
      background: 'var(--lcd)',
      boxShadow: 'var(--lcd-glow)',
    },
  },
})

/* The Free Sandbox key along the plate's foot. */
export const DEVICE_KEY = css({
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

/* ---- Sub pages --------------------------------------------------------- */

export const SUB = css({ display: 'flex', flexDirection: 'column', width: '100%' })

export const SUB_HEAD = cx(
  'qm-sub-head',
  css({
    /* The page's title, with its figure on the same line. */
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'baseline',
    columnGap: '12px',
    padding: '12px 0 8px 6px',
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

/* ---- Tiles ------------------------------------------------------------- */

/* A grid of raised cards, as many to a row as fit. Logos stay a swatch grid:
   each choice is its mark and its name, with no card around it. */
export const GRID = cx(
  'qm-grid',
  css({
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
    gap: '8px',
    /* The tuned theme's Sandboxes read out as numbered lines on one glass
       screen: name, goal, and a green PASSED or the amber LED of the next
       one. The line under the keyboard or mouse lights a signal edge. */
    '&.is-screen': {
      display: 'flex',
      flexDirection: 'column',
      gap: '0',
      padding: '6px 0',
      borderRadius: '12px',
      background: 'var(--glass)',
      boxShadow: 'var(--glass-edge)',
      counterReset: 'line',
    },
    '&.is-screen > .qm-tile': {
      display: 'grid',
      gridTemplateColumns: '24px minmax(0, 12em) minmax(0, 1fr) 64px',
      alignItems: 'baseline',
      columnGap: '14px',
      minHeight: '0',
      padding: '7px 14px',
      borderRadius: '0',
      background: 'transparent',
      boxShadow: 'none',
      color: 'var(--glass-ink)',
      transform: 'none',
      transition: 'background-color 120ms var(--ease-out), box-shadow 120ms var(--ease-out)',
      counterIncrement: 'line',
    },
    '&.is-screen > .qm-tile + .qm-tile': {
      borderTop: '1px solid var(--glass-rule)',
    },
    '&.is-screen > .qm-tile::before': {
      content: 'counter(line, decimal-leading-zero)',
      gridColumn: '1',
      color: 'var(--glass-dim)',
      fontFamily: 'var(--mono)',
      fontSize: 'var(--type-11)',
    },
    '&.is-screen .qm-tile-head': { display: 'contents' },
    '&.is-screen .qm-tile-state': { display: 'none' },
    '&.is-screen .qm-tile-name': { gridColumn: '2', color: 'var(--glass-ink)' },
    '&.is-screen .qm-tile-detail': {
      gridColumn: '3',
      overflow: 'hidden',
      color: 'var(--glass-dim)',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    '&.is-screen .qm-stamp': { gridColumn: '4', gridRow: '1', justifySelf: 'end' },
    '&.is-screen > .qm-tile.is-next::after': {
      content: '""',
      gridColumn: '4',
      gridRow: '1',
      justifySelf: 'end',
      alignSelf: 'center',
      width: '6px',
      height: '6px',
      borderRadius: '50%',
      background: 'var(--led-amber)',
      boxShadow: '0 0 8px var(--led-amber)',
      animation: 'reader-blink 1.6s steps(1, end) infinite',
    },
    '&.is-screen > .qm-tile:focus-visible': {
      transform: 'none',
      background: 'color-mix(in oklab, var(--lcd) 12%, transparent)',
      boxShadow: 'inset 3px 0 0 var(--lcd)',
      color: 'var(--glass-ink)',
    },
    '&.is-screen > .qm-tile:focus-visible .qm-tile-name': {
      color: 'var(--lcd)',
      textShadow: 'var(--lcd-glow)',
    },
    '&.is-screen > .qm-tile:focus-visible .qm-tile-detail': { color: 'var(--glass-ink)' },
    '&.is-screen > .qm-tile:active': { transform: 'none' },
    '@media (max-width: 900px), (max-aspect-ratio: 1 / 1)': {
      '&.is-screen > .qm-tile': {
        gridTemplateColumns: '22px minmax(0, 1fr) auto',
        rowGap: '3px',
        padding: '10px 12px',
      },
      '&.is-screen .qm-tile-detail': { gridColumn: '2 / -1', gridRow: '2', whiteSpace: 'normal' },
      '&.is-screen .qm-stamp, &.is-screen > .qm-tile.is-next::after': { gridColumn: '3' },
    },
    '@media (prefers-reduced-motion: reduce)': {
      '&.is-screen > .qm-tile.is-next::after': { animation: 'none' },
    },
    /* Achievements: an annunciator panel. Each window is engraved with its
       name and lights green once earned; an unearned one stays dark glass. */
    '&.is-annunciator': {
      gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 176px), 1fr))',
      gap: '4px',
      padding: '5px',
      borderRadius: '12px',
      background: 'var(--glass)',
      boxShadow: 'var(--glass-edge)',
    },
    '&.is-annunciator > .qm-tile': {
      gap: '3px',
      minHeight: '64px',
      padding: '9px 10px',
      borderRadius: '6px',
      background: 'color-mix(in oklab, var(--foreground) 3%, transparent)',
      boxShadow: 'inset 0 0 0 1px var(--glass-rule)',
      color: 'var(--glass-dim)',
      transform: 'none',
      textAlign: 'center',
      justifyContent: 'center',
    },
    '&.is-annunciator .qm-tile-head': { justifyContent: 'center' },
    '&.is-annunciator .qm-tile-state': { display: 'none' },
    '&.is-annunciator .qm-tile-name': {
      color: 'var(--glass-dim)',
      fontFamily: 'var(--mono)',
      fontSize: 'var(--type-11)',
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
    },
    '&.is-annunciator .qm-tile-detail': {
      color: 'color-mix(in oklab, var(--glass-dim) 80%, transparent)',
      fontSize: 'var(--type-11)',
    },
    '&.is-annunciator > .qm-tile.is-done': {
      background: 'color-mix(in oklab, var(--lcd-ok) 16%, transparent)',
      boxShadow:
        'inset 0 0 0 1px color-mix(in oklab, var(--lcd-ok) 45%, transparent), inset 0 0 14px color-mix(in oklab, var(--lcd-ok) 30%, transparent)',
    },
    '&.is-annunciator > .qm-tile.is-done .qm-tile-name': {
      color: 'var(--lcd-ok)',
      textShadow: '0 0 8px color-mix(in oklab, var(--lcd-ok) 55%, transparent)',
    },
    '&.is-annunciator > .qm-tile.is-done .qm-tile-detail': { color: 'var(--glass-ink)' },
    '&.is-annunciator > .qm-tile:focus-visible': {
      transform: 'none',
      boxShadow: 'inset 0 0 0 2px var(--lcd)',
      color: 'var(--glass-ink)',
    },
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

/* ---- Founding form: three keys on the chassis ---------------------------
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

/* ---- Settings ---------------------------------------------------------- */

/* Settings is one device: a rack of module plates that swings open, then
   powers on. */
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

/* A module plate, screwed to the rack at its corners, its name engraved. */
export const MODULE = css({
  '--screw': 'color-mix(in oklab, var(--foreground) 22%, transparent)',
  position: 'relative',
  padding: '8px 14px 12px',
  borderRadius: '14px',
  background:
    'radial-gradient(circle at 9px 9px, var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at calc(100% - 9px) 9px, var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at 9px calc(100% - 9px), var(--screw) 0 2px, transparent 2.6px), radial-gradient(circle at calc(100% - 9px) calc(100% - 9px), var(--screw) 0 2px, transparent 2.6px), var(--key)',
  boxShadow: 'var(--key-edge)',
  /* The plate with the preset bank runs the width of the rack. */
  '&:has(.is-wide)': { gridColumn: '1 / -1' },
  '& .qm-module-name': {
    margin: '0 0 10px',
    paddingInline: '10px',
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-10-5)',
    fontWeight: 'var(--quorum-font-weights-medium)',
    letterSpacing: 'var(--quorum-letter-spacings-stamp)',
    textTransform: 'uppercase',
  },
  '& .qm-module-row': {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: '12px 18px',
  },
  /* A control with its name printed under it. */
  '& .qm-cell': {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '5px',
    minWidth: '64px',
    maxWidth: '96px',
  },
  '& .qm-cell.is-wide': { flexBasis: '100%', maxWidth: 'none' },
  '& .qm-cell-label': {
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-10-5)',
    letterSpacing: '0.04em',
    lineHeight: '1.25',
    textAlign: 'center',
    textTransform: 'uppercase',
    cursor: 'default',
  },
  '& .qm-readout': {
    minWidth: '36px',
    padding: '1px 6px',
    borderRadius: '4px',
    background: 'var(--glass)',
    boxShadow: 'var(--glass-edge)',
    color: 'var(--lcd)',
    fontFamily: 'var(--mono)',
    fontSize: 'var(--type-11)',
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'center',
    ...POWER,
  },
})

/* A level is a knob: the knurled cap turns through 270°, and a lit ring
   shows how far. Drag up or down, scroll, or press left and right. */
export const KNOB = css({
  position: 'relative',
  width: '64px',
  height: '64px',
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
    strokeWidth: '3.5',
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
    inset: '10px',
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
    top: '4px',
    left: 'calc(50% - 1.5px)',
    width: '3px',
    height: '10px',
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

/* An on/off setting is a rocker, like a wall light switch: a paddle in a
   shallow frame that tips toward the half pressed in. The top pressed is
   on, and the slot in the paddle's top half lights. */
export const ROCKER = css({
  display: 'block',
  width: '40px',
  height: '56px',
  padding: '3px',
  border: '0',
  borderRadius: '11px',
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
    borderRadius: '8px',
    /* Off: the bottom half is in, so the top catches the light. */
    background:
      'linear-gradient(180deg, color-mix(in oklab, var(--foreground) 0%, transparent) 0 48%, color-mix(in oklab, var(--foreground) 9%, transparent) 52% 100%), var(--key)',
    boxShadow: 'var(--key-edge)',
    transform: 'rotateX(-14deg)',
    transformOrigin: '50% 50%',
    transition:
      'transform 120ms var(--ease-out), background 120ms var(--ease-out), box-shadow 120ms var(--ease-out)',
  },
  '&[aria-checked="true"] .qm-rocker-paddle': {
    background:
      'linear-gradient(180deg, color-mix(in oklab, var(--foreground) 9%, transparent) 0 48%, color-mix(in oklab, var(--foreground) 0%, transparent) 52% 100%), var(--key)',
    transform: 'rotateX(14deg)',
  },
  '& .qm-rocker-led': {
    position: 'absolute',
    top: '9px',
    left: 'calc(50% - 6px)',
    width: '12px',
    height: '3px',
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
    fontSize: 'var(--type-12-5)',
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
  '& > button[aria-checked="true"]': {
    transform: 'translateY(1px)',
    background: 'var(--key-pressed)',
    boxShadow: 'var(--key-pressed-edge)',
    color: 'var(--foreground)',
  },
  '& > button[aria-checked="true"] .qm-preset-led': {
    background: 'var(--lcd)',
    boxShadow: 'var(--lcd-glow), 0 0 5px var(--lcd)',
    ...POWER,
  },
  '& > button:active': { transform: 'translateY(1px)' },
  '& > button:focus-visible': { boxShadow: `var(--key-edge), ${RIM}` },
  '& > button[aria-checked="true"]:focus-visible': {
    boxShadow: `var(--key-pressed-edge), ${RIM}`,
  },
})

/* A one-shot action is a function key with its name printed under it. */
export const FKEY = css({
  padding: '0',
  border: '0',
  background: 'transparent',
  color: 'var(--foreground)',
  font: 'inherit',
  cursor: 'pointer',
  outline: 'none',
  '& .qm-fkey-cap': {
    display: 'grid',
    placeItems: 'center',
    width: '52px',
    height: '40px',
    borderRadius: '9px',
    background: 'var(--key)',
    boxShadow: 'var(--key-edge)',
    transition: 'transform 90ms var(--ease-out), box-shadow 120ms var(--ease-out)',
  },
  '&:active .qm-fkey-cap': {
    transform: 'translateY(1px)',
    background: 'var(--key-pressed)',
    boxShadow: 'var(--key-pressed-edge)',
  },
  '&:focus-visible .qm-fkey-cap': { boxShadow: `var(--key-edge), ${RIM}` },
  '&:focus-visible .qm-cell-label': { color: 'var(--foreground)' },
})

/* ---- Connecting -------------------------------------------------------- */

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

/* ---- Clock-in splash --------------------------------------------------- */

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

/* ---- The kit's primitives, sized for the menu --------------------------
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

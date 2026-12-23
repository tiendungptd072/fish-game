// M1 only. Pure data. Contract revisions go through a separate shared PR.
export const protocol = 'fb.m1.2' as const
// Live hooks end in LANDED. FIGHT and net fields remain for archived previews.
export type Phase =
  | 'READY'
  | 'CAST'
  | 'PRESENT'
  | 'INSPECT'
  | 'BITE'
  | 'FIGHT'
  | 'LANDED'
  | 'LOST'
export type Move = 'in' | 'dash'
export type Stage =
  { kind: 'REST' | 'NET_READY' } | { kind: 'WARN' | 'MOVE'; move: Move }
export type Failure =
  'EARLY' | 'LATE' | 'LINE_BREAK' | 'ROD_BREAK' | 'SLIP' | 'SPOOL_EMPTY'
export type Brake = 1 | 2 | 3 | 4 | 5
export type TickInput = Readonly<{
  held: Readonly<{ reel: boolean; lift: number; side: number }>
  pressed: Readonly<{
    cast: boolean
    hook: boolean
    give: boolean
    net: boolean
  }>
  castRange?: 0 | 1 | 2
  brakeDelta: number
}>
export function neutral(): TickInput {
  return {
    held: { reel: false, lift: 0.5, side: 0 },
    pressed: { cast: false, hook: false, give: false, net: false },
    brakeDelta: 0,
  }
}
export type Start = Readonly<{ castId: string; seed: number }>
export type Snapshot = Readonly<{
  castId: string
  tick: number
  phaseTick: number
  phase: Phase
  stage: Readonly<Stage> | null
  stageTick: number
  fightTicks: number
  distanceM: number
  x01: number
  lift: number
  side: number
  reeling: boolean
  lineLoad: number
  rodLoad: number
  peakLineLoad: number
  brake: Brake
  durability: number
  fishHp: number
  grip: number
  giveTicksLeft: number
  cooldownTicksLeft: number
  hook: 'PERFECT' | 'NORMAL' | null
  failure: Failure | null
  catch: Readonly<{ fish: 'tilapia'; caughtG: number }> | null
}>
type Signal =
  | {
      kind:
        | 'CAST_STARTED'
        | 'BAIT_LANDED'
        | 'INSPECT_STARTED'
        | 'BITE_STARTED'
        | 'NET_READY'
        | 'REST_STARTED'
    }
  | { kind: 'NIBBLE'; index: 1 | 2 }
  | { kind: 'HOOK_SET'; quality: 'PERFECT' | 'NORMAL' }
  | { kind: 'WARN_STARTED' | 'MOVE_STARTED'; move: Move }
  | { kind: 'GAVE_LINE'; perfect: boolean }
  | { kind: 'LANDED'; fish: 'tilapia'; caughtG: number }
  | { kind: 'LOST'; reason: Failure }
export type GameEvent = Readonly<
  { castId: string; tick: number; seq: number } & Signal
>
export type Frame = Readonly<{ view: Snapshot; events: readonly GameEvent[] }>
export type ReplayFrame = Readonly<{ tick: number; input: TickInput }>
export interface Game {
  read(): Snapshot
  step(input: TickInput): Frame
}
export type CreateGame = (start: Start) => Game
export type ClientProps = Readonly<{
  createGame: CreateGame
  mode: 'preview' | 'live'
}>

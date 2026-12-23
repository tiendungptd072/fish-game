import type { Frame, Snapshot } from '../../common/contracts'

export const initialCoach = {
  hook: 0,
  reel: 0,
  stop: 0,
  give: 0,
  net: 0,
  reeled: 0,
  opportunity: false,
  perfect: false,
}
export type Coach = typeof initialCoach
type Skill = 'hook' | 'reel' | 'stop' | 'give' | 'net'

export function coachStep(before: Coach, { events, view }: Frame): Coach {
  let next = before
  function score(skill: Skill, success: boolean) {
    next = { ...next, [skill]: success ? Math.min(2, next[skill] + 1) : 0 }
  }
  for (const event of events) {
    switch (event.kind) {
      case 'HOOK_SET':
        score('hook', true)
        next = { ...next, reeled: 0, opportunity: false, perfect: false }
        break
      case 'MOVE_STARTED':
        if (event.move === 'dash') {
          score('stop', !view.reeling)
          next = {
            ...next,
            opportunity:
              view.cooldownTicksLeft === 0 ||
              events.some((e) => e.kind === 'GAVE_LINE'),
            perfect: false,
          }
        } else next = { ...next, reeled: 0 }
        break
      case 'GAVE_LINE':
        if (event.perfect) next = { ...next, perfect: true, opportunity: true }
        break
      case 'LOST':
        if (event.reason === 'EARLY' || event.reason === 'LATE')
          score('hook', false)
        if (event.reason === 'LINE_BREAK') score('stop', false)
        if (event.reason === 'SLIP') score('reel', false)
        break
    }
  }
  const stage = view.stage
  if (stage?.kind === 'MOVE') {
    if (stage.move === 'in') {
      if (view.reeling) next = { ...next, reeled: next.reeled + 1 }
      if (view.stageTick === 59) score('reel', next.reeled >= 45)
    } else if (view.stageTick === 38 && next.opportunity)
      score('give', next.perfect)
  }
  return next
}

export function fightHint(view: Snapshot, coach: Coach): [string, string] {
  const stage = view.stage
  const reel = coach.reel >= 2 ? 'W' : 'Giữ W hoặc chuột trái để thu dây'
  if (stage?.kind === 'NET_READY')
    return ['Cá đã vào tầm!', coach.net >= 2 ? 'F' : 'Nhấn F để vợt cá']
  if (view.lineLoad > 100)
    return [
      'Dây sắp đứt!',
      view.cooldownTicksLeft
        ? 'Thả W và giữ S để hạ cần'
        : 'Thả W và nhấn Space ngay',
    ]
  if (view.rodLoad >= 110) return ['Cần quá tải!', 'Giữ S để hạ ngọn cần']
  if (stage?.kind === 'WARN' && stage.move === 'dash')
    return ['Cá lấy đà', coach.stop >= 2 ? 'Thả W' : 'Thả W và hạ cần bằng S']
  if (stage?.kind === 'MOVE' && stage.move === 'dash') {
    if (view.giveTicksLeft > 0)
      return [
        coach.perfect ? 'Đỡ sốc hoàn hảo!' : 'Đang nhả dây',
        'Chờ cá ngừng lao rồi thu tiếp',
      ]
    if (view.reeling) return ['Cá đang lao!', 'Thả W ngay']
    if (view.cooldownTicksLeft) return ['Cá đang lao', 'Chưa thu dây']
    return [
      'Cá đang lao!',
      coach.give >= 2 ? 'Space' : 'Nhấn Space một lần để nhả dây',
    ]
  }
  if (view.lineLoad < 12) return ['Dây chùng!', reel]
  if (stage?.kind === 'WARN') return ['Cá sắp quay vào', reel]
  if (stage?.kind === 'MOVE')
    return ['Cá quay vào', view.reeling ? 'Đang thu bù' : reel]
  if (view.fightTicks < 60)
    return [view.hook === 'PERFECT' ? 'Giật hoàn hảo!' : 'Đã mắc cá', reel]
  if (view.distanceM <= 3 && view.fishHp > 20 && view.reeling)
    return ['Cá vẫn còn sức', 'Giữ W đến khi cá lấy đà']
  return [
    view.reeling ? 'Đang thu dây' : 'Cá đang nghỉ',
    view.reeling ? 'Thả W khi cá lấy đà' : reel,
  ]
}

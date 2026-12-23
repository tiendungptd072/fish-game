import './utilities.css'
import { useLayoutEffect, useRef } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { MiniMap, WalkPad } from './Controls'
import { shoreLocation, walkKeys } from './runtime/shore'
import { useCast } from './runtime/useCast'
import { maps, fight } from '../../Fishing-Beyond-V6.1.json'
import type { ClientProps, Failure, Snapshot } from '../common/contracts'
import { Tackle } from './Tackle'
import { liftDuration } from './scene/liftMotion'
import { useFishing } from './runtime/useFishing'
import { fightHint, type Coach } from './runtime/coach'
import './start.css'
import './fight.css'

const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 })
const phaseText = {
  READY: ['Chuẩn bị ném', 'Giữ Ném để lấy lực, thả để quăng cần.'],
  CAST: ['Đang ném', 'Đợi phao chạm nước.'],
  PRESENT: ['Đợi cá đến', 'Giữ yên phao.'],
  INSPECT: ['Cá đang rỉa mồi', 'Đợi chóp phao chìm hẳn rồi giật.'],
  BITE: ['Cá đã cắn!', 'Bấm Space hoặc chuột phải để giật.'],
  FIGHT: ['Đã mắc cá', 'Giữ cần ở tư thế trung tính.'],
  LANDED: ['Cá đã mắc câu!', 'Đang nhấc cá lên…'],
  LOST: ['Hụt cá', 'Ném lại để thử một lượt mới.'],
} satisfies Record<Snapshot['phase'], readonly [string, string]>

const failures: Record<Failure, readonly [string, string]> = {
  EARLY: ['Giật quá sớm', 'Cá mới rỉa mồi. Hãy đợi phao chìm hẳn.'],
  LATE: ['Giật quá muộn', 'Hãy giật ngay khi phao chìm.'],
  LINE_BREAK: ['Đứt dây', 'Ngừng thu và nhả ngắn khi cá lao.'],
  ROD_BREAK: ['Gãy cần', 'Hạ ngọn cần khi tải tăng.'],
  SLIP: ['Cá tuột lưỡi', 'Thu bù khi dây chùng.'],
  SPOOL_EMPTY: ['Hết dây', 'Thu lại dây khi cá quay về.'],
}

const previewLinks = {
  ready: 'Chuẩn bị',
  cast: 'Ném',
  wait: 'Chờ',
  inspect: 'Thăm mồi',
  nibble: 'Rỉa',
  bite: 'Cắn',
  rest: 'Nghỉ',
  'warn-in': 'Báo quay vào',
  in: 'Quay vào',
  'warn-dash': 'Báo lao',
  dash: 'Lao',
  danger: 'Quá tải',
  net: 'Chờ vợt',
  won: 'Thắng',
  lost: 'Thua',
}

function getMessage(view: Snapshot, coach: Coach) {
  if (view.failure) return failures[view.failure]
  if (view.catch)
    return [
      'Rô phi · ' + number.format(view.catch.caughtG) + ' g',
      view.hook === 'PERFECT' ? 'Giật hoàn hảo!' : 'Giật đúng lúc!',
    ]
  if (view.phase === 'FIGHT') return fightHint(view, coach)
  if (view.phase === 'BITE' && coach.hook >= 2) return ['Cá đã cắn!', 'Space']
  return phaseText[view.phase]
}

function LoadMeter({ label, value }: { label: string; value: number }) {
  const rod = label === 'Cần'
  const fish = label === 'Sức cá'
  const max = fish ? 100 : rod ? fight.breakRodLoad : 120
  const mark = fish
    ? fight.safeHpMax
    : rod
      ? fight.wearStart
      : fight.breakLineLoad
  const warning = rod
    ? value > fight.wearStart
    : !fish && value > fight.breakLineLoad
  return (
    <div className="load-meter" data-overload={warning}>
      <span>
        {label}
        {warning ? ' !' : ''}
      </span>
      <strong>{warning ? Math.ceil(value) : Math.round(value)}%</strong>
      <span className="load-track" aria-hidden="true">
        <span style={{ width: Math.min((value / max) * 100, 100) + '%' }} />
        <i style={{ left: (mark / max) * 100 + '%' }} />
      </span>
    </div>
  )
}

export function Client(props: ClientProps) {
  const {
    view,
    liftTick,
    nibbleTick,
    input,
    paused,
    changePause,
    retry,
    coach,
    muted,
    toggleMute,
  } = useFishing(props)
  const surface = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const resume = useRef<HTMLButtonElement>(null)
  const live = props.mode === 'live'
  const { phase } = view
  const aiming = live && phase === 'READY'
  const aim = useCast(aiming, input)
  const spot = shoreLocation(aim.position)
  const charging = aim.power !== null
  const distance = aiming ? aim.distance : view.distanceM
  const canHook = phase === 'INSPECT' || phase === 'BITE'
  const canSendHook = canHook || phase === 'CAST' || phase === 'PRESENT'
  const lifting = phase === 'LANDED' && liftTick < liftDuration
  const canPause =
    live &&
    phase !== 'READY' &&
    phase !== 'LOST' &&
    (phase !== 'LANDED' || lifting)
  const fighting = phase === 'FIGHT'
  const net = view.stage?.kind === 'NET_READY'
  const canRetry = phase === 'LOST' || (phase === 'LANDED' && !lifting)
  const nibble =
    phase === 'INSPECT' && nibbleTick !== null && view.tick - nibbleTick < 16
  const signal =
    phase === 'BITE' ? 'bite' : nibble ? 'nibble' : phase.toLowerCase()
  const [title, hint] = lifting
    ? [
        view.hook === 'PERFECT' ? 'Giật hoàn hảo!' : 'Cá đã mắc câu!',
        liftTick < 98 ? 'Giữ Space để ghì cần' : 'Đang nhấc cá lên…',
      ]
    : getMessage(view, coach)

  useLayoutEffect(() => {
    if (live && document.activeElement === document.body)
      surface.current?.focus({ preventScroll: true })
  }, [live])

  useLayoutEffect(() => {
    const element = dialog.current
    if (!element) return
    if (paused && !element.open) {
      element.showModal()
      resume.current?.focus()
    } else if (!paused && element.open) {
      element.close()
      surface.current?.focus({ preventScroll: true })
    }
  }, [paused])

  function act(action: 'cast' | 'hook') {
    if (!live || paused) return
    input.press(action)
    surface.current?.focus({ preventScroll: true })
  }

  function reset() {
    retry()
    if (!paused) surface.current?.focus({ preventScroll: true })
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (
      !live ||
      paused ||
      event.repeat ||
      event.nativeEvent.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return
    const target = event.target
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || target.closest('input, textarea, select, a'))
    )
      return

    if (canPause && (event.code === 'KeyP' || event.code === 'Escape')) {
      event.preventDefault()
      changePause(true)
      return
    }
    if (aiming && walkKeys.some((key) => key === event.code)) {
      event.preventDefault()
      aim.move(event.code, event.code)
      return
    }
    if (aiming && ['ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault()
      aim.begin(event.code, event.code === 'ArrowLeft' ? -1 : 1)
      return
    }
    if (target instanceof HTMLElement && target.closest('button')) {
      if (!target.closest('.cast-button')) return
      if (event.code === 'Enter') {
        event.preventDefault()
        return
      }
    }

    if (event.code === 'Space' && aiming) {
      event.preventDefault()
      aim.begin(event.code)
    } else if (event.code === 'Space' && (canHook || lifting)) {
      event.preventDefault()
      input.key(event.code, true)
      if (canHook) act('hook')
    } else if (event.code === 'KeyJ' && canSendHook) {
      event.preventDefault()
      act('hook')
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!live || paused) return
    if (event.button === 2 && canSendHook) act('hook')
    if (aiming) {
      surface.current?.focus({ preventScroll: true })
      aim.pointer(event)
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (aiming) aim.drag(event)
  }

  return (
    <main
      className="fishing-view"
      data-testid="game"
      data-mode={props.mode}
      data-phase={phase}
      data-stage={view.stage?.kind}
      data-move={
        view.stage && 'move' in view.stage ? view.stage.move : undefined
      }
      data-reeling={view.reeling}
      data-danger={fighting && view.lineLoad > 100 && !net}
      data-lift={phase === 'LANDED' ? liftTick : undefined}
      data-tick={view.tick}
      data-position={spot.x.toFixed(2) + ',' + spot.z.toFixed(2)}
      data-charging={charging}
      data-cast-id={view.castId}
      onKeyDown={onKeyDown}
    >
      <Tackle
        view={phase === 'LANDED' ? { ...view, phaseTick: liftTick } : view}
        nibbleTick={nibbleTick}
        heading={aim.heading}
        position={aim.position}
        distance={distance}
        paused={paused}
        power={aim.power ?? 0}
      />
      <header className="fishing-header">
        <div className="location">
          <MiniMap position={aim.position} heading={aim.heading} />
          <div className="sign">
            <h1>{maps.lake.name}</h1>
            <span>{spot.name}</span>
          </div>
        </div>
        {aiming && (
          <div className="bearing" aria-label="Hướng ném">
            {([-1, 1] as const).map((direction) => (
              <button
                key={direction}
                aria-label={direction < 0 ? 'Xoay trái' : 'Xoay phải'}
                onPointerDown={(event) => aim.pointer(event, direction)}
                onClick={(event) => {
                  if (!event.detail) {
                    aim.nudge(direction)
                  }
                  surface.current?.focus({ preventScroll: true })
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d={direction < 0 ? 'M15 5L8 12l7 7' : 'M9 5l7 7-7 7'} />
                </svg>
                <kbd>{direction < 0 ? '←' : '→'}</kbd>
              </button>
            ))}
            <div className="azimuth">
              <strong>
                {Math.abs(Math.round(aim.heading))}°{' '}
                {Math.round(aim.heading) === 0
                  ? ''
                  : aim.heading < 0
                    ? 'trái'
                    : 'phải'}
              </strong>
              <div style={{ backgroundPositionX: -aim.heading * 2 }} />
            </div>
          </div>
        )}
        {live && (
          <button
            className="quiet-button sound-button"
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            aria-pressed={muted}
            onClick={() => {
              toggleMute()
              surface.current?.focus({ preventScroll: true })
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z" />
              <path
                d={muted ? 'M16 9l6 6m0-6-6 6' : 'M16 8q4 4 0 8m3-11q7 7 0 14'}
              />
            </svg>
          </button>
        )}
        {live && (
          <button
            aria-label="Tạm dừng P"
            className="quiet-button"
            onClick={() => changePause(true)}
            disabled={!canPause}
          >
            <svg
              viewBox="0 0 16 16"
              width="16"
              height="16"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M3 2h3.5v12H3zM10 2h3.5v12H10z" />
            </svg>
            <span>Tạm dừng</span> <kbd>P</kbd>
          </button>
        )}
        {!live && <span className="preview-label">Xem mẫu</span>}
      </header>

      <div
        className="fishing-surface"
        ref={surface}
        tabIndex={live ? 0 : undefined}
        aria-label="Mặt ao câu cá"
        data-signal={signal}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onContextMenu={(event) => {
          if (live && !paused) event.preventDefault()
        }}
      ></div>

      {aiming && (
        <WalkPad
          move={aim.move}
          release={aim.stopMove}
          disabled={charging}
          focus={() => surface.current?.focus({ preventScroll: true })}
        />
      )}
      <footer className="fishing-hud">
        {aiming ? (
          <section className="cast-meter">
            <div className="range">
              <strong>{distance} m</strong>
              {charging && <span>{aim.power}%</span>}
            </div>
            <div
              className="power-track"
              role="meter"
              aria-label="Lực ném"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={aim.power ?? 0}
            >
              <div style={{ width: (aim.power ?? 0) + '%' }} />
              <i style={{ left: (aim.power ?? 0) + '%' }} />
            </div>
          </section>
        ) : (
          !canRetry &&
          !lifting && (
            <section className="fishing-meters" aria-label="Thông số cần câu">
              <div className="rig-summary">
                <span>
                  <strong>{number.format(view.distanceM)}</strong> m
                </span>
                {fighting && (
                  <span>
                    Phanh <strong>{view.brake}</strong>
                  </span>
                )}
              </div>
              {fighting && <LoadMeter label="Sức cá" value={view.fishHp} />}
              {fighting && <LoadMeter label="Dây" value={view.lineLoad} />}
              {fighting && <LoadMeter label="Cần" value={view.rodLoad} />}
              {fighting && (
                <>
                  <div className="vitals">
                    <span>Bám {Math.round(view.grip)}%</span>
                    <span>Bền {Math.round(view.durability)}%</span>
                  </div>
                  {!net && (
                    <div className="technique">
                      <span>Q E · Ép ngang</span>
                      <span>R S · Nâng hạ</span>
                      <span>− + · Phanh</span>
                    </div>
                  )}
                </>
              )}
            </section>
          )
        )}

        <div className="action-status" role="status" aria-atomic="true">
          <h2>{charging ? 'Đang lấy lực · ' + distance + ' m' : title}</h2>
          <p>{charging ? 'Thả để ném' : hint}</p>
        </div>
        <div className="fishing-actions">
          {aiming && (
            <button
              className="action-button cast-button"
              aria-label="Ném Space"
              onPointerDown={(event) => {
                surface.current?.focus({ preventScroll: true })
                aim.pointer(event)
              }}
              onClick={(event) => {
                if (!event.detail) act('cast')
              }}
            >
              <img
                className="fish-icon"
                draggable={false}
                src="/assets/ao-lang/fish.svg"
                alt=""
              />
              <span>{charging ? 'Thả' : 'Ném'}</span>
              <kbd>Space</kbd>
              <small>{charging ? 'Thả để ném' : 'Giữ lấy lực'}</small>
            </button>
          )}
          {live && canHook && (
            <button
              aria-label="Giật cá Space"
              className="action-button"
              data-emphasis={phase === 'BITE'}
              onClick={() => act('hook')}
            >
              {phase === 'BITE' ? (
                <>
                  Giật cá <kbd>Space</kbd>
                </>
              ) : (
                'Chờ…'
              )}
            </button>
          )}
          {live && canRetry && (
            <button className="action-button" onClick={reset}>
              Ném lại
            </button>
          )}
        </div>
      </footer>

      {!live && import.meta.env.DEV && (
        <nav className="preview-links" aria-label="Trạng thái mẫu">
          {Object.entries(previewLinks).map(([id, label]) => (
            <a key={id} href={'?preview=' + id}>
              {label}
            </a>
          ))}
        </nav>
      )}

      <dialog
        ref={dialog}
        className="pause-dialog"
        aria-labelledby="pause-title"
        onCancel={(event) => {
          event.preventDefault()
          changePause(false)
        }}
      >
        <h2 id="pause-title">Đang tạm dừng</h2>
        <p>Lượt câu tiếp tục từ đúng thời điểm này.</p>
        <button
          ref={resume}
          className="action-button"
          onClick={() => changePause(false)}
        >
          Tiếp tục
        </button>
      </dialog>
    </main>
  )
}

import { motion, AnimatePresence } from 'motion/react';
import { FOCUS_PALETTES, RAAG_CLOCK_ID, SONG_PALETTES, resolvePalette, type Palette } from '../data/palettes';
import { setMandala, setPalette, setPicker } from '../app/session';
import { useStore } from '../lib/store';
import { cn } from '../lib/cn';
import { MANDALA_IDS, MANDALA_NAMES, mandalaSvg } from './mandalas';
import { CloseIcon } from './icons';

/** The colour or mandala card, opened from the top bar. Each choice shows a preview. */
export function Pickers() {
  const picker = useStore(s => s.picker);
  return (
    <AnimatePresence>
      {picker && (
        <>
          <motion.div
            key="backdrop"
            aria-hidden="true"
            onClick={() => setPicker(null)}
            className="fixed inset-0 z-[9]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.section
            key={picker}
            role="dialog"
            aria-modal="true"
            aria-label={picker === 'colors' ? 'Colors' : 'Mandala'}
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="fixed right-3 top-[max(64px,calc(env(safe-area-inset-top)_+_56px))] z-10 flex max-h-[min(74dvh,640px)] w-[min(420px,calc(100vw_-_24px))] flex-col overflow-hidden rounded-3xl border border-glass-border sheet-surface shadow-[0_24px_64px_rgba(0,0,0,.18)] backdrop-blur-[24px] backdrop-saturate-[1.3]"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-glass-border/40 px-4 pb-3 pt-4">
              <h2 className="m-0 font-display text-[20px] font-normal">{picker === 'colors' ? 'Colors' : 'Mandala'}</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setPicker(null)}
                className="glass grid size-8 place-items-center rounded-full transition-colors hover:bg-glass-strong"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>
            <div className="themed-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-5 pt-3">
              {picker === 'colors' ? <ColorChoices /> : <MandalaChoices />}
            </div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}

function Orb({ colors, bg }: { colors: string[]; bg: string }) {
  const background = `radial-gradient(circle at 30% 30%, ${colors[0]}, transparent 62%), radial-gradient(circle at 72% 55%, ${colors[2]}, transparent 60%), radial-gradient(circle at 40% 82%, ${colors[3]}, transparent 60%), ${bg}`;
  return <span className="block size-[52px] rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,.28),0_2px_8px_rgba(0,0,0,.08)]" style={{ background }} />;
}

/** Every colour, for any mode, and the raag clock. */
function ColorChoices() {
  const palette = useStore(s => s.palette);
  const raagMode = useStore(s => s.raagMode);
  const prahar = useStore(s => s.prahar);
  const raag: Palette = resolvePalette(RAAG_CLOCK_ID, raagMode, prahar);
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {[...FOCUS_PALETTES, ...SONG_PALETTES].map(p => (
        <Choice key={p.id} active={palette === p.id} label={p.name} onClick={() => setPalette(p.id)}>
          <Orb colors={p.colors} bg={p.bg} />
        </Choice>
      ))}
      <Choice active={palette === RAAG_CLOCK_ID} label="Raag" onClick={() => setPalette(RAAG_CLOCK_ID)}>
        <Orb colors={raag.colors} bg={raag.bg} />
      </Choice>
    </div>
  );
}

/** Eleven sacred-geometry mandalas plus None (12 balanced tiles in 3×4 or 4×3). */
function MandalaChoices() {
  const mandala = useStore(s => s.mandala);
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      <Choice active={mandala === 'none'} label="None" onClick={() => setMandala('none')}>
        <span className="grid size-[56px] place-items-center rounded-full border border-dashed border-ink-soft/60 text-[10px] uppercase tracking-[.12em] text-ink-soft">
          Off
        </span>
      </Choice>
      {MANDALA_IDS.map(id => (
        <Choice key={id} active={mandala === id} label={MANDALA_NAMES[id]} onClick={() => setMandala(id)}>
          <span className="grid size-[56px] place-items-center overflow-hidden rounded-full bg-glass p-1 shadow-[inset_0_0_0_1px_var(--glass-border)]">
            <span
              className="m-thumb block size-full text-ink opacity-85"
              dangerouslySetInnerHTML={{ __html: mandalaSvg(id) }}
            />
          </span>
        </Choice>
      ))}
    </div>
  );
}

function Choice({ active, label, onClick, children }: { active: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2 text-[11.5px] transition-[background,transform] duration-300 hover:bg-glass active:scale-[.96]',
        active && 'bg-glass-strong font-medium',
      )}
    >
      <span className={cn('block rounded-full transition-shadow duration-300', active && 'shadow-[0_0_0_2px_var(--bg),0_0_0_3.5px_var(--ink)]')}>
        {children}
      </span>
      <span className="max-w-full truncate px-0.5">{label}</span>
    </button>
  );
}

import { useStore } from '../state/store';

/** North, in white on the water. Once the map has been moved it is also the way back to the composed view. */
export function Compass({ home }: { home: () => void }) {
  const { phase, selected, wandered } = useStore(), on = phase === 'map' && !selected, back = on && wandered;
  return (
    <button className={`compass recenter ${on ? 'on' : ''} ${back ? 'show' : ''}`} data-ui onClick={home} disabled={!back} title={back ? 'Restore the original view' : undefined} aria-label="Compass, north is up. Restore the original view">
      <svg viewBox="-50 -62 100 112" aria-hidden="true">
        <circle className="turn" r="22" />
        <path className="star" d="M0-42L5-5 34 0 5 5 0 34-5 5-34 0-5-5Z" />
        <text className="n" y="-47">N</text><text x="42" y="4.500">E</text><text y="47">S</text><text x="-43" y="4.500">W</text>
      </svg>
    </button>
  );
}

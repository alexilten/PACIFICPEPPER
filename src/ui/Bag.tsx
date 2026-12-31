import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import qrcode from 'qrcode-generator';
import { sauces } from '../content/sauces';
import { file, getRate } from '../state/host';
import { count, subtotal, toSats, usd, useBag, type Lines } from '../commerce/bag';

const Apple = () => <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" /></svg>;
const Coin = () => <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#FBF7EC" /><path d="M9 6.500h4.200a2.600 2.600 0 0 1 0 5.200H9zM9 11.700h4.900a2.900 2.900 0 0 1 0 5.800H9zM10.600 4.600v1.900M13 4.600v1.900M10.600 17.500v1.900M13 17.500v1.900M7.400 6.500H9v11H7.400" fill="none" stroke="#B4722E" strokeWidth="1.700" strokeLinejoin="round" /></svg>;

function Rows({ lines, edit }: { lines: Lines; edit?: boolean }) {
  const change = useBag((b) => b.change);
  return (
    <ul className="rows">
      {sauces.filter((s) => lines[s.id]).map((s) => (
        <li key={s.id} style={{ '--c': s.color } as CSSProperties}>
          <img src={file(s.bottleAsset)} alt="" width={520} height={1656} />
          <div><b><i />{s.location}</b><span>{s.legend}</span>
            {edit ? <p className="count"><button onClick={() => change(s.id, lines[s.id] - 1)} aria-label={`One less ${s.location}`}>−</button><output>{lines[s.id]}</output><button onClick={() => change(s.id, lines[s.id] + 1)} aria-label={`One more ${s.location}`}>+</button></p> : <p className="count still">× {lines[s.id]}</p>}
          </div>
          <em>{usd(Math.round(s.price * 100) * lines[s.id])}</em>
        </li>
      ))}
    </ul>
  );
}

/** A code whose corners are the map's own rings. In preview it holds a sentence, never a payment request. */
function Code({ text }: { text: string }) {
  const { n, d } = useMemo(() => { const q = qrcode(0, 'Q'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = ''; const eye = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c) && !eye(r, c)) d += `M${c + 0.04} ${r + 0.5}a.46.46 0 1 0 .92 0a.46.46 0 1 0-.92 0`; return { n, d }; }, [text]);
  return <svg className="code" viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label="Preview code. It is not a payment request."><path d={d} />{[[3.5, 3.5], [n - 3.5, 3.5], [3.5, n - 3.5]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="3" fill="none" stroke="currentColor" /><circle cx={x} cy={y} r="1.55" /></g>)}</svg>;
}

function Invoice({ cents }: { cents: number }) {
  const settle = useBag((b) => b.settle), [rate, setRate] = useState<number | null>(null), [left, setLeft] = useState(900), [chain, setChain] = useState(false);
  useEffect(() => { let on = true; getRate().then((n) => on && setRate(n)).catch(() => {}); const end = Date.now() + 900e3, id = setInterval(() => setLeft(Math.max(0, Math.round((end - Date.now()) / 1000))), 1000); return () => { on = false; clearInterval(id); }; }, []);
  return (
    <div className="invoice">
      <div className="tabs" role="group" aria-label="Bitcoin network"><button aria-pressed={!chain} onClick={() => setChain(false)}>Lightning</button><button aria-pressed={chain} onClick={() => setChain(true)}>On-chain</button></div>
      <Code text={`Coastal Works checkout preview. Not a payment request. ${chain ? 'On-chain' : 'Lightning'}.`} />
      <p className="sats">{rate ? <><b>{toSats(cents, rate).toLocaleString('en-US')}</b> sats</> : 'Sats shown when the rate loads'}</p>
      <p className="fine">{usd(cents)} before shipping. {chain ? 'Confirms in about ten minutes or more.' : 'Settles in seconds.'}</p>
      <p className="wait"><i />Waiting for payment<span>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span></p>
      <button className="ghost" onClick={() => settle('bitcoin')}>Preview the paid screen →</button>
    </div>
  );
}

export function Bag() {
  const { open, step, lines, paid, rail, set, settle } = useBag(), ref = useRef<HTMLDialogElement>(null), cents = subtotal(lines);
  useEffect(() => {
    const el = ref.current!; if (open && !el.open) { el.showModal(); return; }
    if (!open && el.open) { const t = setTimeout(() => el.close(), 380); return () => clearTimeout(t); }
  }, [open]);
  // the map and the sauce panel listen on the window; while the bag is open the keys are its own
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); set({ open: false }); } }; addEventListener('keydown', k, true); return () => removeEventListener('keydown', k, true); }, [open, set]);
  useEffect(() => { if (step !== 'apple') return; const t = setTimeout(() => settle('apple'), 2600); return () => clearTimeout(t); }, [step, settle]);
  useEffect(() => { ref.current?.querySelector('.slip')?.scrollTo(0, 0); }, [step]);
  const shut = () => { set({ open: false }); setTimeout(() => !useBag.getState().open && set({ step: 'bag' }), 400); };
  const go = (e: FormEvent) => { e.preventDefault(); set({ step: 'invoice' }); };
  const title = { bag: 'Your bag', apple: 'Apple Pay', address: 'Where should it go?', invoice: 'Pay with bitcoin', receipt: 'On its way' }[step];
  return (
    <dialog ref={ref} className={`bag ${open ? 'in' : ''}`} aria-label={title} data-ui onCancel={(e) => { e.preventDefault(); shut(); }} onClick={(e) => e.target === e.currentTarget && shut()}>
      <div className="slip">
        <header>
          {(step === 'address' || step === 'invoice') && <button className="back" onClick={() => set({ step: step === 'invoice' ? 'address' : 'bag' })} aria-label="Back">←</button>}
          <h2>{title}</h2><button className="shut" onClick={shut} aria-label="Close the bag"><svg viewBox="0 0 20 20" width="17" height="17" stroke="currentColor" strokeWidth="1.2"><path d="M4 4l12 12M16 4L4 16" /></svg></button>
        </header>
        <p className="notice">Preview. No payment is taken and nothing ships.</p>
        {step === 'bag' && (count(lines) ? <>
          <Rows lines={lines} edit />
          <div className="total"><p><span>Subtotal</span><b>{usd(cents)}</b></p><p className="fine">Shipping and tax are added before you pay.</p></div>
          <div className="pay">
            <button className="apple" onClick={() => set({ step: 'apple' })} aria-label="Pay with Apple Pay"><Apple />Pay</button>
            <button className="btc" onClick={() => set({ step: 'address' })}><Coin />Bitcoin</button>
          </div>
        </> : <div className="empty"><svg viewBox="-50 -50 100 100" width="92" aria-hidden="true">{[12, 24, 36, 47].map((r, i) => <circle key={r} r={r} fill="none" stroke="#DA843B" strokeWidth={2.6 - i * 0.6} />)}<circle r="5" fill="#DA843B" /></svg><p>Nothing packed yet.</p><button className="ghost" onClick={shut}>Back to the coast →</button></div>)}
        {step === 'apple' && <div className="apple-wait"><span><Apple /></span><p>Apple’s own payment sheet opens here.</p><p className="fine">It confirms the address and total with Face ID or Touch ID.</p></div>}
        {step === 'address' && <form onSubmit={go} autoComplete="off">
          <p className="fine lead">Bitcoin doesn’t carry an address, so we ask once. In this preview nothing you type is saved or sent.</p>
          <label>Email<input type="email" required placeholder="For your receipt" /></label><label>Name<input required /></label><label>Street<input required /></label>
          <div className="pair"><label>City<input required /></label><label>State<input required maxLength={2} /></label><label>ZIP<input required inputMode="numeric" pattern="\d{5}" title="Five digits" /></label></div>
          <button className="btc wide" type="submit"><Coin />Continue to bitcoin</button>
        </form>}
        {step === 'invoice' && <Invoice cents={cents} />}
        {step === 'receipt' && <div className="receipt"><p className="stamp"><b>Preview</b><span>{rail === 'apple' ? 'Apple Pay' : 'Bitcoin'}</span></p><p>Thank you. This is where the order number and tracking will live.</p><Rows lines={paid} /><div className="total"><p><span>Subtotal</span><b>{usd(subtotal(paid))}</b></p></div><button className="ghost" onClick={shut}>Back to the coast →</button></div>}
      </div>
    </dialog>
  );
}

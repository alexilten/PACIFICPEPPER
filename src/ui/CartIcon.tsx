import { count, useBag } from '../commerce/bag';

export const CartIcon = () => {
  const n = useBag((b) => count(b.lines)), set = useBag((b) => b.set);
  return (
    <button className="cart" data-ui onClick={() => set({ open: true })} aria-label={n ? `Bag, ${n} ${n === 1 ? 'bottle' : 'bottles'}` : 'Bag, empty'}>
      <svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" strokeLinecap="round">
        <path d="M6.2 9.5h15.6l1 14H5.2z" />
        <path d="M10.2 12.4V8.2a3.8 3.8 0 0 1 7.6 0v4.2" />
      </svg>
      {n > 0 && <b key={n}>{n}</b>}
    </button>
  );
};

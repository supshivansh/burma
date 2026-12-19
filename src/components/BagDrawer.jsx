import React from 'react';
import { findItem, getLookTotal, getSizeOptions, LOOKS, money } from '../data/looks.js';

export function calculateBagTotals(bag) {
  let subtotal = 0;
  const qtyByItem = {};
  for (const entry of bag) {
    const found = findItem(entry.itemId);
    if (!found) continue;
    subtotal += found.item.price * entry.qty;
    qtyByItem[entry.itemId] = (qtyByItem[entry.itemId] || 0) + entry.qty;
  }

  let discount = 0;
  for (const look of LOOKS) {
    const completeSets = Math.min(...look.items.map((it) => qtyByItem[it.id] || 0));
    if (completeSets > 0) {
      discount += getLookTotal(look) * 0.1 * completeSets;
    }
  }
  return { subtotal, discount, total: Math.max(0, subtotal - discount) };
}

export default function BagDrawer({
  open,
  bag,
  orderConfirmed,
  onClose,
  onExploreRunway,
  onRemove,
  onChangeSize,
  onChangeQty,
  onCheckout,
  onResetConfirmed,
}) {
  const count = bag.reduce((sum, entry) => sum + entry.qty, 0);
  const { subtotal, discount, total } = calculateBagTotals(bag);

  return (
    <>
      <div
        aria-hidden={!open}
        onClick={onClose}
        className={`fixed inset-0 z-80 bg-drawer/48 transition-opacity duration-320 ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        id="bagDrawer"
        role="dialog"
        aria-modal="true"
        aria-label="Styling bag"
        aria-hidden={!open}
        className={`dark-scope bag-drawer fixed top-0 right-0 bottom-0 z-85 flex w-[min(480px,100vw)] flex-col bg-drawer text-drawer-ink ${
          open ? 'is-open' : ''
        }`}
      >
        <div className="flex shrink-0 items-center justify-between px-[clamp(22px,3vw,36px)] pt-7 pb-4">
          <div className="flex items-baseline gap-3">
            <h2 className="text-[clamp(24px,2.2vw,30px)] font-medium leading-[1.05] tracking-[-0.035em]">
              Styling bag
            </h2>
            <span className="text-[13px] text-drawer-muted">
              {count} {count === 1 ? 'piece' : 'pieces'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close styling bag"
            className="grid h-10 w-10 place-items-center rounded-full text-drawer-ink/78 hover:bg-white/8 hover:text-white"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="M3 3L15 15M15 3L3 15"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-[clamp(22px,3vw,36px)] pt-2 pb-6">
          {orderConfirmed ? (
            <div className="flex flex-col gap-3.5 py-9">
              <span className="text-[11px] uppercase tracking-[0.06em] text-drawer-muted">
                Preview Reservation
              </span>
              <h3 className="text-[26px] font-medium tracking-[-0.03em]">
                Bag reserved ({orderConfirmed.ref})
              </h3>
              <p className="text-[14px] leading-[1.55] text-drawer-price">
                {orderConfirmed.count}{' '}
                {orderConfirmed.count === 1 ? 'piece' : 'pieces'} totaling{' '}
                {money(orderConfirmed.total)} held in this browser preview. No payment was
                taken.
              </p>
              <button
                type="button"
                onClick={onResetConfirmed}
                className="mt-2 self-start bg-[#f2f0ec] px-[22px] py-[13px] text-[13px] font-semibold text-ink hover:bg-white"
              >
                Return to Runway
              </button>
            </div>
          ) : bag.length === 0 ? (
            <div className="flex h-full flex-col items-start justify-center gap-3 py-10">
              <h3 className="text-[22px] font-medium tracking-[-0.025em]">
                Your styling bag is empty.
              </h3>
              <p className="max-w-[30ch] text-[14px] leading-[1.5] text-drawer-muted">
                Select any look on the floor and tap a dot or the plus icon to add pieces or
                complete a full look for 10% off.
              </p>
              <button
                type="button"
                onClick={onExploreRunway}
                className="mt-2 bg-[#f2f0ec] px-[22px] py-[13px] text-[13px] font-semibold text-ink hover:bg-white"
              >
                Explore Runway
              </button>
            </div>
          ) : (
            bag.map((entry) => {
              const found = findItem(entry.itemId);
              if (!found) return null;
              const { look, item } = found;
              return (
                <div
                  key={entry.key}
                  className="grid grid-cols-[78px_1fr] gap-4 border-b border-white/8 py-[18px]"
                >
                  <div className="h-[86px] w-[78px] overflow-hidden bg-card-bg">
                    <img
                      src={item.image}
                      alt={item.name}
                      width={78}
                      height={86}
                      className="block h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="mb-0.5 text-[11px] capitalize text-drawer-muted">
                          Look {look.id} · {look.word}
                        </p>
                        <h3 className="text-[15px] font-medium text-drawer-ink">{item.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(entry.key)}
                        aria-label={`Remove ${item.name} from bag`}
                        className="grid h-7 w-7 place-items-center text-[18px] text-drawer-muted hover:text-white"
                      >
                        &times;
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2.5">
                      <select
                        value={entry.size}
                        aria-label={`Change size for ${item.name}`}
                        onChange={(e) => onChangeSize(entry.key, e.target.value)}
                        className="cursor-pointer border border-white/16 bg-drawer-elevated px-2.5 py-1.5 text-[12px] text-drawer-ink"
                      >
                        {getSizeOptions(item).map((sz) => (
                          <option key={sz} value={sz}>
                            Size {sz}
                          </option>
                        ))}
                      </select>
                      <div className="inline-flex items-center border border-white/16">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.name}`}
                          onClick={() => onChangeQty(entry.key, -1)}
                          className="grid h-7 w-7 place-items-center text-[14px]"
                        >
                          &minus;
                        </button>
                        <span className="min-w-[26px] text-center text-[12px] tabular-nums">
                          {entry.qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.name}`}
                          onClick={() => onChangeQty(entry.key, 1)}
                          className="grid h-7 w-7 place-items-center text-[14px]"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-[13.5px] tabular-nums text-drawer-price">
                        {money(item.price * entry.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {!orderConfirmed && bag.length > 0 && (
          <div className="border-t border-white/8 bg-drawer-surface px-[clamp(22px,3vw,36px)] pt-5 pb-[26px]">
            <div className="mb-2.5 flex justify-between text-[13.5px] tabular-nums text-drawer-price">
              <span>Subtotal</span>
              <span id="bagSubtotal">{money(subtotal)}</span>
            </div>
            {discount > 0.001 && (
              <div className="mb-2.5 flex justify-between text-[13.5px] tabular-nums text-[#cdd8fa]">
                <span>Complete look discount (10%)</span>
                <span id="bagDiscount">-{money(discount)}</span>
              </div>
            )}
            <div className="mt-3 flex justify-between border-t border-white/8 pt-3 text-[16px] font-semibold tabular-nums text-drawer-ink">
              <span>Estimated total</span>
              <span id="bagTotal">{money(total)}</span>
            </div>
            <p className="mt-2.5 mb-3.5 text-[11.5px] text-drawer-muted">
              Interactive preview storefront. No payment is processed.
            </p>
            <button
              type="button"
              id="bagCheckoutBtn"
              onClick={onCheckout}
              className="h-[52px] w-full bg-[#f2f0ec] text-[14px] font-semibold text-ink transition-colors hover:bg-white"
            >
              Reserve styling bag
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

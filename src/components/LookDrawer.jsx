import React, { useEffect, useRef, useState } from 'react';
import { getLookTotal, getSizeOptions, money } from '../data/looks.js';

export default function LookDrawer({
  look,
  open,
  activeItemIdx,
  expandedItemIdx,
  selectedSizes,
  addedIds,
  onClose,
  onFocusItem,
  onResetZoom,
  onExpandItem,
  onSelectSize,
  onAddPiece,
  onAddFullLook,
}) {
  const scrollRef = useRef(null);
  const rowRefs = useRef([]);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    if (expandedItemIdx !== null && rowRefs.current[expandedItemIdx]) {
      const t = setTimeout(() => {
        rowRefs.current[expandedItemIdx]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 120);
      return () => clearTimeout(t);
    }
  }, [expandedItemIdx]);

  const handleScroll = () => {
    if (activeItemIdx !== null || !scrollRef.current) return;
    const max = scrollRef.current.scrollHeight - scrollRef.current.clientHeight;
    setScrollPct(max > 4 ? scrollRef.current.scrollTop / max : 0);
  };

  const total = getLookTotal(look);
  const discounted = total * 0.9;
  const showProgress = activeItemIdx !== null || scrollPct > 0.01;
  const progressX =
    activeItemIdx !== null ? `${activeItemIdx * 100}%` : `${scrollPct * 316}%`;

  return (
    <aside
      id="lookDrawer"
      aria-label="In this look"
      aria-hidden={!open}
      className="dark-scope look-drawer fixed top-0 right-0 bottom-0 z-50 flex w-1/2 flex-col bg-drawer text-drawer-ink"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between px-[clamp(24px,3.6vw,52px)] pt-[clamp(24px,3.8vh,38px)] pb-4">
        <div className="flex items-baseline gap-3">
          <h2 className="text-[clamp(24px,2.45vw,34px)] font-medium leading-[1.05] tracking-[-0.035em] text-drawer-ink">
            In this look
          </h2>
          <span className="text-[13px] font-normal text-drawer-muted">
            {look.items.length} pieces
          </span>
        </div>
        <button
          type="button"
          id="closeLookDrawerBtn"
          onClick={onClose}
          aria-label="Close look drawer"
          className="grid h-10 w-10 place-items-center rounded-full text-drawer-ink/78 transition-colors hover:bg-white/8 hover:text-white active:scale-92"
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

      {/* Slim white focus / scroll progress indicator */}
      <div aria-hidden="true" className="relative mx-[clamp(24px,3.6vw,52px)] mb-2.5 h-[3px] shrink-0">
        <div
          className={`drawer-progress-fill absolute top-0 left-0 h-full w-[24%] bg-drawer-ink ${
            showProgress ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transform: `translateX(${progressX})` }}
        />
      </div>

      {/* Item list */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="look-items-scroll flex-1 overflow-y-auto px-[clamp(24px,3.6vw,52px)] pt-1.5 pb-5"
      >
        <div
          className="flex flex-col"
          onMouseLeave={() => {
            if (expandedItemIdx === null) onResetZoom();
            else onFocusItem(expandedItemIdx);
          }}
        >
          {look.items.map((item, idx) => {
            const isAdded = addedIds.has(item.id);
            const isExpanded = expandedItemIdx === idx;
            const isActive = activeItemIdx === idx;
            const selectedSize = selectedSizes[item.id] || item.defaultSize;

            return (
              <article
                key={item.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                data-item-idx={idx}
                onMouseEnter={() => onFocusItem(idx)}
                className={`look-item-row relative border-b border-white/6 py-[clamp(14px,2.2vh,22px)] ${
                  isAdded ? 'is-added' : ''
                } ${isExpanded ? 'is-expanded' : ''} ${isActive ? 'is-active' : ''}`}
              >
                <div className="grid grid-cols-[clamp(82px,7.6vw,118px)_1fr_44px] items-center gap-[clamp(16px,2vw,28px)]">
                  <button
                    type="button"
                    aria-label={`Zoom onto ${item.name}`}
                    onClick={() => onExpandItem(idx)}
                    className="look-item-thumb relative block aspect-[1/1.08] w-full overflow-hidden bg-card-bg"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      width={120}
                      height={130}
                      className="block h-full w-full object-cover transition-transform duration-450"
                    />
                    <span
                      aria-hidden="true"
                      className="look-item-num absolute top-[7px] right-[7px] grid h-[22px] w-[22px] place-items-center rounded-full bg-ink text-[10.5px] font-semibold text-white transition-colors"
                    >
                      {item.number}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label={`Inspect ${item.name}`}
                    onClick={() => onExpandItem(idx)}
                    className="flex flex-col gap-[5px] py-1.5 text-left"
                  >
                    <span className="text-[11.5px] tracking-[0.01em] text-drawer-muted">
                      {item.category}
                    </span>
                    <span className="text-[clamp(16px,1.4vw,20px)] font-medium leading-[1.2] tracking-[-0.02em] text-drawer-ink">
                      {item.name}
                    </span>
                    <span className="text-[14px] tabular-nums text-drawer-price">
                      {money(item.price)}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={
                      isExpanded
                        ? `Collapse ${item.name} size options`
                        : isAdded
                          ? `${item.name} saved in bag. Choose another size.`
                          : `Select size for ${item.name}`
                    }
                    onClick={() => onExpandItem(idx)}
                    className={`look-item-action grid h-[42px] w-[42px] place-items-center rounded-full border transition-all active:scale-92 ${
                      isExpanded
                        ? 'border-[#f2f0ec] bg-[#f2f0ec] text-ink'
                        : isAdded
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-ink'
                          : 'border-white/8 bg-drawer-elevated text-drawer-ink hover:bg-[#302e2f]'
                    }`}
                  >
                    {isExpanded ? (
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                        <path
                          d="M2.5 2.5L11.5 11.5M11.5 2.5L2.5 11.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    ) : isAdded ? (
                      <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
                        <path
                          d="M2.5 8L6 11.5L12.5 4"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                        <path
                          d="M7 1.75V12.25M1.75 7H12.25"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </button>
                </div>

                {/* Smooth expanding size picker accordion */}
                <div className="look-item-panel-wrap">
                  <div className="overflow-hidden">
                    <div className="pt-5 pb-1.5">
                      <span className="mb-3 block text-[11.5px] text-drawer-muted">
                        {item.sizeLabel}
                      </span>
                      <div
                        role="group"
                        aria-label={`${item.sizeLabel} options for ${item.name}`}
                        className="mb-4 flex flex-wrap gap-[9px]"
                      >
                        {getSizeOptions(item).map((sz) => {
                          const sel = sz === selectedSize;
                          return (
                            <button
                              key={sz}
                              type="button"
                              data-size={sz}
                              aria-pressed={sel}
                              onClick={() => onSelectSize(item.id, sz)}
                              className={`grid h-11 min-w-11 place-items-center rounded-full border px-2.5 text-[12.5px] font-medium transition-colors ${
                                sel
                                  ? 'border-[#f2f0ec] bg-[#f2f0ec] text-ink'
                                  : 'border-white/22 text-drawer-ink hover:border-white/65'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => onAddPiece(look.id, item, selectedSize, idx)}
                        className="add-piece-btn grid h-12 w-full place-items-center bg-[var(--accent)] text-[13.5px] font-semibold tracking-[-0.01em] text-ink transition-colors hover:bg-[var(--accent-hover)] active:scale-[0.99]"
                      >
                        Add to bag
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Pinned bundle footer */}
      <div className="shrink-0 border-t border-white/6 bg-drawer-surface px-[clamp(24px,3.6vw,52px)] pt-[18px] pb-[clamp(20px,3.2vh,30px)]">
        <div className="mb-3.5 flex items-center justify-between">
          <div>
            <p className="mb-0.5 text-[15px] font-medium text-drawer-ink">Complete the look</p>
            <p className="text-[12px] text-drawer-muted">All three pieces, one tap.</p>
          </div>
          <span className="whitespace-nowrap rounded-full bg-[var(--accent)] px-3 py-1.5 text-[11px] font-semibold tracking-[-0.01em] text-ink transition-colors duration-450">
            Save 10%
          </span>
        </div>
        <button
          type="button"
          id="addFullLookBtn"
          onClick={onAddFullLook}
          className="flex h-[54px] w-full items-center justify-between bg-[var(--accent)] px-[22px] text-[14px] font-semibold tracking-[-0.01em] text-ink transition-colors hover:bg-[var(--accent-hover)] active:scale-[0.992]"
        >
          <span>Add full look</span>
          <span className="flex items-center gap-2.5 tabular-nums">
            <span className="text-[12.5px] font-normal text-ink/50 line-through">
              {money(total)}
            </span>
            <span id="bundlePriceNew" className="text-[14.5px] font-semibold text-ink">
              {money(discounted)}
            </span>
          </span>
        </button>
      </div>
    </aside>
  );
}

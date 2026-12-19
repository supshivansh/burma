import React, { useState } from 'react';
import { getLookTotal, JOURNAL_ENTRIES, LOOKS, money } from '../data/looks.js';

const CATEGORIES = ['All', 'Outerwear', 'Knitwear', 'Sweats', 'Jeans', 'Trousers', 'Sneakers', 'Footwear'];

export function NewInView({ onAddQuick, onJumpToLook }) {
  const [cat, setCat] = useState('All');

  const rows = [];
  LOOKS.forEach((look, lookIdx) => {
    look.items.forEach((item, itemIdx) => {
      if (cat === 'All' || item.category === cat) {
        rows.push({ look, lookIdx, item, itemIdx });
      }
    });
  });

  return (
    <section
      aria-label="New in pieces"
      className="min-h-dvh bg-paper pt-[106px] pb-[84px] text-ink"
    >
      <div className="mx-auto max-w-[1320px] px-[clamp(20px,3vw,48px)]">
        <div className="mb-[42px] flex flex-wrap items-end justify-between gap-5 border-b border-ink/10 pb-6">
          <div>
            <p className="mb-1.5 text-[12px] text-ink-soft">Season Floor</p>
            <h2 className="text-[clamp(28px,3.2vw,46px)] font-medium leading-[1.06] tracking-[-0.035em]">
              All twenty-seven pieces.
            </h2>
          </div>
          <div role="tablist" aria-label="Filter by category" className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const active = c === cat;
              return (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-cat={c}
                  onClick={() => setCat(c)}
                  className={`rounded-full border px-3.5 py-2 text-[12.5px] font-medium transition-colors ${
                    active
                      ? 'border-ink bg-ink text-paper'
                      : 'border-ink/20 text-ink hover:border-ink/50'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-x-[22px] gap-y-8">
          {rows.map(({ look, lookIdx, item, itemIdx }) => (
            <article key={item.id} className="catalog-card group flex flex-col">
              <div className="relative mb-3 aspect-[1/1.08] overflow-hidden bg-card-bg">
                <img
                  src={item.image}
                  alt={item.name}
                  width={320}
                  height={346}
                  loading="lazy"
                  className="block h-full w-full object-cover transition-transform duration-450 group-hover:scale-[1.04]"
                />
                <span
                  className="absolute top-2.5 left-2.5 px-2.5 py-1 text-[11px] font-medium capitalize text-ink"
                  style={{ backgroundColor: look.accent }}
                >
                  Look {look.id} · {look.word}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="mb-0.5 text-[11.5px] text-ink-soft">{item.category}</p>
                  <h3 className="text-[15px] font-medium tracking-[-0.015em]">{item.name}</h3>
                </div>
                <span className="text-[13.5px] tabular-nums text-ink-muted">
                  {money(item.price)}
                </span>
              </div>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => onAddQuick(look.id, item)}
                  className="h-[38px] flex-1 bg-ink text-[12.5px] font-medium text-paper transition-opacity hover:opacity-85"
                >
                  Add ({item.defaultSize})
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToLook(lookIdx, itemIdx)}
                  className="h-[38px] border border-ink/20 px-3 text-[12px] font-medium hover:border-ink"
                >
                  View look
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CollectionView({ onBack, onJumpToLook }) {
  return (
    <section
      aria-label="Full lookbook collection"
      className="min-h-dvh bg-paper pt-[106px] pb-[84px] text-ink"
    >
      <div className="mx-auto max-w-[1320px] px-[clamp(20px,3vw,48px)]">
        <div className="mb-[42px] flex flex-wrap items-end justify-between gap-5 border-b border-ink/10 pb-6">
          <div>
            <p className="mb-1.5 text-[12px] text-ink-soft">Lookbook Archive</p>
            <h2 className="text-[clamp(28px,3.2vw,46px)] font-medium leading-[1.06] tracking-[-0.035em]">
              Nine looks, side by side.
            </h2>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="border border-ink px-[18px] py-2.5 text-[13px] font-medium transition-colors hover:bg-ink hover:text-paper"
          >
            Back to Runway
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {LOOKS.map((look, idx) => (
            <button
              key={look.id}
              type="button"
              onClick={() => onJumpToLook(idx, null)}
              className="collection-card group flex cursor-pointer flex-col text-left"
            >
              <div
                className="relative mb-3 flex aspect-[3/4] items-end justify-center overflow-hidden"
                style={{
                  background: `linear-gradient(180deg, ${look.bgTop} 0%, ${look.bgLow} 100%)`,
                }}
              >
                <span className="absolute top-3 left-3.5 z-3 text-[12px] font-semibold">
                  {look.id}
                </span>
                <span
                  className="pointer-events-none absolute inset-0 grid place-items-center text-[clamp(58px,7.5vw,112px)] font-medium lowercase tracking-[-0.05em]"
                  style={{ color: look.wordColor }}
                >
                  {look.word}
                </span>
                <img
                  src={look.modelImage}
                  alt={`Look ${look.id} ${look.title}`}
                  width={360}
                  height={540}
                  loading="lazy"
                  className="relative z-2 h-[92%] w-auto object-contain transition-transform duration-500 group-hover:scale-[1.045]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-2.5">
                <h3 className="text-[17px] font-medium tracking-[-0.02em]">{look.title}</h3>
                <span className="text-[13.5px] tabular-nums text-ink-muted">
                  {money(getLookTotal(look) * 0.9)} set
                </span>
              </div>
              <p className="mt-1 text-[12.5px] leading-[1.45] text-ink-soft">
                {look.seasonNote}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function JournalView({ onBack, onJumpToLook }) {
  return (
    <section aria-label="Bruma Journal" className="min-h-dvh bg-paper pt-[106px] pb-[84px] text-ink">
      <div className="mx-auto max-w-[1320px] px-[clamp(20px,3vw,48px)]">
        <div className="mb-[42px] flex flex-wrap items-end justify-between gap-5 border-b border-ink/10 pb-6">
          <div>
            <p className="mb-1.5 text-[12px] text-ink-soft">Studio Journal</p>
            <h2 className="text-[clamp(28px,3.2vw,46px)] font-medium leading-[1.06] tracking-[-0.035em]">
              Fabric, colour, and proportion.
            </h2>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="border border-ink px-[18px] py-2.5 text-[13px] font-medium transition-colors hover:bg-ink hover:text-paper"
          >
            Back to Runway
          </button>
        </div>

        <div className="flex flex-col gap-14">
          {JOURNAL_ENTRIES.map((entry, idx) => {
            const look = LOOKS[entry.lookIndex];
            const even = idx % 2 === 1;
            return (
              <article
                key={entry.id}
                className="journal-row grid grid-cols-1 items-center gap-[clamp(24px,4vw,60px)] md:grid-cols-[1.05fr_1fr]"
              >
                <div
                  className={`relative flex aspect-[4/3] items-end justify-center overflow-hidden ${
                    even ? 'md:order-2' : ''
                  }`}
                  style={{
                    background: `linear-gradient(180deg, ${look.bgTop} 0%, ${look.bgLow} 100%)`,
                  }}
                >
                  <span
                    className="absolute inset-0 grid place-items-center text-[clamp(72px,11vw,150px)] font-medium lowercase tracking-[-0.055em]"
                    style={{ color: look.wordColor }}
                  >
                    {look.word}
                  </span>
                  <img
                    src={look.modelImage}
                    alt={`Look ${look.id} editorial preview`}
                    width={420}
                    height={630}
                    loading="lazy"
                    className="relative z-2 h-[94%] object-contain"
                  />
                </div>
                <div>
                  <p className="mb-2.5 text-[12px] text-ink-soft">{entry.tag}</p>
                  <h3 className="mb-3 text-[clamp(24px,2.5vw,34px)] font-medium leading-[1.12] tracking-[-0.03em]">
                    {entry.title}
                  </h3>
                  <p className="mb-5 max-w-[44ch] text-[15px] leading-[1.6] text-ink-muted">
                    {entry.excerpt}
                  </p>
                  <button
                    type="button"
                    onClick={() => onJumpToLook(entry.lookIndex, null)}
                    className="border border-ink px-[18px] py-2.5 text-[13px] font-medium transition-colors hover:bg-ink hover:text-paper"
                  >
                    Inspect Look {look.id}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import React from 'react';

const NAV_ITEMS = [
  { id: 'new-in', label: 'New in' },
  { id: 'collection', label: 'Collection' },
  { id: 'runway', label: 'Runway' },
  { id: 'journal', label: 'Journal' },
];

export default function Header({
  view,
  drawerOpen,
  bagCount,
  mobileMenuOpen,
  onBrandClick,
  onSelectView,
  onOpenBag,
  onToggleMobileMenu,
}) {
  const isRunwaySplit = drawerOpen && view === 'runway';

  return (
    <>
      <header
        className={`bruma-header fixed top-0 left-0 z-60 flex h-[68px] items-center justify-between ${
          isRunwaySplit
            ? 'w-full px-[22px] md:w-1/2 md:px-[clamp(18px,2.2vw,34px)]'
            : 'w-full px-[clamp(22px,3vw,48px)]'
        } ${
          view !== 'runway'
            ? 'border-b border-ink/8 bg-[#f5f3ef]/92 backdrop-blur-md'
            : ''
        }`}
        style={
          isRunwaySplit
            ? {
                background:
                  'linear-gradient(180deg, color-mix(in srgb, var(--bg-top) 78%, transparent) 0%, transparent 100%)',
              }
            : undefined
        }
      >
        <button
          type="button"
          onClick={onBrandClick}
          aria-label="Bruma. Return to Runway"
          className="inline-flex min-h-[40px] items-center whitespace-nowrap text-[clamp(18px,1.35vw,23px)] font-semibold leading-none tracking-[-0.04em] text-ink"
        >
          Bruma.
        </button>

        <nav
          aria-label="Primary navigation"
          className={`hidden items-center md:flex ${
            isRunwaySplit ? 'gap-[clamp(10px,1.25vw,20px)]' : 'gap-[clamp(14px,1.9vw,30px)]'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`bruma-nav-link relative whitespace-nowrap py-1.5 font-medium tracking-[-0.01em] text-ink transition-opacity duration-200 hover:opacity-65 ${
                  active ? 'is-active' : ''
                } ${
                  isRunwaySplit
                    ? 'text-[clamp(11.5px,0.8vw,13px)]'
                    : 'text-[clamp(12.5px,0.88vw,14px)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            id="bagNavBtn"
            onClick={onOpenBag}
            aria-haspopup="dialog"
            aria-controls="bagDrawer"
            className={`bruma-nav-link relative whitespace-nowrap py-1.5 font-medium tracking-[-0.01em] text-ink transition-opacity duration-200 hover:opacity-65 ${
              isRunwaySplit
                ? 'text-[clamp(11.5px,0.8vw,13px)]'
                : 'text-[clamp(12.5px,0.88vw,14px)]'
            }`}
          >
            Bag (<span id="bagCount">{bagCount}</span>)
          </button>
        </nav>

        <button
          type="button"
          id="mobileMenuBtn"
          onClick={onToggleMobileMenu}
          aria-label="Open menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobileNavDrawer"
          className="flex h-11 w-11 flex-col items-center justify-center gap-[6px] md:hidden"
        >
          <span
            className={`block h-[1.5px] w-[22px] bg-ink transition-transform duration-250 ${
              mobileMenuOpen ? 'translate-y-[3.75px] rotate-45' : ''
            }`}
          />
          <span
            className={`block h-[1.5px] w-[22px] bg-ink transition-transform duration-250 ${
              mobileMenuOpen ? '-translate-y-[3.75px] -rotate-45' : ''
            }`}
          />
        </button>
      </header>

      <div
        id="mobileNavDrawer"
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-x-0 bottom-0 top-[68px] z-58 bg-[#f6f4f0]/98 backdrop-blur-md transition-all duration-300 md:hidden ${
          mobileMenuOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-2.5 opacity-0'
        }`}
      >
        <div className="flex flex-col gap-2.5 px-6 py-7">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`border-b border-ink/8 py-3 text-left text-[28px] font-medium tracking-[-0.03em] ${
                view === item.id ? 'text-ink' : 'text-ink-muted'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenBag}
            className="border-b border-ink/8 py-3 text-left text-[28px] font-medium tracking-[-0.03em] text-ink"
          >
            Bag (<span>{bagCount}</span>)
          </button>
        </div>
      </div>
    </>
  );
}

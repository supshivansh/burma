import React, { useEffect, useRef, useState } from 'react';
import { money, shortestDelta } from '../data/looks.js';

export default function RunwayStage({
  looks,
  activeIndex,
  drawerOpen,
  activeItemIdx,
  expandedItemIdx,
  showPinsLookIdx,
  onGoToLook,
  onOpenDrawer,
  onResetZoom,
  onFocusItem,
  onExpandItem,
}) {
  const pointerStartRef = useRef(null);
  const dragMovedRef = useRef(false);
  const wheelLockRef = useRef(false);

  // Dual crossfading background gradients
  const [bgState, setBgState] = useState(() => {
    const start = looks[activeIndex];
    const g = `linear-gradient(180deg, ${start.bgTop} 0%, ${start.bgMid} 54%, ${start.bgLow} 82%, ${start.bgFloor} 100%)`;
    return { active: 'A', gradA: g, gradB: g };
  });

  // Dual sliding giant display word
  const [wordState, setWordState] = useState(() => ({
    slot: 'A',
    textA: looks[activeIndex].word,
    classA: 'is-current',
    textB: '',
    classB: '',
    prevIdx: activeIndex,
  }));

  useEffect(() => {
    const look = looks[activeIndex];
    const g = `linear-gradient(180deg, ${look.bgTop} 0%, ${look.bgMid} 54%, ${look.bgLow} 82%, ${look.bgFloor} 100%)`;
    setBgState((prev) =>
      prev.active === 'A'
        ? { active: 'B', gradA: prev.gradA, gradB: g }
        : { active: 'A', gradA: g, gradB: prev.gradB }
    );

    setWordState((prev) => {
      if (prev.prevIdx === activeIndex) return prev;
      const dir = shortestDelta(activeIndex, prev.prevIdx, looks.length) >= 0 ? 1 : -1;
      const nextSlot = prev.slot === 'A' ? 'B' : 'A';
      return {
        slot: nextSlot,
        textA: nextSlot === 'A' ? look.word : prev.textA,
        textB: nextSlot === 'B' ? look.word : prev.textB,
        classA: nextSlot === 'A' ? (dir >= 0 ? 'enter-from-right' : 'enter-from-left') : dir >= 0 ? 'exit-to-left' : 'exit-to-right',
        classB: nextSlot === 'B' ? (dir >= 0 ? 'enter-from-right' : 'enter-from-left') : dir >= 0 ? 'exit-to-left' : 'exit-to-right',
        prevIdx: activeIndex,
      };
    });

    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setWordState((prev) => ({
          ...prev,
          classA: prev.slot === 'A' ? 'is-current' : prev.classA,
          classB: prev.slot === 'B' ? 'is-current' : prev.classB,
        }));
      });
    });

    return () => cancelAnimationFrame(raf);
  }, [activeIndex, looks]);

  const handlePointerDown = (e) => {
    if (drawerOpen || e.button !== 0) return;
    if (e.target.closest('.hotspot-pin, .mobile-shop-btn')) return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    dragMovedRef.current = false;
  };

  useEffect(() => {
    const handleMove = (e) => {
      if (!pointerStartRef.current) return;
      const dx = e.clientX - pointerStartRef.current.x;
      const dy = e.clientY - pointerStartRef.current.y;
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
        dragMovedRef.current = true;
      }
    };
    const handleUp = (e) => {
      if (!pointerStartRef.current) return;
      const dx = e.clientX - pointerStartRef.current.x;
      const dy = e.clientY - pointerStartRef.current.y;
      pointerStartRef.current = null;
      if (dragMovedRef.current && Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy)) {
        onGoToLook(activeIndex + (dx < 0 ? 1 : -1));
        setTimeout(() => {
          dragMovedRef.current = false;
        }, 60);
      } else {
        dragMovedRef.current = false;
      }
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [activeIndex, onGoToLook]);

  const handleWheel = (e) => {
    if (drawerOpen) return;
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    if (absX > 28 && absX > absY && !wheelLockRef.current) {
      e.preventDefault();
      wheelLockRef.current = true;
      onGoToLook(activeIndex + (e.deltaX > 0 ? 1 : -1));
      setTimeout(() => {
        wheelLockRef.current = false;
      }, 420);
    }
  };

  const activeLook = looks[activeIndex];
  const activeZoomItem =
    drawerOpen && activeItemIdx !== null ? activeLook.items[activeItemIdx] : null;

  return (
    <main className="relative h-dvh w-full overflow-hidden select-none" aria-label="Runway lookbook carousel">
      {/* Dual crossfading studio gradient layers */}
      <div
        aria-hidden="true"
        className={`stage-bg-layer pointer-events-none absolute inset-0 ${
          bgState.active === 'A' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ background: bgState.gradA }}
      />
      <div
        aria-hidden="true"
        className={`stage-bg-layer pointer-events-none absolute inset-0 ${
          bgState.active === 'B' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ background: bgState.gradB }}
      />
      <div aria-hidden="true" className="stage-vignette pointer-events-none absolute inset-0" />

      {/* Stage inner viewport (shrinks to left 50% when Look Drawer opens) */}
      <div
        className="stage-viewport absolute inset-y-0 left-0 overflow-hidden"
        onPointerDown={handlePointerDown}
        onWheel={handleWheel}
      >
        {/* Giant background typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-2 grid place-items-center overflow-hidden pb-[4vh]"
        >
          <span
            className={`stage-word whitespace-nowrap lowercase ${wordState.classA}`}
          >
            {wordState.textA}
          </span>
          <span
            className={`stage-word whitespace-nowrap lowercase ${wordState.classB}`}
          >
            {wordState.textB}
          </span>
        </div>

        {/* Circular 3D depth-of-field runway carousel */}
        <div
          className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center"
          role="region"
          aria-roledescription="carousel"
          aria-label="Nine menswear looks"
        >
          {looks.map((look, idx) => {
            const delta = shortestDelta(idx, activeIndex, looks.length);
            const isActive = idx === activeIndex;
            const isZoomed = isActive && Boolean(activeZoomItem);
            const zoomScale = isZoomed ? activeZoomItem.focus.scale : 1;
            const zoomOrigin = isZoomed
              ? `${activeZoomItem.focus.originX}% ${activeZoomItem.focus.originY}%`
              : '50% 50%';
            const zoomTransform = isZoomed
              ? `translate3d(${activeZoomItem.focus.panX}%, ${activeZoomItem.focus.panY}%, 0) scale(${zoomScale})`
              : 'translate3d(0, 0, 0) scale(1)';

            return (
              <div
                key={look.id}
                data-idx={idx}
                data-pos={delta}
                className={`look-slide ${isZoomed ? 'is-zoomed' : ''} ${
                  idx === showPinsLookIdx && !drawerOpen ? 'show-pins' : ''
                }`}
              >
                {/* Multi-layer photorealistic studio floor shadow rig */}
                <div
                  aria-hidden="true"
                  className={`look-shadow-rig pointer-events-none absolute inset-0 ${
                    isZoomed ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  {/* 1. True silhouette directional studio cast shadow */}
                  <img
                    src={look.modelImage}
                    alt=""
                    width={900}
                    height={1350}
                    decoding="async"
                    className="look-cast-shadow pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom"
                  />

                  {/* 2. Wide diffused studio floor ambient occlusion puddle */}
                  <div
                    className="look-ambient-shadow pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full"
                    style={{
                      bottom: `${Math.max(0.2, Math.min(...look.feet.map((f) => f.bot)) - 1.1)}%`,
                    }}
                  />

                  {/* 3. Per-shoe tight contact AO shadows anchored flush to shoe soles */}
                  {look.feet.map((foot, fIdx) => (
                    <React.Fragment key={fIdx}>
                      <span
                        className={`look-shoe-ao pointer-events-none absolute -translate-x-1/2 rounded-full ${
                          foot.lifted ? 'is-lifted' : ''
                        }`}
                        style={{
                          left: `${foot.x}%`,
                          bottom: `${foot.lifted ? foot.bot - 1.55 : foot.bot + 0.12}%`,
                          width: `${foot.w * (foot.lifted ? 1.28 : 1.08)}%`,
                          opacity: foot.op * 0.72,
                        }}
                      />
                      <span
                        className={`look-shoe-contact pointer-events-none absolute -translate-x-1/2 rounded-full ${
                          foot.lifted ? 'is-lifted' : ''
                        }`}
                        style={{
                          left: `${foot.x}%`,
                          bottom: `${foot.lifted ? foot.bot - 1.15 : foot.bot + 0.34}%`,
                          width: `${foot.w * (foot.lifted ? 0.86 : 0.82)}%`,
                          opacity: foot.op,
                        }}
                      />
                    </React.Fragment>
                  ))}
                </div>

                <div
                  className="look-figure-zoom relative h-full w-full"
                  style={{
                    transformOrigin: zoomOrigin,
                    transform: zoomTransform,
                    '--pin-inv': String(1 / zoomScale),
                  }}
                >
                  <button
                    type="button"
                    aria-label={`Inspect look ${look.id}, ${look.word}`}
                    onClick={() => {
                      if (dragMovedRef.current) return;
                      if (!isActive) onGoToLook(idx);
                      else if (!drawerOpen) onOpenDrawer();
                      else onResetZoom();
                    }}
                    className="relative block h-full w-full cursor-pointer"
                  >
                    <img
                      src={look.modelImage}
                      alt={`Look ${look.id} ${look.title}: ${look.items.map((i) => i.name).join(', ')}`}
                      width={900}
                      height={1350}
                      decoding="async"
                      fetchPriority={idx === 0 ? 'high' : undefined}
                      className="pointer-events-none block h-full w-full object-contain object-bottom"
                    />
                  </button>

                  {look.items.map((item, itemIdx) => {
                    const pinActive = isActive && activeItemIdx === itemIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-item-idx={itemIdx}
                        style={{ left: `${item.pin.x}%`, top: `${item.pin.y}%` }}
                        aria-label={`Shop piece ${item.number}: ${item.name}, ${money(item.price)}`}
                        onMouseEnter={() => {
                          if (drawerOpen && isActive) onFocusItem(itemIdx);
                        }}
                        onMouseLeave={() => {
                          if (drawerOpen && isActive && expandedItemIdx === null) {
                            onResetZoom();
                          }
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isActive) {
                            onGoToLook(idx);
                            return;
                          }
                          if (!drawerOpen) onOpenDrawer(itemIdx);
                          else onExpandItem(itemIdx);
                        }}
                        className={`hotspot-pin absolute z-32 grid h-[26px] w-[26px] cursor-pointer place-items-center ${
                          pinActive ? 'is-active' : ''
                        }`}
                      >
                        <span className="hotspot-dot relative grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full bg-white text-[11px] font-semibold text-ink">
                          {item.number}
                        </span>
                        <span className="hotspot-label pointer-events-none absolute top-1/2 left-[calc(100%+9px)] whitespace-nowrap rounded-full bg-white px-3 py-[5px] text-[11.5px] font-medium tracking-[-0.01em] text-ink shadow-[0_4px_16px_rgba(0,0,0,0.14)]">
                          {item.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="sr-only" aria-live="polite">
          Look {activeLook.id}, {activeLook.word}: {activeLook.title}
        </div>

        {/* Bottom-left editorial copy */}
        <div className="stage-copy pointer-events-none absolute bottom-[32px] left-[20px] z-35 max-w-[215px] md:bottom-[clamp(24px,3.8vh,40px)] md:left-[clamp(22px,3vw,48px)] md:max-w-none">
          <h1 className="mb-1.5 text-[21px] font-medium leading-[1.08] tracking-[-0.035em] text-ink md:text-[clamp(24px,2.55vw,38px)]">
            Nine looks, one floor.
          </h1>
          <p className="text-[11px] leading-[1.42] text-ink-muted md:text-[clamp(11px,0.85vw,13px)]">
            Each one stands on its own colour.
          </p>
          <p className="text-[11px] leading-[1.42] text-ink-muted md:text-[clamp(11px,0.85vw,13px)]">
            Tap a dot to shop the piece.
          </p>
        </div>

        {/* Mobile CTA */}
        <button
          type="button"
          id="mobileShopBtn"
          onClick={() => onOpenDrawer()}
          className={`mobile-shop-btn absolute right-5 bottom-[36px] z-36 inline-flex h-11 items-center justify-center bg-ink px-[18px] text-[13px] font-medium text-drawer-ink transition-opacity md:hidden ${
            drawerOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          Shop this look
        </button>
      </div>
    </main>
  );
}

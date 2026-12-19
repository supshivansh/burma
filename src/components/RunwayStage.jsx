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
  const dockRef = useRef(null);
  const [hoveredThumb, setHoveredThumb] = useState(null);
  const [dockCursorX, setDockCursorX] = useState(null);
  const [poppedIdx, setPoppedIdx] = useState(null);
  const thumbRefs = useRef([]);

  const triggerOrbClick = (idx) => {
    setPoppedIdx(idx);
    onGoToLook(idx);
    setTimeout(() => setPoppedIdx((cur) => (cur === idx ? null : cur)), 520);
  };

  const handleDockMouseMove = (e) => {
    if (!dockRef.current) return;
    const rect = dockRef.current.getBoundingClientRect();
    setDockCursorX(e.clientX - rect.left);
  };

  const handleDockMouseLeave = () => {
    setDockCursorX(null);
    setHoveredThumb(null);
  };

  const getOrbMetrics = (idx, isActive) => {
    const activeDist = Math.abs(idx - activeIndex);
    let scale = 1;
    let liftY = 0;
    let rotY = 0;
    let padX = 0;
    let zIndex = 5;

    // Gentle resting 3D arc around active look (zero overlapping orbs!)
    if (isActive) {
      scale = 1.24;
      liftY = -9;
      padX = 8;
      zIndex = 30;
    } else if (activeDist === 1) {
      scale = 1.03;
      liftY = -2.5;
      rotY = idx < activeIndex ? 11 : -11;
      padX = 2;
      zIndex = 16;
    } else if (activeDist === 2) {
      scale = 0.97;
      liftY = -0.5;
      rotY = idx < activeIndex ? 15 : -15;
      zIndex = 10;
    } else {
      scale = 0.93;
      rotY = idx < activeIndex ? 18 : -18;
      zIndex = 6;
    }

    // Live magnetic macOS-style 3D wave when hovering across dock
    if (dockCursorX !== null && thumbRefs.current[idx] && dockRef.current) {
      const dockRect = dockRef.current.getBoundingClientRect();
      const elRect = thumbRefs.current[idx].getBoundingClientRect();
      const center = elRect.left - dockRect.left + elRect.width / 2;
      const dist = center - dockCursorX;
      const sigma = 64;
      const wave = Math.exp(-(dist * dist) / (2 * sigma * sigma));
      scale = Math.max(scale, 0.95 + wave * 0.36);
      liftY = Math.min(liftY, -(wave * 13));
      rotY = Math.max(-18, Math.min(18, -(dist / 92) * 15));
      padX = Math.max(padX, wave * 9);
      zIndex = Math.max(zIndex, Math.round(wave * 34) + 5);
    }

    return {
      transform: `perspective(900px) translate3d(0, ${liftY.toFixed(1)}px, 0) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
      padX,
      zIndex,
      liftY,
    };
  };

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
    if (e.target.closest('.thumb-bar, .hotspot-pin, .mobile-shop-btn')) return;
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
                <div
                  aria-hidden="true"
                  className={`look-shadow pointer-events-none absolute bottom-[0.8%] left-1/2 h-[4.2%] w-[54%] -translate-x-1/2 rounded-full ${
                    isZoomed ? 'opacity-0' : 'opacity-100'
                  }`}
                />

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
        <div className="stage-copy pointer-events-none absolute bottom-[104px] left-[20px] z-35 max-w-[215px] md:bottom-[clamp(18px,3.2vh,36px)] md:left-[clamp(22px,3vw,48px)] md:max-w-none">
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
          className={`mobile-shop-btn absolute right-5 bottom-[114px] z-36 inline-flex h-11 items-center justify-center bg-ink px-[18px] text-[13px] font-medium text-drawer-ink transition-opacity md:hidden ${
            drawerOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          Shop this look
        </button>

        {/* Floating 3D round glass orb dock */}
        <div
          aria-label="Look selector"
          className="thumb-bar thumb-dock absolute bottom-[18px] left-1/2 z-38 flex w-[calc(100%-20px)] max-w-fit -translate-x-1/2 items-center justify-center gap-1.5 rounded-full px-2 py-1.5 md:bottom-[clamp(18px,3vh,32px)] md:w-auto md:gap-2.5 md:px-3 md:py-2"
        >
          {/* Ambient floor glow tinted with active look */}
          <div
            aria-hidden="true"
            className="dock-ambient-glow pointer-events-none absolute -inset-x-6 -bottom-3 h-8 rounded-full opacity-55 blur-xl"
            style={{ background: activeLook.wordColor }}
          />

          <button
            type="button"
            id="prevLookBtn"
            aria-label="Previous look"
            onClick={() => triggerOrbClick((activeIndex - 1 + looks.length) % looks.length)}
            className="dock-arrow group relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink md:h-10 md:w-10"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
              className="transition-transform duration-250 group-hover:-translate-x-0.5"
            >
              <path
                d="M11.5 3.75L6.25 9L11.5 14.25"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div
            ref={dockRef}
            role="tablist"
            aria-label="Looks 01 to 09"
            onMouseMove={handleDockMouseMove}
            onMouseLeave={handleDockMouseLeave}
            className="thumb-strip relative z-10 flex h-[50px] items-center gap-[5px] px-1 md:h-[62px] md:gap-[12px] md:px-2.5"
          >
            {looks.map((look, idx) => {
              const isActive = idx === activeIndex;
              const isHovered = hoveredThumb === idx;
              const orbStyle = getOrbMetrics(idx, isActive);
              const showTag = isHovered && !isActive;

              return (
                <div
                  key={look.id}
                  ref={(el) => {
                    thumbRefs.current[idx] = el;
                  }}
                  className="orb-slot relative flex items-center justify-center"
                  style={{
                    zIndex: isHovered ? 50 : orbStyle.zIndex,
                    paddingLeft: `${orbStyle.padX.toFixed(1)}px`,
                    paddingRight: `${orbStyle.padX.toFixed(1)}px`,
                  }}
                >
                  {/* Floating micro tooltip sitting cleanly above lifted orb */}
                  <span
                    aria-hidden="true"
                    className={`dock-orb-tooltip pointer-events-none absolute -top-[48px] left-1/2 z-60 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[10px] font-medium tracking-[-0.01em] text-white shadow-[0_8px_20px_rgba(20,19,21,0.3)] ${
                      showTag ? 'is-shown' : ''
                    }`}
                  >
                    {look.id} · {look.word}
                  </span>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Look ${look.id}: ${look.word}`}
                    data-idx={idx}
                    onClick={() => triggerOrbClick(idx)}
                    onMouseEnter={() => setHoveredThumb(idx)}
                    onFocus={() => setHoveredThumb(idx)}
                    onBlur={() => setHoveredThumb(null)}
                    style={{
                      transform: orbStyle.transform,
                      '--orb-tint': look.thumbBg,
                      '--orb-accent': look.wordColor,
                    }}
                    className={`thumb-orb relative flex items-center justify-center rounded-full ${
                      isActive ? 'is-active' : ''
                    } ${poppedIdx === idx ? 'is-pop' : ''}`}
                  >
                    {/* Inner clipped 3D sphere portrait framing face + outfit clearly */}
                    <span className="orb-surface absolute inset-0 overflow-hidden rounded-full">
                      <img
                        src={look.modelImage}
                        alt=""
                        width={96}
                        height={144}
                        className="pointer-events-none block h-[210%] w-full translate-y-[4%] object-cover object-top"
                      />
                      {/* Specular curved 3D glass dome highlight */}
                      <span aria-hidden="true" className="orb-gloss pointer-events-none absolute inset-0 rounded-full" />
                    </span>

                    {/* Number micro-chip sitting cleanly on upper-right rim */}
                    <span
                      aria-hidden="true"
                      className={`orb-num pointer-events-none absolute -top-[3px] -right-[3px] z-20 grid place-items-center rounded-full text-[7.5px] font-semibold leading-none tracking-[-0.02em] ${
                        isActive ? 'is-active' : ''
                      }`}
                    >
                      {look.id}
                    </span>

                    {/* Active subtle grounded pill bar directly below orb */}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="orb-active-dot pointer-events-none absolute -bottom-[7px] left-1/2 h-[3px] w-3.5 -translate-x-1/2 rounded-full bg-ink"
                      />
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            id="nextLookBtn"
            aria-label="Next look"
            onClick={() => triggerOrbClick((activeIndex + 1) % looks.length)}
            className="dock-arrow group relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink md:h-10 md:w-10"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
              className="transition-transform duration-250 group-hover:translate-x-0.5"
            >
              <path
                d="M6.5 3.75L11.75 9L6.5 14.25"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </main>
  );
}

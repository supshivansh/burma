import React, { useCallback, useEffect, useRef, useState } from 'react';
import { findItem, LOOKS } from './data/looks.js';
import Header from './components/Header.jsx';
import RunwayStage from './components/RunwayStage.jsx';
import LookDrawer from './components/LookDrawer.jsx';
import BagDrawer, { calculateBagTotals } from './components/BagDrawer.jsx';
import { CollectionView, JournalView, NewInView } from './components/EditorialViews.jsx';

const STORAGE_KEY = 'bruma_styling_bag_v1';

function loadInitialBag() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((e) => e && findItem(e.itemId) && e.qty > 0);
  } catch {
    return [];
  }
}

export default function App() {
  const [view, setView] = useState('runway');
  const [activeIndex, setActiveIndex] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeItemIdx, setActiveItemIdx] = useState(null);
  const [expandedItemIdx, setExpandedItemIdx] = useState(null);
  const [showPinsLookIdx, setShowPinsLookIdx] = useState(null);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [bag, setBag] = useState(loadInitialBag);
  const [orderConfirmed, setOrderConfirmed] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef(null);

  const addedIds = new Set(bag.map((b) => b.itemId));
  const bagCount = bag.reduce((sum, entry) => sum + entry.qty, 0);
  const activeLook = LOOKS[activeIndex];

  // Sync dynamic CSS theme tokens & body state classes
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--bg-top', activeLook.bgTop);
    root.setProperty('--bg-mid', activeLook.bgMid);
    root.setProperty('--bg-low', activeLook.bgLow);
    root.setProperty('--bg-floor', activeLook.bgFloor);
    root.setProperty('--word-color', activeLook.wordColor);
    root.setProperty('--accent', activeLook.accent);
    root.setProperty('--accent-hover', activeLook.accentHover);
  }, [activeLook]);

  useEffect(() => {
    document.body.classList.remove('view-runway', 'view-new-in', 'view-collection', 'view-journal');
    document.body.classList.add(`view-${view}`);
    document.body.classList.toggle('drawer-open', drawerOpen && view === 'runway');
  }, [view, drawerOpen]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage errors
    }
  }, [bag]);

  const showToast = useCallback((msg) => {
    clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    setToastVisible(true);
    toastTimerRef.current = setTimeout(() => {
      setToastVisible(false);
    }, 2600);
  }, []);

  const goToLook = useCallback((targetIdx) => {
    const len = LOOKS.length;
    const wrapped = ((targetIdx % len) + len) % len;
    setActiveIndex(wrapped);
    setActiveItemIdx(null);
    setExpandedItemIdx(null);
  }, []);

  const openLookDrawer = useCallback(
    (focusIdx = null) => {
      setShowPinsLookIdx(activeIndex);
      setDrawerOpen(true);
      if (focusIdx !== null) {
        setExpandedItemIdx(focusIdx);
        setTimeout(() => setActiveItemIdx(focusIdx), 140);
      } else {
        setExpandedItemIdx(null);
        setActiveItemIdx(null);
      }
    },
    [activeIndex]
  );

  const closeLookDrawer = useCallback(() => {
    setDrawerOpen(false);
    setExpandedItemIdx(null);
    setActiveItemIdx(null);
    setShowPinsLookIdx(activeIndex);
  }, [activeIndex]);

  const addEntryToBag = useCallback((lookId, itemId, size, qty = 1) => {
    setOrderConfirmed(null);
    const key = `${itemId}__${size}`;
    setBag((prev) => {
      const existing = prev.find((b) => b.key === key);
      if (existing) {
        return prev.map((b) => (b.key === key ? { ...b, qty: b.qty + qty } : b));
      }
      return [...prev, { key, lookId, itemId, size, qty }];
    });
  }, []);

  const handleAddPiece = (lookId, item, size, itemIdx) => {
    addEntryToBag(lookId, item.id, size, 1);
    setExpandedItemIdx(null);
    setActiveItemIdx(itemIdx);
    showToast('Piece saved to your styling bag');
  };

  const handleAddFullLook = () => {
    const look = LOOKS[activeIndex];
    look.items.forEach((item) => {
      const sz = selectedSizes[item.id] || item.defaultSize;
      addEntryToBag(look.id, item.id, sz, 1);
    });
    setExpandedItemIdx(null);
    showToast('Full look saved to your styling bag');
  };

  const handleSelectView = (nextView) => {
    setMobileMenuOpen(false);
    setView(nextView);
    if (nextView !== 'runway') {
      setDrawerOpen(false);
      setExpandedItemIdx(null);
      setActiveItemIdx(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleJumpToLook = (lookIdx, itemIdx = null) => {
    setView('runway');
    setActiveIndex(lookIdx);
    setShowPinsLookIdx(lookIdx);
    setDrawerOpen(true);
    setExpandedItemIdx(itemIdx);
    setActiveItemIdx(itemIdx);
  };

  const handleBrandClick = () => {
    if (view !== 'runway') handleSelectView('runway');
    else if (drawerOpen) closeLookDrawer();
    else goToLook(0);
  };

  const handleExpandItem = (itemIdx) => {
    setExpandedItemIdx((prev) => {
      const next = prev === itemIdx ? null : itemIdx;
      setActiveItemIdx(next);
      return next;
    });
  };

  const handleChangeBagSize = (oldKey, nextSize) => {
    setBag((prev) => {
      const target = prev.find((b) => b.key === oldKey);
      if (!target) return prev;
      const nextKey = `${target.itemId}__${nextSize}`;
      if (nextKey === oldKey) return prev;
      const dupe = prev.find((b) => b.key === nextKey);
      if (dupe) {
        return prev
          .filter((b) => b.key !== oldKey)
          .map((b) => (b.key === nextKey ? { ...b, qty: b.qty + target.qty } : b));
      }
      return prev.map((b) =>
        b.key === oldKey ? { ...b, size: nextSize, key: nextKey } : b
      );
    });
  };

  const handleChangeBagQty = (key, delta) => {
    setBag((prev) =>
      prev
        .map((b) => (b.key === key ? { ...b, qty: b.qty + delta } : b))
        .filter((b) => b.qty > 0)
    );
  };

  const handleCheckout = () => {
    const { total } = calculateBagTotals(bag);
    const ref = `BR-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderConfirmed({ ref, count: bagCount, total });
    setBag([]);
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (bagOpen) {
          setBagOpen(false);
          return;
        }
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          return;
        }
        if (expandedItemIdx !== null) {
          setExpandedItemIdx(null);
          setActiveItemIdx(null);
          return;
        }
        if (drawerOpen) {
          closeLookDrawer();
          return;
        }
      }
      if (view !== 'runway' || bagOpen) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToLook(activeIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToLook(activeIndex + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, bagOpen, closeLookDrawer, drawerOpen, expandedItemIdx, goToLook, mobileMenuOpen, view]);

  return (
    <div className="relative min-h-dvh w-full">
      <Header
        view={view}
        drawerOpen={drawerOpen}
        bagCount={bagCount}
        mobileMenuOpen={mobileMenuOpen}
        onBrandClick={handleBrandClick}
        onSelectView={handleSelectView}
        onOpenBag={() => {
          setMobileMenuOpen(false);
          setBagOpen(true);
        }}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
      />

      {view === 'runway' && (
        <div className="relative h-dvh w-full overflow-hidden">
          <RunwayStage
            looks={LOOKS}
            activeIndex={activeIndex}
            drawerOpen={drawerOpen}
            activeItemIdx={activeItemIdx}
            expandedItemIdx={expandedItemIdx}
            showPinsLookIdx={showPinsLookIdx}
            onGoToLook={goToLook}
            onOpenDrawer={openLookDrawer}
            onResetZoom={() => setActiveItemIdx(null)}
            onFocusItem={(idx) => setActiveItemIdx(idx)}
            onExpandItem={handleExpandItem}
          />
          <LookDrawer
            look={activeLook}
            open={drawerOpen}
            activeItemIdx={activeItemIdx}
            expandedItemIdx={expandedItemIdx}
            selectedSizes={selectedSizes}
            addedIds={addedIds}
            onClose={closeLookDrawer}
            onFocusItem={(idx) => setActiveItemIdx(idx)}
            onResetZoom={() => setActiveItemIdx(null)}
            onExpandItem={handleExpandItem}
            onSelectSize={(itemId, sz) =>
              setSelectedSizes((prev) => ({ ...prev, [itemId]: sz }))
            }
            onAddPiece={handleAddPiece}
            onAddFullLook={handleAddFullLook}
          />
        </div>
      )}

      {view === 'new-in' && (
        <NewInView
          onAddQuick={(lookId, item) => {
            addEntryToBag(lookId, item.id, item.defaultSize, 1);
            showToast('Piece saved to your styling bag');
          }}
          onJumpToLook={handleJumpToLook}
        />
      )}

      {view === 'collection' && (
        <CollectionView
          onBack={() => handleSelectView('runway')}
          onJumpToLook={handleJumpToLook}
        />
      )}

      {view === 'journal' && (
        <JournalView
          onBack={() => handleSelectView('runway')}
          onJumpToLook={handleJumpToLook}
        />
      )}

      <BagDrawer
        open={bagOpen}
        bag={bag}
        orderConfirmed={orderConfirmed}
        onClose={() => setBagOpen(false)}
        onExploreRunway={() => {
          setBagOpen(false);
          handleSelectView('runway');
        }}
        onRemove={(key) => setBag((prev) => prev.filter((b) => b.key !== key))}
        onChangeSize={handleChangeBagSize}
        onChangeQty={handleChangeBagQty}
        onCheckout={handleCheckout}
        onResetConfirmed={() => {
          setOrderConfirmed(null);
          setBagOpen(false);
          handleSelectView('runway');
        }}
      />

      <div
        id="toast"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`bruma-toast pointer-events-none fixed bottom-[clamp(12px,2vh,18px)] left-1/2 z-100 whitespace-nowrap rounded-[2px] bg-card-bg px-[18px] py-[9px] text-[12px] font-medium tracking-[-0.01em] text-ink shadow-[0_8px_28px_rgba(0,0,0,0.22)] ${
          toastVisible ? 'is-visible' : ''
        }`}
      >
        {toastMsg}
      </div>
    </div>
  );
}

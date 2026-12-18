import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';

import styles from './BottomSheet.module.css';

const DEFAULT_THRESHOLD = 120;

const focusableSelector =
  'a[href],button,input,select,textarea,summary,[tabindex],[contenteditable="true"]';

const overflowProperties = ['overflow-x', 'overflow-y'] as const;
type Lock = {
  sheets: HTMLElement[];
  previous: { property: (typeof overflowProperties)[number]; value: string; priority: string }[];
};
const locks = new WeakMap<Document, Lock>();
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  header?: ReactNode;
  children?: ReactNode;
  threshold?: number;
  overlayClassName?: string;
  headerClassName?: string;
  sheetClassName?: string;
  contentClassName?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  closeLabel?: string;
}

function getTabStops(sheet: HTMLElement) {
  return Array.from(sheet.querySelectorAll<HTMLElement>(focusableSelector)).filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.matches(':disabled') &&
      !element.closest('[inert], [aria-hidden="true"]') &&
      element.getClientRects().length > 0 &&
      sheet.ownerDocument.defaultView?.getComputedStyle(element).visibility === 'visible',
  );
}

export default function BottomSheet({
  isOpen,
  onClose,
  header,
  children,
  threshold = DEFAULT_THRESHOLD,
  overlayClassName = '',
  headerClassName = '',
  sheetClassName = '',
  contentClassName = '',
  ariaLabel = 'Bottom sheet',
  ariaLabelledBy,
  closeLabel = 'Close',
}: BottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const drag = useRef<{ id: number; start: number; distance: number } | null>(null);
  const [offset, setOffset] = useState<number | null>(null);
  useClientLayoutEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useClientLayoutEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    sheet.inert = !isOpen;
    if (!isOpen) {
      drag.current = null;
      setOffset(null);
      return;
    }

    const doc = sheet.ownerDocument;
    const focused = doc.activeElement as HTMLElement | null;
    const body = doc.body.style;
    let lock = locks.get(doc);
    if (!lock) {
      lock = {
        sheets: [],
        previous: overflowProperties.map((property) => ({
          property,
          value: body.getPropertyValue(property),
          priority: body.getPropertyPriority(property),
        })),
      };
      locks.set(doc, lock);
      body.setProperty('overflow', 'hidden');
    }
    const activeLock = lock;
    activeLock.sheets.push(sheet);
    const isTop = () => activeLock.sheets.at(-1) === sheet;
    const focusSheet = () => sheet.focus({ preventScroll: true });

    const containFocus = (event: FocusEvent) => {
      if (isTop() && !sheet.contains(event.target as Node)) focusSheet();
    };
    const onKey = (event: KeyboardEvent) => {
      if (!isTop() || event.defaultPrevented || event.isComposing) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const stops = getTabStops(sheet);
      const first = stops[0];
      const last = stops.at(-1);
      const current = doc.activeElement;
      if (!first || !last) {
        event.preventDefault();
        focusSheet();
      } else if (!stops.some((item) => item === current)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    doc.addEventListener('focusin', containFocus);
    doc.addEventListener('keydown', onKey);
    focusSheet();

    return () => {
      doc.removeEventListener('focusin', containFocus);
      doc.removeEventListener('keydown', onKey);
      const wasTop = isTop();
      const index = activeLock.sheets.indexOf(sheet);
      if (index >= 0) activeLock.sheets.splice(index, 1);
      if (activeLock.sheets.length === 0) {
        for (const { property, value, priority } of activeLock.previous) {
          if (body.getPropertyValue(property) !== 'hidden' || body.getPropertyPriority(property)) {
            continue;
          }
          if (value) body.setProperty(property, value, priority);
          else body.removeProperty(property);
        }
        locks.delete(doc);
      }
      if (wasTop) {
        const next = activeLock.sheets.at(-1);
        // React can restore old DOM selection later in this same commit.
        queueMicrotask(() => {
          if (sheet.isConnected && !sheet.inert) return;
          if (locks.get(doc)?.sheets.at(-1) !== next) return;
          if (focused?.isConnected && (!next || next.contains(focused))) {
            focused.focus({ preventScroll: true });
          } else {
            next?.focus({ preventScroll: true });
          }
        });
      }
    };
  }, [isOpen]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!isOpen || !event.isPrimary || event.button !== 0 || drag.current) return;
    const interactive = (event.target as Element).closest(focusableSelector);
    if (interactive && event.currentTarget.contains(interactive)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, start: event.clientY, distance: 0 };
    setOffset(0);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    const distance = Math.max(0, event.clientY - drag.current.start);
    drag.current.distance = distance;
    setOffset(distance);
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>, mayClose: boolean) {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    drag.current = null;
    setOffset(null);
    if (mayClose && state.distance > threshold) closeRef.current();
  }

  const openOverlay = isOpen ? styles.overlayOpen : '';
  const openSheet = isOpen ? styles.sheetOpen : '';
  const height = offset === null ? 1 : sheetRef.current?.offsetHeight || 1;

  return (
    <>
      <div
        aria-hidden="true"
        className={`${styles.overlay} ${openOverlay} ${overlayClassName}`}
        style={offset === null ? undefined : {
          transition: 'none',
          opacity: Math.max(0, 1 - offset / height),
        }}
        onClick={() => isOpen && onClose()}
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal={isOpen ? true : undefined}
        aria-hidden={!isOpen}
        aria-label={ariaLabelledBy ? undefined : ariaLabel}
        aria-labelledby={ariaLabelledBy}
        tabIndex={-1}
        className={`${styles.sheet} ${openSheet} ${sheetClassName}`}
        style={offset === null ? undefined : {
          transition: 'none',
          transform: `translateY(${offset}px)`,
        }}
      >
        <div
          className={`${styles.header} ${headerClassName}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(event) => finishDrag(event, true)}
          onPointerCancel={(event) => finishDrag(event, false)}
          onLostPointerCapture={(event) => finishDrag(event, false)}
        >
          <div className={styles.headerContent}>
            {header ? header : <div className={styles.handle} />}
          </div>
          <button className={styles.close} type="button" aria-label={closeLabel} onClick={onClose}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className={`${styles.content} ${contentClassName}`}>{children}</div>
      </div>
    </>
  );
}

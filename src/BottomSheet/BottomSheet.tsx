import styles from './BottomSheet.module.css'
import {
  useRef,
  useState,
  useEffect,
  type TouchEvent,
  type ReactNode,
  type UIEvent, useLayoutEffect,
} from "react";
import { useWindowHeight } from "./useWindowHeight";

const PADDING_TOP = 48
const DEFAULT_CLOSE_THRESHOLD = 125
const DEFAULT_SPEED = 350

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children?: ReactNode;
  header?: ReactNode;
  speed?: number;
  paddingTop?: number;
  closeThreshold?: number;
  modalClassName?: string;
  backdropClassName?: string;
  headerClassName?: string;
}

export default function BottomSheet ({
  isOpen,
  closeThreshold = DEFAULT_CLOSE_THRESHOLD,
  onClose,
  children,
  header,
  paddingTop = PADDING_TOP,
  speed = DEFAULT_SPEED,
  modalClassName = '',
  backdropClassName = '',
  headerClassName = '',
}: BottomSheetProps) {
  const isCanSwipe = useRef<boolean>(false);
  const isTouchOnHeader = useRef<boolean>(false);
  const touchStartPosition = useRef<number>(0);
  const contentScrollPosition = useRef<number>(0);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [isRender, setIsRender] = useState(isOpen);

  const windowHeight = useWindowHeight()

  useLayoutEffect(() => {
    function setHeight() {
      if (
        !contentRef.current ||
        !drawerRef.current ||
        !headerRef.current
      ) return

      const headerHeight = headerRef.current.offsetHeight
      const contentHeight = contentRef.current.scrollHeight
      const wh = windowHeight - paddingTop
      const height = Math.min(headerHeight + contentHeight, wh)

      drawerRef.current.style.maxHeight = `${height}px`
    }

    setHeight()

    const observer = new MutationObserver(setHeight)

    if (contentRef.current) {
      observer.observe(contentRef.current, {
        childList: true,
        subtree: true
      })
    }

    return () => observer.disconnect()
  }, [isRender, windowHeight])

  useEffect(() => {
    let timer = null
    document.body.style.overflow = isOpen ? 'hidden' : 'auto'

    if (isOpen) {
      setIsRender(true);
    } else {
      timer = setTimeout(() => setIsRender(false), speed);
    }

    return () => {
      if (timer) clearTimeout(timer);
    }
  }, [isOpen, speed]);

  const handleClose = () => {
    onClose()

    if (drawerRef.current && backdropRef.current) {
      drawerRef.current.style.animation = `${styles.drawerClose} ${speed}ms forwards`
      backdropRef.current.style.animation = `${styles.backdropClose} ${speed}ms forwards`
    }
  }

  const handleScroll = ({ currentTarget }: UIEvent<HTMLDivElement>) => {
    contentScrollPosition.current = currentTarget?.scrollTop || 0
  }

  const handleTouchStart = ({ touches }: TouchEvent) => {
    const clientY = touches?.[0]?.clientY || 0
    touchStartPosition.current = clientY

    if (headerRef.current) {
      const { top, bottom } = headerRef.current.getBoundingClientRect()
      isTouchOnHeader.current = clientY >= top && clientY <= bottom
    } else {
      isTouchOnHeader.current = false
    }

    isCanSwipe.current = !(contentScrollPosition.current > 0 && !isTouchOnHeader.current);
  }

  const handleTouchEnd = ({ changedTouches }: TouchEvent) => {
    const clientY = changedTouches?.[0]?.clientY || 0

    if (
      drawerRef.current &&
      backdropRef.current &&
      contentRef.current
    ) {
      contentRef.current.style.overflow = 'auto'

      if (
        clientY - touchStartPosition.current > closeThreshold &&
        (contentScrollPosition.current <= 0  ||  isTouchOnHeader.current) &&
        isCanSwipe.current
      ) {
        onClose()
        drawerRef.current.style.animation = `${styles.drawerHide} ${speed}ms forwards`
        backdropRef.current.style.animation = `${styles.backdropHide} ${speed}ms forwards`
      } else {
        drawerRef.current.style.animation = `${styles.drawerShow} ${speed}ms forwards`
        backdropRef.current.style.animation = `${styles.backdropShow} ${speed}ms forwards`
      }
    }

    touchStartPosition.current = 0
    isCanSwipe.current = false
    isTouchOnHeader.current = false
  }

  const handleTouchMove = ({ touches }: TouchEvent) => {
    const clientY = touches?.[0]?.clientY || 0
    const diff = touchStartPosition.current - clientY

    if (diff > 0) return

    if (
      drawerRef.current &&
      backdropRef.current &&
      contentRef.current &&
      isCanSwipe.current &&
      (contentScrollPosition.current <= 0 ||  isTouchOnHeader.current)
    ) {
      contentRef.current.style.overflow = 'hidden'

      drawerRef.current.style.animation = 'none'
      backdropRef.current.style.animation = 'none'
      drawerRef.current.style.transform = `translateY(${-diff}px)`

      const opacity = (drawerRef.current.clientHeight + diff) / drawerRef.current.clientHeight
      backdropRef.current.style.opacity = String(opacity)
    }
  }

  if (!isRender) return null

  const drawerClassName = `${styles.drawer} ${styles[isOpen ? 'drawer_open' : 'drawer_close']} ${modalClassName}`
  const backgroundClassName = `${styles.backdrop} ${styles[isOpen ? 'backdrop_open' : 'backdrop_close']} ${backdropClassName}`

  return (
    <div className={styles.container}>
      <div
        ref={backdropRef}
        onClick={handleClose}
        className={backgroundClassName}
      />
      <div
        ref={drawerRef}
        onTouchMove={handleTouchMove}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={drawerClassName}
      >
        <div
          ref={headerRef}
          className={`${styles.header} ${headerClassName}`}
        >
          {header ? header : (
            <button className={styles.headerLine} onClick={onClose}>
              <span />
            </button>
          )}
        </div>
        <div
          ref={contentRef}
          onScroll={handleScroll}
          className={styles.content}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

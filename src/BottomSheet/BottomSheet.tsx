import React, {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type TouchEvent,
  type MouseEvent as ReactMouseEvent
} from "react";
import styles from "./BottomSheet.module.css";

const DEFAULT_THRESHOLD = 120

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  header?: ReactNode
  children?: ReactNode
  threshold?: number;
  overlayClassName?: string
  headerClassName?: string
  sheetClassName?: string
  contentClassName?: string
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
  contentClassName = ''
}: BottomSheetProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const startY = useRef(0);
  const currentY = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [canDrag, setCanDrag] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTranslateY(0);
      document.body.style.overflow = "hidden";
    } else {
      setTranslateY(100);
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      removeListeners();
    };
  }, [isOpen]);

  const removeListeners = () => {
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  }

  const checkCanClose = () => {
    if (currentY.current > threshold) {
      setTranslateY(100);
      onClose()
    } else {
      setTranslateY(0);
    }

    currentY.current = 0;
  }

  const move = (clientY: number) => {
    const deltaY = clientY - startY.current;
    if (deltaY > 0) {
      currentY.current = deltaY;
      setTranslateY((deltaY / (sheetRef.current?.offsetHeight || 0)) * 100);
    }
  }

  const setTranslateY = (percent: number) => {
    if (sheetRef.current && overlayRef.current) {
      overlayRef.current.style.opacity = `${1 - (percent / 100)}`;
      sheetRef.current.style.transform = `translateY(${percent}%)`;
    }
  }

  const handleMouseDown = ({ clientY }: ReactMouseEvent) => {
    setIsDragging(true);
    startY.current = clientY;
    currentY.current = 0;

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  const handleTouchStart = ({ touches }: TouchEvent<HTMLDivElement>) => {
    const clientY = touches[0].clientY

    setCanDrag(() => {
      if (!contentRef.current || !headerRef.current) return false;

      if (contentRef.current.scrollTop === 0) {
        return true
      }

      const { top, height } = headerRef.current.getBoundingClientRect()
      return top + height > clientY;
    });
    setIsDragging(true);
    startY.current = clientY;
    currentY.current = 0;
  };

  const handleMouseMove = ({ clientY }: MouseEvent) => {
    move(clientY);
  }

  const handleTouchMove = ({ touches }: TouchEvent<HTMLDivElement>) => {
    if (!isDragging || !canDrag) return;
    move(touches[0].clientY);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    removeListeners();
    checkCanClose();
  }

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (!canDrag) return;
    checkCanClose();
  };

  return (
    <>
      <div
        ref={overlayRef}
        className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ""} ${overlayClassName}`}
        style={{ transition: isDragging ? "none" : "opacity 0.3s ease" }}
        onClick={onClose}
      />
      <div
        ref={sheetRef}
        className={`${styles.sheet} ${isOpen ? styles.sheetOpen : ""} ${sheetClassName}`}
        style={{ transition: isDragging ? "none" : "transform 0.3s ease" }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          ref={headerRef}
          onMouseDown={handleMouseDown}
          className={`${styles.header} ${headerClassName}`}
        >
          {header ? header : <div className={styles.handle} />}
        </div>
        <div
          ref={contentRef}
          className={`${styles.content} ${contentClassName}`}
        >
          {children}
        </div>
      </div>
    </>
  );
}

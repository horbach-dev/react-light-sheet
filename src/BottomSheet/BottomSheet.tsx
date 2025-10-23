import React, { useEffect, useRef, useState, ReactNode, TouchEvent } from "react";
import styles from "./BottomSheet.module.css";

const THRESHOLD = 120

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  header?: ReactNode
  children?: ReactNode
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
  overlayClassName = '',
  headerClassName = '',
  sheetClassName = '',
  contentClassName = ''
}: BottomSheetProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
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
    };
  }, [isOpen]);

  const setTranslateY = (percent: number) => {
    if (sheetRef.current && overlayRef.current) {
      overlayRef.current.style.opacity = `${1 - (percent / 100)}`;
      sheetRef.current.style.transform = `translateY(${percent}%)`;
    }
  }

  const handleTouchStart = ({ touches }: TouchEvent<HTMLDivElement>) => {
    if (!contentRef.current) return;

    setCanDrag(contentRef.current.scrollTop === 0);
    startY.current = touches[0].clientY;
    currentY.current = 0;
    setIsDragging(true);
  };

  const handleTouchMove = ({ touches }: TouchEvent<HTMLDivElement>) => {
    if (!isDragging || !canDrag) return;

    const deltaY = touches[0].clientY - startY.current;
    if (deltaY > 0) {
      currentY.current = deltaY;
      setTranslateY((deltaY / window.innerHeight) * 100);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (!canDrag) return;

    if (currentY.current > THRESHOLD) {
      setTranslateY(100);
      setTimeout(onClose, 300);
    } else {
      setTranslateY(0);
    }
  };

  return (
    <>
      <div
        ref={overlayRef}
        className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ""} ${overlayClassName}`}
        style={{ transition: isDragging ? "none" : "opacity 0.3s ease" }}
        onClick={onClose}
      ></div>
      <div
        ref={sheetRef}
        className={`${styles.sheet} ${isOpen ? styles.sheetOpen : ""} ${sheetClassName}`}
        style={{ transition: isDragging ? "none" : "transform 0.3s ease" }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className={`${styles.header} ${headerClassName}`}>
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

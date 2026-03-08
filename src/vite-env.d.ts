/// <reference types="vite/client" />

declare module 'pdfjs-dist/build/pdf.worker.min.mjs?url' {
  const url: string;
  export default url;
}

declare module 'react-pageflip' {
  import React from 'react';

  interface HTMLFlipBookProps {
    width: number;
    height: number;
    size?: string;
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    showCover?: boolean;
    mobileScrollSupport?: boolean;
    onFlip?: (e: any) => void;
    flippingTime?: number;
    useMouseEvents?: boolean;
    swipeDistance?: number;
    maxShadowOpacity?: number;
    drawShadow?: boolean;
    autoSize?: boolean;
    style?: React.CSSProperties;
    className?: string;
    startPage?: number;
    startZIndex?: number;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
    clickEventForward?: boolean;
    usePortrait?: boolean;
    children?: React.ReactNode;
  }

  const HTMLFlipBook: React.ForwardRefExoticComponent<
    HTMLFlipBookProps & React.RefAttributes<any>
  >;

  export default HTMLFlipBook;
}

import React, { useEffect, useRef, useState, useCallback, forwardRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import * as pdfjsLib from 'pdfjs-dist';

// PDF.js worker — use local file via Vite
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

// ─── Real page-turn sound effects ───
const PAGE_FLIP_SOUNDS = [
  '/page-flip-1.mp3',
  '/page-flip-2.mp3',
  '/page-flip-3.mp3',
];

// Preload audio elements
const _audioPool: HTMLAudioElement[] = [];
if (typeof window !== 'undefined') {
  PAGE_FLIP_SOUNDS.forEach(src => {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.volume = 0.6;
    _audioPool.push(audio);
  });
}

function playPageTurn() {
  try {
    const idx = Math.floor(Math.random() * _audioPool.length);
    const audio = _audioPool[idx];
    audio.currentTime = 0;
    audio.play();
  } catch {
    // audio not supported / blocked — silently continue
  }
}

// ─── Individual page component ───
interface PageProps {
  pageImage: string;
  pageNumber: number;
  totalPages: number;
}

const Page = forwardRef<HTMLDivElement, PageProps>(({ pageImage, pageNumber, totalPages }, ref) => {
  return (
    <div ref={ref} className="flipbook-page" data-density="soft">
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#fffef9',
          position: 'relative',
          overflow: 'hidden',
          // 3D page depth: subtle inner shadow for paper feel
          boxShadow: 'inset -4px 0 12px rgba(0,0,0,0.08), inset 0 0 30px rgba(0,0,0,0.02)',
        }}
      >
        {/* Left edge shadow for depth */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 20,
            background: 'linear-gradient(to right, rgba(0,0,0,0.06), transparent)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />
        {/* Right edge shadow for depth */}
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: 20,
            background: 'linear-gradient(to left, rgba(0,0,0,0.06), transparent)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />
        <img
          src={pageImage}
          alt={`페이지 ${pageNumber}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
          }}
          draggable={false}
        />
        {/* page number */}
        <span
          style={{
            position: 'absolute',
            bottom: 8,
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: 11,
            color: '#aaa',
            fontFamily: 'monospace',
            userSelect: 'none',
          }}
        >
          {pageNumber} / {totalPages}
        </span>
      </div>
    </div>
  );
});
Page.displayName = 'Page';

// ─── FlipBook main component ───
interface FlipBookProps {
  pdfUrl: string;
}

export default function FlipBook({ pdfUrl }: FlipBookProps) {
  const [pages, setPages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const bookRef = useRef<any>(null);

  // ─── Load PDF and render pages to canvas → dataURL ───
  useEffect(() => {
    let cancelled = false;

    async function loadPdf() {
      try {
        const pdf = await pdfjsLib.getDocument(pdfUrl).promise;
        const totalPages = pdf.numPages;
        const rendered: string[] = [];

        for (let i = 1; i <= totalPages; i++) {
          if (cancelled) return;
          const page = await pdf.getPage(i);
          const scale = 2; // high-res render
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext('2d')!;

          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          rendered.push(canvas.toDataURL('image/webp', 0.88));
          setLoadProgress(Math.round((i / totalPages) * 100));
        }

        if (!cancelled) {
          setPages(rendered);
          setIsLoading(false);
        }
      } catch (err) {
        console.error('PDF 로딩 실패:', err);
        setIsLoading(false);
      }
    }

    loadPdf();
    return () => { cancelled = true; };
  }, [pdfUrl]);

  // ─── Navigation handlers ───
  const flipPrev = useCallback(() => bookRef.current?.pageFlip()?.flipPrev(), []);
  const flipNext = useCallback(() => bookRef.current?.pageFlip()?.flipNext(), []);

  const onFlip = useCallback((e: any) => {
    playPageTurn();
    setCurrentPage(e.data);
  }, []);

  // ─── Keyboard navigation ───
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') flipPrev();
      else if (e.key === 'ArrowRight') flipNext();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [flipPrev, flipNext]);

  // ─── Loading state ───
  if (isLoading) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 400,
          gap: 16,
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            border: '4px solid #333',
            borderTopColor: '#10b981',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <p style={{ color: '#a1a1aa', fontSize: 14, letterSpacing: 2, fontFamily: 'monospace' }}>
          PDF 로딩 중... {loadProgress}%
        </p>
        <div
          style={{
            width: 200,
            height: 4,
            background: '#27272a',
            borderRadius: 2,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${loadProgress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #10b981, #34d399)',
              borderRadius: 2,
              transition: 'width 0.3s ease',
            }}
          />
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (pages.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 40, color: '#ef4444' }}>
        PDF를 불러올 수 없습니다.
      </div>
    );
  }

  const totalSpreads = pages.length;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 20,
        width: '100%',
      }}
    >
      {/* ─── Book container with 3D depth ─── */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 900,
          display: 'flex',
          justifyContent: 'center',
          perspective: 2500,
          borderRadius: 5,
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.1)',
          background: '#1a1a1a',
          // 3D shadow for book depth
          boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)',
        }}
      >
        {/* Center spine divider — dark visible line */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 4,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.4) 20%, rgba(0,0,0,0.5) 50%, rgba(0,0,0,0.4) 80%, rgba(0,0,0,0.15) 100%)',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        />
        {/* Spine left shadow */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 'calc(50% - 15px)',
            width: 15,
            background: 'linear-gradient(to left, rgba(0,0,0,0.12), transparent)',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        />
        {/* Spine right shadow */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 'calc(50% + 2px)',
            width: 15,
            background: 'linear-gradient(to right, rgba(0,0,0,0.12), transparent)',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        />
        {/* Top page edge highlight */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 1,
            background: 'rgba(255,255,255,0.08)',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        />
        {/* @ts-ignore — react-pageflip type issues */}
        <HTMLFlipBook
          ref={bookRef}
          width={420}
          height={594}
          size="stretch"
          minWidth={280}
          maxWidth={460}
          minHeight={400}
          maxHeight={650}
          showCover={true}
          mobileScrollSupport={true}
          onFlip={onFlip}
          flippingTime={600}
          useMouseEvents={true}
          swipeDistance={30}
          maxShadowOpacity={0.5}
          drawShadow={true}
          autoSize={true}
          style={{}}
          className="flipbook-container"
          startPage={0}
          startZIndex={0}
          showPageCorners={true}
          disableFlipByClick={false}
          clickEventForward={true}
          usePortrait={true}
        >
          {pages.map((imgSrc, i) => (
            <Page
              key={i}
              pageImage={imgSrc}
              pageNumber={i + 1}
              totalPages={pages.length}
            />
          ))}
        </HTMLFlipBook>
      </div>

      {/* ─── Controls ─── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          userSelect: 'none',
        }}
      >
        <button
          onClick={flipPrev}
          disabled={currentPage === 0}
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.12)',
            background: currentPage === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.08)',
            color: currentPage === 0 ? '#555' : '#fff',
            fontSize: 20,
            cursor: currentPage === 0 ? 'default' : 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(8px)',
          }}
          aria-label="이전 페이지"
        >
          ‹
        </button>

        <span
          style={{
            fontFamily: 'monospace',
            fontSize: 13,
            color: '#a1a1aa',
            minWidth: 80,
            textAlign: 'center',
            letterSpacing: 1,
          }}
        >
          {currentPage + 1} / {totalSpreads}
        </span>

        <button
          onClick={flipNext}
          disabled={currentPage >= totalSpreads - 1}
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.12)',
            background: currentPage >= totalSpreads - 1 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.08)',
            color: currentPage >= totalSpreads - 1 ? '#555' : '#fff',
            fontSize: 20,
            cursor: currentPage >= totalSpreads - 1 ? 'default' : 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(8px)',
          }}
          aria-label="다음 페이지"
        >
          ›
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          maxWidth: 900,
        }}
      >
        <p style={{ fontSize: 12, color: '#52525b' }}>
          클릭하거나 드래그하여 페이지를 넘기세요 · 키보드 ← → 지원
        </p>
        <a
          href="tel:010-6614-1341"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 22px',
            borderRadius: 50,
            background: 'linear-gradient(135deg, #10b981, #059669)',
            color: '#fff',
            fontSize: 14,
            fontWeight: 600,
            textDecoration: 'none',
            boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
            transition: 'transform 0.2s, box-shadow 0.2s',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.transform = 'scale(1.05)';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 24px rgba(16,185,129,0.45)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(16,185,129,0.3)';
          }}
        >
          📞 지금 문의하기
        </a>
      </div>
    </div>
  );
}

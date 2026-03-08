import React from 'react';
import ScrollVideo from './components/ScrollVideo';
import FlipBook from './components/FlipBook';
import VRTour from './components/VRTour';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-emerald-500/30">
      <main>
        <ScrollVideo />
        <section className="h-screen flex items-center justify-center bg-zinc-950 px-4 scroll-smooth">
          <div className="max-w-4xl text-center space-y-8">
            <h2 className="text-5xl md:text-7xl font-bold tracking-tighter">
              정책자금으로 이룬 <span className="text-emerald-500 italic">혁신</span>.
            </h2>
            <p className="text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed">
              체계적인 정책자금 활용으로 생산설비를 현대화하고, 스마트 팩토리로의 전환을 성공적으로 달성했습니다. 데이터 기반의 공정 관리로 생산성과 품질을 동시에 높였습니다.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-16">
              <div className="p-8 rounded-3xl bg-zinc-900/50 border border-white/5 backdrop-blur-sm transition-transform hover:scale-[1.02] hover:bg-zinc-800/50 duration-500 cursor-default">
                <div className="text-4xl font-mono text-emerald-500 mb-4 font-semibold">생산성</div>
                <div className="text-xl font-medium mb-2">340% 향상</div>
                <div className="text-sm text-zinc-500">자동화 설비 도입 후</div>
              </div>
              <div className="p-8 rounded-3xl bg-zinc-900/50 border border-white/5 backdrop-blur-sm transition-transform hover:scale-[1.02] hover:bg-zinc-800/50 duration-500 cursor-default">
                <div className="text-4xl font-mono text-emerald-500 mb-4 font-semibold">설비 자동화</div>
                <div className="text-xl font-medium mb-2">95%</div>
                <div className="text-sm text-zinc-500">공정 자동화율</div>
              </div>
              <div className="p-8 rounded-3xl bg-zinc-900/50 border border-white/5 backdrop-blur-sm transition-transform hover:scale-[1.02] hover:bg-zinc-800/50 duration-500 cursor-default">
                <div className="text-4xl font-mono text-emerald-500 mb-4 font-semibold">정책자금</div>
                <div className="text-xl font-medium mb-2">12억원</div>
                <div className="text-sm text-zinc-500">총 활용 금액</div>
              </div>
            </div>
          </div>
        </section>
        <section className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 px-4 py-20">
          <div className="max-w-5xl w-full space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tighter text-center">
              2025 소상공인 <span className="text-emerald-500">정책자금</span> 융자계획
            </h2>
            <p className="text-lg text-zinc-400 text-center max-w-2xl mx-auto">
              자세한 정책자금 융자계획 공고를 확인하세요
            </p>
            <FlipBook pdfUrl="/policy-fund-guide.pdf" />
          </div>
        </section>

        {/* VR Tour Section */}
        <section className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 px-4 py-20 relative overflow-hidden">
          {/* Background ambient glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at 50% 0%, rgba(16, 185, 129, 0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(6, 182, 212, 0.04) 0%, transparent 50%)',
            }}
          />
          <div className="max-w-6xl w-full space-y-10 relative z-10">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-4">
                <span>🥽</span>
                <span>360° VR 체험</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tighter">
                스마트 팩토리를 <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">직접 체험</span>하세요
              </h2>
              <p className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
                정책자금을 활용해 구축한 스마트 팩토리를 360도 VR로 둘러보세요.
                <br />
                마우스 드래그로 시점을 바꾸고, 핫스팟을 클릭해 다양한 공간을 탐험할 수 있습니다.
              </p>
            </div>
            <VRTour />
          </div>
        </section>
      </main>
    </div>
  );
}

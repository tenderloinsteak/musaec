#!/usr/bin/env python3
import json
from pathlib import Path

TEMPLATE = Path("/Users/kyungjun/.gemini/config/skills/web-deck-studio/assets/template-swiss.html")
OUT = Path("/Users/kyungjun/Desktop/devsolo/hackathon-presentation/presentation/index.html")

MUSAEC_THEME_CSS = """
/* Brand theme #2f6f5e · swiss (MUSAEC Pine · non-partisan neutral anchor) */
[data-theme="musaec"]{--paper:#fafaf8;--paper-2:#f0f0ee;--ink:#0a0a0a;--muted:#737373;--grey-1:#f0f0ee;--grey-2:#d4d4d2;--grey-3:#737373;--accent:#00735d;--accent-on:#ffffff;--accent-ink:#00735d;--accent-bright:#4faa92;--accent-deep:#004436;--accent-display:#00735d;--accent-ink-inverse:#68c2a9;--accent-soft:#dbe6e1;--text-primary:#0a0a0a;--text-body:#252524;--text-secondary:#525252;--text-helper:#737373;--text-placeholder:#a3a3a3;--text-on-color:#ffffff;--line-strong:#a3a3a3;--line:#d4d4d2;--line-subtle:#e0e0e0;--ink-rgb:10,10,10;--paper-rgb:250,250,248;--accent-rgb:0,115,93;--accent-on-rgb:255,255,255;--accent-on-text:#ffffff;--accent-on-text-rgb:255,255,255;color-scheme:light}
.slide.dark .image-hero-body{background:var(--ink);color:var(--paper)}
.slide.dark .image-hero-body .t-meta{color:rgba(var(--paper-rgb),.62)}
h1,h2,h3,.musaec-why-ttl,.ttl,.col-ttl{word-break:keep-all}
.musaec-s16-top{display:grid;grid-template-columns:repeat(2,1fr);gap:1.8vw;margin-top:2.2vh}
.musaec-s16-bot{display:grid;grid-template-columns:repeat(4,1fr);gap:1.2vw;margin-top:2vh}
.musaec-s16-cap{font-family:var(--sans),var(--sans-zh);font-size:max(min(16px,2.222vh),.92vw);color:var(--text-secondary);margin-top:.9vh;line-height:1.4}
.musaec-s16-cap strong{color:var(--text-primary);font-weight:600;margin-right:.4em}
.musaec-why-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2.6vw;flex:1;margin-top:4vh;padding-bottom:3vh}
.musaec-why-col{display:flex;flex-direction:column;border-top:1px solid var(--grey-2);padding-top:2.2vh}
.musaec-why-col.is-accent{border-top:2px solid var(--accent)}
.musaec-why-ttl{font-family:var(--sans),var(--sans-zh);font-weight:400;font-size:max(min(22px,3vh),min(1.8vw,3.2vh));line-height:1.25;letter-spacing:-.015em;color:var(--text-primary);margin-top:1.4vh;margin-bottom:1.6vh}
.musaec-why-desc{font-family:var(--sans),var(--sans-zh);font-size:max(min(16px,2.222vh),.96vw);line-height:1.6;color:var(--text-secondary)}
.musaec-why-num{margin-top:auto;padding-top:2vh;font-family:var(--sans);font-weight:200;font-size:min(6.8vw,11.6vh);line-height:.92;letter-spacing:-.04em;color:var(--text-primary);font-feature-settings:"tnum"}
.musaec-why-col.is-accent .musaec-why-num{color:var(--accent-display)}
.musaec-sys-wrap{display:grid;grid-template-columns:1.15fr 1fr;gap:3.2vw;flex:1;align-items:center;margin-top:2vh;padding-bottom:3vh}
.musaec-sys-layers{display:flex;flex-direction:column;gap:1.8vh}
.musaec-sys-card{padding:2.2vh 1.6vw;border-left:2px solid rgba(var(--paper-rgb),.24);background:rgba(var(--paper-rgb),.05)}
.musaec-sys-card.is-core{border-left-color:var(--accent-bright);background:rgba(var(--accent-rgb),.22)}
.musaec-sys-card h3{font-family:var(--sans),var(--sans-zh);font-weight:500;font-size:max(min(18px,2.5vh),min(1.35vw,2.4vh));color:var(--paper);margin:0 0 .8vh;line-height:1.25}
.musaec-sys-card p{font-family:var(--sans),var(--sans-zh);font-size:max(min(16px,2.222vh),.92vw);color:rgba(var(--paper-rgb),.78);margin:0;line-height:1.5}
.musaec-sys-viz{display:flex;align-items:center;justify-content:center;position:relative;height:100%;max-height:54vh}
.musaec-sys-viz svg{width:min(32vw,52vh);height:min(32vw,52vh);display:block}
.musaec-qr-card{display:flex;align-items:center;gap:1.2vw;background:var(--paper);color:#0a0a0a;padding:1.2vh 1.2vw;border-top:3px solid var(--ink);flex:0 0 auto}
.musaec-qr-card img{width:min(11vw,18.5vh);height:min(11vw,18.5vh);display:block;image-rendering:pixelated}
.musaec-qr-meta{display:flex;flex-direction:column;gap:.5vh;min-width:11vw}
.musaec-qr-card .t-cat{color:#00735d !important}
.musaec-qr-url{font-family:var(--mono);font-size:12px;color:#525252 !important;line-height:1.35}
.musaec-demo-shell{flex:1;display:flex;flex-direction:column;min-height:0;border:1px solid var(--grey-2);border-top:3px solid var(--accent);background:var(--paper);margin-top:1.2vh;margin-bottom:3.4vh}
.musaec-demo-shell.is-fullscreen{position:fixed;inset:0;z-index:9999;margin:0;border:0;background:var(--paper)}
.musaec-demo-bar{display:flex;align-items:center;justify-content:space-between;gap:1vw;padding:.8vh 1.2vw;background:var(--grey-1);border-bottom:1px solid var(--grey-2);flex:0 0 auto}
.musaec-demo-url{font-family:var(--mono);font-size:max(13px,.82vw);color:var(--text-primary);letter-spacing:.04em;display:flex;align-items:center;gap:.6vw}
.musaec-demo-dot{width:8px;height:8px;background:var(--accent);display:inline-block}
.musaec-demo-btns{display:flex;align-items:center;gap:.6vw}
.musaec-demo-btn{font-family:var(--mono);font-size:max(13px,.78vw);font-weight:500;letter-spacing:.08em;padding:.5vh .9vw;border:1px solid var(--grey-2);background:var(--paper);color:var(--ink);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:.35vw}
.musaec-demo-btn:hover{border-color:var(--ink)}
.musaec-demo-btn.is-primary{background:var(--accent);border-color:var(--accent);color:var(--accent-on)}
.musaec-demo-frame{flex:1;width:100%;height:100%;border:0;background:#f4f5f7;display:block}
.musaec-stepper-stage{flex:1;position:relative;overflow:hidden;background:#f4f5f7;min-height:0;cursor:pointer}
.musaec-step-img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center top;opacity:0;transition:opacity .28s ease;pointer-events:none;background:#f4f5f7}
.musaec-step-img.is-active{opacity:1;pointer-events:auto}
.musaec-step-pills{display:flex;align-items:center;gap:.35vw;flex-wrap:nowrap;overflow:hidden}
.musaec-step-pill{font-family:var(--mono);font-size:max(12px,.72vw);padding:.42vh .65vw;border:1px solid var(--grey-2);background:var(--paper);color:var(--text-secondary);cursor:pointer;white-space:nowrap}
.musaec-step-pill.is-active{background:var(--accent);border-color:var(--accent);color:var(--accent-on);font-weight:600}
.musaec-step-pill.is-done{border-color:var(--accent);color:var(--accent-ink)}
.musaec-step-caption{display:flex;align-items:center;justify-content:space-between;padding:.85vh 1.2vw;background:var(--ink);color:var(--paper);font-family:var(--sans),var(--sans-zh);font-size:max(15px,.92vw);flex:0 0 auto}
.musaec-step-caption .badge{font-family:var(--mono);font-size:max(12px,.74vw);color:var(--accent-bright);letter-spacing:.12em;margin-right:.8vw}
.musaec-step-caption .hint{font-family:var(--mono);font-size:max(12px,.74vw);color:rgba(var(--paper-rgb),.62);letter-spacing:.08em}
"""

SLIDES_HTML = r"""
<!-- 01 · COVER + QR · SWISS-COVER-ASCII -->
<section class="slide accent" data-layout="SWISS-COVER-ASCII" data-animate="hero" data-slide-id="cover">
  <div class="canvas-card">
    <canvas class="ascii-bg" aria-hidden="true"></canvas>
    <div class="chrome-min">
      <div class="l">MUSAEC · BLIND POLICY COMPARISON</div>
      <div class="r">CODEX HACKATHON SEOUL · 01 / 08</div>
    </div>

    <div style="flex:1;padding:0;display:grid;grid-template-rows:auto 1fr auto;gap:2.2vh">
      <div data-anim="kicker" class="t-meta" style="color:rgba(var(--accent-on-rgb),.82);letter-spacing:.22em">LIVE DEMO PITCH · 지금 폰으로 함께 써보세요</div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:3vw">
        <h1 data-anim="title" style="font-family:var(--sans),var(--sans-zh);font-weight:200;font-size:min(7.8vw,13.6vh);line-height:1.02;letter-spacing:-.03em;color:var(--accent-on)">무색 <span style="font-weight:400">MUSAEC</span><br/>이름 대신 정책으로.</h1>

        <div data-anim="qr" class="musaec-qr-card">
          <img src="images/qr-musaec.png" data-image-slot="cover-qr-1x1" alt="무색 라이브 앱 접속 QR 코드" loading="eager">
          <div class="musaec-qr-meta">
            <div class="t-cat">SCAN TO TRY LIVE</div>
            <div style="font-family:var(--sans),var(--sans-zh);font-size:max(16px,1.05vw);font-weight:600;line-height:1.3;color:#0a0a0a">지금 폰으로<br/>직접 해보세요</div>
            <div class="musaec-qr-url">musaec-policy.<br/>soaringmill8.<br/>chatgpt.site</div>
          </div>
        </div>
      </div>

      <div data-anim="bottom" style="display:grid;grid-template-rows:auto auto;gap:1.4vh;border-top:1px solid rgba(var(--accent-on-rgb),.24);padding-top:1.8vh;padding-bottom:2vh">
        <div data-anim="lead" class="lead" style="max-width:58ch;color:rgba(var(--accent-on-rgb),.9);font-weight:400">정당과 인물 이름을 가린 정책 카드로 내 기준을 찾고, 실제 국회 표결·공식 공약·공개 여론조사 원문과 대조합니다.</div>
        <div style="display:flex;justify-content:space-between;align-items:end">
          <div class="t-meta" style="color:rgba(var(--accent-on-rgb),.72)">LIVE · MUSAEC-POLICY.SOARINGMILL8.CHATGPT.SITE</div>
          <div class="t-meta" style="color:rgba(var(--accent-on-rgb),.72)">→ NEXT SLIDE · P PRESENTER</div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- 02 · PROBLEM & PRINCIPLE IN 1 SLIDE · S03 SPLIT STATEMENT -->
<section class="slide split" data-layout="S03" data-animate="split-statement" data-slide-id="problem-hook">
  <div class="canvas-card">
    <div class="split-half">
      <div class="half b-ink" style="padding:5.6vh 4vw 5vh;justify-content:space-between">
        <div class="chrome-min" style="margin-bottom:0">
          <div class="l">01 · WHY MUSAEC</div>
          <div class="r">02 / 08</div>
        </div>

        <div data-anim="manifesto" style="display:flex;flex-direction:column;gap:2.4vh">
          <div class="t-cat on-dark">NO PARTY COLORS · NO AI LABELING</div>
          <h2 style="font-family:var(--sans),var(--sans-zh);font-weight:200;font-size:min(5vw,9vh);line-height:1.08;letter-spacing:-.03em;color:var(--paper)">판단은 사람이,<br/>근거는 <span style="color:var(--accent-bright);font-weight:400">원문</span>으로.</h2>
        </div>

        <div class="t-meta" style="color:rgba(var(--paper-rgb),.6)">NEXT → LIVE APP DEMO</div>
      </div>

      <div class="half b-grey" style="padding:5.6vh 4vw 5vh;justify-content:space-between">
        <div class="chrome-min" style="margin-bottom:0">
          <div class="l">3 DESIGN RULES</div>
          <div class="r">BEFORE → MUSAEC</div>
        </div>

        <div data-anim="rules" style="display:flex;flex-direction:column;gap:2.8vh">
          <p style="font-family:var(--sans),var(--sans-zh);font-size:max(min(22px,3vh),min(1.6vw,2.85vh));line-height:1.5;color:var(--text-primary);font-weight:400">정당 이름부터 보고 판단하는 순서를 뒤집었습니다. 회원가입 없이 1분 만에 정책을 고르고 실제 공개 기록과 대조합니다.</p>
          <div style="display:grid;gap:1.8vh;border-top:1px solid var(--grey-2);padding-top:2.2vh">
            <div>
              <div class="t-cat accent" style="margin-bottom:.4vh">01 · 완전 블라인드</div>
              <div class="t-body-sm">정당명·인물명·정당색을 모두 가리고 찬성 기대·반대 우려 1문장씩만 제시합니다.</div>
            </div>
            <div>
              <div class="t-cat accent" style="margin-bottom:.4vh">02 · 분모와 원문 동시 공개</div>
              <div class="t-body-sm">국회 표결·선관위 공약 일치율 옆에 비교 건수와 의안정보시스템 원문 링크를 붙입니다.</div>
            </div>
            <div>
              <div class="t-cat accent" style="margin-bottom:.4vh">03 · 서버 미저장 · 누구나 사용</div>
              <div class="t-body-sm">설문 건너뛰기, 큰 글씨·고대비, 키보드 조작, 용어 풀이·읽어주기를 기본 내장했습니다.</div>
            </div>
          </div>
        </div>

        <div class="t-meta" style="color:var(--text-helper)">03번 슬라이드에서 바로 실화면 시연</div>
      </div>
    </div>
  </div>
</section>

<!-- 03 · MAIN SPACE-DRIVEN INTERACTIVE DEMO · S19 -->
<section class="slide light" data-layout="S19" data-animate="four-cards" data-slide-id="live-demo">
  <div class="canvas-card" style="padding:3vh 3.2vw 2.6vh">
    <div class="chrome-min tight" style="margin-bottom:.8vh">
      <div class="l">02 · LIVE APP WALKTHROUGH · 스페이스바로 순차 시연</div>
      <div class="r">03 / 08</div>
    </div>

    <div id="musaec-demo-shell" class="musaec-demo-shell" style="margin-top:.4vh;margin-bottom:3.6vh" data-anim="demo">
      <div class="musaec-demo-bar">
        <div class="musaec-step-pills" id="musaec-step-pills">
          <button type="button" class="musaec-step-pill is-active" data-step="0">01 즉시 진입</button>
          <button type="button" class="musaec-step-pill" data-step="1">02 용어 풀이</button>
          <button type="button" class="musaec-step-pill" data-step="2">03 큰 글씨</button>
          <button type="button" class="musaec-step-pill" data-step="3">04 금투세</button>
          <button type="button" class="musaec-step-pill" data-step="4">05 결과 상단</button>
          <button type="button" class="musaec-step-pill" data-step="5">06 표결·나침반</button>
          <button type="button" class="musaec-step-pill" data-step="6">07 중립 뉴스</button>
          <button type="button" class="musaec-step-pill" data-step="7">08 여론조사</button>
        </div>
        <div class="musaec-demo-btns">
          <button type="button" class="musaec-demo-btn" id="musaec-toggle-live">🔴 라이브 전환</button>
          <a class="musaec-demo-btn" href="https://musaec-policy.soaringmill8.chatgpt.site/" target="_blank" rel="noopener">↗ 새 탭</a>
        </div>
      </div>

      <div id="musaec-stepper-stage" class="musaec-stepper-stage" title="Space 키를 눌러 다음 시연 장면으로 이동">
        <img class="musaec-step-img is-active" src="images/demo-01-home.png" data-image-slot="demo-step-1" data-caption="회원가입·설문 없이 첫 블라인드 정책 카드로 바로 진입합니다." alt="무색 첫 화면 보유세 블라인드 카드" loading="eager">
        <img class="musaec-step-img" src="images/demo-02-card-glossary.png" data-image-slot="demo-step-2" data-caption="'보유세 뜻'을 누르면 어려운 정책 용어 풀이가 카드 안에서 바로 펼쳐집니다." alt="보유세 용어 풀이 펼침 화면" loading="eager">
        <img class="musaec-step-img" src="images/demo-03-card-large.png" data-image-slot="demo-step-3" data-caption="상단 '가+ 큰 글씨' 한 번으로 125% 확대와 순흑 고대비 모드가 켜집니다." alt="큰 글씨 고대비 모드 화면" loading="eager">
        <img class="musaec-step-img" src="images/demo-04-card-kft.png" data-image-slot="demo-step-4" data-caption="2번 금융투자소득세 카드 — 정당·인물 이름 없이 찬반 1문장으로 판단합니다." alt="금융투자소득세 블라인드 정책 카드" loading="eager">
        <img class="musaec-step-img" src="images/demo-05-result-votes.png" data-image-slot="demo-step-5" data-caption="결과 상단: '평소 잘 모름' → 블라인드 지표 60/100 · 제22대 총선 기준일(2024-04-10) 명시." alt="블라인드 정책 결과표 상단 화면" loading="eager">
        <img class="musaec-step-img" src="images/demo-05b-result-bottom.png" data-image-slot="demo-step-6" data-caption="결과 하단 스크롤: '2건 비교 · 비교 근거 부족' 솔직 고지 + 의안 원문 링크 + 5축 정책 나침반." alt="의원 본회의 표결 근거와 내 정책 나침반 화면" loading="eager">
        <img class="musaec-step-img" src="images/demo-06-news.png" data-image-slot="demo-step-7" data-caption="중립 뉴스 탭: 원문 확인 브리프와 '이 쟁점으로 카드 만들기' 블라인드 변환." alt="무색 중립 뉴스 탭 화면" loading="eager">
        <img class="musaec-step-img" src="images/demo-07-polls.png" data-image-slot="demo-step-8" data-caption="여론조사 탭: 중앙여심위 1,600건 누적 조사 추이 · 개별 조사값과 조사 방식 그대로 표기." alt="무색 여론조사 경향 탭 화면" loading="eager">
      </div>

      <iframe id="musaec-live-frame" class="musaec-demo-frame" style="display:none" src="https://musaec-policy.soaringmill8.chatgpt.site/" title="무색 MUSAEC 라이브 시연 앱" allow="clipboard-write"></iframe>

      <div class="musaec-step-caption">
        <div><span class="badge" id="musaec-step-badge">STEP 1 / 8</span><span id="musaec-step-text">회원가입·설문 없이 첫 블라인드 정책 카드로 바로 진입합니다.</span></div>
        <div class="hint">SPACE 다음 장면 · ← 이전 장면</div>
      </div>
    </div>
  </div>
</section>

<!-- 04 · APP SCREENS: NEUTRAL NEWS & POLL WATCH · S16 -->
<section class="slide light" data-layout="S16" data-animate="field-notes" data-slide-id="news-and-polls">
  <div class="canvas-card">
    <div class="chrome-min tight">
      <div class="l">03 · APP SCREENS · 중립 뉴스 &amp; 여론조사</div>
      <div class="r">04 / 08</div>
    </div>

    <div data-anim="head" style="display:flex;flex-direction:column;gap:1vh">
      <div class="t-cat accent">DAILY CIVIC MONITORING · 3 TABS IN ONE</div>
      <h2 style="font-family:var(--sans),var(--sans-zh);font-weight:200;font-size:min(4.2vw,7.4vh);line-height:1.06;letter-spacing:-.025em;color:var(--text-primary)">일상 속 뉴스 비교와 1,600건 여론 추이.</h2>
    </div>

    <div class="musaec-s16-top" data-anim="cards">
      <figure class="tile">
        <div class="frame-img r-21x9">
          <img src="images/08-neutral-news.png" data-image-slot="s16-brief-21x9" alt="무색 중립 뉴스 탭 실제 화면 — 2개 매체 연결, 214건 수집 기사" loading="eager">
        </div>
        <figcaption class="musaec-s16-cap"><strong>중립 뉴스 탭</strong>연합뉴스·MBN 15분 자동 수집 · 겹친 보도 사건 묶기</figcaption>
      </figure>

      <figure class="tile">
        <div class="frame-img r-21x9">
          <img src="images/08-poll-watch.png" data-image-slot="s16-brief-21x9" alt="무색 여론조사 탭 실제 화면 — 정당 지지도 누적 1,600건 그래프" loading="eager">
        </div>
        <figcaption class="musaec-s16-cap"><strong>여론조사 탭</strong>중앙여심위 1,600건 개별 조사 추이 · 기관별 값 분리 표기</figcaption>
      </figure>
    </div>

    <div class="musaec-s16-bot" style="padding-bottom:3.5vh" data-anim="notes">
      <div class="sub-card" style="padding:1.8vh 1.3vw">
        <div class="t-cat accent" style="margin-bottom:.6vh">RULE 01</div>
        <div class="ttl" style="font-size:max(min(17px,2.3vh),1.15vw);margin-bottom:.5vh">제목만으로 사실 생성 금지</div>
        <div class="desc" style="font-size:max(min(15px,2vh),.86vw)">자동 묶음은 원문 비교 입구 · 사실과 주장은 검수 브리프에만 노출</div>
      </div>
      <div class="sub-card" style="padding:1.8vh 1.3vw">
        <div class="t-cat accent" style="margin-bottom:.6vh">RULE 02</div>
        <div class="ttl" style="font-size:max(min(17px,2.3vh),1.15vw);margin-bottom:.5vh">뉴스 → 중립 카드 변환</div>
        <div class="desc" style="font-size:max(min(15px,2vh),.86vw)">기사 제목을 찬반 1문장 블라인드 카드로 즉시 변환</div>
      </div>
      <div class="sub-card" style="padding:1.8vh 1.3vw">
        <div class="t-cat accent" style="margin-bottom:.6vh">RULE 03</div>
        <div class="ttl" style="font-size:max(min(17px,2.3vh),1.15vw);margin-bottom:.5vh">임의 평균 합성 금지</div>
        <div class="desc" style="font-size:max(min(15px,2vh),.86vw)">여론조사는 개별 조사값과 조사 방식(ARS·면접)을 그대로 표기</div>
      </div>
      <div class="sub-card accent" style="padding:1.8vh 1.3vw">
        <div class="t-cat" style="margin-bottom:.6vh;color:rgba(var(--accent-on-rgb),.82)">RESILIENT</div>
        <div class="ttl" style="font-size:max(min(17px,2.3vh),1.15vw);margin-bottom:.5vh">장애 시 스냅샷 폴백</div>
        <div class="desc" style="font-size:max(min(15px,2vh),.86vw)">외부 서버 지연 시 내장 스냅샷과 연결 상태를 투명하게 표시</div>
      </div>
    </div>
  </div>
</section>

<!-- 05 · TECHNICAL ARCHITECTURE (LIGHT TOUCH) · S17 DARK -->
<section class="slide dark" data-layout="S17" data-animate="system-diagram" data-slide-id="architecture-stack">
  <div class="canvas-card">
    <div class="chrome-min tight">
      <div class="l">04 · UNDER THE HOOD · 가볍게 보는 기술 구조</div>
      <div class="r">05 / 08</div>
    </div>

    <div data-anim="head" style="display:flex;flex-direction:column;gap:1vh">
      <div class="t-cat on-dark" style="color:var(--accent-bright)">3-LAYER DETERMINISTIC + EDGE ARCHITECTURE</div>
      <h2 style="font-family:var(--sans),var(--sans-zh);font-weight:200;font-size:min(4.4vw,7.8vh);line-height:1.06;letter-spacing:-.025em;color:var(--paper)">브라우저 연산과 Edge Worker의 분리.</h2>
    </div>

    <div class="musaec-sys-wrap">
      <div class="musaec-sys-layers" data-anim="layers">
        <div class="musaec-sys-card is-core">
          <div class="t-meta" style="color:var(--accent-bright);margin-bottom:.6vh">01 · BROWSER LOCAL · 서버 미저장</div>
          <h3>내 폰·브라우저 안에서 바로 계산</h3>
          <p>사용자의 정책 선택은 서버로 전송하지 않고 브라우저에서 즉시 계산해 개인 응답이 단 한 건도 남지 않습니다.</p>
        </div>
        <div class="musaec-sys-card">
          <div class="t-meta" style="color:rgba(var(--paper-rgb),.65);margin-bottom:.6vh">02 · AUTO CACHE · 15분 / 6시간</div>
          <h3>뉴스·여론조사 자동 최신 갱신</h3>
          <p>뉴스는 15분마다, 중앙여심위 여론조사는 6시간마다 최신 자료를 자동으로 불러와 빠르면서도 최신 상태를 유지합니다.</p>
        </div>
        <div class="musaec-sys-card">
          <div class="t-meta" style="color:rgba(var(--paper-rgb),.65);margin-bottom:.6vh">03 · AUTO FALLBACK · 끊김 방지</div>
          <h3>외부 서버 지연 시 백업 자동 전환</h3>
          <p>공공 원자료나 뉴스 피드가 일시 지연되어도 미리 백업해 둔 자료로 자동 전환되어 화면이 끊기지 않습니다.</p>
        </div>
      </div>

      <div class="musaec-sys-viz" data-anim="diagram">
        <svg viewBox="0 0 400 400" aria-hidden="true">
          <circle cx="200" cy="200" r="184" fill="none" stroke="rgba(250,250,248,0.22)" stroke-width="1.2" stroke-dasharray="4 6"/>
          <circle cx="200" cy="200" r="128" fill="none" stroke="rgba(250,250,248,0.45)" stroke-width="1.5"/>
          <circle cx="200" cy="200" r="70" fill="rgba(0,115,93,0.32)" stroke="#4faa92" stroke-width="2"/>
          <line x1="200" y1="16" x2="200" y2="384" stroke="rgba(250,250,248,0.12)" stroke-width="1"/>
          <line x1="16" y1="200" x2="384" y2="200" stroke="rgba(250,250,248,0.12)" stroke-width="1"/>
          <rect x="196" y="196" width="8" height="8" fill="#4faa92"/>
          <rect x="196" y="68" width="8" height="8" fill="#fafaf8"/>
          <rect x="324" y="196" width="8" height="8" fill="#fafaf8"/>
          <rect x="196" y="380" width="8" height="8" fill="rgba(250,250,248,0.6)"/>
        </svg>
      </div>
    </div>
  </div>
</section>

<!-- 06 · REAL PUBLIC DATA SCALE · S06 KPI TOWER -->
<section class="slide light" data-layout="S06" data-animate="measure-up" data-slide-id="data-scale">
  <div class="canvas-card">
    <div class="chrome-min tight">
      <div class="l">05 · VERIFIED PUBLIC DATASETS</div>
      <div class="r">06 / 08</div>
    </div>

    <div data-anim="head" style="display:flex;justify-content:space-between;align-items:flex-end;gap:3vw">
      <div style="display:flex;flex-direction:column;gap:1.2vh">
        <div class="t-cat accent">REAL PRODUCTION DATA · NO MOCK NUMBERS</div>
        <h2 style="font-family:var(--sans),var(--sans-zh);font-weight:200;font-size:min(4.6vw,8.2vh);line-height:1.06;letter-spacing:-.025em;color:var(--text-primary)">지금 실제로 연결된 공공 데이터.</h2>
      </div>
      <div class="t-body-sm" style="max-width:34ch;padding-bottom:.6vh">현재 공개 사이트(musaec-policy)에서 실시간 조회되는 공식 원자료 규모입니다.</div>
    </div>

    <div class="bar-towers" style="padding-bottom:4vh">
      <div class="bar-tower" data-anim="tower">
        <div class="body-block h-4">
          <div class="lbl">NESDC POLLS</div>
          <div class="nb">1,600<span class="unit">건</span></div>
          <div class="sub">중앙여심위 주간 XLSX 누적<br/>2023.10 ~ 2026.11 (6h 캐시)</div>
        </div>
      </div>

      <div class="bar-tower" data-anim="tower">
        <div class="body-block h-3">
          <div class="lbl">NEC CANDIDATES</div>
          <div class="nb">1,161<span class="unit">명</span></div>
          <div class="sub">제22대 총선 244개 선거구<br/>공식 후보 기록 · 기준일 명시</div>
        </div>
      </div>

      <div class="bar-tower" data-anim="tower">
        <div class="body-block h-2">
          <div class="lbl">ASSEMBLY MEMBERS</div>
          <div class="nb">299<span class="unit">명</span></div>
          <div class="sub">국회 의원 스냅샷 및<br/>본회의 표결 의안 원문 링크</div>
        </div>
      </div>

      <div class="bar-tower" data-anim="tower">
        <div class="body-block h-1 b-accent">
          <div class="lbl">LIVE NEWS FEED</div>
          <div class="nb">214<span class="unit">건</span></div>
          <div class="sub">연합뉴스·MBN 15분 자동 수집<br/>교차 매체 사건 묶음 + 브리프 5건</div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- 07 · FEASIBILITY & EXPANSION · S18 WHY NOW -->
<section class="slide light" data-layout="S18" data-animate="why-now" data-slide-id="impact-roadmap">
  <div class="canvas-card">
    <div class="chrome-min tight">
      <div class="l">06 · FEASIBILITY &amp; EXPANSION</div>
      <div class="r">07 / 08</div>
    </div>

    <div data-anim="head" style="display:flex;flex-direction:column;gap:1.2vh">
      <div class="t-cat accent">SERVERLESS OPERATION &amp; NEXT STEP</div>
      <h2 style="font-family:var(--sans),var(--sans-zh);font-weight:200;font-size:min(4.6vw,8.2vh);line-height:1.06;letter-spacing:-.025em;color:var(--text-primary)">무서버로 상시 운영, 선거마다 확장.</h2>
    </div>

    <div class="musaec-why-grid" data-anim="cols">
      <div class="musaec-why-col">
        <div class="t-cat">TODAY · 무서버 운영</div>
        <div class="musaec-why-ttl">DB 없이 24시간 자동 갱신</div>
        <div class="musaec-why-desc">Edge Worker와 GitHub Actions만으로 뉴스(15분)·여론(6시간)을 갱신해 유지비 부담 없이 상시 운영합니다.</div>
        <div class="musaec-why-num">24/7</div>
      </div>

      <div class="musaec-why-col">
        <div class="t-cat">NEXT · 데이터 확충</div>
        <div class="musaec-why-ttl">표결 표본 확대 · 지방선거 연동</div>
        <div class="musaec-why-desc">국회 본회의 쟁점 표결 매핑을 4건 이상으로 상시 확충하고, 지방선거·교육감 공약으로 같은 포맷을 확장합니다.</div>
        <div class="musaec-why-num">4+</div>
      </div>

      <div class="musaec-why-col is-accent">
        <div class="t-cat accent">IMPACT · 근거 문화</div>
        <div class="musaec-why-ttl">라벨이 아닌 원문으로 토론</div>
        <div class="musaec-why-desc">정당 이름보다 내 정책 기준이 먼저 서고, 모든 수치 뒤에 붙은 공식 원문 링크로 직접 확인하는 경험을 만듭니다.</div>
        <div class="musaec-why-num">100%</div>
      </div>
    </div>
  </div>
</section>

<!-- 08 · CLOSING + QR · SWISS-CLOSING-ASCII -->
<section class="slide split" data-layout="SWISS-CLOSING-ASCII" data-animate="split-statement" data-slide-id="closing">
  <div class="canvas-card">
    <div class="split-half">
      <div class="half b-accent" style="padding:5.6vh 3.6vw 4.4vh;justify-content:space-between;position:relative;overflow:hidden">
        <canvas class="ascii-bg" aria-hidden="true"></canvas>
        <div class="chrome-min" style="margin-bottom:0;position:relative;z-index:1">
          <div class="l">08 / 08</div>
          <div class="r">CLOSING</div>
        </div>

        <div data-anim="manifesto" style="display:flex;flex-direction:column;gap:2vh;position:relative;z-index:1">
          <div class="t-meta" style="color:rgba(var(--accent-on-rgb),.82);letter-spacing:.22em;margin-bottom:1.2vh">MUSAEC · 무색</div>
          <h2 style="font-family:var(--sans),var(--sans-zh);font-size:min(4.8vw,8.6vh);line-height:1.08;letter-spacing:-.025em;font-weight:200;color:var(--accent-on)">중립적으로 나를 알고,<br/>중립적으로 <span style="font-weight:400">세상</span>을 본다.</h2>
          <div style="font-family:var(--sans),var(--sans-zh);font-size:max(min(16px,2.2vh),min(1.05vw,1.85vh));line-height:1.6;color:rgba(var(--accent-on-rgb),.88);font-weight:400;max-width:36ch;margin-top:1.2vh">정당과 인물 이름을 가린 블라인드 정책 비교 서비스, 무색입니다. 감사합니다.</div>
        </div>

        <div data-anim="signature" style="display:flex;justify-content:space-between;align-items:end;border-top:1px solid rgba(var(--accent-on-rgb),.24);padding-top:2vh;position:relative;z-index:1">
          <div class="t-meta" style="color:rgba(var(--accent-on-rgb),.72)">CODEX HACKATHON SEOUL</div>
          <div class="t-meta" style="color:rgba(var(--accent-on-rgb),.72)">2026.11.27</div>
        </div>
      </div>

      <div class="half" style="padding:5.6vh 3.6vw 4.4vh;justify-content:space-between">
        <div class="chrome-min">
          <div class="l">TAKEAWAYS &amp; QR</div>
          <div class="r">Q&amp;A READY</div>
        </div>

        <div data-anim="rules" style="display:flex;flex-direction:column;gap:0">
          <div style="display:grid;grid-template-columns:auto 1fr;gap:min(2vw,3.556vh) 2vw;align-items:start;padding:2.4vh 0;border-top:1px solid var(--border-subtle)">
            <div style="font-family:var(--sans);font-weight:200;font-size:min(4vw,7vh);line-height:.9;color:var(--text-primary)">01</div>
            <div>
              <h3 style="font-family:var(--sans),var(--sans-zh);font-weight:500;font-size:max(min(18px,2.5vh),min(1.6vw,2.8vh));line-height:1.25;color:var(--text-primary);margin-bottom:.8vh">블라인드 진입으로 편향 차단</h3>
              <p style="font-family:var(--sans),var(--sans-zh);font-size:max(min(16px,2.222vh),.94vw);line-height:1.55;color:var(--text-secondary)">정당·인물·색을 숨긴 16장 정책 카드와 찬반 1문장으로 1분 안에 판단합니다.</p>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:auto 1fr;gap:min(2vw,3.556vh) 2vw;align-items:start;padding:2.4vh 0;border-top:1px solid var(--border-subtle)">
            <div style="font-family:var(--sans);font-weight:200;font-size:min(4vw,7vh);line-height:.9;color:var(--text-primary)">02</div>
            <div>
              <h3 style="font-family:var(--sans),var(--sans-zh);font-weight:500;font-size:max(min(18px,2.5vh),min(1.6vw,2.8vh));line-height:1.25;color:var(--text-primary);margin-bottom:.8vh">원문과 분모를 숨기지 않는 결과</h3>
              <p style="font-family:var(--sans),var(--sans-zh);font-size:max(min(16px,2.222vh),.94vw);line-height:1.55;color:var(--text-secondary)">국회 표결·선관위 공약·1,600건 여론조사와 실시간 뉴스 원문을 함께 제공합니다.</p>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:auto 1fr auto;gap:min(1.6vw,2.8vh) 1.6vw;align-items:center;padding:2.2vh 0;border-top:1px solid var(--border-subtle);border-bottom:2px solid var(--accent)">
            <div style="font-family:var(--sans);font-weight:200;font-size:min(4vw,7vh);line-height:.9;color:var(--accent-ink)">03</div>
            <div>
              <h3 style="font-family:var(--sans),var(--sans-zh);font-weight:500;font-size:max(min(18px,2.5vh),min(1.6vw,2.8vh));line-height:1.25;color:var(--accent-ink);margin-bottom:.6vh">지금 바로 체험 · 시연 영상</h3>
              <p style="font-family:var(--sans),var(--sans-zh);font-size:max(min(16px,2.222vh),.92vw);line-height:1.5;color:var(--text-secondary)">앱: musaec-policy.soaringmill8.chatgpt.site<br/>영상: youtu.be/hipVchpNCww</p>
            </div>
            <img src="images/qr-musaec.png" data-image-slot="closing-qr-1x1" alt="무색 라이브 앱 접속 QR 코드" loading="eager" style="width:min(7.8vw,13vh);height:min(7.8vw,13vh);display:block;border:1px solid var(--grey-2);image-rendering:pixelated">
          </div>
        </div>

        <div data-anim="foot" class="t-meta" style="color:var(--text-helper);text-align:right">→ THANK YOU · Q&amp;A</div>
      </div>
    </div>
  </div>
</section>
"""

SPEAKER_NOTES = [
    {
        "id": "cover",
        "title": "무색 MUSAEC — 이름 대신 정책으로 (+QR)",
        "section": "오프닝",
        "minutes": 0.4,
        "purpose": "선거 전날 릴스·댓글창 개인 경험으로 대학생 청중의 공감을 끌고 QR 스캔을 유도한다",
        "talk": [
            "투표 하루 전날 릴스에서 괜찮은 정책을 저장했다가 댓글창의 정당 이름을 보고 마음이 흔들린 개인 경험으로 연다",
            "이름 대신 정책으로 판단하는 서비스 무색(MUSAEC)을 소개한다",
            "오른쪽 QR 코드를 가리키며 발표를 들으면서 폰으로 직접 접속해 보라고 안내한다"
        ],
        "transition": "왜 이런 서비스를 만들었는지 딱 한 장으로 핵심 원칙만 짚고 바로 실제 화면을 보여드리겠습니다.",
        "cue": "첫 화면에서 2초 멈춘 뒤 눈 맞추고 시작"
    },
    {
        "id": "problem-hook",
        "title": "판단은 사람이, 근거는 원문으로",
        "section": "문제·원칙",
        "minutes": 0.45,
        "purpose": "문제 정의와 3대 설계 원칙을 한 장으로 압축해 바로 라이브 시연으로 넘긴다",
        "talk": [
            "과제할 때도 출처 없는 통계 쓰면 감점받듯, 정치 데이터도 원문과 분모가 함께 보여야 한다",
            "정당색 시각화 배제, 표본 4건 미만 주의 고지, AI 단정·금전 추정 금지를 원칙으로 잡았다",
            "백 번 설명보다 지금 바로 다음 화면에서 실제 앱을 1분 만에 직접 시연한다"
        ],
        "transition": "그럼 지금 바로 이 슬라이드 안에서 실제 무색 앱을 시연해 보겠습니다."
    },
    {
        "id": "live-demo",
        "title": "메인 라이브 시연 (정책 스와이프 → 원문 → 뉴스·여론)",
        "section": "라이브 시연",
        "minutes": 2.25,
        "purpose": "발표 시간의 절반 이상을 실제 앱 화면 위에서 시연하며 UX·근거·접근성을 자연스럽게 설명한다",
        "talk": [
            "전체화면 시연을 눌러 설문 건너뛰기 → 중도 → 스와이프 시작으로 진입한다",
            "1번 보유세 카드에서 용어 풀이(보유세 뜻)와 상단 큰 글씨(125% 고대비)를 1초 시연한다",
            "키보드(↓ ← → → → ← → ↓ → →)로 10장을 빠르게 완주해 결과표와 2건 비교·국회 의안 원문을 열어 보여준다",
            "상단 중립 뉴스(214건·사건 묶음)와 여론조사(1,600건 그래프) 탭까지 직접 눌러 보여준 뒤 슬라이드로 복귀한다"
        ],
        "transition": "방금 보신 중립 뉴스와 여론조사 탭의 핵심 원칙만 한눈에 정리하고 기술 구조로 넘어가겠습니다.",
        "cue": "클릭: ⤢ 전체화면 시연 → 완료 후 ✕ 슬라이드로 복귀"
    },
    {
        "id": "news-and-polls",
        "title": "앱 화면 정리 — 중립 뉴스 & 여론조사 원칙",
        "section": "앱 화면",
        "minutes": 0.3,
        "purpose": "시연한 뉴스·여론조사 탭의 환각 방지 원칙과 스냅샷 폴백을 한눈에 각인시킨다",
        "talk": [
            "중립 뉴스는 연합뉴스·MBN 15분 자동 수집이며 제목만으로 AI가 사실을 지어내지 않는다",
            "여론조사는 중앙여심위 1,600건을 임의 평균 없이 개별 조사값과 ARS·면접 방식 그대로 보여준다",
            "외부 서버 장애 시 내장 스냅샷으로 폴백하고 연결 상태를 그대로 표시한다"
        ],
        "transition": "그럼 이 앱이 뒤에서 어떤 기술 구조로 가볍고 안정적으로 돌아가는지 살짝만 짚어보겠습니다."
    },
    {
        "id": "architecture-stack",
        "title": "가볍게 보는 3계층 기술 구조",
        "section": "기술·데이터",
        "minutes": 0.4,
        "purpose": "브라우저 로컬 연산(무저장·0ms), Edge Worker 캐시, GitHub Actions 폴백의 3계층을 간결히 설명한다",
        "talk": [
            "코어 matchingEngine.ts는 브라우저 안에서 0ms로 실행되어 개인 응답이 서버에 단 한 건도 저장되지 않는다",
            "Sites Edge Worker가 뉴스(15분 캐시)·여심위 XLSX(6시간 캐시)·중립 카드 변환 API를 처리한다",
            "GitHub Actions 백업 스냅샷 덕분에 외부 피드가 끊겨도 서비스가 멈추지 않는다"
        ],
        "transition": "이 파이프라인에 현재 실제로 연결된 공공 데이터 규모를 숫자로 보여드리겠습니다."
    },
    {
        "id": "data-scale",
        "title": "지금 실제로 연결된 공공 데이터",
        "section": "기술·데이터",
        "minutes": 0.25,
        "purpose": "목업이 아닌 실제 공개 사이트의 4대 검증 데이터 규모를 강조한다",
        "talk": [
            "중앙여심위 누적 1,600건, 제22대 총선 244개 선거구 후보 1,161명(기준일 2024-04-10 명시), 의원 299명이 실제 적재되어 있다",
            "연합뉴스·MBN 15분 주기 실시간 뉴스 214건도 방금 보신 대로 바로 조회된다",
            "없는 데이터를 AI로 채우지 않고 확인된 공공 원자료만 투명하게 연결했다"
        ],
        "transition": "이 구조가 해커톤 이후에도 어떻게 유지되고 확장되는지 마지막으로 정리하겠습니다."
    },
    {
        "id": "impact-roadmap",
        "title": "무서버 상시 운영 & 선거 확장",
        "section": "확장·기대효과",
        "minutes": 0.2,
        "purpose": "DB 없는 24/7 운영 가능성과 표결 4건+ 확충·지방선거 확장 비전을 제시한다",
        "talk": [
            "별도 DB 서버 없이 Edge Worker와 GitHub Actions만으로 24시간 자동 갱신되는 무서버 구조다",
            "향후 본회의 쟁점 표결 매핑을 4건 이상으로 확충하고 지방선거·교육감 공약으로 확장할 수 있다",
            "정당 라벨이 아니라 100% 원문과 정책 근거로 토론하는 경험을 만드는 것이 목표다"
        ],
        "transition": "발표를 정리하겠습니다."
    },
    {
        "id": "closing",
        "title": "정책을 읽고, 원문으로 확인한다 (+QR)",
        "section": "마무리",
        "minutes": 0.25,
        "purpose": "오프닝 개인 경험과 수미상관으로 닫고 마무리 QR 스캔과 Q&A를 연다",
        "talk": [
            "처음 말씀드린 그 밤처럼, 이제는 댓글창의 정당 이름보다 내 기준이 먼저였으면 좋겠다",
            "오늘 끝나고 지하철에서 오른쪽 QR 코드로 딱 1분만 직접 스와이프해 보시길 권한다",
            "정책을 읽고, 원문으로 확인한다. 무색이었습니다. 감사합니다."
        ],
        "transition": "발표를 마치고 질의응답을 받겠습니다.",
        "cue": "2초 멈춤 후 인사, Q&A 시작"
    }
]

html = TEMPLATE.read_text(encoding="utf-8")

html = html.replace(
    '<html lang="ko" data-family="swiss" data-medium="slide" data-theme="ikb">',
    '<html lang="ko" data-family="swiss" data-medium="slide" data-theme="musaec">'
)
html = html.replace(
    '<title>[REQUIRED] Replace with Deck Title</title>',
    '<title>무색 MUSAEC — 블라인드 정책 비교 서비스 | 라이브 시연 발표</title>'
)

assert "</style>" in html
html = html.replace("</style>", MUSAEC_THEME_CSS + "\n</style>", 1)

deck_start = html.index('<div id="deck">') + len('<div id="deck">')
deck_end = html.index('</div>\n\n<div id="nav"></div>')
html = html[:deck_start] + "\n" + SLIDES_HTML.strip() + "\n" + html[deck_end:]

sn_start = html.index("const SPEAKER_NOTES = [")
sn_end = html.index("window.__SPEAKER_NOTES__ = SPEAKER_NOTES;")
notes_js = "const SPEAKER_NOTES = " + json.dumps(SPEAKER_NOTES, ensure_ascii=False, indent=2) + ";\n"
html = html[:sn_start] + notes_js + html[sn_end:]

LIVE_DEMO_JS = """
<script>
(function(){
  const stage = document.getElementById('musaec-stepper-stage');
  const frame = document.getElementById('musaec-live-frame');
  const btnLive = document.getElementById('musaec-toggle-live');
  const badge = document.getElementById('musaec-step-badge');
  const text = document.getElementById('musaec-step-text');
  const imgs = Array.from(document.querySelectorAll('#musaec-stepper-stage .musaec-step-img'));
  const pills = Array.from(document.querySelectorAll('#musaec-step-pills .musaec-step-pill'));
  if(!stage || !imgs.length) return;

  let step = 0;
  let liveMode = false;

  function renderStep(next){
    step = Math.max(0, Math.min(imgs.length - 1, next));
    imgs.forEach((im, i) => im.classList.toggle('is-active', i === step));
    pills.forEach((p, i) => {
      p.classList.toggle('is-active', i === step);
      p.classList.toggle('is-done', i < step);
    });
    if(badge) badge.textContent = `STEP ${step + 1} / ${imgs.length}`;
    if(text) text.textContent = imgs[step].dataset.caption || '';
  }

  pills.forEach((p, i) => p.addEventListener('click', (e) => {
    e.stopPropagation();
    if(liveMode){ liveMode = false; frame.style.display = 'none'; stage.style.display = 'block'; btnLive.textContent = '🔴 라이브 전환'; }
    renderStep(i);
  }));

  stage.addEventListener('click', (e) => {
    e.stopPropagation();
    if(step < imgs.length - 1) renderStep(step + 1);
  });

  if(btnLive && frame){
    btnLive.addEventListener('click', (e) => {
      e.stopPropagation();
      liveMode = !liveMode;
      frame.style.display = liveMode ? 'block' : 'none';
      stage.style.display = liveMode ? 'none' : 'block';
      btnLive.textContent = liveMode ? '◀ 스페이스 시연 복귀' : '🔴 라이브 전환';
      btnLive.classList.toggle('is-primary', liveMode);
    });
  }

  // Intercept Space / ArrowRight / ArrowLeft while on Slide 03 (index 2)
  document.addEventListener('keydown', (e) => {
    if(liveMode) return;
    if(document.body.classList.contains('overview') || document.body.classList.contains('presenter-mode')) return;
    if((window.__currentSlideIndex || 0) !== 2) return;
    if(e.target && ['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)) return;

    const isForward = (e.code === 'Space' && !e.shiftKey) || e.key === 'ArrowRight' || e.key === 'PageDown';
    const isBackward = (e.code === 'Space' && e.shiftKey) || e.key === 'ArrowLeft' || e.key === 'PageUp';

    if(isForward && step < imgs.length - 1){
      e.preventDefault();
      e.stopImmediatePropagation();
      renderStep(step + 1);
    } else if(isBackward && step > 0){
      e.preventDefault();
      e.stopImmediatePropagation();
      renderStep(step - 1);
    }
  }, true);

  renderStep(0);
})();
</script>
"""

html = html.replace("</body>", LIVE_DEMO_JS + "\n</body>", 1)

OUT.write_text(html, encoding="utf-8")
print(f"Built {OUT} ({len(html):,} bytes, {len(SPEAKER_NOTES)} slides, {sum(n['minutes'] for n in SPEAKER_NOTES):.2f} min)")

/* ══════════ 하이 독(AgentDock) — 전 화면 상주 단일 AI 에이전트 미니챗 ══════════
   원칙: 쉬움(3문장+버튼≤3+화면카드), 동일 에이전트(하이), 화면 이동에도 대화 유지, 음성 입력·쉬운말 모드. */
/* 질문 도우미 칩 — 기능 이름이 아니라 **회원이 하고 싶은 건강활동**으로 묻는다(hiWelcome.js 단일 소스).
   눌러도 질의를 전송하지 않고 로컬 안내 응답을 만든다 → 미답변 로그를 오염시키지 않는다. */
function hidockQuicks(m) {
  try { if (typeof hiQuickChips === "function") return hiQuickChips(m).concat(["쉬운 말 모드 켜기"]); } catch (e) {}
  return ["내 건강 봐줘", "보장 공백 분석", "쉬운 말 모드 켜기"];
}

/* ── 하이 캐릭터 — 밝게 인사하는 얼굴(인라인 SVG · 외부 이미지 없음) ──
   wave=true면 손을 흔든다(웰컴 순간 1회성 연출). 크기만 바꿔 헤더·FAB·웰컴에서 같은 얼굴을 쓴다. */
function HiAvatar({ size, wave, plain }) {
  const s = size || 40;
  return (
    <svg className={"hiav" + (wave ? " wave" : "")} width={s} height={s} viewBox="0 0 64 64" role="img" aria-label="하이">
      <defs>
        <linearGradient id="hiavBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFB35C" /><stop offset="1" stopColor="#F5821F" />
        </linearGradient>
      </defs>
      {!plain && <circle cx="32" cy="33" r="30" fill="#fff" opacity=".18" />}
      {/* 안테나 — 생각이 켜져 있다는 표시 */}
      <g className="hi-ant"><rect x="30.8" y="7" width="2.4" height="8" rx="1.2" fill="#FFD8A8" /><circle cx="32" cy="6" r="3.4" fill="#FFE3B8" /></g>
      {/* 머리·몸통 */}
      <rect x="9" y="14" width="46" height="39" rx="15" fill="url(#hiavBody)" />
      <rect x="9" y="14" width="46" height="39" rx="15" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.2" />
      {/* 얼굴판 */}
      <rect x="16" y="22" width="32" height="22" rx="11" fill="#FFF8F1" />
      {/* 눈웃음 — 반달 두 개 */}
      <path d="M23 33.4c1.1-2.6 3.7-2.6 4.8 0" stroke="#E86A00" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M36.2 33.4c1.1-2.6 3.7-2.6 4.8 0" stroke="#E86A00" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      {/* 볼 홍조 */}
      <ellipse cx="21.2" cy="37.4" rx="2.4" ry="1.7" fill="#FFC2A0" opacity=".85" />
      <ellipse cx="42.8" cy="37.4" rx="2.4" ry="1.7" fill="#FFC2A0" opacity=".85" />
      {/* 미소 */}
      <path d="M28.4 38.4c2.2 2.4 5 2.4 7.2 0" stroke="#E86A00" strokeWidth="2.1" strokeLinecap="round" fill="none" />
      {/* 손 — 인사 */}
      <g className="hi-hand"><rect x="48" y="27.4" width="8" height="5.2" rx="2.6" fill="#F79A3C" /><circle cx="56.5" cy="30" r="6.2" fill="#FFB35C" /><circle cx="56.5" cy="30" r="6.2" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.1" /><path d="M54.4 27.6v-2.2M56.6 27.2v-2.6M58.8 27.7v-2" stroke="#fff" strokeOpacity=".55" strokeWidth="1.3" strokeLinecap="round" /></g>
    </svg>
  );
}
/* 영문 모드 안내 — 하이 답변은 한국어 코퍼스(12,762문항) 기반이라 정적 번역 대상이 아니다.
   못 하는 것을 하는 척하지 않고, 하이가 무엇을 하는 에이전트인지 영문으로 정확히 알린 뒤
   한국어로 전환하거나 문의로 갈 길을 준다(프롬프트 3장 ①). */
function HiEnCard({ onGo, onClose }) {
  return (
    <div className="hidock-en">
      <b>{t("hi.en.title")}</b>
      <span className="only">{t("hi.en.only")}</span>
      <div className="does">{t("hi.en.does")}</div>
      <div>{t("hi.en.contact")}</div>
      <div className="does">{t("hi.en.switch")}</div>
      <div className="enbtns">
        <button onClick={() => { if (typeof hiSetLang === "function") hiSetLang("ko"); }}>{t("hi.en.btn.ko")}</button>
        <button className="ghost" onClick={() => { if (onClose) onClose(); if (onGo) onGo("partner"); }}>{t("hi.en.btn.partner")}</button>
      </div>
    </div>
  );
}

/* ══════ 운영본부(hmops) 모드 — 독이 **회원 모드로 뜨면 안 되는** 유일한 화면 ══════
   실측(2026-10-05 · 은평지점장 8M1029 세션 · 1500×1100): 관제 화면 옆에서 독이 「조성래님, 반가워요!
   저는 조성래님 전담 AI 매니저 하이예요」 + 회원용 선택지 6종(건강검진 받고 싶어요 / 내 건강상태 / …)을
   띄웠다. 지점장 범위로 인증한 화면 옆에서 운영자를 회원 이름으로 부르고 회원 메뉴를 권하는 셈이다.
   ⚠️ 숫자는 **범위 통과 함수만** 쓴다 — 조회·집계는 hmOpsAsk.js 한 곳에 모았고, 그 엔진은 hmoOrgIndex()
      (지금 인증된 범위로 잘린 색인)·hmoScopePros·hmoProRow·hmoResultAgg·hmoCycleAgg만 부른다.
      회원 엔진(agentAnswer·aiDoctorAgent)은 여기서 아예 부르지 않는다 — 독에 회원 Q&A가 붙는 순간
      범위 제한 밖의 답변 창구가 하나 더 생기기 때문이다.
   ⚠️ 조성래님 지시(2026-10-05 ⑦)로 독은 **안내 창구에서 조회·이동 창구**가 됐다. 「○○지점 현황 보여줘」면
      화면을 그 단위로 옮기고(CustomEvent hifin:hmops), 「오늘의 지시서 이행율」이면 숫자로 답한다.
      숫자를 낸 질의는 guardLog("hmops_ask", …)에 남는다 — 화면 밖 창구도 콘솔 훅과 같은 감사 기준.
   ⚠️ 운영본부에서는 기본 접힘(버블)이다. 열고 싶은 사람만 연다. */
/* 빠른 질문 칩 — 조성래님 지시(2026-10-05 ⑦)에 맞춰 **조회·이동**을 앞에 둔다.
   ⚠️ 지점 이름을 리터럴로 박지 않는다 — 지점이 늘거나 줄면 사번·정렬이 밀려서 「화면이 알려 준 예시」가
      엉뚱한 지점을 열게 된다. 그래서 첫 칩은 **지금 인증된 범위의 색인**에서 이름을 뽑아 만든다
      (지점장은 자기 지점, 지역단장·본사는 그 범위에서 담당이 가장 많은 지점). */
const HIDOCK_OPS_CHIPS = ["내 범위 D1~L8 분포", "오늘의 지시서 이행율", "정체 많은 프로", "범위 밖은 왜 안 보여요?"];
function hidockOpsChips() {
  const base = HIDOCK_OPS_CHIPS.slice();
  try {
    const O = (typeof hmoOrgIndex === "function") ? hmoOrgIndex() : null;
    if (!O) return base;
    const bs = Object.keys(O.branches).map((k) => O.branches[k]).sort((a, b) => b.managed - a.managed);
    if (bs.length) return [bs[0].branch + " 현황 보여줘"].concat(base.slice(0, 3));
  } catch (e) {}
  return base;
}
function hidockOpsAdm() { try { return (typeof hmoAdmin === "function") ? hmoAdmin() : null; } catch (e) { return null; } }
function hidockOpsScope() {
  const a = hidockOpsAdm(); if (!a) return null;
  let O = null; try { O = (typeof hmoOrgIndex === "function") ? hmoOrgIndex() : null; } catch (e) { O = null; }
  const where = a.role === "hq" ? "전국" : (a.role === "dan" ? a.dan : a.dan + " " + a.branch);
  return { a, where, hq: O ? O.hq : null };
}
function hidockOpsIntro() {
  const s = hidockOpsScope();
  /* ⚠️ 인사말이 **옛 사번 체계(8M####)**를 적고 있었다. 실제 체계는 본사 1H · 지역단장 2H · 지점장 3H이고
     hmAdminCheck는 8H를 「프로 사번」으로 거절한다 — 시연 중 운영자가 독 안내대로 8M을 치면 그냥 막힌다.
     이름 인식·조회를 붙이기 전에 이 문구부터 맞춘다(화면이 스스로를 반증하지 않게). */
  if (!s) return { lines: ["헬스메이트 운영본부예요. 아직 운영자 사번을 인증하지 않으셨어요 — **인증 전에는 조직·회원 숫자를 하나도 집계하지 않아요**.",
    "화면 가운데 인증 칸에 사번을 넣어 주세요: 본사 **1H####** · 지역단장 **2H####** · 지점장 **3H####**(예: 3H0001). 그 직책만큼 범위가 열려요."], buttons: [] };
  const n = s.hq ? s.hq.n.toLocaleString() : "-", m = s.hq ? s.hq.managed.toLocaleString() : "-";
  return { lines: [s.a.title + " " + s.a.name + " 님, 운영본부예요. 조직·관리 현황은 제가 **조회해서 숫자로** 답해 드려요(관측 전용 — 조작은 없어요).",
    "지금 범위는 " + s.where + " — 프로 " + n + "명 · 담당 회원 " + m + "명이에요. 범위 밖 프로·회원은 모든 탭·모든 표에서 집계되지 않아요.",
    "「○○지점 현황 보여줘」라고 하시면 그 단위로 **화면도 옮겨** 드리고, 「오늘의 지시서 이행율」처럼 물으시면 **조사해서** 답해 드려요."],
    buttons: hidockOpsChips().slice(0, 3) };
}
/* ── 운영본부 질의 — **새 엔진(hmOpsAsk)을 먼저 태운다** ─────────────────────────────────
   조성래님 지시(2026-10-05 ⑦): ① 「은평지점 현황 보여줘」면 그 화면을 띄우고 ② 통계는 조사해서 답한다.
   엔진이 못 알아들은 질문(kind === "unknown")만 아래 화면 안내로 떨어진다.
   ⚠️ 회원 엔진(agentAnswer·aiDoctorAgent)은 여기서도 **부르지 않는다** — 범위 밖 숫자를 꺼낼 수 있는
      답변 창구를 하나 더 만들지 않기 위해서다. 조직 수치는 hmOpsAsk가 범위 통과 함수만 써서 만든다. */
/* ⚠️ 입력 채널(via)을 엔진까지 넘긴다 — **음성 한마디로 화면 범위·탭을 바꾸지 않기** 위해서다.
   같은 독이 예약 확정·결제는 입력칸에만 채우고 버튼을 한 번 더 받는데(hiVoiceRisky), 조직 이동은
   HI_VOICE_RISKY에 조회·이동 어휘가 없어 음성만으로 일어났다. 본사 범위 272지점에서는 오인식 결과가
   **유효한 다른 지점명**일 수 있고, 되돌아가기는 탭·선택까지 복원하지 못한다.
   → 엔진이 navConfirm을 돌려주면 이동을 발행하지 않고 확인 칩(opsNav)으로 넘긴다. 숫자 답변은 그대로 준다. */
function hidockOpsReply(text, via) {
  const s = hidockOpsScope();
  const q = String(text || "");
  let eng = null;
  try { if (typeof hmOpsAsk === "function") eng = hmOpsAsk(q, { channel: via }); } catch (e) { eng = null; }
  if (eng && eng.kind !== "unknown") {
    /* 이동 신호는 **해석이 성공한 단위에만** 실려 온다(실패하면 eng.nav가 null이다) */
    if (eng.nav && typeof hmOpsAskGo === "function") hmOpsAskGo(eng.nav);
    return { lines: eng.lines, buttons: (eng.buttons || []).filter(Boolean).slice(0, 3), opsNav: eng.navConfirm || null, hit: true };
  }
  /* ⚠️ 「왜 안 보여요?」를 **먼저** 본다 — 이 문장에도 '범위'가 들어 있어서, 범위 안내가 앞에 있으면
     「범위 밖은 왜 안 보여요?」 칩이 자기 질문이 아닌 현재 범위 숫자를 답했다(실측). */
  if (/왜안|범위밖|안보이|가려|숨기/.test(q.replace(/\s/g, ""))) {
    return { lines: ["가리는 게 아니라 모집단에 없어서 안 보여요. 조직 색인을 돌려주는 함수가 범위로 자른 것만 돌려주고, 조직 목록·실적·D1~L8 표·배치 관제·표 내보내기가 전부 그 하나를 통과해요.",
      "그래서 「한 탭만 가려지고 다른 탭에서 전국이 보이는」 구멍이 없어요. 관리자 콘솔 훅도 같은 가드를 씁니다."], buttons: [] };
  }
  /* ⚠️ `내지점`·`우리지점`·`얼마나`가 들어 있던 동안, 엔진이 「못 알아들었다」고 한 질문
     (「우리 지점 이탈률 몇 퍼센트예요?」)까지 이 분기가 받아서 **묻지 않은 범위 숫자**를 답했다.
     범위를 묻는 말만 받는다 — 사전에 없는 지표는 엔진의 되묻기가 그대로 나가야 한다. */
  if (/범위|어디까지|권한은|보이는것/.test(q.replace(/\s/g, ""))) {
    if (!s) return { lines: ["아직 운영자 사번을 인증하지 않으셨어요 — 인증 전에는 아무 숫자도 집계하지 않아요."], buttons: [] };
    const h = s.hq;
    return { lines: ["지금 범위는 " + s.where + "(" + s.a.title + " " + s.a.code + ")예요.",
      h ? "이 범위 안에서 보이는 것 — 프로 " + h.n.toLocaleString() + "명(활성 " + h.active + ") · 담당 회원 " + h.managed.toLocaleString() + "명 · 오늘 지시서 " + h.today.toLocaleString() + "건." : "범위 색인을 아직 불러오지 못했어요.",
      "이 숫자는 화면과 같은 범위 색인 하나에서 나와요 — 제가 따로 세지 않습니다."], buttons: ["범위 밖은 왜 안 보여요?"] };
  }
  if (/탭|무엇을볼|뭘볼|뭐볼|기능|어떻게보/.test(q.replace(/\s/g, ""))) {
    return { lines: ["탭 다섯 개예요 — ① 조직 드릴다운(범위 안 조직·프로) ② 단위 실적·통계 ③ D1~L8 관리 현황(담당 회원 전건 단계 판정) ④ 배치·배분 관제(60일 사이클) ⑤ 운영자 도구(보기 설정·이 화면의 경계).",
      "전국만 쪼갤 수 없는 숫자(등급 분포·시도별 부하·제공 DB 스키마 검사)는 본사 범위에서만 적어요 — 전국 숫자에 지점 이름을 붙이지 않습니다."], buttons: ["지금 내 범위는 어디까지예요?"] };
  }
  if (/바꾸|전환|다른지점|재인증|잠금/.test(q.replace(/\s/g, ""))) {
    return { lines: ["머리띠의 [범위 전환 — 잠금 해제 후 재인증]을 누르고 운영자 사번을 다시 인증하세요. 한 번 클릭으로 범위가 바뀌는 버튼은 두지 않았어요(그 버튼이 있으면 「지점장은 자기 지점만 본다」가 같은 화면에서 반증됩니다).",
      "보던 탭은 그대로 유지돼요 — 같은 탭에서 범위만 갈아 보실 수 있어요."], buttons: [] };
  }
  /* 엔진이 「못 알아들었다」고 한 경우 — 지어내지 않고 **엔진이 적은 가능한 지표 목록**을 그대로 보여 준다
     (예전 기본 답은 「숫자는 탭에서 직접 보세요」였는데, 이제 조회가 되므로 그 문장은 사실이 아니다). */
  if (eng && eng.lines && eng.lines.length) return { lines: eng.lines, buttons: (eng.buttons || []).filter(Boolean).slice(0, 3), hit: false };
  return { hit: false, lines: ["그 질문은 제가 아직 못 알아들었어요 — 지어내지 않고 되묻는 쪽을 택할게요.",
    "조직·관리 현황은 제가 조회해 드려요(담당 회원 수 · 오늘 지시서 이행율 · 단계 분포 · 정체 · 사이클). 건강·보험 상담은 회원 화면에서 받아요 — 운영본부는 관측 전용이라 회원 상담 동선을 열지 않습니다."], buttons: hidockOpsChips().slice(0, 2) };
}

/* 응답 대기 — 엔진 실계산은 평균 7.3ms다. 지금까지 체감 지연의 95%는 여기 박아둔 연출용 대기였다.
   음성은 회원이 이미 인식을 기다렸으므로 글자보다 더 빨리 답한다. 타이핑 표시는 유지하고 시간만 줄인다. */
/* 운영본부 답변의 **강조**를 글자 그대로 찍지 않는다 — 독 말풍선은 평문 렌더라 「제가 **조회해서 숫자로**
   답해 드려요」처럼 별표가 그대로 보였다(대표 시연 화면). HTML을 만들지 않고 React 조각으로만 쪼갠다. */
function hidockBold(line) {
  const t = String(line == null ? "" : line);
  if (t.indexOf("**") < 0) return t;
  const parts = t.split("**");
  return parts.map((seg, i) => (i % 2 ? <b key={i} className="hib">{seg}</b> : <React.Fragment key={i}>{seg}</React.Fragment>));
}
const HIDOCK_WAIT = { voice: 90, text: 320 };
function hidockWait(via) { return via === "voice" ? HIDOCK_WAIT.voice : HIDOCK_WAIT.text; }

function AgentDock({ onGo, sec }) {
  const go = onGo || (() => {});
  const lang = useHiLang();
  /* 운영본부에서는 회원 모드를 끈다 — 인사·퀵카드·질의 경로가 전부 갈린다(hidockOps* 참고) */
  const ops = sec === "hmops";
  const [open, setOpen] = useState(false);
  const [welcome, setWelcome] = useState(null);  // 로그인 직후 1회 — 웰컴 히어로 + 하고 싶은 활동 고르기
  const [msgs, setMsgs] = useState([]);          // {who:'hi'|'me', lines:[], buttons:[], nav}
  /* 회원 대화와 운영본부 안내는 **한 목록에 섞지 않는다**(ops 플래그로 갈라 본다).
     섞으면 회원 화면으로 나간 뒤 「은평지점장 김수빈 님, 운영본부예요」가 회원 머리말 밑에 남는다(실측).
     대화는 양쪽 다 보존된다 — 화면을 옮겨도 대화가 유지된다는 원칙은 그대로다. */
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");        // 듣는 중 중간 결과 — 듣고 있다는 신호
  const [speaking, setSpeaking] = useState(false);   // 읽어주는 중
  const [more, setMore] = useState("");              // 상한에서 끊긴 나머지 — '이어 듣기'
  const [read, setRead] = useState(() => { try { return (typeof hiVoiceOn === "function") ? hiVoiceOn() : false; } catch (e) { return false; } });
  const [easy, setEasy] = useState(() => { try { return !!localStorage.getItem("hifin_easyread"); } catch (e) { return false; } });
  const shown = React.useMemo(() => msgs.filter((m) => !!m.ops === ops), [msgs, ops]);
  const endRef = useRef(null);
  const bodyRef = useRef(null);          // 대화 스크롤 영역
  const prevLenRef = useRef(0);          // 직전 메시지 수 — '새로 붙은 답변'을 찾는 기준
  const dockRef = useRef(null);
  const lastQRef = useRef("");
  const spokeRef = useRef(-1);           // 어디까지 읽어드렸는지 — 토글을 켰다고 지난 답을 다시 읽지 않는다
  /* 음성 지원 판정·설정은 hiVoice.js 단일 소스(화면마다 다시 정하지 않는다) */
  const vsup = (typeof hiVoiceSupport === "function") ? hiVoiceSupport() : { stt: false, tts: false, reason: "" };
  const sttOK = vsup.stt;
  // AI 주치의 지식(KDCA·리포트·학습 Q&A) — 독을 처음 열 때 지연 로드(홈 초기 로딩 부담 없음)
  const kbRef = useRef({ kb: null, rp: null, qa: null });
  /* [Phase A] 지식은 A1(AI 주치의) 에이전트가 소유 — 로드되는 대로 에이전트에 주입한다 */
  const pushKB = () => { try { if (typeof hiDoctorSetKB === "function") hiDoctorSetKB(kbRef.current.kb, kbRef.current.rp, kbRef.current.qa); } catch (e) {} };
  useEffect(() => {
    if (!open) return;
    try { if (typeof loadKdca === "function") loadKdca().then((d) => { kbRef.current.kb = d; pushKB(); }); } catch (e) {}
    try { if (typeof loadReport === "function") loadReport().then((d) => { kbRef.current.rp = d; pushKB(); }); } catch (e) {}
    try {
      if (typeof loadQA === "function" && typeof loadGuidelines === "function") Promise.all([loadGuidelines(), loadQA()]).then(([gl, qa]) => {
        if (!qa && !gl) return;
        kbRef.current.qa = { meta: { count: ((gl && gl.qa) ? gl.qa.length : 0) + ((qa && qa.qa) ? qa.qa.length : 0) }, qa: [...((gl && gl.qa) || []), ...((qa && qa.qa) || [])] };
        pushKB();
      });
    } catch (e) {}
  }, [open]);

  /* 로그인하면 하이가 **먼저** 열려 인사한다 — 회원이 찾아오지 않아도 된다(하이 퍼스트).
     세션당 1회만. 화면이 그려질 시간을 조금 준 뒤 연다(첫 렌더 끊김 방지). */
  useEffect(() => {
    if (ops) return;                               /* 운영본부에서는 회원 웰컴을 열지 않는다(기본 접힘) */
    let m = null; try { m = (typeof demoCurrentUser === "function") ? demoCurrentUser() : null; } catch (e) {}
    if (!m) { try { if (typeof authRole === "function" && authRole() === "GUEST") return; } catch (e) { return; } }
    try { if (typeof hiWelcomeSeen === "function" && hiWelcomeSeen()) return; } catch (e) {}
    try { if (sessionStorage.getItem("hifin_force_onboard")) return; } catch (e) {}   // 가입 직후 온보딩 강제 진입 중이면 방해하지 않는다
    const tm = setTimeout(() => {
      try {
        const g = (typeof hiWelcomeGreeting === "function") ? hiWelcomeGreeting(m) : null;
        const wants = (typeof hiWantList === "function") ? hiWantList(m, 6) : [];
        if (!g || !wants.length) return;
        setWelcome({ g, wants });
        setOpen(true);
        if (typeof hiWelcomeMark === "function") hiWelcomeMark();
      } catch (e) {}
    }, 900);
    return () => clearTimeout(tm);
  }, []);

  // 선제 알림(Proactive) — 묻기 전에 하이가 먼저 챙긴다: FAB 배지 + 첫 오픈 시 우선 표시
  const [alerts, setAlerts] = useState([]);
  useEffect(() => { try { setAlerts((typeof agentProactive === "function") ? agentProactive() : []); } catch (e) {} }, []);
  /* 운영본부로 들어오면 독을 접고 회원용 화면을 지운다 — 관제 화면을 덮은 채 회원 메뉴를 권하지 않는다.
     나간 뒤에는 회원 대화가 그대로 이어진다(대화 기록은 지우지 않는다). */
  useEffect(() => { setOpen(false); if (ops) setWelcome(null); }, [ops]);
  /* 기기 뒤로가기가 「닫아 주세요」라고 보내는 신호 — 독이 전체 화면을 덮는 휴대폰에서
     뒤로가기의 첫 뜻은 「이 창을 닫겠다」이지 「앱을 떠나겠다」가 아니다(App.jsx 가 보낸다) */
  useEffect(() => {
    const h = () => setOpen(false);
    window.addEventListener("hifin:dockclose", h);
    return () => window.removeEventListener("hifin:dockclose", h);
  }, []);
  // 첫 오픈 시 재접속 인사(기억 연속성) + 선제 알림을 이어서 표시
  useEffect(() => {
    if (!open || shown.length || welcome) return;  // 웰컴 화면이 떠 있으면 재접속 인사를 겹치지 않는다
    /* 운영본부에서 열면 **운영자용 인사**다 — 회원 인사(agentGreeting)·선제 알림은 쓰지 않는다 */
    if (ops) { const i = hidockOpsIntro(); setMsgs((m) => [...m, { who: "hi", ops: true, lines: i.lines, buttons: i.buttons, nav: null }]); return; }
    try {
      const g = (typeof agentGreeting === "function") ? agentGreeting() : null;
      const first = [];
      if (g) first.push({ who: "hi", lines: [g.text], buttons: g.buttons || [], nav: null });
      (alerts || []).forEach((a) => first.push({ who: "hi", lines: ["🔔 " + a.text], buttons: a.buttons || [], nav: null }));
      if (first.length) setMsgs(first);
      if (alerts && alerts.length) setAlerts([]);   // 열어봤으면 배지 해제
    } catch (e) {}
  }, [open]);
  /* 스크롤 위치 — **답변의 처음**에 맞춘다.
     끝으로 보내면 긴 답변은 결론만 보이고 회원이 다시 위로 올려 처음을 찾아야 한다.
     그래서 이번에 새로 붙은 하이 답변의 **첫 줄**이 화면 위에 오도록 세운다.
     내가 보낸 말·타이핑 표시는 그대로 끝으로(방금 한 말이 보여야 하니까). */
  useEffect(() => {
    const body = bodyRef.current;
    const prev = prevLenRef.current;
    prevLenRef.current = shown.length;
    /* 아직 대화 전이면 맨 위 — 인사하는 하이의 얼굴이 먼저 보여야 한다.
       대화가 시작된 뒤에는 카드를 남겨둔 채 새 답변을 따라간다(카드는 위로 스크롤하면 그대로 있다). */
    if (welcome && !shown.length) { if (body) body.scrollTop = 0; return; }
    if (body && shown.length > prev) {
      let idx = -1;
      for (let i = prev; i < shown.length; i++) { if (shown[i] && shown[i].who === "hi") { idx = i; break; } }
      if (idx >= 0) {
        const el = body.querySelector('[data-mi="' + idx + '"]');
        if (el) {
          const top = el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 8;
          try { body.scrollTo({ top: Math.max(0, top), behavior: "smooth" }); } catch (e) { body.scrollTop = Math.max(0, top); }
          return;
        }
      }
    }
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" });
  }, [shown, typing, welcome]);
  // 홈 브리핑 등 외부에서 질문 주입(agentask 이벤트) — 이중 동선의 대화 진입점
  useEffect(() => {
    const h = (e) => { const q = e && e.detail; setOpen(true); if (q) setTimeout(() => send(q), 350); };
    window.addEventListener("agentask", h); return () => window.removeEventListener("agentask", h);
  });
  // 쉬운말 모드 클래스 유지
  useEffect(() => { try { document.body.classList.toggle("easyread", easy); } catch (e) {} }, [easy]);
  // 모바일 사용성: 독이 열린 동안 배경 스크롤 잠금 + 키보드가 올라오면 visualViewport 높이에 맞춰
  // 독 높이를 보정(입력창·대화가 키보드에 가려지지 않게). 안드로이드는 뷰포트 메타(resizes-content)와 이중 안전망.
  useEffect(() => {
    if (!open) return;
    try { document.body.classList.add("hidock-open"); } catch (e) {}
    const vv = (typeof window !== "undefined") ? window.visualViewport : null;
    const fit = () => {
      const el = dockRef.current; if (!el) return;
      // 키보드가 실제로 올라온 경우(뷰포트가 120px 이상 줄어든 경우)에만 높이 보정 — 평소엔 CSS 100dvh 사용
      const kb = vv ? Math.max(0, window.innerHeight - vv.height) : 0;
      if (window.innerWidth <= 640 && vv && kb > 120) { el.style.height = Math.round(vv.height) + "px"; window.scrollTo(0, 0); }
      else el.style.height = "";
      /* 웰컴이 떠 있으면 끝으로 보내지 않는다 — 인사하는 얼굴이 화면 밖으로 밀린다(모바일 전체화면에서 특히) */
      try { if (el && el.querySelector(".hiwel") && !el.querySelector(".hidock-row")) { const bd = bodyRef.current; if (bd) bd.scrollTop = 0; return; } } catch (e) {}
      try { if (endRef.current) endRef.current.scrollIntoView({ block: "end" }); } catch (e) {}
    };
    fit();
    if (vv) vv.addEventListener("resize", fit);
    window.addEventListener("resize", fit);
    return () => {
      try { document.body.classList.remove("hidock-open"); } catch (e) {}
      if (vv) vv.removeEventListener("resize", fit);
      window.removeEventListener("resize", fit);
      const el = dockRef.current; if (el) el.style.height = "";
    };
  }, [open]);

  /* viaArg = 입력 채널("voice" | "text"). 새 이벤트를 만들지 않고 **기존 payload에 라벨만** 붙인다(가공 이벤트 금지). */
  const send = (textArg, viaArg) => {
    const via = (typeof hiVoiceChannel === "function") ? hiVoiceChannel(viaArg) : (viaArg === "voice" ? "voice" : "text");
    const text = (textArg == null ? input : textArg).trim(); if (!text) return;
    /* 운영본부 — 회원 엔진(agentAnswer·aiDoctorAgent·섹션 가이드)을 **부르지 않는다**.
       범위 밖 숫자를 꺼낼 수 있는 답변 창구를 하나 더 만들지 않기 위해서다(조직 수치는 범위 색인만 사용). */
    if (ops) {
      setInput("");
      setMsgs((m) => [...m, { who: "me", ops: true, lines: [text], buttons: [], nav: null }]);
      setTyping(true);
      /* 턴 대장 — 운영본부만 계측이 비어 있어 음성·타자 채널 비교에서 이 화면이 통째로 빠졌다(회원 분기와 같은 지점에서 센다) */
      const t0o = Date.now();
      setTimeout(() => {
        const r = hidockOpsReply(text, via);
        setTyping(false);
        setMsgs((m) => [...m, { who: "hi", ops: true, lines: r.lines, buttons: r.buttons || [], nav: null, opsNav: r.opsNav || null, channel: via }]);
        try { if (typeof telemTurn === "function") telemTurn(via, Date.now() - t0o, !!r.hit); } catch (e) {}
      }, hidockWait(via));
      return;
    }
    /* 하고 싶은 활동(섹션 안내형 칩) — 질의 전송 대신 섹션 가이드로 즉답하고 화면까지 데려간다 */
    try {
      const wk = (typeof hiWantKeyOf === "function") ? hiWantKeyOf(text) : null;
      if (wk) { answerWant(wk, text, via); return; }
    } catch (e) {}
    if (text === "쉬운 말 모드 켜기") { setEasy(true); setMsgs((m) => [...m, { who: "hi", lines: ["쉬운 말 모드를 켰어요 — 글씨를 키우고 더 쉽게 설명할게요."], buttons: [], nav: null }]); return; }
    // AI 주치의식 액션 버튼(핸드오프·바로가기) — Chat과 동일하게 화면 이동으로 처리
    try {
      if (typeof ACTION_NAV !== "undefined" && ACTION_NAV[text]) { setOpen(false); go(ACTION_NAV[text]); return; }
      if (typeof INS_HANDOFF !== "undefined" && text === INS_HANDOFF) { try { window.__hifinInsAsk = { tab: "ai", q: lastQRef.current || "보장 공백 분석" }; } catch (e) {} setOpen(false); go("insurance"); return; }
      if (typeof DOCTOR_HANDOFF !== "undefined" && text === DOCTOR_HANDOFF) { try { _doctorSeed = lastQRef.current || null; _checkupTab = "doctor"; } catch (e) {} setOpen(false); go("checkup"); return; }
      if (typeof SHOP_SUPP_BTN !== "undefined" && text === SHOP_SUPP_BTN) { try { window._shopIntel = Object.assign({ kind: "supp" }, window._lastCareRec || {}); } catch (e) {} setOpen(false); go("shop"); return; }
      if (typeof SHOP_DEVICE_BTN !== "undefined" && text === SHOP_DEVICE_BTN) { try { window._shopGo = Object.assign({ cat: "device", brand: "GN바디닥터" }, window._lastCareRec || {}); window._shopIntel = null; } catch (e) {} setOpen(false); go("shop"); return; }
    } catch (e) {}
    setInput("");
    setMsgs((m) => [...m, { who: "me", lines: [text], buttons: [], nav: null }]);
    setTyping(true);
    /* 턴 대장 — 답을 화면에 붙이는 순간 한 줄. 재는 것은 '회원이 기다린 시간'이라 여기서부터 센다
       (연출 대기 포함 — 화면마다 재는 지점이 다르면 채널 비교가 무의미해진다). */
    const t0 = Date.now();
    const ledger = (hit) => { try { if (typeof telemTurn === "function") telemTurn(via, Date.now() - t0, hit); } catch (e) {} };
    setTimeout(() => {
      let res = null;
      /* 채널 라벨을 엔진까지 넘긴다 — 미답변·계측이 음성에서 왔는지 타자에서 왔는지 갈라 볼 수 있어야 한다.
         엔진이 아직 2번째 인자를 받지 않아도 안전하다(추가 인자는 무시된다). */
      try { res = (typeof agentAnswer === "function") ? agentAnswer(text, { channel: via }) : null; } catch (e) { res = null; }
      /* Q&A·섹션가이드가 못 받은 질문은 A1(AI 주치의)이 이어받는다 — 근거 인용(cite)과 담당 표기가 함께 온다.
         ⚠️ 단, 응급 판정이 실린 답은 **갈아끼우지 않는다.** A1으로 통째 교체하면 엔진이 맨 앞에 붙인
            119·당일진료 안내가 화면에서 조용히 사라진다(발동은 했는데 아무도 못 보는 상태). */
      if (!res || ((!res.matched || res.matched === "graph") && !res.emergency)) {
        let a1 = null;
        try { a1 = (typeof aiDoctorAgent === "function") ? aiDoctorAgent(text, {}) : null; } catch (e) { a1 = null; }
        if (a1 && !a1.handback && a1.lines && a1.lines.length) {
          lastQRef.current = text;
          setTyping(false);
          setMsgs((m) => [...m, { who: "hi", agent: "A1", lines: a1.lines, cards: a1.cards || [], cite: a1.cite || [], buttons: (a1.buttons || []).slice(0, 4), nav: null, channel: via }]);
          ledger(true);
          return;
        }
      }
      setTyping(false);
      if (!res) { setMsgs((m) => [...m, { who: "hi", lines: ["잠시 문제가 있었어요 — 다시 한번 말씀해 주시겠어요?"], buttons: ["사람 상담 연결"], nav: null }]); ledger(false); return; }
      if (res.reset) { setMsgs([{ who: "hi", lines: res.lines, buttons: [], nav: null }]); return; }
      lastQRef.current = text;
      /* [Phase A] 한 턴에 여러 에이전트가 말하면(인계 고지 → 전문 응답) 파트별 말풍선으로 나눠 렌더 */
      const tail = { buttons: res.buttons || [], nav: res.nav || null, preview: res.preview || null, followup: res.followup || null, routed: res.routed, pending: res.pending, routedLabel: res.routedLabel, doctor: !!res.doctor, q: text, channel: via };
      if (res.parts && res.parts.length) {
        setMsgs((m) => [...m, ...res.parts.map((p, i) => Object.assign(
          { who: "hi", agent: p.agent, agents: res.agents || null, lines: p.lines, cite: p.cite || [], cards: p.cards || [], announce: !!p.announce },
          i === res.parts.length - 1 ? tail : { buttons: [] }))]);
      } else {
        setMsgs((m) => [...m, Object.assign({ who: "hi", agent: res.agent || "A0", agents: res.agents || null, lines: res.lines, cite: res.cite || [] }, tail)]);
      }
      ledger(!!res.matched);
    }, hidockWait(via));
  };
  /* 하고 싶은 활동 안내 — 웰컴 카드·하단 칩 공용.
     회원의 말을 먼저 남기고(내가 고른 것이 대화에 남아야 한다) 섹션 설명 + 화면 이동 버튼을 붙인다. */
  const answerWant = (k, echo, viaArg) => {
    const via = (typeof hiVoiceChannel === "function") ? hiVoiceChannel(viaArg) : (viaArg === "voice" ? "voice" : "text");
    let m = null; try { m = (typeof demoCurrentUser === "function") ? demoCurrentUser() : null; } catch (e) {}
    let a = null; try { a = (typeof hiWantAnswer === "function") ? hiWantAnswer(k, m) : null; } catch (e) {}
    setInput("");   // 웰컴 카드는 지우지 않는다 — 위로 스크롤하면 언제든 다시 고를 수 있어야 한다
    const mine = echo || k;
    setMsgs((v) => [...v, { who: "me", lines: [mine], buttons: [], nav: null }]);
    if (!a) { setMsgs((v) => [...v, { who: "hi", lines: ["그 화면을 지금 열어드릴게요."], buttons: [], nav: null }]); return; }
    lastQRef.current = mine;
    setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs((v) => [...v, { who: "hi", lines: a.lines, buttons: (a.buttons || []).slice(0, 3), nav: a.nav || null, channel: via }]); }, hidockWait(via));
  };

  /* [2단계] SARG 응답 칩 처리 — 알림 예약(followup 저장)·미리보기 열기는 대화 재질의 없이 즉시 실행 */
  const chipClick = (msg, b) => {
    /* 운영본부 음성 확인 칩 — 이 버튼 하나만 화면을 옮긴다(질의로 되돌려 보내지 않는다) */
    if (msg.opsNav && b === msg.opsNav.chip) {
      let ok = false;
      try { ok = (typeof hmOpsAskGo === "function") ? hmOpsAskGo(msg.opsNav) : false; } catch (e) { ok = false; }
      setMsgs((mv) => [...mv, { who: "hi", ops: true, nav: null, buttons: [],
        lines: [ok ? ("「" + msg.opsNav.label + "」 단위로 옮겼어요" + (typeof msg.opsNav.tab === "number" ? " — 탭도 그 지표가 사는 자리로 맞췄어요." : " — 탭은 그대로 뒀어요.")) : "지금은 화면을 옮기지 못했어요 — 운영본부 화면이 떠 있을 때만 옮길 수 있어요."] }]);
      return;
    }
    if (msg.followup && (b === "알림 받기" || b === "알림 예약")) {
      let ok = false;
      try { const mm = (typeof demoCurrentUser === "function") ? demoCurrentUser() : null; ok = (typeof hiFollowupSave === "function") ? hiFollowupSave(mm || { email: "self" }, msg.followup) : false; } catch (e) { ok = false; }
      setMsgs((mv) => [...mv, { who: "hi", lines: [ok ? "🔔 알림을 예약했어요 — 때가 되면 제가 먼저 말씀드릴게요." : "알림 예약이 잠시 안 됐어요 — 다시 한번 눌러주시겠어요?"], buttons: [], nav: null }]);
      return;
    }
    if (msg.preview && (b.indexOf("미리보기") >= 0 || /화면 열기$/.test(b))) {
      const key = msg.preview.nav || (msg.nav && msg.nav.key);
      if (key) { setOpen(false); go(key); return; }
    }
    send(b);
  };
  /* 음성 안내는 말풍선으로 남긴다 — 마이크가 조용히 실패하면 회원은 자기 탓을 한다.
     로컬 생성이라 미답변 로그를 오염시키지 않는다(도우미 칩과 같은 규약). */
  /* ⚠️ ops 플래그가 없어서 운영본부에서는 이 말풍선이 **보이지 않았다**(shown이 ops로 갈라 본다).
     마이크가 조용히 실패하면 운영자는 자기 탓을 한다 — 그 안내가 사라지면 안 된다. */
  const voiceNote = (line) => { if (line) setMsgs((m) => [...m, { who: "hi", ops: ops, lines: [line], buttons: [], nav: null, notice: true }]); };

  /* 듣기 — 시작/중지 한 버튼. 인스턴스 관리·무음 종료·끼어들기는 hiVoice가 맡는다 */
  const startStt = () => {
    if (typeof hiVoiceListen !== "function") return;
    if (listening) { if (typeof hiVoiceStop === "function") hiVoiceStop({ drop: true }); return; }   /* 재클릭은 취소 — 들은 말을 보내지 않는다 */
    if (!sttOK) { voiceNote(vsup.reason); return; }
    setSpeaking(false); setMore("");                 // 하이가 말하는 중이면 먼저 입을 닫는다(에코 방지)
    hiVoiceListen({
      onStart: () => { setListening(true); setInterim(""); },
      onInterim: (itm) => setInterim(itm),
      onError: (msg) => { setListening(false); setInterim(""); voiceNote(msg); },
      onEnd: () => { setListening(false); setInterim(""); },
      onFinal: (said) => {
        /* 되돌리기 어려운 행동은 소리로 실행하지 않는다 — 입력칸에 채워만 두고 마지막은 화면 버튼으로 */
        if (typeof hiVoiceRisky === "function" && hiVoiceRisky(said)) { setInput(said); voiceNote(HI_VOICE_RISKY_MSG); return; }
        send(said, "voice");
      },
    });
  };
  const stopSpeak = () => { try { if (typeof hiVoiceCancel === "function") hiVoiceCancel(); } catch (e) {} setSpeaking(false); setMore(""); };
  const sayMore = () => { try { if (typeof hiVoiceMore === "function") hiVoiceMore({ onStart: () => setSpeaking(true), onEnd: (r) => { setSpeaking(false); setMore(r || ""); } }); } catch (e) {} };
  const sayAgain = () => { try { if (typeof hiVoiceAgain === "function") hiVoiceAgain({ onStart: () => setSpeaking(true), onEnd: (r) => { setSpeaking(false); setMore(r || ""); } }); } catch (e) {} };

  /* 새 답변이 오면 — 읽어주기가 **켜져 있을 때만** 발화한다(기본 꺼짐).
     새 답변·회원이 말하기 시작·화면 이동이면 이전 발화는 취소된다(hiVoiceSpeak 안에서 먼저 끊는다). */
  useEffect(() => {
    if (typeof hiVoiceSpeak !== "function" || !vsup.tts || lang === "en") return;
    const last = shown.length - 1;
    if (last < 0 || spokeRef.current >= last) return;
    const fresh = shown.slice(spokeRef.current + 1).filter((x) => x && x.who === "hi");
    spokeRef.current = last;                         // 토글을 나중에 켜도 지난 답을 거슬러 읽지 않는다
    if (!read || !fresh.length) return;
    const say = fresh.map((x) => hiVoiceSummarize(x)).filter(Boolean).join(" ");
    if (!say) return;
    hiVoiceSpeak(say, { onStart: () => setSpeaking(true), onEnd: (r) => { setSpeaking(false); setMore(r || ""); } });
  }, [shown, read]);

  /* 독을 닫거나 화면을 벗어나면 듣기·말하기를 모두 정리한다 — 닫은 뒤 결과가 배달되거나 혼자 말하지 않게 */
  useEffect(() => {
    if (open) return;
    try { if (typeof hiVoiceStop === "function") hiVoiceStop({ drop: true }); if (typeof hiVoiceCancel === "function") hiVoiceCancel(); } catch (e) {}
    setListening(false); setInterim(""); setSpeaking(false); setMore("");
  }, [open]);
  useEffect(() => () => { try { if (typeof hiVoiceStop === "function") hiVoiceStop({ drop: true }); if (typeof hiVoiceCancel === "function") hiVoiceCancel(); } catch (e) {} }, []);

  return (
    <>
      {!open && (
        <button className="hidock-fab" onClick={() => setOpen(true)} aria-label="하이에게 물어보기" title="하이 — 무엇이든 물어보세요">
          <span className="hidock-face"><HiAvatar size={34} plain /></span>
          <span className="hidock-lbl">하이</span>
          {alerts.length > 0 && <span className="hidock-fabbdg">{alerts.length}</span>}
        </button>
      )}
      {open && (
        <div className={"hidock" + (welcome && !shown.length ? " wel" : "")} ref={dockRef}>
          <div className="hidock-hd">
            <span className="hidock-av"><HiAvatar size={26} plain /></span>
            <div className="hidock-t"><b>{t("hi.name", (typeof AGENT_PERSONA !== "undefined" ? AGENT_PERSONA.name : "하이"))}</b><span>{ops ? "운영본부 조회 · 관측 전용" : t("hi.role")}</span></div>
            <button className={"hidock-ib" + (easy ? " on" : "")} title="쉬운 말 모드(큰 글씨)" onClick={() => setEasy((v) => !v)}>가나</button>
            {/* 읽어주기 — 기본은 꺼짐, 켜면 기억한다(화면을 옮겨도 유지). 미지원 브라우저면 이유를 말한다 */}
            {lang !== "en" && (
              <button className={"hidock-ib" + (read ? " on" : "")} aria-pressed={read} title={read ? "읽어주기 끄기" : "읽어주기 켜기 — 답변을 소리로 들려드려요"}
                onClick={() => {
                  if (!vsup.tts) { voiceNote(vsup.reason || HI_VOICE_MSG.notts); return; }
                  const v = !read; setRead(v);
                  try { if (typeof hiVoiceSetOn === "function") hiVoiceSetOn(v); } catch (e) {}
                  if (!v) stopSpeak();
                }}><Volume2 size={15} /></button>
            )}
            {/* 운영본부에서는 「전체 화면 상담」(회원 상담 화면)으로 나가는 문을 열지 않는다 — 관측 전용 화면의 동선이다 */}
            {!ops && <button className="hidock-ib" title="전체 화면 상담" onClick={() => { setOpen(false); go("agent"); }}><MonitorSmartphone size={15} /></button>}
            <button className="hidock-ib" onClick={() => setOpen(false)} aria-label="닫기"><X size={16} /></button>
          </div>
          {/* [P6 · G-08] 인공지능 기반 운용 **사전 고지** — 인공지능 투명성 확보 의무의 ①항이고
              하이핀 자신이 수범자다(§8-3-1 · 자기 거버넌스 G-08). 하이 독은 App 이 섹션과 무관하게
              마운트하므로 **이 한 자리가 「상주 화면 전수」를 덮는다** — 화면마다 복제하지 않는다.
              ⚠ 머리 바로 아래 · 대화보다 **먼저** 둔다: 사전 고지는 첫 답변 뒤에 나오면 사전이 아니다.
              ⚠ 문안 원천은 src/data/partnerAI.js 의 PG_AI_DOCK_NOTICE 하나다(사본 금지 · 가드 ⑯이 지킨다). */}
          {typeof pgAiDockNotice === "function" && pgAiDockNotice("ops")
            ? <div className="hidock-ainotice">{pgAiDockNotice("ops")}</div> : null}
          <div className="hidock-body" ref={bodyRef}>
            {lang === "en" && <HiEnCard onGo={go} onClose={() => setOpen(false)} />}
            {lang !== "en" && welcome && (
              <div className="hiwel">
                <div className="hiwel-hero">
                  <HiAvatar size={62} wave />
                  <div className="hiwel-t" dangerouslySetInnerHTML={{ __html: welcome.g.line }} />
                  <div className="hiwel-s" dangerouslySetInnerHTML={{ __html: welcome.g.sub }} />
                </div>
                <div className="hiwel-q">오늘, 무엇을 하고 싶으세요?</div>
                <div className="hiwel-grid">
                  {welcome.wants.map((w) => (
                    <button key={w.k} className="hiwel-card" onClick={() => answerWant(w.k, w.want)}>
                      <span className="ic">{w.ic}</span>
                      <b>{w.want}</b>
                      <span className="hint">{w.hint}</span>
                    </button>
                  ))}
                </div>
                <button className="hiwel-skip" onClick={() => { try { const el = dockRef.current && dockRef.current.querySelector(".hidock-input input"); if (el) el.focus(); } catch (e) {} }}>여기 없는 걸 물어볼래요 — 직접 입력하기</button>
              </div>
            )}
            {lang !== "en" && <>
            {shown.map((m, i) => (
              <div key={i} data-mi={i} className={"hidock-row " + m.who}>
                {m.who === "hi" && (() => {
                  const A = (typeof hiAgent === "function") ? hiAgent(m.agent || "A0") : null;
                  return <span className={"hidock-mini" + (m.agent && m.agent !== "A0" ? " spec" : "")} title={A ? A.label : "하이"}>
                    {A && A.id !== "A0" ? <span className="hidock-emo">{A.avatar}</span> : <Bot size={13} />}</span>;
                })()}
                <div className="hidock-msg">
                  {/* [Phase E] 협주면 담당을 **모두** 표기한다 — 어느 말이 누구 말인지 회원이 알 수 있어야 한다(협주 헌법 ⑤) */}
                  {m.who === "hi" && m.agent && m.agent !== "A0" && (typeof hiAgent === "function") && (
                    <div className="hidock-who">
                      {(Array.isArray(m.agents) && m.agents.length > 1 ? m.agents : [m.agent])
                        .map((a) => `${hiAgent(a).avatar} ${hiAgent(a).badge}`).join(" + ")}
                      {Array.isArray(m.agents) && m.agents.length > 1 && <span className="hidock-ens">함께 답했어요</span>}
                    </div>
                  )}
                  {m.lines.map((l, j) => <div className={"hidock-bub " + m.who + (m.announce ? " announce" : "") + (m.notice ? " notice" : "")} key={j}>{m.ops ? hidockBold(l) : l}</div>)}
                  {/* [P6 · G-09] 생성형 산출 표시 — 인공지능 투명성 확보 의무의 ②항이다(하이핀이 수범자 · §8-3-1).
                      ⚠ 문안을 여기 적지 않는다: 원천은 src/data/partnerAI.js 의 PG_AI_DOCK_NOTICE 하나이고
                        이 자리는 조회 경로(pgAiDockNotice)만 부른다 — 사본을 두면 한쪽만 고쳐질 때
                        두 화면이 다른 고지를 한다. 원천이 없으면 빈 문자열이고 그 사실은 가드가 잡는다. */}
                  {m.who === "hi" && typeof pgAiDockNotice === "function" && pgAiDockNotice("gen")
                    ? <div className="hidock-genmark">{pgAiDockNotice("gen")}</div> : null}
                  {m.cite && m.cite.length > 0 && (
                    <div className="hidock-cite">📚 근거 {m.cite.map((c, ci) => <span key={ci}>{c.source}{c.title ? ` · ${c.title}` : ""}</span>)}</div>
                  )}
                  {m.pending && m.routedLabel && <div className="hidock-pending">담당: {m.routedLabel}</div>}
                  {m.cards && m.cards.map((c, ci) => (
                    <div className="hidock-card" key={"c" + ci}>
                      <b>{c.title}</b>
                      {(c.items || []).length > 0 && <ul>{c.items.map((it, ii) => <li key={ii}>{it}</li>)}</ul>}
                      {(c.buttons || []).length > 0 && <div className="hidock-btns">{c.buttons.map((b) => <button key={b} onClick={() => send(b)}>{b}</button>)}</div>}
                    </div>
                  ))}
                  {m.preview && (
                    <div className="hidock-card hidock-preview" role="button" tabIndex={0} onClick={() => { const k = m.preview.nav || (m.nav && m.nav.key); if (k) { setOpen(false); go(k); } }}>
                      <b>🪟 {m.preview.title}</b>
                      <div className="hidock-prev-d">{m.preview.description}</div>
                      <div className="hidock-btns"><button onClick={(e) => { e.stopPropagation(); const k = m.preview.nav || (m.nav && m.nav.key); if (k) { setOpen(false); go(k); } }}>화면 미리보기 열기</button></div>
                    </div>
                  )}
                  {m.nav && !m.preview && <button className="hidock-nav" onClick={() => { try { if (typeof hiEvent === "function") hiEvent("nav_opened", { nav: m.nav.key, channel: m.channel || "text" }); } catch (e) {} setOpen(false); go(m.nav.key); }}>📍 {m.nav.label} 화면 열기 <ChevronRight size={12} /></button>}
                  {/* 검진결과·건강분석은 전담 에이전트가 이어서 본다 — 질문을 그대로 넘겨 다시 묻지 않게 한다 */}
                  {m.doctor && <button className="hidock-doc" onClick={() => { try { if (typeof _doctorSeed !== "undefined") _doctorSeed = m.q || lastQRef.current || null; } catch (e) {} setOpen(false); go("ai"); }}>🩺 하이-나의 주치의 연결 <ChevronRight size={12} /></button>}
                  {m.buttons && m.buttons.length > 0 && <div className="hidock-btns">{m.buttons.map((b) => <button key={b} onClick={() => chipClick(m, b)}>{b}</button>)}</div>}
                </div>
              </div>
            ))}
            {typing && <div className="hidock-row hi"><span className="hidock-mini"><Bot size={13} /></span><div className="hidock-bub hi hidock-typing"><span /><span /><span /></div></div>}
            </>}
            <div ref={endRef} />
          </div>
          {lang !== "en" && (!welcome || shown.length > 0) && <div className="hidock-quick" role="group" aria-label={ops ? "운영본부 조회·이동 바로가기" : "하고 싶은 건강활동 바로가기"}>
            {(() => { if (ops) return hidockOpsChips().map((q) => <button key={q} onClick={() => send(q)}>{q}</button>);
              let mm = null; try { mm = (typeof demoCurrentUser === "function") ? demoCurrentUser() : null; } catch (e) {}
              return hidockQuicks(mm).map((q) => <button key={q} onClick={() => send(q)}>{q}</button>); })()}
          </div>}
          {/* 듣는 중 — 중간 결과를 그대로 보여주고 중지 버튼을 같이 둔다(말이 어떻게 들리는지 보여야 다시 말씀하신다) */}
          {lang !== "en" && (listening || interim) && (
            <div className="hidock-listening">
              <span className="hidock-ear">🎙 듣고 있어요…</span>
              {interim && <span className="hidock-itm">“{interim}”</span>}
              {/* 중지는 취소다 — 잘못 말한 것을 물리려고 누르는 자리이므로 지금까지 들은 말을 전송하지 않는다 */}
              <button onClick={() => { try { if (typeof hiVoiceStop === "function") hiVoiceStop({ drop: true }); } catch (e) {} }}><X size={12} /> 중지</button>
            </div>
          )}
          {/* 읽어주는 중 — 중지·이어 듣기·다시 듣기 */}
          {lang !== "en" && (speaking || more) && (
            <div className="hidock-speaking">
              <span className="hidock-wave"><i /><i /><i /></span>
              <span>{speaking ? "읽어드리는 중…" : "여기까지 읽어드렸어요"}</span>
              {speaking && <button onClick={stopSpeak}><X size={12} /> 중지</button>}
              {!speaking && more && <button onClick={sayMore}><Play size={12} /> 이어 듣기</button>}
              {!speaking && <button onClick={sayAgain}><RotateCcw size={12} /> 다시 듣기</button>}
            </div>
          )}
          <div className="hidock-input">
            {/* 영문 모드에서는 마이크를 내보내지 않는다 — 한국어 코퍼스뿐이라 되는 척이 더 나쁘다.
                미지원 브라우저에서는 숨기지 않고 눌러보면 이유와 대안을 말풍선으로 알린다. */}
            {lang !== "en" && <button className={"hidock-mic" + (listening ? " on" : "") + (sttOK ? "" : " off")} onClick={startStt}
              aria-pressed={listening} title={sttOK ? (listening ? "그만 듣기" : "음성으로 말하기") : "이 브라우저는 음성 입력을 지원하지 않아요"}>
              {listening ? <X size={16} /> : <Mic size={16} />}</button>}
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} enterKeyHint="send"
              onFocus={() => { try { setTimeout(() => { if (endRef.current) endRef.current.scrollIntoView({ block: "end" }); }, 250); } catch (e) {} }}
              placeholder={listening ? "듣고 있어요… 편하게 말씀하세요" : (ops ? "조직·관리 현황을 물어보세요 · 예) 은평지점 오늘의 지시서 이행율 보여 줘" : "무엇이든 물어보세요 · 예) 내 건강검진 예약 알아봐줘")} />
            <button className={"hidock-send" + (input.trim() ? " on" : "")} onClick={() => send()} aria-label="보내기"><Send size={15} /></button>
          </div>
        </div>
      )}
    </>
  );
}

/* ── 홈 상단 '오늘의 브리핑' — 대화 우선 홈(이중 동선: 버튼이 곧 대화 진입) ── */
function AgentHomeBriefing() {
  let g = null; try { g = (typeof agentGreeting === "function") ? agentGreeting() : null; } catch (e) {}
  if (!g) return null;
  const ask = (q) => { try { window.dispatchEvent(new CustomEvent("agentask", { detail: q })); } catch (e) {} };
  return (
    <div className="hibrief">
      <span className="hibrief-av"><Bot size={20} /></span>
      <div className="hibrief-b">
        <div className="hibrief-t">{g.text}</div>
        <div className="hibrief-btns">{(g.buttons || []).slice(0, 3).map((b) => <button key={b} onClick={() => ask(b)}>{b}</button>)}
          <button className="ghost" onClick={() => ask("")}>직접 물어보기</button></div>
      </div>
    </div>
  );
}

/* ══════════ 하이 커버리지 콘솔(ADMIN·온톨로지) — 답변 성공률·미답변 로그·주간 학습 루프 ══════════ */
function AgentOpsConsole() {
  const [tick, setTick] = useState(0);
  const [pending, setPending] = useState(() => { try { return JSON.parse(localStorage.getItem("hifin_agent_pending") || "[]"); } catch (e) { return []; } });
  void tick;
  const cov = (typeof agentCoverage === "function") ? agentCoverage() : { total: 0, hit: 0 };
  const misses = (typeof agentMisses === "function") ? agentMisses() : [];
  const rate = cov.total ? Math.round(cov.hit / cov.total * 1000) / 10 : 0;
  const qnaN = (typeof AGENT_QNA !== "undefined") ? AGENT_QNA.filter((x) => x.p && x.p.length).length : 0;
  const patN = (typeof AGENT_QNA !== "undefined") ? AGENT_QNA.reduce((s, x) => s + ((x.p || []).length), 0) : 0;
  const lexN = (typeof HIFIN_LEXICON !== "undefined") ? HIFIN_LEXICON.reduce((s, x) => s + x[1].length, 0) : 0;
  const secN = (typeof AGENT_SEC_GUIDES !== "undefined") ? AGENT_SEC_GUIDES.length : 0;
  const runLoop = () => { try { const r = (typeof agentLearnLoop === "function") ? agentLearnLoop() : null; setPending((r && r.pending) || []); if (typeof toast === "function") toast(`주간 학습 루프 실행 — 미답변 ${misses.length}건에서 신규 Q&A 후보 ${(r && r.generated) || 0}건 생성(검수 대기)`); } catch (e) {} setTick((t) => t + 1); };
  const fmtT = (ts) => { try { const d = new Date(ts); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; } catch (e) { return ""; } };
  return (
    <div className="hiops">
      <div className="hiops-hero"><Bot size={16} /> <b>하이 커버리지 콘솔</b><span>질문 이해율·미답변·학습 루프 운영</span>
        {typeof NAV_INV_META !== "undefined" && NAV_INV_META.bypass && <span className="cbadge" style={{ background: "#FEF2F2", color: "#B91C1C", marginLeft: 8 }}>⚠ 인벤토리 드리프트 — 우회 빌드(재생성 필요)</span>}
        {typeof NAV_INV_META !== "undefined" && !NAV_INV_META.bypass && <span className="cbadge" style={{ background: "#F0FDF4", color: "#15803D", marginLeft: 8 }}>인벤토리 v{NAV_INV_META.version} · {NAV_INV_META.generatedAt} · 정합</span>}</div>
      <div className="hiops-stats">
        <div className="hiops-stat"><b>{rate}%</b><span>답변 성공률 ({cov.hit.toLocaleString()}/{cov.total.toLocaleString()})</span></div>
        <div className="hiops-stat"><b>{qnaN}</b><span>등록 의도(Q&A)</span></div>
        <div className="hiops-stat"><b>{(patN + lexN).toLocaleString()}+</b><span>표현 커버(패턴+동의어)</span></div>
        <div className="hiops-stat"><b>{secN}</b><span>섹션 가이드</span></div>
      </div>
      {(() => { const r = (typeof hiUnansweredReport === "function") ? hiUnansweredReport(7) : null; if (!r || !r.total) return null; const L = { U1: "데이터없음", U2: "권한없음", U3: "미출시", U4: "전문영역", U5: "실시간외부", U6: "시스템", U7: "이해실패", OFFTOPIC: "오프토픽" }; return (
        <div className="hiops-sec" style={{ display: "block" }}>답변불가·오프토픽 주간 리포트 <span>(최근 7일 {r.total}건)</span>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>{Object.entries(r.byType).map(([k, v]) => <span key={k} className="cbadge" style={{ background: "#FFF3E6", color: "#B45309" }}>{L[k] || k} {v}</span>)}</div>
        </div> ); })()}
      {(() => { /* ── 음성·글자 채널(D9) — 새 이벤트 없이 **라벨만**으로 갈라 본다 ──
        ⚠️ 여기서 숫자를 만들지 않는다. 비율은 분모가 실제로 기록된 원천(턴 대장)에만 붙이고,
           대장이 비어 있으면 「측정 대기」라고 적는다. 그럴듯한 수를 채우는 순간 관제탑이 아니라 장식이 된다.
           원천이 셋(턴 대장·미답변 로그·완결 이벤트)이라 세는 대상도 다르다 — 합치지 않고 나란히 적는다. */
        const ch = (typeof telemChannelStats === "function") ? telemChannelStats() : null;
        if (!ch) return null;
        const T = ch.turns, V = T.voice, X = T.text;
        const pct = (a, b) => (b ? Math.round(a / b * 1000) / 10 : null);
        const share = pct(V.turns, T.total);
        const sigN = (ch.signals.byVia || {}).voice || 0;
        const ms = (n) => (n == null ? "—" : n.toLocaleString() + "ms");
        const G = { background: "#F8FAFC", color: "#475569" }, W = { background: "#FFF3E6", color: "#B45309" }, N = { background: "#EFF6FF", color: "#1D4ED8" };
        return (
          <div className="hiops-sec" style={{ display: "block" }}>음성·글자 채널 <span>(입력 경로 라벨 — 퍼널 이벤트가 아닙니다)</span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
              {T.total
                ? <><span className="cbadge" style={N}>음성 비중 {share}% ({V.turns.toLocaleString()}/{T.total.toLocaleString()}턴)</span>
                    <span className="cbadge" style={V.missRate ? W : G}>음성 미답변 {V.missRate == null ? "—" : V.missRate + "%"} ({V.miss}/{V.turns})</span>
                    <span className="cbadge" style={G}>글자 미답변 {X.missRate == null ? "—" : X.missRate + "%"} ({X.miss}/{X.turns})</span>
                    <span className="cbadge" style={N}>음성 평균 응답 {ms(V.avgMs)} · p95 {ms(V.p95Ms)}</span>
                    <span className="cbadge" style={G}>글자 평균 응답 {ms(X.avgMs)} · p95 {ms(X.p95Ms)}</span>
                    {(V.timed < V.turns || X.timed < X.turns) && <span className="cbadge" style={G}>시간 기록 {(V.timed + X.timed).toLocaleString()}/{T.total.toLocaleString()}턴</span>}</>
                : <span className="cbadge" style={G}>턴 대장 비어 있음 — 음성 비중·미답변율·응답시간 측정 대기(telemTurn 호출부 배선 필요)</span>}
              <span className="cbadge" style={ch.unanswered.voice ? W : G}>미답변 로그 · 음성 {ch.unanswered.voice} / 글자 {ch.unanswered.text} (전체 {ch.unanswered.total})</span>
              <span className="cbadge" style={G}>신호 라벨 · 음성 {sigN} (라벨 {ch.signals.labeled}/{ch.signals.total})</span>
              <span className="cbadge" style={G}>완결 이벤트 · 음성 {ch.events.voice} / 글자 {ch.events.text} (라벨 {ch.events.labeled}/{ch.events.total})</span>
            </div>
            <div className="chnote" style={{ marginTop: 6 }}>※ 원천 — 턴 대장(hifin_telem_turns) · 미답변 로그(hifin_hi_unanswered) · 완결 이벤트(hifin_events). 셋은 세는 대상이 달라 합산하지 않습니다. 라벨이 없는 기록은 글자로 세지 않습니다(미배선 화면과 글자 입력은 다른 사실).</div>
          </div>
        ); })()}
      <div className="hiops-sec">미답변 로그 <span>({misses.length}건 · 최근순)</span>
        <button className="hiops-run" onClick={runLoop}><RefreshCw size={13} /> 주간 학습 루프 실행</button></div>
      <div className="hiops-list">{misses.slice(-10).reverse().map((m, i) => (
        <div className="hiops-row" key={i}><span className="hiops-t">{fmtT(m.ts)}</span><span className="hiops-q">"{m.q}"</span></div>
      ))}{!misses.length && <div className="hiops-row"><span className="hiops-q" style={{ color: "var(--muted)" }}>미답변 없음 — 커버리지 양호</span></div>}</div>
      {pending.length > 0 && (<>
        <div className="hiops-sec">신규 Q&A 후보 <span>(검수 대기 {pending.length}건 — 검수 후 뱅크 등록)</span></div>
        <div className="hiops-list">{pending.slice(0, 6).map((p, i) => (
          <div className="hiops-row" key={i}><span className="hiops-t">×{p.freq}</span><span className="hiops-q">{p.draft}</span></div>
        ))}</div>
      </>)}
      {(() => { /* [P5] 내비 회귀 타일 + 완결 퍼널(시연 분포) + 인벤토리 밖 화면 지칭 후보 */
        const snap = (typeof NAV_REG_SNAPSHOT !== "undefined") ? NAV_REG_SNAPSHOT : null;
        const ev = (typeof hiEventStats === "function") ? hiEventStats() : { total: 0, stage: {}, names: [] };
        const navMiss = misses.slice(-40).filter((x) => { try { const n = lexNormalize(x.q); return NAV_VERB.move.test(n) && !navResolve(n, "ADMIN"); } catch (e) { return false; } }).slice(-5);
        return (<>
          <div className="hiops-sec" style={{ display: "block" }}>내비게이션 회귀 <span>(전수 러너 스냅샷)</span>
            {snap ? <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
              <span className="cbadge" style={{ background: "#F0FDF4", color: "#15803D" }}>관리자 {snap.accAdmin}% · 회원 {snap.accMember}%</span>
              <span className="cbadge" style={{ background: "#F0FDF4", color: "#15803D" }}>코퍼스 {snap.total.toLocaleString()}문항 · {snap.seconds}s</span>
              <span className="cbadge" style={{ background: snap.leaks ? "#FEF2F2" : "#F0FDF4", color: snap.leaks ? "#B91C1C" : "#15803D" }}>관리자 누출 {snap.leaks}건</span>
              <span className="cbadge" style={{ background: "#EFF6FF", color: "#1D4ED8" }}>기존 NLU {snap.nluAcc}% (기준선 유지)</span>
            </div> : <div style={{ marginTop: 6, fontSize: 12, color: "var(--muted)" }}>스냅샷 없음 — node scripts/run_nav_regression.mjs 실행</div>}
          </div>
          <div className="hiops-sec" style={{ display: "block" }}>완결 퍼널 <span>(시연 분포 — 실회원 리포트는 론칭 게이트)</span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
              <span className="cbadge" style={{ background: "#FFF3E6", color: "#B45309" }}>①안내 {ev.stage[1] || 0}</span>
              <span className="cbadge" style={{ background: "#FFF3E6", color: "#B45309" }}>②열기 {ev.stage[2] || 0}</span>
              <span className="cbadge" style={{ background: "#FFF3E6", color: "#B45309" }}>③완결 {ev.stage[3] || 0}</span>
              {ev.names.filter((x) => (HI_EVENT_DEFS[x.k] || {}).stage === 3).slice(0, 5).map((x) => <span key={x.k} className="cbadge" style={{ background: "#F8FAFC", color: "#475569" }}>{x.ko} {x.n}</span>)}
            </div>
          </div>
          {navMiss.length > 0 && <div className="hiops-sec" style={{ display: "block" }}>인벤토리 밖 화면 지칭 후보 <span>(미답변 중 이동 의도 — 주간 증분 검토 대상)</span>
            <div style={{ marginTop: 6 }}>{navMiss.map((x, i) => <div key={i} className="hiops-row"><span className="hiops-q">"{x.q}"</span></div>)}</div>
          </div>}
        </>); })()}
      <div className="chnote" style={{ marginTop: 12 }}>※ <b>배포 표준 절차</b> — 새 기능·용어는 ①AGENT_QNA(의도·표준답변·툴) ②HIFIN_LEXICON(동의어) ③TOOL_RUN/AGENT_SEC_GUIDES(기능·가이드) 3층 등록 없이는 배포 불가. 미답변 상위 질문은 주간 배치로 신규 Q&A 생성·검수·반영합니다.</div>
    </div>
  );
}

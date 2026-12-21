import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Copy, Gamepad2, MonitorPlay, Plus, Smartphone, Sparkles, Users, Wifi, Crown, Send } from 'lucide-react';

type Player = { name: string; score: number };
type Phase = 'lobby' | 'answer' | 'results';
const prompts = [
  'Придумайте самое нелепое название для этой вечеринки.',
  'Что точно нельзя говорить на первом свидании?',
  'Какой суперспособностью лучше не пользоваться на работе?',
  'Придумайте рекламный слоган для обычного носка.'
];
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function makeCode() { return Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join(''); }

export default function App() {
  const [roomCode, setRoomCode] = useState('');
  const [phase, setPhase] = useState<Phase>('lobby');
  const [players, setPlayers] = useState<Player[]>([]);
  const [name, setName] = useState('');
  const [answer, setAnswer] = useState('');
  const [answers, setAnswers] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showJoin, setShowJoin] = useState(() => new URLSearchParams(window.location.search).has('join'));
  const [joinAttempted, setJoinAttempted] = useState(false);

  function createRoom() { setRoomCode(makeCode()); setPhase('lobby'); setPlayers([]); setAnswers([]); setRound(0); }
  function copyCode() { navigator.clipboard?.writeText(roomCode).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1600); }).catch(() => setCopied(false)); }
  function joinRoom() {
    const clean = name.trim();
    if (!clean || !roomCode.trim()) return;
    setJoinAttempted(true);
  }
  function submitAnswer() {
    if (!answer.trim()) return;
    setAnswers(a => [...a, answer.trim()]);
    setAnswer('');
    setPhase('results');
  }
  function nextRound() { setRound(r => (r + 1) % prompts.length); setAnswers([]); setPhase('answer'); }

  if (showJoin) return (
    <main className="page-shell app-screen">
      <nav className="topbar"><a className="brand" href="/"><span className="brand-mark"><Sparkles size={19}/></span>spark<span className="brand-light">party</span></a><span className="top-note">ИГРОК</span></nav>
      <section className="game-card join-card">
        <div className="eyebrow"><span className="eyebrow-line"/> ПОДКЛЮЧЕНИЕ К ИГРЕ</div>
        <h1 className="screen-title">Твой ход<br/><span>влиться в тусовку.</span></h1>
        <label>Код комнаты<input value={roomCode} onChange={e => setRoomCode(e.target.value.toUpperCase())} maxLength={6} placeholder="Например, A7K9Q2"/></label>
        <label>Твой никнейм<input value={name} onChange={e => setName(e.target.value)} maxLength={18} placeholder="Как тебя называть?"/></label>
        <button className="primary-button full-button" onClick={joinRoom} disabled={!roomCode.trim() || !name.trim()}>Подключиться <ArrowUpRight size={18}/></button>
        {joinAttempted && <p className="success-note">Форма готова, но реальное подключение пока не включено: сервер комнат ещё не подключён.</p>}
        <button className="text-button" onClick={() => { setShowJoin(false); setJoinAttempted(false); }}><ArrowLeft size={15}/> На главную</button>
      </section>
    </main>
  );

  return (
    <main className="page-shell">
      <nav className="topbar"><a className="brand" href="/"><span className="brand-mark"><Sparkles size={19}/></span>spark<span className="brand-light">party</span></a><span className="top-note"><span className="status-dot"/> PARTY MODE, ANYWHERE</span></nav>
      {!roomCode ? <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> ВАША КОМПАНИЯ — ВАШИ ПРАВИЛА</div><h1>Один экран.<br/><span>Все в игре.</span></h1><p className="hero-text">Собирайте друзей, подключайте телефоны и превращайте обычный вечер в настоящую игровую вечеринку.</p><div className="hero-actions"><button className="primary-button" onClick={createRoom}>Создать комнату <ArrowUpRight size={18}/></button><button className="secondary-button" onClick={() => setShowJoin(true)}>Войти по коду <Users size={17}/></button><span className="no-download"><span className="tiny-check">✓</span> Ничего не нужно скачивать</span></div></div>
        <div className="visual-wrap" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="spark-core"><Sparkles size={54}/></div><div className="float-card card-screen"><MonitorPlay size={19}/><span>БОЛЬШОЙ ЭКРАН</span></div><div className="float-card card-phone"><Smartphone size={19}/><span>ТВОЙ ТЕЛЕФОН</span></div><div className="float-card card-people"><Users size={18}/><span>ВСЯ КОМПАНИЯ</span></div><span className="star star-a">✳</span><span className="star star-b">✦</span><span className="star star-c">✧</span></div>
      </section> : <section className="room-panel game-room">
        <div className="room-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> КОМНАТА ВЕДУЩЕГО</div><h2>{phase === 'lobby' ? 'Зовите своих!' : phase === 'answer' ? 'Раунд начался!' : 'Ответы собраны!'}</h2></div><span className="room-live"><span className="status-dot"/> ЛОКАЛЬНОЕ ДЕМО</span></div>
        {phase === 'lobby' ? <><p className="room-instruction">Покажите код друзьям — они смогут ввести его на своих телефонах</p><button className="room-code" onClick={copyCode}>{roomCode.split('').map((letter,i)=><span key={i}>{letter}</span>)}</button><div className="room-footer"><span>{copied ? '✓ Код скопирован' : 'Нажмите на код, чтобы скопировать'}</span><span className="room-link">/ ?join</span></div><div className="players-box"><div className="players-title"><Users size={17}/> Игроки <b>{players.length}</b></div>{players.length ? players.map((p,i)=><div className="player-row" key={i}><span className="player-avatar">{p.name.slice(0,1).toUpperCase()}</span>{p.name}<span className="player-wait">В лобби</span></div>) : <p className="empty-players">Пока тихо. Самое время позвать компанию!</p>}</div><button className="primary-button full-button" onClick={()=>setPhase('answer')}>Начать первую игру <ArrowUpRight size={18}/></button></> :
        <><div className="prompt-card"><span className="step-number">ИГРА 01 · ДОПОЛНИ ФРАЗУ · РАУНД {round+1}</span><h2>{prompts[round]}</h2><p>У каждого игрока будет свой ответ. Затем выберем самый смешной.</p></div>{phase === 'answer' ? <><textarea className="answer-input" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Ваш гениальный ответ…"/><button className="primary-button full-button" onClick={submitAnswer} disabled={!answer.trim()}>Отправить ответ <Send size={17}/></button></> : <><div className="answers-list">{answers.length ? answers.map((a,i)=><div className="answer-tile" key={i}><span>ОТВЕТ {i+1}</span>{a}</div>) : <p className="empty-players">Ответов пока нет — в демо можно добавить их вручную.</p>}</div><button className="primary-button full-button" onClick={nextRound}>Следующий раунд <ArrowUpRight size={18}/></button></>}<button className="text-button" onClick={()=>setPhase('lobby')}><ArrowLeft size={15}/> Вернуться в лобби</button></>}
        <p className="prototype-note">Важно: это интерактивный прототип на одном устройстве. Код и ответы пока не синхронизируются между телефонами. Следующий технический этап — realtime-сервер для настоящих комнат.</p>
      </section>}
      <section className="how-section"><div className="section-heading"><div className="eyebrow"><span className="eyebrow-line"/> ПЕРВАЯ ИГРА</div><h2>Дополните фразу. Удивите всех.</h2></div><div className="steps"><article className="step-card"><div className="step-icon"><Crown size={22}/></div><span className="step-number">01 / ВЕДУЩИЙ</span><h3>Создай комнату</h3><p>Получи код и выведи игровой экран на телевизор или стрим.</p></article><article className="step-card"><div className="step-icon"><Smartphone size={22}/></div><span className="step-number">02 / ИГРОКИ</span><h3>Подключите телефоны</h3><p>Каждый участник заходит в браузере и отправляет свой ответ.</p></article><article className="step-card"><div className="step-icon"><Gamepad2 size={22}/></div><span className="step-number">03 / ВСЕ ВМЕСТЕ</span><h3>Выберите смешное</h3><p>Сравните ответы и устройте голосование за лучший.</p></article></div></section>
      <footer><a className="brand footer-brand" href="/"><span className="brand-mark"><Sparkles size={15}/></span> spark<span className="brand-light">party</span></a><span>Сделано для хороших компаний.</span><span className="footer-status"><Wifi size={14}/> BROWSER PARTY PLATFORM</span></footer>
    </main>
  );
}

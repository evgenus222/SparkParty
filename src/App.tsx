import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Gamepad2, MonitorPlay, Smartphone, Sparkles, Users, Wifi, Crown, Send } from 'lucide-react';

type Phase = 'lobby' | 'answer' | 'results';
type Player = { id: string; name: string; joinedAt?: number };
type RoomState = { code: string; status: Phase; round: number; prompt: string; players: Player[]; answers: { playerId: string; playerName: string; text: string }[] };
const API = 'https://spark-party-realtime.evgenusmap.workers.dev';
const BUILD_NUMBER = import.meta.env.VITE_APP_BUILD || 'local';
const BUILD_COMMIT = import.meta.env.VITE_APP_COMMIT?.slice(0, 7) || 'dev';
const APP_VERSION = '0.1.0';
const prompts = [
  'Придумайте самое нелепое название для этой вечеринки.',
  'Что точно нельзя говорить на первом свидании?',
  'Какой суперспособностью лучше не пользоваться на работе?',
  'Придумайте рекламный слоган для обычного носка.'
];

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(API + path, init);
  const data = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(data.error || 'Не удалось связаться с сервером.');
  return data;
}

export default function App() {
  const [roomCode, setRoomCode] = useState(() => new URLSearchParams(window.location.search).get('code')?.toUpperCase() || '');
  const [phase, setPhase] = useState<Phase>('lobby');
  const [players, setPlayers] = useState<Player[]>([]);
  const [name, setName] = useState('');
  const [answer, setAnswer] = useState('');
  const [answers, setAnswers] = useState<{ playerId: string; playerName: string; text: string }[]>([]);
  const [round, setRound] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showJoin, setShowJoin] = useState(() => new URLSearchParams(window.location.search).has('join'));
  const [hostToken, setHostToken] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [joined, setJoined] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!roomCode || (!hostToken && !joined)) return;
    let active = true;
    const refresh = async () => {
      try {
        const state = await api<RoomState>('/api/rooms/' + roomCode);
        if (!active) return;
        setRoomState(state);
        setPlayers(state.players);
        setPhase(state.status);
        setRound(state.round);
        setAnswers(state.answers);
        setError('');
        if (joined && playerId) setSubmitted(state.answers.some(item => item.playerId === playerId));
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Ошибка подключения.');
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, 1500);
    return () => { active = false; window.clearInterval(timer); };
  }, [roomCode, hostToken, joined, playerId]);

  async function createRoom() {
    setBusy(true); setError('');
    try {
      const result = await api<{ code: string; hostToken: string }>('/api/rooms', { method: 'POST' });
      setRoomCode(result.code);
      setHostToken(result.hostToken);
      setPhase('lobby');
      setPlayers([]);
      setAnswers([]);
      setRound(0);
      setRoomState(null);
      window.history.replaceState({}, '', window.location.pathname);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать комнату.');
    } finally { setBusy(false); }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch { setError('Не удалось скопировать код.'); }
  }

  async function joinRoom() {
    const clean = name.trim();
    const code = roomCode.trim().toUpperCase();
    if (!clean || code.length !== 6) return;
    setBusy(true); setError('');
    try {
      const savedId = window.localStorage.getItem('sparkparty-player-' + code) || undefined;
      const result = await api<{ playerId: string; roomCode: string }>('/api/rooms/' + code + '/join', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: clean, playerId: savedId })
      });
      window.localStorage.setItem('sparkparty-player-' + code, result.playerId);
      setRoomCode(code);
      setPlayerId(result.playerId);
      setJoined(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось войти в комнату.');
    } finally { setBusy(false); }
  }

  async function startGame() {
    setBusy(true); setError('');
    try {
      await api('/api/rooms/' + roomCode + '/start', { method: 'POST', headers: { 'x-host-token': hostToken } });
    } catch (err) { setError(err instanceof Error ? err.message : 'Не удалось начать игру.'); }
    finally { setBusy(false); }
  }

  async function submitAnswer() {
    if (!answer.trim() || !playerId) return;
    setBusy(true); setError('');
    try {
      await api('/api/rooms/' + roomCode + '/answer', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ playerId, text: answer.trim() })
      });
      setSubmitted(true);
      setAnswer('');
    } catch (err) { setError(err instanceof Error ? err.message : 'Не удалось отправить ответ.'); }
    finally { setBusy(false); }
  }

  async function nextRound() {
    setBusy(true); setError('');
    try {
      await api('/api/rooms/' + roomCode + '/next', { method: 'POST', headers: { 'x-host-token': hostToken } });
    } catch (err) { setError(err instanceof Error ? err.message : 'Не удалось перейти к следующему раунду.'); }
    finally { setBusy(false); }
  }

  if (showJoin) return (
    <main className="page-shell app-screen">
      <nav className="topbar"><a className="brand" href="/"><span className="brand-mark"><Sparkles size={19}/></span>spark<span className="brand-light">party</span></a><span className="top-note">ИГРОК</span></nav>
      <section className="game-card join-card">
        <div className="eyebrow"><span className="eyebrow-line"/> {joined ? 'ТЫ В ИГРЕ' : 'ПОДКЛЮЧЕНИЕ К ИГРЕ'}</div>
        {joined ? <>
          <h1 className="screen-title">Ты в игре,<br/><span>{name}!</span></h1>
          <div className="prompt-card">
            <span className="step-number">{phase === 'lobby' ? 'ОЖИДАНИЕ' : 'РАУНД ' + (round + 1)}</span>
            <h2>{phase === 'lobby' ? 'Ждём ведущего…' : roomState?.prompt || prompts[round % prompts.length]}</h2>
            <p>{phase === 'lobby' ? 'Когда ведущий начнёт игру, здесь появится задание.' : phase === 'results' ? 'Ответы отправлены ведущему. Ждём следующий раунд.' : submitted ? 'Ответ принят! Дождись следующего раунда.' : 'Придумай свой ответ и отправь его.'}</p>
          </div>
          {phase === 'answer' && !submitted && <><textarea className="answer-input" value={answer} onChange={e => setAnswer(e.target.value)} maxLength={300} placeholder="Ваш гениальный ответ…"/><button className="primary-button full-button" onClick={submitAnswer} disabled={!answer.trim() || busy}>Отправить ответ <Send size={17}/></button></>}
          {phase === 'answer' && submitted && <p className="success-note">✓ Ответ отправлен!</p>}
          <p className="room-instruction">Код комнаты: <b>{roomCode}</b></p>
        </> : <>
          <h1 className="screen-title">Твой ход<br/><span>влиться в тусовку.</span></h1>
          <label>Код комнаты<input value={roomCode} onChange={e => setRoomCode(e.target.value.toUpperCase())} maxLength={6} placeholder="Например, A7K9Q2"/></label>
          <label>Твой никнейм<input value={name} onChange={e => setName(e.target.value)} maxLength={18} placeholder="Как тебя называть?"/></label>
          <button className="primary-button full-button" onClick={joinRoom} disabled={busy || roomCode.trim().length !== 6 || !name.trim()}> {busy ? 'Подключаем…' : 'Подключиться'} <ArrowUpRight size={18}/></button>
        </>}
        {error && <p className="success-note">{error}</p>}
        <div className="build-version" title={`Сборка ${BUILD_NUMBER} · коммит ${BUILD_COMMIT}`}>v{APP_VERSION} · #{BUILD_NUMBER} · {BUILD_COMMIT}</div>
        <button className="text-button" onClick={() => { setShowJoin(false); setJoined(false); setError(''); }}><ArrowLeft size={15}/> На главную</button>
      </section>
    </main>
  );

  return (
    <main className="page-shell">
      <nav className="topbar"><a className="brand" href="/"><span className="brand-mark"><Sparkles size={19}/></span>spark<span className="brand-light">party</span></a><span className="top-note"><span className="status-dot"/> PARTY MODE, ANYWHERE</span></nav>
      {!roomCode ? <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> ВАША КОМПАНИЯ — ВАШИ ПРАВИЛА</div><h1>Один экран.<br/><span>Все в игре.</span></h1><p className="hero-text">Собирайте друзей, подключайте телефоны и превращайте обычный вечер в настоящую игровую вечеринку.</p><div className="hero-actions"><button className="primary-button" onClick={createRoom} disabled={busy}>{busy ? 'Создаём…' : 'Создать комнату'} <ArrowUpRight size={18}/></button><button className="secondary-button" onClick={() => { setShowJoin(true); setRoomCode(''); setError(''); }}>Войти по коду <Users size={17}/></button><span className="no-download"><span className="tiny-check">✓</span> Ничего не нужно скачивать</span></div>{error && <p className="success-note">{error}</p>}</div>
        <div className="visual-wrap" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="spark-core"><Sparkles size={54}/></div><div className="float-card card-screen"><MonitorPlay size={19}/><span>БОЛЬШОЙ ЭКРАН</span></div><div className="float-card card-phone"><Smartphone size={19}/><span>ТВОЙ ТЕЛЕФОН</span></div><div className="float-card card-people"><Users size={18}/><span>ВСЯ КОМПАНИЯ</span></div><span className="star star-a">✳</span><span className="star star-b">✦</span><span className="star star-c">✧</span></div>
      </section> : <section className="room-panel game-room">
        <div className="room-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> КОМНАТА ВЕДУЩЕГО</div><h2>{phase === 'lobby' ? 'Зовите своих!' : phase === 'answer' ? 'Раунд начался!' : 'Ответы собраны!'}</h2></div><span className="room-live"><span className="status-dot"/> {error ? 'НЕТ СВЯЗИ' : 'ОНЛАЙН'}</span></div>
        <p className="room-instruction">Покажите код друзьям — они смогут ввести его на своих телефонах</p>
        <button className="room-code" onClick={copyCode}>{roomCode.split('').map((letter,i)=><span key={i}>{letter}</span>)}</button>
        <div className="room-footer"><span>{copied ? '✓ Код скопирован' : 'Нажмите на код, чтобы скопировать'}</span><span className="room-link">/ ?join</span></div>
        {phase === 'lobby' ? <>
          <div className="players-box"><div className="players-title"><Users size={17}/> Игроки <b>{players.length}</b></div>{players.length ? players.map(p=><div className="player-row" key={p.id}><span className="player-avatar">{p.name.slice(0,1).toUpperCase()}</span>{p.name}<span className="player-wait">В лобби</span></div>) : <p className="empty-players">Пока тихо. Самое время позвать компанию!</p>}</div>
          <button className="primary-button full-button" onClick={startGame} disabled={busy || players.length === 0}>{busy ? 'Запускаем…' : 'Начать первую игру'} <ArrowUpRight size={18}/></button>
        </> : <>
          <div className="prompt-card"><span className="step-number">ИГРА 01 · ДОПОЛНИ ФРАЗУ · РАУНД {round+1}</span><h2>{roomState?.prompt || prompts[round % prompts.length]}</h2><p>Ответы игроков появятся здесь автоматически.</p></div>
          <div className="answers-list">{answers.length ? answers.map(item=><div className="answer-tile" key={item.playerId}><span>{item.playerName.toUpperCase()}</span>{item.text}</div>) : <p className="empty-players">Пока никто не отправил ответ.</p>}</div>
          <button className="primary-button full-button" onClick={nextRound} disabled={busy}>{busy ? 'Загружаем…' : phase === 'results' ? 'Следующий раунд' : 'Завершить раунд'} <ArrowUpRight size={18}/></button>
        </>}
        {error && <p className="success-note">{error}</p>}
        <p className="prototype-note">Комната работает через интернет. Игроки подключаются по коду, а список участников и ответы обновляются автоматически.</p>
      </section>}
      <section className="how-section"><div className="section-heading"><div className="eyebrow"><span className="eyebrow-line"/> ПЕРВАЯ ИГРА</div><h2>Дополните фразу. Удивите всех.</h2></div><div className="steps"><article className="step-card"><div className="step-icon"><Crown size={22}/></div><span className="step-number">01 / ВЕДУЩИЙ</span><h3>Создай комнату</h3><p>Получи код и выведи игровой экран на телевизор или стрим.</p></article><article className="step-card"><div className="step-icon"><Smartphone size={22}/></div><span className="step-number">02 / ИГРОКИ</span><h3>Подключите телефоны</h3><p>Каждый участник заходит в браузере и отправляет свой ответ.</p></article><article className="step-card"><div className="step-icon"><Gamepad2 size={22}/></div><span className="step-number">03 / ВСЕ ВМЕСТЕ</span><h3>Выберите смешное</h3><p>Сравните ответы и устройте голосование за лучший.</p></article></div></section>
      <div className="build-version" title={`Сборка ${BUILD_NUMBER} · коммит ${BUILD_COMMIT}`}>v{APP_VERSION} · #{BUILD_NUMBER} · {BUILD_COMMIT}</div>
      <footer><a className="brand footer-brand" href="/"><span className="brand-mark"><Sparkles size={15}/></span> spark<span className="brand-light">party</span></a><span>Сделано для хороших компаний.</span><span className="footer-status"><Wifi size={14}/> BROWSER PARTY PLATFORM</span></footer>
    </main>
  );
}

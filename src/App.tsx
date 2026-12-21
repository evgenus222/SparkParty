import { useState } from 'react';
import { ArrowUpRight, Gamepad2, MonitorPlay, Smartphone, Sparkles, Users, Wifi } from 'lucide-react';

type Room = { code: string };

function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
}

export default function App() {
  const [room, setRoom] = useState<Room | null>(null);
  const [copied, setCopied] = useState(false);

  async function createRoom() {
    setRoom({ code: makeCode() });
    setCopied(false);
  }

  async function copyCode() {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="page-shell">
      <nav className="topbar">
        <a className="brand" href="/" aria-label="Spark Party home">
          <span className="brand-mark"><Sparkles size={19} strokeWidth={2.5} /></span>
          <span>spark<span className="brand-light">party</span></span>
        </a>
        <span className="top-note"><span className="status-dot" /> PARTY MODE, ANYWHERE</span>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> ВАША КОМПАНИЯ — ВАШИ ПРАВИЛА</div>
          <h1>Один экран.<br /><span>Все в игре.</span></h1>
          <p className="hero-text">Собирайте друзей, подключайте телефоны и превращайте обычный вечер в настоящую игровую вечеринку.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={createRoom}>
              Создать комнату <ArrowUpRight size={18} />
            </button>
            <span className="no-download"><span className="tiny-check">✓</span> Ничего не нужно скачивать</span>
          </div>
        </div>
        <div className="visual-wrap" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="spark-core"><Sparkles size={54} strokeWidth={1.4} /></div>
          <div className="float-card card-screen"><MonitorPlay size={19} /><span>БОЛЬШОЙ ЭКРАН</span></div>
          <div className="float-card card-phone"><Smartphone size={19} /><span>ТВОЙ ТЕЛЕФОН</span></div>
          <div className="float-card card-people"><Users size={18} /><span>ВСЯ КОМПАНИЯ</span></div>
          <span className="star star-a">✳</span><span className="star star-b">✦</span><span className="star star-c">✧</span>
        </div>
      </section>

      {room && (
        <section className="room-panel" aria-live="polite">
          <div className="room-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> НОВАЯ КОМНАТА</div><h2>Зовите своих!</h2></div>
            <span className="room-live"><span className="status-dot" /> КОМНАТА СОЗДАНА</span>
          </div>
          <p className="room-instruction">Код для подключения игроков</p>
          <button className="room-code" onClick={copyCode} title="Скопировать код">
            {room.code.split('').map((letter, i) => <span key={i}>{letter}</span>)}
          </button>
          <div className="room-footer"><span>{copied ? '✓ Код скопирован' : 'Нажмите на код, чтобы скопировать'}</span><span className="room-link">sparkparty.game / join</span></div>
          <p className="prototype-note">Это пока предварительный интерфейс: подключение игроков и синхронизацию комнат добавим следующим этапом.</p>
        </section>
      )}

      <section className="how-section">
        <div className="section-heading"><div className="eyebrow"><span className="eyebrow-line" /> ВСЁ ПРОСТО</div><h2>Вечеринка начинается здесь</h2></div>
        <div className="steps">
          <article className="step-card"><div className="step-icon"><MonitorPlay size={22} /></div><span className="step-number">01 / ВЕДУЩИЙ</span><h3>Создай комнату</h3><p>Открой Spark Party на компьютере и выведи игру на общий экран.</p></article>
          <article className="step-card"><div className="step-icon"><Smartphone size={22} /></div><span className="step-number">02 / ИГРОКИ</span><h3>Подключите телефоны</h3><p>Друзья заходят в браузере, вводят код и выбирают себе имя.</p></article>
          <article className="step-card"><div className="step-icon"><Gamepad2 size={22} /></div><span className="step-number">03 / ВСЕ ВМЕСТЕ</span><h3>Начинайте играть</h3><p>Отвечайте, рисуйте, голосуйте и выясняйте, кто сегодня чемпион.</p></article>
        </div>
      </section>

      <footer><a className="brand footer-brand" href="/"><span className="brand-mark"><Sparkles size={15} /></span> spark<span className="brand-light">party</span></a><span>Сделано для хороших компаний.</span><span className="footer-status"><Wifi size={14} /> BROWSER PARTY PLATFORM</span></footer>
    </main>
  );
}

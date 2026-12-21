# Spark Party ✨

Браузерная party-game платформа: общий экран ведущего и телефоны игроков.

## Уже сделано

- React + TypeScript + Vite, адаптивный интерфейс.
- Создание локальной комнаты с шестизначным кодом.
- Экран лобби и список игроков (пока локальный прототип).
- Первая мини-игра «Дополните фразу»: задания, ввод ответов и переход между раундами.
- Отдельный экран подключения игрока.

## Важно: текущий статус

Это пока интерактивный frontend-прототип. Комната, игроки и ответы хранятся в состоянии одного браузера и не синхронизируются с другими устройствами. Не используйте его пока как настоящую сетевую игру.

## Следующий этап

Подключить realtime backend (Cloudflare Workers + Durable Objects), чтобы ведущий и телефоны обменивались событиями: создание/закрытие комнаты, вход/выход игрока, старт раунда, ответы, голосование и результаты.

## Разработка

```bash
npm install
npm run dev
npm run build
```


## Realtime backend (Cloudflare Durable Objects)

The room API is in `worker/index.ts`. Each room is stored in its own Durable Object. The API supports room creation, joining, room-state reads, starting a round, submitting answers and advancing rounds.

### Deploy the Worker

1. Install dependencies: `npm install`.
2. Log in to Cloudflare from a terminal: `npx wrangler login`.
3. Deploy: `npm run deploy:worker`.
4. Wrangler prints the Worker URL (for example, `https://spark-party-realtime.<your-subdomain>.workers.dev`).

The frontend still needs to be configured with this deployed Worker URL before public phone connections can work. Do not share the host token; it is returned only to the browser that created the room.

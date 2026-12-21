export interface Env {
  ROOMS: DurableObjectNamespace;
}

type Player = { id: string; name: string; joinedAt: number };
type Answer = { playerId: string; playerName: string; text: string };
type Room = {
  code: string;
  hostToken: string;
  status: 'lobby' | 'answer' | 'results';
  round: number;
  players: Player[];
  answers: Answer[];
  createdAt: number;
};
const prompts = [
  'Придумайте самое нелепое название для этой вечеринки.',
  'Что точно нельзя говорить на первом свидании?',
  'Какой суперспособностью лучше не пользоваться на работе?',
  'Придумайте рекламный слоган для обычного носка.'
];
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function code() { return Array.from({length:6},()=>alphabet[Math.floor(Math.random()*alphabet.length)]).join(''); }
function json(data: unknown, status=200) { return new Response(JSON.stringify(data), {status,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type,x-host-token'}}); }
function error(message:string,status=400){return json({error:message},status);}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null,{headers:{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type,x-host-token'}});
    if (url.pathname === '/api/health') return json({ok:true,service:'Spark Party realtime'});
    if (url.pathname === '/api/rooms' && request.method === 'POST') {
      const hostToken = crypto.randomUUID()+crypto.randomUUID();
      for(let i=0;i<8;i++){
        const roomCode=code();
        const id=env.ROOMS.idFromName(roomCode);
        const stub=env.ROOMS.get(id);
        const response=await stub.fetch('https://room.internal/init',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:roomCode,hostToken})});
        if(response.status===201) return json({code:roomCode,hostToken});
      }
      return error('Не удалось создать комнату. Попробуйте ещё раз.',503);
    }
    const match=url.pathname.match(/^\/api\/rooms\/([A-Z0-9]{6})(?:\/(join|start|answer|next))?$/);
    if(!match) return error('Маршрут не найден.',404);
    const [,roomCode,action]=match;
    const stub=env.ROOMS.get(env.ROOMS.idFromName(roomCode));
    const headers=new Headers(request.headers);
    const path=action?'/'+action:'/state';
    return stub.fetch('https://room.internal'+path,{method:request.method,headers,body:request.method==='GET'||request.method==='HEAD'?undefined:request.body});
  }
};

export class RoomDurableObject {
  state: DurableObjectState;
  constructor(state: DurableObjectState) { this.state=state; }
  async fetch(request: Request): Promise<Response> {
    const url=new URL(request.url);
    if(url.pathname==='/init' && request.method==='POST'){
      if(await this.state.storage.get('room')) return error('Комната уже существует.',409);
      const body=await request.json() as {code:string;hostToken:string};
      const room:Room={code:body.code,hostToken:body.hostToken,status:'lobby',round:0,players:[],answers:[],createdAt:Date.now()};
      await this.state.storage.put('room',room);
      return json({ok:true},201);
    }
    const room=await this.state.storage.get<Room>('room');
    if(!room) return error('Комната не найдена. Проверьте код.',404);
    if(url.pathname==='/state' && request.method==='GET') return json({code:room.code,status:room.status,round:room.round,prompt:prompts[room.round%prompts.length],players:room.players,answers:room.answers});
    if(url.pathname==='/join' && request.method==='POST'){
      const body=await request.json() as {name?:string;playerId?:string};
      const name=(body.name||'').trim().slice(0,18);
      if(!name) return error('Введите никнейм.');
      if(room.status!=='lobby') return error('Игра уже началась.',409);
      const id=body.playerId||crypto.randomUUID();
      const existing=room.players.find(p=>p.id===id);
      if(!existing){
        if(room.players.length>=40) return error('В комнате уже максимальное число игроков.',409);
        room.players.push({id,name,joinedAt:Date.now()});
        await this.state.storage.put('room',room);
      }
      return json({playerId:id,roomCode:room.code});
    }
    if(url.pathname==='/start' && request.method==='POST'){
      if(request.headers.get('x-host-token')!==room.hostToken) return error('Нет прав ведущего.',403);
      room.status='answer';room.answers=[];
      await this.state.storage.put('room',room);
      return json({ok:true});
    }
    if(url.pathname==='/answer' && request.method==='POST'){
      if(room.status!=='answer') return error('Сейчас нельзя отправить ответ.',409);
      const body=await request.json() as {playerId?:string;text?:string};
      const player=room.players.find(p=>p.id===body.playerId);
      const answer=(body.text||'').trim().slice(0,300);
      if(!player) return error('Игрок не найден в этой комнате.',403);
      if(!answer) return error('Ответ не может быть пустым.');
      const existing=room.answers.find(a=>a.playerId===player.id);
      if(existing) existing.text=answer;
      else room.answers.push({playerId:player.id,playerName:player.name,text:answer});
      if(room.players.length > 0 && room.answers.length >= room.players.length) room.status='results';
      await this.state.storage.put('room',room);
      return json({ok:true});
    }
    if(url.pathname==='/next' && request.method==='POST'){
      if(request.headers.get('x-host-token')!==room.hostToken) return error('Нет прав ведущего.',403);
      room.round=(room.round+1)%prompts.length;room.answers=[];room.status='answer';
      await this.state.storage.put('room',room);
      return json({ok:true});
    }
    return error('Метод не поддерживается.',405);
  }
}

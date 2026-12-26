'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import words from '../data/words.json';

const GROUPS = {
  'qu': [['qu'], 'qu ихэвчлэн /kw/ (queen). Зарим үгэнд /k/ (unique).'],
  'ui': [['ui'], 'ui нь /uː/ (fruit), /ɪ/ (built), /aɪ/ (guide) гэсэн авиатай.'],
  'ea': [['ea'], 'ea нь урт /iː/ (seat) эсвэл богино /e/ (bread).'],
  't → sh': [['ti'], 'ti + эгшиг нь /ʃ/ (ш) гэж дуудагдана.'],
  'o /əʊ/, /ʌ/': [['o'], 'o нь /oʊ/ (home) эсвэл /ʌ/ (love).'],
  'long i': [['igh','uy','ye','ie','y','i'], 'Урт I /aɪ/: амаа том ангайгаад /ɪ/ руу гулсана.'],
  'long u': [['iew','ue','ew','eu','oo','ou','ui','u'], 'Урт U: /uː/ эсвэл /juː/.'],
  'ough, aw': [['ough','augh','au','aw'], 'ough олон янзаар дуудагддаг тул үг бүрийг сонсож тогтоо.'],
  'hard and soft g': [['g'], 'g нь /ɡ/ (goat) эсвэл /dʒ/ (gem).'],
  'long o': [['eau','oa','oe','ou','oo','o'], 'Урт O /oʊ/: уруулаа дугуйлж дуусгана. floor, door, moor нь /ɔː/.'],
  'silent b': [['bt'], 'bt-д b дуугарахгүй.'],
  'sc, sk': [['sc','sk'], 'sc, sk нь /sk/.'],
};
const SAME = { bye:['buy','by'], buy:['bye','by'], doe:['dough','do'], rye:['wry'], no:['know'], so:['sew','sow'], dew:['due','do'], bough:['bow'], beau:['bow','bo'], naught:['nought','not'], mould:['mold'], plough:['plow'], guise:['guys'], scent:['sent'] };
const DAYS = [0, 1, 3, 7, 14];
const KEY = 'phonics-progress';

function Word({ item }) {
  const low = item.w.toLowerCase();
  const p = GROUPS[item.g][0].find(x => low.includes(x));
  if (!p) return item.w;
  const i = low.indexOf(p);
  return <>{item.w.slice(0, i)}<mark>{item.w.slice(i, i + p.length)}</mark>{item.w.slice(i + p.length)}</>;
}

function say(text, rate = 0.85) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = rate;
  const v = speechSynthesis.getVoices().find(v => v.lang === 'en-US' && /Google|Natural|Samantha/.test(v.name));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

export default function Page() {
  const [group, setGroup] = useState('all');
  const [mode, setMode] = useState('say');
  const [prog, setProg] = useState({});
  const [current, setCurrent] = useState(words[0]);
  const [msg, setMsg] = useState('');
  const [audio, setAudio] = useState('');
  const [recording, setRecording] = useState(false);
  const rec = useRef(null);
  const list = useMemo(() => words.filter(w => group === 'all' || w.g === group), [group]);
  const options = useMemo(() => {
    const others = words.filter(w => w.g === current.g && w.w !== current.w).sort(() => Math.random() - 0.5).slice(0, 3);
    return [current, ...others].sort(() => Math.random() - 0.5);
  }, [current]);

  useEffect(() => { try { setProg(JSON.parse(localStorage.getItem(KEY)) || {}); } catch {} }, []);

  function pick(pool, p = prog) {
    const now = Date.now();
    const due = pool.filter(w => w.w !== current.w && (!p[w.w] || p[w.w].due <= now));
    const from = due.length ? due : pool.filter(w => w.w !== current.w);
    setCurrent(from[Math.floor(Math.random() * from.length)] || pool[0]);
    setMsg(''); setAudio('');
  }
  function grade(ok) {
    const box = ok ? Math.min((prog[current.w]?.box || 0) + 1, 4) : 0;
    const p = { ...prog, [current.w]: { box, due: Date.now() + DAYS[box] * 864e5 } };
    setProg(p);
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {}
    return p;
  }
  async function record() {
    if (recording) { rec.current.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const r = new MediaRecorder(stream);
      r.ondataavailable = e => chunks.push(e.data);
      r.onstop = () => { setAudio(URL.createObjectURL(new Blob(chunks, { type: r.mimeType }))); setRecording(false); stream.getTracks().forEach(t => t.stop()); };
      rec.current = r; r.start(); setRecording(true);
    } catch { setMsg('Микрофоны зөвшөөрлөө хөтчийн тохиргооноос асаана уу.'); }
  }
  function check() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setMsg('Энэ хөтөч шалгаж чадахгүй. Chrome ашиглах эсвэл бичлэгээ сонсож харьцуулна уу.'); return; }
    const r = new SR();
    r.lang = 'en-US'; r.maxAlternatives = 5;
    const target = current.w.toLowerCase();
    let heard = false;
    r.onresult = e => {
      heard = true;
      const alts = [...e.results[0]].map(a => a.transcript.toLowerCase().replace(/[^a-z ]/g, '').trim());
      const ok = alts.some(a => a === target || SAME[target]?.includes(a));
      setMsg(ok ? 'Зөв сонсогдлоо!' : `“${alts[0]}” гэж сонсогдлоо. Удаанаар сонсоод дахин хэлээрэй.`);
      if (ok) grade(true);
    };
    r.onerror = () => { heard = true; setMsg('Сонсож чадсангүй. Интернэт, микрофоноо шалгаад дахин оролдоно уу.'); };
    r.onend = () => { if (!heard) setMsg('Дуу сонсогдсонгүй. Дахин товшоод чанга хэлээрэй.'); };
    setMsg('Сонсож байна…'); r.start();
  }
  function answer(o) {
    if (o.w !== current.w) { grade(false); setMsg(`Үгүй, энэ нь ${o.w}. Дахин сонсоорой.`); return; }
    const p = grade(true); setMsg('Зөв!'); setTimeout(() => pick(list, p), 700);
  }

  const learned = list.filter(w => prog[w.w]?.box >= 2).length;
  return (
    <main>
      <header>
        <h1>Дуудлагын дасгал</h1>
        <select aria-label="Авианы бүлэг" value={group} onChange={e => { const g = e.target.value; setGroup(g); pick(words.filter(w => g === 'all' || w.g === g)); }}>
          <option value="all">Бүх бүлэг</option>
          {Object.keys(GROUPS).map(g => <option key={g}>{g}</option>)}
        </select>
      </header>
      <progress value={learned} max={list.length} />
      <p className="small">{list.length} үгээс {learned}-г тогтоосон</p>
      <nav>
        <button aria-pressed={mode === 'say'} onClick={() => { setMode('say'); setMsg(''); }}>Хэлж сурах</button>
        <button aria-pressed={mode === 'ear'} onClick={() => { setMode('ear'); setMsg(''); }}>Чихээ шалгах</button>
      </nav>

      {mode === 'say' ? (
        <section>
          <img src={current.img} alt="" />
          <h2><Word item={current} /></h2>
          <p className="ipa">/{current.ipa}/</p>
          <p>{current.mn}</p>
          <p className="tip">{GROUPS[current.g][1]}</p>
          <h3>1. Сонс</h3>
          <div className="row">
            <button onClick={() => say(current.w)}>Сонсох</button>
            <button onClick={() => say(current.w, 0.45)}>Удаан сонсох</button>
            <button onClick={() => say(current.ex)}>Өгүүлбэрээр</button>
          </div>
          <p lang="en">{current.ex}</p>
          <h3>2. Дуурайж хэлээд харьцуул</h3>
          <div className="row">
            <button onClick={record}>{recording ? 'Бичлэг зогсоох' : 'Өөрийгөө бичих'}</button>
            {audio && <audio controls src={audio} />}
          </div>
          <h3>3. Шалгуул</h3>
          <button className="main" onClick={check}>Үгээ хэлэх</button>
          <p role="status">{msg}</p>
          <div className="row">
            <button onClick={() => pick(list, grade(false))}>Дахиад давтана</button>
            <button onClick={() => pick(list, grade(true))}>Сайн хэлж чадлаа</button>
          </div>
        </section>
      ) : (
        <section>
          <p>Үгийг сонсоод зөвийг нь сонго.</p>
          <button className="main" onClick={() => say(current.w)}>Сонсох</button>
          <div className="choices">{options.map(o => <button key={o.w} onClick={() => answer(o)}>{o.w}</button>)}</div>
          <p role="status">{msg}</p>
          <button onClick={() => pick(list)}>Дараагийн үг</button>
        </section>
      )}
    </main>
  );
}

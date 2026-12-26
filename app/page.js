'use client';
import { useState } from 'react';
import words from '../data/words.json';

const GROUPS = {
  'ch': [['ch'], 'ch нь /tʃ/ (chair), /k/ (school) эсвэл /ʃ/ (chef).'],
  'th': [['th'], 'th нь /ð/ (this) эсвэл /θ/ (thin). Хэлний үзүүрээ шүдний завсар тавь.'],
  'sh, wh': [['sh', 'wh'], 'sh нь /ʃ/ (ship). wh нь ихэвчлэн /w/ (whale).'],
  'au, aw': [['au', 'aw'], 'au, aw нь /ɔː/ (saw, autumn).'],
  'ue, er': [['ue', 'er', 'u'], 'ue нь /uː/, /juː/ (glue, rescue). er нь /ɜːr/ (fern).'],
  'igh': [['igh'], 'igh нь /aɪ/ (light). gh дуугарахгүй.'],
  'dge, tch': [['dge', 'tch'], 'dge нь /dʒ/ (bridge), tch нь /tʃ/ (match).'],
  'silent letters': [['k', 'w', 'c'], 'Зарим үсэг дуугарахгүй: knee, write, who, muscle.'],
  'ph': [['ph'], 'ph нь /f/ (phone).'],
  'p': [['p'], 'p нь /p/ (pen). Амнаас амьсгал хүчтэй гарна.'],
  'tion, sion, cian': [['tion', 'sion', 'cian'], 'tion, cian нь /ʃən/ (station, musician). sion нь ихэвчлэн /ʒən/ (vision).'],
  'ough, augh': [['ough', 'augh', 'eigh'], 'ough, augh олон янзаар дуудагддаг тул үг бүрийг сонсож тогтоо.'],
  'eigh': [['eigh'], 'eigh нь ихэвчлэн /eɪ/ (eight). height, sleight үгэнд /aɪ/.'],
  'gh': [['gh'], 'Үгийн эхэнд gh нь /ɡ/ (ghost).'],
  'ar': [['ar'], 'ar нь /ɑːr/ (car).'],
  'er, ir, ur': [['er', 'ir', 'ur'], 'er, ir, ur гурав ижил /ɜːr/ (term, bird, turn).'],
  'or': [['or'], 'or нь /ɔːr/ (fork).'],
  'ow /əʊ/': [['ow'], 'ow нь /oʊ/ (snow).'],
  'ow /aʊ/': [['ow'], 'ow нь /aʊ/ (cow).'],
  'ew': [['ew'], 'ew нь /uː/ эсвэл /juː/ (blew, few).'],
  'c, s': [['c', 's'], 'c нь /k/ (cat), /s/ (city), /ʃ/ (ocean) эсвэл /tʃ/ (cello). s нь /s/ (sun).'],
  '/s/': [['ps', 'sc', 'ss', 'c', 's'], '/s/ авиа s, ss, c, sc, ps гэж бичигдэж болно.'],
  'x': [['x', 'z'], 'x нь /ks/ (box), /ɡz/ (exam) эсвэл үгийн эхэнд /z/ (xylophone).'],
  'long a': [['aigh', 'ai', 'ay', 'ei', 'ey', 'ea', 'ae', 'et', 'a'], 'Урт A /eɪ/ (rain, day, cake).'],
  'long e': [['ea', 'ee', 'ie', 'ei', 'ey', 'eo', 'e', 'y', 'i'], 'Урт E /iː/: инээмсэглэж байгаа мэт уруулаа тэлнэ.'],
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
function Word({ item }) {
  const low = item.w.toLowerCase();
  const p = item.w === 'police' ? 'i' : GROUPS[item.g][0].find(x => low.includes(x));
  if (!p) return item.w;
  const i = low.indexOf(p);
  return <>{item.w.slice(0, i)}<mark>{item.w.slice(i, i + p.length)}</mark>{item.w.slice(i + p.length)}</>;
}

function say(text, rate = 0.85) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  if (text === 'lead') text = 'leed';
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = rate;
  const v = speechSynthesis.getVoices().find(v => v.lang === 'en-US' && /Google|Natural|Samantha/.test(v.name));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

const HUES = [340, 25, 45, 95, 150, 175, 195, 215, 245, 270, 295, 5];
const hue = g => HUES[Object.keys(GROUPS).indexOf(g) % HUES.length];

export default function Page() {
  const [group, setGroup] = useState('');
  const [q, setQ] = useState('');
  const [now, setNow] = useState(words[0]);
  const [slow, setSlow] = useState(false);
  const term = q.trim().toLowerCase();
  const list = words.filter(x => (!group || x.g === group) && (x.w.toLowerCase().includes(term) || x.mn.toLowerCase().includes(term)));
  const play = x => { setNow(x); say(x.w, slow ? 0.45 : 0.85); };

  return (
    <main>
      <h1>Дараад сонс</h1>
      <div className="stage" style={{ '--h': hue(now.g) }}>
        <button className="face" onClick={() => play(now)} aria-label={`${now.w} сонсох`}>
          <img key={now.w} src={now.img} alt="" />
          <span>
            <strong lang="en"><Word item={now} /></strong>
            <em>/{now.ipa}/</em>
            <span>{now.mn}</span>
          </span>
        </button>
        <div className="row">
          <button aria-pressed={slow} onClick={() => { setSlow(!slow); say(now.w, slow ? 0.85 : 0.45); }}>Удаан</button>
          <button onClick={() => say(now.ex, slow ? 0.6 : 0.85)}>Өгүүлбэр: <span lang="en">{now.ex}</span></button>
        </div>
      </div>
      <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Үг хайх" aria-label="Үг хайх" />
      <div className="chips">
        <button aria-pressed={!group} onClick={() => setGroup('')}>Бүгд</button>
        {Object.keys(GROUPS).map(g => (
          <button key={g} style={{ '--h': hue(g) }} aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>
        ))}
      </div>
      {group && <p className="tip">{GROUPS[group][1]}</p>}
      {!list.length && <p>Ийм үг олдсонгүй. Өөрөөр бичээд эсвэл “Бүгд”-ийг сонгоод үзээрэй.</p>}
      <div className="grid">
        {list.map(x => (
          <button key={x.w} className={x.w === now.w ? 'tile on' : 'tile'} style={{ '--h': hue(x.g) }} onClick={() => play(x)}>
            <img src={x.img} alt="" />
            <b lang="en"><Word item={x} /></b>
            <small>{x.mn}</small>
          </button>
        ))}
      </div>
    </main>
  );
}

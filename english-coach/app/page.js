'use client';
import { useRef, useState } from 'react';

export default function Home() {
  const [lang, setLang] = useState('en-IN');
  const [text, setText] = useState('');
  const [password, setPassword] = useState('');
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);
  const mic = useRef(null);

  function toggleMic() {
    if (listening) return mic.current.stop();
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return setMessage('Voice input does not work in this browser. Please use Chrome.');
    const r = new Recognition();
    r.lang = lang;
    r.continuous = true;
    r.onresult = (e) => {
      let said = '';
      for (let i = e.resultIndex; i < e.results.length; i++) said += e.results[i][0].transcript;
      setText((old) => (old + ' ' + said).trim());
    };
    r.onerror = (e) => setMessage('Microphone problem: ' + e.error);
    r.onend = () => setListening(false);
    mic.current = r;
    setMessage('');
    setListening(true);
    r.start();
  }

  async function check() {
    if (!text.trim()) return setMessage('Type or speak something first.');
    setBusy(true);
    setMessage('Checking...');
    setResult(null);
    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
      setMessage('');
    } catch (err) {
      setMessage(err.message || 'Something went wrong. Try again.');
    }
    setBusy(false);
  }

  function listen(words) {
    const u = new SpeechSynthesisUtterance(words);
    u.lang = 'en-IN';
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  return (
    <main>
      <h1>Speak Better</h1>
      <p>Speak or type in English or Telugu.</p>
      <input type="password" placeholder="App password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <div>
        {[['en-IN', 'I will speak English'], ['te-IN', 'నేను తెలుగులో మాట్లాడతాను']].map(([code, label]) => (
          <button key={code} className={lang === code ? 'on' : ''} disabled={listening} onClick={() => setLang(code)}>{label}</button>
        ))}
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Your words appear here. You can also type." />
      <button onClick={toggleMic}>{listening ? 'Stop' : '🎤 Speak'}</button>
      <button className="on" onClick={check} disabled={busy}>Check</button>
      <button onClick={() => { setText(''); setResult(null); setMessage(''); }}>Clear</button>
      <p role="status">{message}</p>
      {result && (
        <>
          <section>
            <h3>{result.language === 'telugu' ? 'In English' : 'Corrected'}</h3>
            <p>{result.english}</p>
            <button onClick={() => listen(result.english)}>🔊 Listen kkk</button>
          </section>
          <section><h3>More natural way</h3><p>{result.natural}</p></section>
          {result.notes?.length > 0 && (
            <section><h3>Learn from this</h3><ul>{result.notes.map((n, i) => <li key={i}>{n}</li>)}</ul></section>
          )}
        </>
      )}
    </main>
  );
}

"use client";
import { useState } from 'react';

const translations = {
  zh: {
    title: "火鱼口令",
    readTitle: "读取文本",
    readPlaceholder: "输入口令",
    readButton: "读取",
    readLabel: "文本:",
    saveTitle: "生成口令",
    savePlaceholder: "输入文本",
    saveButton: "保存",
    saveResult: "保存成功",
    saveFail: "保存失败",
    generatedKey: "生成的口令:",
  },
  en: {
    title: "FishTXT",
    readTitle: "Read Text",
    readPlaceholder: "Enter key",
    readButton: "Read",
    readLabel: "Text:",
    saveTitle: "Generate Key",
    savePlaceholder: "Enter text",
    saveButton: "Save",
    saveResult: "Saved successfully",
    saveFail: "Save failed",
    generatedKey: "Generated Key:",
  }
};

export default function Page() {
  const [lang, setLang] = useState<'zh' | 'en'>(() => {
    if (typeof window !== 'undefined') {
      const navLang = navigator.language || (navigator.languages && navigator.languages[0]) || '';
      return navLang.startsWith('zh') ? 'zh' : 'en';
    }
    return 'zh';
  });
  const t = translations[lang];
  const [getKey, setGetKey] = useState('');
  const [getValue, setGetValue] = useState('');
  const [setValue, setSetValue] = useState('');
  const [setResult, setSetResult] = useState('');
  const [generatedKey, setGeneratedKey] = useState('');

  // 读取 key 的值
  async function handleGet() {
    const res = await fetch(`/api/kv?key=${encodeURIComponent(getKey)}`);
    const data = await res.json();
    setGetValue(data.value ?? '');
  }

  // 存储 key-value，key 随机生成 1-99
  async function handleSet() {
    const key = String(Math.floor(Math.random() * 99) + 1);
    setGeneratedKey(key);
    const res = await fetch('/api/kv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value: setValue })
    });
    const data = await res.json();
    setSetResult(data.success ? t.saveResult : t.saveFail);
  }

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh' }}>
      <header style={{ background: '#000', color: '#fff', padding: '0.25rem 0.75rem', textAlign: 'left', position: 'relative' }}>
        <h1 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, letterSpacing: '0.04em', display: 'inline-block' }}>{t.title}</h1>
        <div style={{ position: 'absolute', right: 16, top: 8 }}>
          <button onClick={() => setLang('zh')} style={{ marginRight: 8, background: lang === 'zh' ? '#fff' : '#222', color: lang === 'zh' ? '#000' : '#fff', border: '1px solid #ccc', borderRadius: 4, padding: '2px 8px', cursor: 'pointer' }}>中文</button>
          <button onClick={() => setLang('en')} style={{ background: lang === 'en' ? '#fff' : '#222', color: lang === 'en' ? '#000' : '#fff', border: '1px solid #ccc', borderRadius: 4, padding: '2px 8px', cursor: 'pointer' }}>EN</button>
        </div>
      </header>
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'center',
          gap: '2rem',
          marginTop: '2rem',
          flexWrap: 'wrap',
        }}
      >
        {/* 左侧读取 */}
        <div
          style={{
            background: '#fff',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 8px #0001',
            minWidth: 260,
            flex: '1 1 320px',
            maxWidth: 400,
            width: '100%',
          }}
        >
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{t.readTitle}</h2>
          <input
            type="text"
            placeholder={t.readPlaceholder}
            value={getKey}
            onChange={e => setGetKey(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem', borderRadius: 4, border: '1px solid #ccc' }}
          />
          <button onClick={handleGet} style={{ width: '100%', padding: '0.5rem', background: '#000', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
            {t.readButton}
          </button>
          <div style={{ marginTop: '1rem', color: '#333' }}>
            <label style={{ display: 'block', marginBottom: 4 }}>{t.readLabel}</label>
            <textarea
              value={getValue}
              readOnly
              style={{ width: '100%', padding: '0.5rem', borderRadius: 4, border: '1px solid #ccc', minHeight: 240, resize: 'vertical', background: '#f9f9f9' }}
            />
          </div>
        </div>
        {/* 右侧存储 */}
        <div
          style={{
            background: '#fff',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 8px #0001',
            minWidth: 260,
            flex: '1 1 320px',
            maxWidth: 400,
            width: '100%',
          }}
        >
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{t.saveTitle}</h2>
          <textarea
            placeholder={t.savePlaceholder}
            value={setValue}
            onChange={e => setSetValue(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem', borderRadius: 4, border: '1px solid #ccc', minHeight: 80, resize: 'vertical' }}
          />
          <button onClick={handleSet} style={{ width: '100%', padding: '0.5rem', background: '#000', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
            {t.saveButton}
          </button>
          <div style={{ marginTop: '1rem', color: setResult === t.saveResult ? 'green' : 'red' }}>
            {setResult}
            {generatedKey && setResult === t.saveResult && (
              <div style={{ marginTop: 8, fontWeight: 600, fontSize: '1.1rem' }}>
                {t.generatedKey} <span style={{ color: '#27ae60', fontFamily: 'monospace', fontSize: '1.3em' }}>{generatedKey}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

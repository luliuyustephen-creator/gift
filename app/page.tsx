"use client";
import { useState } from 'react';

export default function Page() {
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
    setSetResult(data.success ? '保存成功' : '保存失败');
  }

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh' }}>
      <header style={{ background: '#000', color: '#fff', padding: '0.25rem 0.75rem', textAlign: 'left' }}>
        <h1 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, letterSpacing: '0.04em' }}>火鱼口令</h1>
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
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>读取 Key-Value</h2>
          <input
            type="text"
            placeholder="输入 key"
            value={getKey}
            onChange={e => setGetKey(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem', borderRadius: 4, border: '1px solid #ccc' }}
          />
          <button onClick={handleGet} style={{ width: '100%', padding: '0.5rem', background: '#000', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
            读取
          </button>
          <div style={{ marginTop: '1rem', color: '#333' }}>
            <label style={{ display: 'block', marginBottom: 4 }}>Value:</label>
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
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>存储 Key-Value</h2>
          <textarea
            placeholder="输入 value（支持换行）"
            value={setValue}
            onChange={e => setSetValue(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem', borderRadius: 4, border: '1px solid #ccc', minHeight: 80, resize: 'vertical' }}
          />
          <button onClick={handleSet} style={{ width: '100%', padding: '0.5rem', background: '#000', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
            保存
          </button>
          <div style={{ marginTop: '1rem', color: setResult === '保存成功' ? 'green' : 'red' }}>
            {setResult}
            {generatedKey && setResult === '保存成功' && (
              <div style={{ color: '#333', marginTop: 8 }}>生成的 key: {generatedKey}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import React from 'react';

export default function FilePreview({ urls = [], apiBaseUrl = '' }) {
  if (!urls || urls.length === 0) return null;

  const resolveUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    if (apiBaseUrl) return `${apiBaseUrl}${url}`;
    return url;
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      {urls.map((url, idx) => {
        const full = resolveUrl(url);
        const lower = full.toLowerCase();
        const isImage = ['.png', '.jpg', '.jpeg', '.gif', '.webp'].some(ext => lower.includes(ext));

        return (
          <a
            key={idx}
            href={full}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: isImage ? 120 : 'auto',
              height: isImage ? 80 : 'auto',
              borderRadius: 8,
              overflow: 'hidden',
              border: '1px solid #ecf0f1',
              background: '#f8f9fa',
              padding: isImage ? 0 : '6px 10px',
              textDecoration: 'none',
              color: '#2c3e50',
              fontSize: 12
            }}
          >
            {isImage ? (
              <img
                src={full}
                alt="附件"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span>附件 {idx + 1}</span>
            )}
          </a>
        );
      })}
    </div>
  );
}



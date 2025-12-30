const getBaseUrl = () => {
  // 本地开发默认 http://localhost:5000
  return (
    process.env.REACT_APP_API_URL ||
    (process.env.NODE_ENV === 'production'
      ? '' // Render 上建议配置 REACT_APP_API_URL 指向后台
      : 'http://localhost:5000')
  );
};

async function request(path, options = {}) {
  const baseUrl = getBaseUrl();
  const res = await fetch(baseUrl + path, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  if (!res.ok) {
    let msg = '请求失败';
    try {
      const data = await res.json();
      msg = data.error || msg;
    } catch (_) {}
    throw new Error(msg);
  }
  try {
    return await res.json();
  } catch {
    return null;
  }
}

const api = {
  request,

  activity: {
    getAll() {
      return request('/api/activities');
    },
    getById(id) {
      return request(`/api/activities/${id}`);
    },
    create(payload) {
      return request('/api/activities/create', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    register(payload) {
      return request('/api/activities/register', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    getUserApplications(userID) {
      return request(`/api/activities/my-applications?userID=${encodeURIComponent(userID)}`);
    },
    getUserRegistrations(userID) {
      return request(`/api/activities/my-registrations?userID=${encodeURIComponent(userID)}`);
    }
  },

  club: {
    getAll() {
      return request('/api/clubs');
    },
    getUserClub(userID) {
      return request(`/api/clubs/user/${encodeURIComponent(userID)}`);
    },
    register(payload) {
      return request('/api/clubs/register', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    switch(payload) {
      return request('/api/clubs/switch', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    create(payload) {
      return request('/api/clubs/create', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
  },

  upload: {
    async file(formData) {
      const baseUrl = getBaseUrl();
      const res = await fetch(baseUrl + '/api/upload', {
        method: 'POST',
        body: formData
      });
      if (!res.ok) {
        throw new Error('文件上传失败');
      }
      return res.json();
    }
  }
};

export default api;



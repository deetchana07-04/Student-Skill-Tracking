const API = process.env.REACT_APP_API || 'http://localhost:5000/api';

const fetcher = (token) => (url, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };
  return fetch(`${API}${url}`, { ...options, headers }).then(async res => {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  });
};

export { API, fetcher };

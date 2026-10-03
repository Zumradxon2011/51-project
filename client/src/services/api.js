const API_BASE = '';

export async function request(path, options = {}) {
  const token = localStorage.getItem('cinebook_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw {
      status: res.status,
      message: data.error || data.message || "Kutilmagan xatolik yuz berdi"
    };
  }

  return data;
}

export const api = {
  // Auth
  register: (name, email, password) =>
    request('/auth/register', { method: 'POST', body: { name, email, password } }),
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password } }),
  getMe: () =>
    request('/auth/me'),

  // Movies & Sessions
  getMovies: (genre = '', page = 1, limit = 6) => {
    let url = `/movies?page=${page}&limit=${limit}`;
    if (genre) url += `&genre=${encodeURIComponent(genre)}`;
    return request(url);
  },
  getMovieById: (id) =>
    request(`/movies/${id}`),
  getAllSessions: () =>
    request('/sessions'),
  getSessionSeats: (sessionId) =>
    request(`/sessions/${sessionId}/seats`),

  // Bookings
  createBooking: (sessionId, row, seat) =>
    request('/bookings', { method: 'POST', body: { sessionId, row, seat } }),
  getMyBookings: () =>
    request('/bookings/my'),
  cancelBooking: (bookingId) =>
    request(`/bookings/${bookingId}`, { method: 'DELETE' })
};

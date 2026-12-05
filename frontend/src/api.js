const API_BASE_URL = 'https://compus-connect-b5b9.onrender.com';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Could not reach Campus Connect. Check your connection and try again.');
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof payload === 'object' && payload?.error
      ? payload.error
      : `The request failed (${response.status}). Please try again.`;
    throw new Error(message);
  }
  return payload;
}

export const api = {
  listEvents: () => request('/api/events'),
  getEvent: (eventId) => request(`/api/events/${encodeURIComponent(eventId)}`),
  createRegistration: (userId, eventId) => request('/api/registrations', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, event_id: eventId }),
  }),
  listUserRegistrations: (userId) => {
    const query = new URLSearchParams({ user_id: userId });
    return request(`/api/me/registrations?${query.toString()}`);
  },
  listEventRegistrations: (eventId) => request(`/api/events/${encodeURIComponent(eventId)}/registrations`),
};

export { API_BASE_URL };

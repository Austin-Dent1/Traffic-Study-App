function authHeader(): HeadersInit {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function isLoggedIn(): boolean {
  return !!localStorage.getItem('token');
}

export function getUsername(): string {
  return localStorage.getItem('username') ?? '';
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
}

export async function login(username: string, password: string): Promise<void> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Login failed.');
  localStorage.setItem('token', data.token);
  localStorage.setItem('username', data.username);
}

export interface Submission {
  id: number;
  user_id: number;
  dxf_name: string;
  dxf_size: number;
  pdf_name: string;
  pdf_size: number;
  submitted_at: string;
}

export async function getSubmissions(): Promise<Submission[]> {
  const res = await fetch('/api/submissions', {
    headers: { ...authHeader() },
  });
  if (res.status === 401) {
    logout();
    window.location.href = '/login';
    return [];
  }
  if (!res.ok) throw new Error('Failed to fetch submissions.');
  return res.json();
}

export async function saveSubmission(
  dxf: { name: string; size: number },
  pdf: { name: string; size: number }
): Promise<Submission> {
  const res = await fetch('/api/submissions', {
    method: 'POST',
    headers: { ...authHeader(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ dxf_name: dxf.name, dxf_size: dxf.size, pdf_name: pdf.name, pdf_size: pdf.size }),
  });
  if (!res.ok) throw new Error('Failed to save submission.');
  return res.json();
}

import { cookies } from 'next/headers';

// Dummy database — only one valid user
const DB: Record<string, string> = {
  test: 'test',
};

export async function POST(request: Request) {
  const { username, password } = await request.json();

  if (!username || !password || DB[username] !== password) {
    return Response.json({ error: 'Invalid username or password.' }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set('session', 'authenticated', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8, // 8 hours
  });

  return Response.json({ ok: true });
}

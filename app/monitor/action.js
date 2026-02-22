'use server';

import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export async function checkAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value ?? '';

  if (!token) return false;

  try {
    const secret = new TextEncoder().encode(process.env.JOSE_SECRET);
    await jwtVerify(token, secret);
    return true;
  } catch (err) {
    cookieStore.delete('token');
    return false;
  }
}

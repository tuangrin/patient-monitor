'use server';

import { importJWK, SignJWT } from 'jose';
import { cookies } from 'next/headers';

export async function onLogin(data) {
  const { email, password } = data;

  if (email !== 'agnos-test@demo.com' || password !== 'r?$V17n>p5r}') {
    return { success: false };
  }

  const secret = new TextEncoder().encode(process.env.JOSE_SECRET);

  const token = await new SignJWT({ email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set('token', token);
  return { success: true };
}

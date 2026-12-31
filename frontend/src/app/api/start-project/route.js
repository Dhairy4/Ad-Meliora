import { NextResponse } from 'next/server';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { validateStartProject } from '../../../lib/validation';
import { checkRateLimit, getClientIp, RATE_LIMITS } from '../../../lib/rate-limit';

export async function POST(request) {
  const { allowed, retryAfterSeconds } = checkRateLimit(
    `start-project:${getClientIp(request)}`,
    RATE_LIMITS.forms.limit,
    RATE_LIMITS.forms.windowMs
  );
  if (!allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const { name, lookingFor, phone, email } = body || {};

    const { valid, errors } = validateStartProject({
      name,
      lookingFor,
      phone,
      email,
    });

    if (!valid) {
      return NextResponse.json(
        { error: Object.values(errors)[0], errors },
        { status: 400 }
      );
    }

    const docRef = await addDoc(collection(db, 'projects'), {
      name: String(name).trim(),
      lookingFor: String(lookingFor).trim(),
      phone: String(phone).trim(),
      email: String(email).trim(),
      timestamp: new Date(),
    });

    return NextResponse.json({ success: true, id: docRef.id });
  } catch (error) {
    console.error('Error in start-project API route:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { validateBookCall } from '../../../lib/validation';
import { checkRateLimit, getClientIp, RATE_LIMITS } from '../../../lib/rate-limit';

export async function POST(request) {
  const { allowed, retryAfterSeconds } = checkRateLimit(
    `book-consultation:${getClientIp(request)}`,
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
    const { name, phone, notes, preferredTime } = body || {};

    const { valid, errors } = validateBookCall({ name, phone, notes, preferredTime });
    if (!valid) {
      return NextResponse.json(
        { error: Object.values(errors)[0], errors },
        { status: 400 }
      );
    }

    const docRef = await addDoc(collection(db, 'consultations'), {
      name: String(name).trim(),
      phone: String(phone).trim(),
      notes: typeof notes === 'string' ? notes.trim() : '',
      preferredTime: typeof preferredTime === 'string' ? preferredTime.trim() : '',
      type: 'callback',
      timestamp: new Date(),
    });

    return NextResponse.json({ success: true, id: docRef.id });
  } catch (error) {
    console.error('Error in book-consultation API route:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

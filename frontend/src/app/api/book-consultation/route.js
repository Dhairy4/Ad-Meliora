import { NextResponse } from 'next/server';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { validateBookCall } from '../../../lib/validation';

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, phone, notes } = body || {};

    const { valid, errors } = validateBookCall({ name, phone });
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

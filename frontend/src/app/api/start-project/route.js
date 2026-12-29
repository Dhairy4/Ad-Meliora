import { NextResponse } from 'next/server';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { validateStartProject } from '../../../lib/validation';

export async function POST(request) {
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

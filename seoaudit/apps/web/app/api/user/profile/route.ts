import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { z } from 'zod';
import { getSessionUserId } from '@/lib/auth/sessionUser';
import { NAME_MAX_LENGTH } from '@/lib/auth/defaultName';
import { connectToDatabase } from '@/lib/db/mongo';

export const runtime = 'nodejs';

const profileSchema = z.object({
  name: z.string().trim().min(1).max(NAME_MAX_LENGTH),
});

export type ProfileErrorCode = 'VALIDATION_ERROR' | 'SERVER_ERROR';

/** Cambia el nombre de la cuenta con sesión iniciada. Solo toca la propia cuenta. */
export async function PATCH(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation error', code: 'VALIDATION_ERROR' satisfies ProfileErrorCode, details: parsed.error.errors },
      { status: 400 }
    );
  }

  try {
    const { name } = parsed.data;
    const { db } = await connectToDatabase();
    await db.collection('users').updateOne({ _id: new ObjectId(userId) }, { $set: { name, updatedAt: new Date() } });
    return NextResponse.json({ name });
  } catch (error) {
    console.error('Error updating user profile:', error);
    return NextResponse.json(
      { error: 'Internal server error', code: 'SERVER_ERROR' satisfies ProfileErrorCode },
      { status: 500 }
    );
  }
}

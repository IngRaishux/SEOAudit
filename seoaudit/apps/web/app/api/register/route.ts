import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import clientPromise from '@/lib/db/mongo';
import { hashPassword } from '@/lib/password';
import { PASSWORD_MIN_LENGTH } from '@/lib/auth/validation';
import { defaultNameFromEmail, NAME_MAX_LENGTH } from '@/lib/auth/defaultName';

// El registro no crea organizaciones: zod descarta `organizationName` si un cliente viejo lo envía
const registerSchema = z.object({
  // Opcional para no romper clientes viejos; sin él se deduce del correo
  name: z.string().trim().max(NAME_MAX_LENGTH).optional(),
  email: z.string().email('Invalid email'),
  password: z.string().min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),
});

export const runtime = 'nodejs';

// `code` permite al cliente traducir el error sin depender del texto en inglés de `error`
export type RegisterErrorCode = 'EMAIL_IN_USE' | 'VALIDATION_ERROR' | 'SERVER_ERROR';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const parsed = registerSchema.parse(body);
    const { email, password } = parsed;
    const name = parsed.name || defaultNameFromEmail(email);

    const mongoClient = await clientPromise;
    const db = mongoClient.db(process.env.MONGODB_DB_NAME);
    const usersCollection = db.collection('users');

    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already in use', code: 'EMAIL_IN_USE' satisfies RegisterErrorCode },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const result = await usersCollection.insertOne({
      name,
      email,
      password: hashedPassword,
      emailVerified: null,
      image: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json(
      { id: result.insertedId, email, name },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', code: 'VALIDATION_ERROR' satisfies RegisterErrorCode, details: error.errors },
        { status: 400 }
      );
    }

    console.error('Registration error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Internal server error', code: 'SERVER_ERROR' satisfies RegisterErrorCode, details: errorMessage },
      { status: 500 }
    );
  }
}

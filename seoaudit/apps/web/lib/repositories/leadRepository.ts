import { isDuplicateKey } from '@/lib/db/duplicateKey';
import connectMongoose from '@/lib/db/mongoose';
import { leadKey, leadUpdate, type LeadInput } from '@/lib/free/lead';
import Lead from '@/lib/models/Lead';

const MAX_ATTEMPTS = 5;

/** Crea o actualiza el contacto de un reporte enviado; uno por correo y dominio. */
export async function upsertLead(input: LeadInput, now: Date = new Date()): Promise<void> {
  await connectMongoose();
  for (let attempt = 1; ; attempt++) {
    try {
      // Con el driver nativo: mongoose convertiría las expresiones del pipeline a los tipos del esquema
      await Lead.collection.updateOne(leadKey(input), leadUpdate(input, now), { upsert: true });
      return;
    } catch (error) {
      // Otra petición lo insertó a la vez: al repetir, se actualiza ese documento
      if (!isDuplicateKey(error) || attempt >= MAX_ATTEMPTS) throw error;
    }
  }
}

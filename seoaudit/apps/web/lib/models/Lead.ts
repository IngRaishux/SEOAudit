import mongoose from 'mongoose';
import type { LeadSource } from '@/lib/free/lead';

/** Contacto que dejó su correo en el reporte del análisis gratuito o en el generador de llms.txt. */
export interface ILead {
  /** En minúsculas. */
  email: string;
  /** Host del sitio analizado. */
  domain: string;
  lang: 'es' | 'en';
  /** Último origen del contacto. */
  source: LeadSource;
  marketingConsent: boolean;
  marketingConsentAt?: Date;
  lastReportAt?: Date;
  lastLlmsTxtAt?: Date;
  /** Solo sin consentimiento: Mongo borra el documento al pasar esta fecha (índice TTL). */
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const leadSchema = new mongoose.Schema<ILead>(
  {
    email: { type: String, required: true },
    domain: { type: String, required: true },
    lang: { type: String, enum: ['es', 'en'], required: true },
    source: { type: String, enum: ['free_report', 'free_llms_txt'], required: true },
    marketingConsent: { type: Boolean, required: true },
    marketingConsentAt: Date,
    lastReportAt: Date,
    lastLlmsTxtAt: Date,
    expiresAt: Date,
  },
  { timestamps: true },
);

leadSchema.index({ email: 1, domain: 1 }, { unique: true });
leadSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default (mongoose.models.Lead as mongoose.Model<ILead>) || mongoose.model<ILead>('Lead', leadSchema);

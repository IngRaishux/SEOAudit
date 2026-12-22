/** Error de Mongo por índice único: dos inserciones simultáneas de la misma clave. */
export function isDuplicateKey(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000;
}

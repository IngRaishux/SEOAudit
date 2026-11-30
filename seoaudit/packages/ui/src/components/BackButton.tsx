'use client';

import { useRouter } from 'next/navigation';

export function BackButton() {
  const router = useRouter();

  // Compacto y en el color primario del tema (azul, texto blanco) para que se vea con contraste
  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="btn btn-sm btn-primary gap-1 font-medium shadow-md"
    >
      ← Back
    </button>
  );
}

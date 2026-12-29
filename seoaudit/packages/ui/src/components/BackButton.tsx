'use client';

import { useRouter } from 'next/navigation';

interface BackButtonProps {
  /** Texto visible, ya traducido por la app. */
  label?: string;
}

export function BackButton({ label = '← Back' }: BackButtonProps) {
  const router = useRouter();

  // Compacto y en el color primario del tema (azul, texto blanco) para que se vea con contraste
  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="btn btn-sm btn-primary gap-1 font-medium shadow-md"
    >
      {label}
    </button>
  );
}

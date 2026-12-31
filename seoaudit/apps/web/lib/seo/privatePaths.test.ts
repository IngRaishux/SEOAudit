import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PRIVATE_SEGMENTS } from './privatePaths';

/**
 * Las rutas de primer nivel de `app/` que no son públicas deben estar en PRIVATE_PATHS: de esa lista
 * dependen robots.txt, el idioma por ruta (si no, recibirían español forzado) y los slugs
 * reservados del contenido.
 */
const PUBLIC_SEGMENTS = new Set(['en', 'blog', '[slug]', 'agencias', 'herramientas']);

function uncoveredAppSegments(appDir: string): string[] {
  return readdirSync(appDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    // Archivos de metadatos servidos como carpeta de ruta (llms.txt) y grupos de rutas
    .filter((name) => !name.includes('.') && !name.startsWith('(') && !name.startsWith('_'))
    .filter((name) => !PUBLIC_SEGMENTS.has(name) && !PRIVATE_SEGMENTS.includes(name));
}

describe('rutas de app/ y PRIVATE_PATHS', () => {
  it('toda ruta de primer nivel de la app está cubierta por PRIVATE_PATHS o es pública', () => {
    expect(uncoveredAppSegments(path.resolve(__dirname, '../../app'))).toEqual([]);
  });
});

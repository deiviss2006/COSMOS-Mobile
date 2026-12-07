export type ResourceFailure = 'unknown-id' | 'decode';
export type ResourceDiagnostic = { id: string; cause: ResourceFailure };

const MAX_ENTRIES = 20;
const log: ResourceDiagnostic[] = [];

// Diagnóstico local: solo identificador y clase del fallo. Nunca rutas ni credenciales.
export function reportResourceFailure(id: string, cause: ResourceFailure) {
  log.push({ id, cause });
  if (log.length > MAX_ENTRIES) log.shift();
  console.warn(`[COSMOS recurso] id=${id} causa=${cause}`);
}

export function getResourceDiagnostics(): readonly ResourceDiagnostic[] {
  return log;
}

export function clearResourceDiagnostics() {
  log.length = 0;
}

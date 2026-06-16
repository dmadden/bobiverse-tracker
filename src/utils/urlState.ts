export interface AppUrlState {
  book: number;
  part?: number;
  chapter: number;
  maxBook: number;
  selection: { kind: 'bob' | 'system'; id: string } | null;
}

export function serializeState(state: AppUrlState): string {
  const params = new URLSearchParams();
  params.set('b', String(state.book));
  if (state.part !== undefined) params.set('p', String(state.part));
  params.set('c', String(state.chapter));
  params.set('max', String(state.maxBook));
  if (state.selection !== null) {
    params.set('selKind', state.selection.kind);
    params.set('selId', state.selection.id);
  }
  return params.toString();
}

function parseNumeric(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === '') return undefined;
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
}

export function parseState(hash: string): Partial<AppUrlState> | null {
  try {
    if (!hash.trim()) return null;
    const params = new URLSearchParams(hash);
    const result: Partial<AppUrlState> = {};
    let hasValid = false;

    const book = parseNumeric(params.get('b'));
    if (book !== undefined) { result.book = book; hasValid = true; }

    const part = parseNumeric(params.get('p'));
    if (part !== undefined) result.part = part;

    const chapter = parseNumeric(params.get('c'));
    if (chapter !== undefined) { result.chapter = chapter; hasValid = true; }

    const maxBook = parseNumeric(params.get('max'));
    if (maxBook !== undefined) { result.maxBook = maxBook; hasValid = true; }

    const selKind = params.get('selKind');
    const selId = params.get('selId');
    if (selKind === 'bob' || selKind === 'system') {
      if (selId !== null && selId !== '') {
        result.selection = { kind: selKind, id: selId };
      }
    } else if (!selKind && !selId && hasValid) {
      result.selection = null;
    }

    return hasValid ? result : null;
  } catch {
    return null;
  }
}

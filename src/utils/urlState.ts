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

export function parseState(hash: string): Partial<AppUrlState> | null {
  try {
    if (!hash.trim()) return null;
    const params = new URLSearchParams(hash);
    const result: Partial<AppUrlState> = {};
    let hasValid = false;

    const rawB = params.get('b');
    if (rawB !== null) {
      const book = Number(rawB);
      if (!isNaN(book)) { result.book = book; hasValid = true; }
    }

    const rawP = params.get('p');
    if (rawP !== null) {
      const part = Number(rawP);
      if (!isNaN(part)) result.part = part;
    }

    const rawC = params.get('c');
    if (rawC !== null) {
      const chapter = Number(rawC);
      if (!isNaN(chapter)) { result.chapter = chapter; hasValid = true; }
    }

    const rawMax = params.get('max');
    if (rawMax !== null) {
      const maxBook = Number(rawMax);
      if (!isNaN(maxBook)) { result.maxBook = maxBook; hasValid = true; }
    }

    const selKind = params.get('selKind');
    const selId = params.get('selId');
    if (selKind === 'bob' || selKind === 'system') {
      if (selId && selId.length > 0) {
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

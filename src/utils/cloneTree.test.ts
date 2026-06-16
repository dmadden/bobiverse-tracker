import { describe, expect, it } from 'vitest';
import type { Bob } from '../types';
import { buildCloneTree } from './cloneTree';

const tp = (year: number, book: number, chapter: number) =>
  ({ year, book, chapter } as const);

const makeBob = (id: string, parentId: string | null, year: number): Bob => ({
  id,
  name: id,
  kind: 'bob',
  parentId,
  generation: null,
  firstAppears: tp(year, 1, 1),
});

describe('buildCloneTree', () => {
  it('places a bob with null parentId at the root', () => {
    const bobs = [makeBob('bob', null, 2000)];
    const forest = buildCloneTree(bobs);
    expect(forest).toHaveLength(1);
    expect(forest[0].bob.id).toBe('bob');
    expect(forest[0].children).toHaveLength(0);
  });

  it('nests bill and garfield under bob, riker under bob', () => {
    const bobs = [
      makeBob('bob', null, 2000),
      makeBob('bill', 'bob', 2001),
      makeBob('garfield', 'bill', 2002),
      makeBob('riker', 'bob', 2003),
    ];
    const forest = buildCloneTree(bobs);
    expect(forest).toHaveLength(1);
    const root = forest[0];
    expect(root.bob.id).toBe('bob');
    expect(root.children).toHaveLength(2);
    const billNode = root.children.find((n) => n.bob.id === 'bill');
    const rikerNode = root.children.find((n) => n.bob.id === 'riker');
    expect(billNode).toBeDefined();
    expect(rikerNode).toBeDefined();
    expect(billNode!.children).toHaveLength(1);
    expect(billNode!.children[0].bob.id).toBe('garfield');
  });

  it('promotes entity to root when its parent is absent from the input', () => {
    const bobs = [makeBob('bill', 'bob', 2001)];
    const forest = buildCloneTree(bobs);
    expect(forest).toHaveLength(1);
    expect(forest[0].bob.id).toBe('bill');
  });

  it('sorts children by firstAppears chronologically', () => {
    const bobs = [
      makeBob('bob', null, 2000),
      makeBob('riker', 'bob', 2003),
      makeBob('bill', 'bob', 2001),
    ];
    const forest = buildCloneTree(bobs);
    const childIds = forest[0].children.map((n) => n.bob.id);
    expect(childIds).toEqual(['bill', 'riker']);
  });

  it('handles multiple roots', () => {
    const bobs = [makeBob('bob', null, 2000), makeBob('homo', null, 2001)];
    const forest = buildCloneTree(bobs);
    expect(forest).toHaveLength(2);
  });

  const countNodes = (nodes: ReturnType<typeof buildCloneTree>): number =>
    nodes.reduce((acc, n) => acc + 1 + countNodes(n.children), 0);

  it('produces an empty forest for a pure cycle with no entry point', () => {
    const cyclical: Bob[] = [makeBob('a', 'b', 2000), makeBob('b', 'a', 2001)];
    expect(() => buildCloneTree(cyclical)).not.toThrow();
    const forest = buildCloneTree(cyclical);
    expect(forest).toHaveLength(0);
  });

  it('terminates and dedups a self-referential node', () => {
    const bobs: Bob[] = [makeBob('a', 'a', 2000)];
    expect(() => buildCloneTree(bobs)).not.toThrow();
    const forest = buildCloneTree(bobs);
    expect(forest).toHaveLength(0);
    expect(countNodes(forest)).toBe(0);
  });

  it('drops an unreachable cycle while still resolving a real root', () => {
    const root = makeBob('root', null, 2000);
    const a = makeBob('a', 'b', 2001);
    const b = makeBob('b', 'a', 2002);

    expect(() => buildCloneTree([root, a, b])).not.toThrow();
    const forest = buildCloneTree([root, a, b]);

    expect(forest).toHaveLength(1);
    expect(forest[0].bob.id).toBe('root');
    expect(forest[0].children).toHaveLength(0);
    expect(countNodes(forest)).toBe(1);
  });
});

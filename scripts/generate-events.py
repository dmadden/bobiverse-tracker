#!/usr/bin/env python3
"""Regenerate src/data/timelineEvents.ts from the fandom wiki Timeline page.

Usage:
  curl -sL -A "Mozilla/5.0" -o /tmp/bobiverse-timeline.html https://bobiverse.fandom.com/wiki/Timeline
  python3 scripts/generate-events.py /tmp/bobiverse-timeline.html src/data/timelineEvents.ts

Passing the output path writes atomically (a crash leaves the existing file
intact). Omitting it prints to stdout (use shell redirection at your own risk —
a mid-run crash truncates the target).

To add a book: curate its CHAPTER_BOBS and CHAPTER_TYPES entries below (and
any new locations in LOCATION_IDS). Chapters without a type default to
'stationed'.
"""
import html
import os
import re
import sys
import tempfile

MONTHS = {'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'}
SEASONS = {'Spring': 'Apr', 'Summer': 'Jul', 'Fall': 'Oct', 'Autumn': 'Oct', 'Winter': 'Jan'}

LOCATION_IDS = {
    'Earth, Sol': 'sol',
    'Sol': 'sol',
    'Epsilon Eridani': 'epsilon-eridani',
    'En Route to Epsilon Eridani': None,
    'Omicron² Eridani': 'omicron2-eridani',
    'Delta Eridani': 'delta-eridani',
    'Alpha Centauri': 'alpha-centauri',
    'Epsilon Indi': 'epsilon-indi',
    '82 Eridani': '82-eridani',
    'Beta Hydri': 'beta-hydri',
    'Eta Cassiopeiae': 'eta-cassiopeiae',
    'Zeta Tucanae': 'zeta-tucanae',
    'Gliese 54': 'gliese-54',
    'Gliese 877': 'gliese-877',
    'Gamma Pavonis': 'gamma-pavonis',
    'Delta Pavonis': 'delta-pavonis',
    'HIP 14101': 'hip-14101',
    'HIP 84051': 'hip-84051',
    'On Route to Gliese 54': None,
    'Interstellar Space': None,
    'BobNet': None,
    'Approaching Gliese 877': None,
    'Kuiper belt, Delta Pavonis': 'delta-pavonis',
    # Book 4
    'Eden, Delta Eridani': 'delta-eridani',
    'Outskirts, Eta Leporis': 'eta-leporis',
    "Heaven's River": 'eta-leporis',
    'Quin': 'eta-leporis',
    "Quin, Heaven's River": 'eta-leporis',
    'New Pav, HIP 84051': 'hip-84051',
    'Newholme Colony, Gamma Pavonis': 'gamma-pavonis',
    'Poseidon, Eta Cassiopeiae': 'eta-cassiopeiae',
    'Big Top, Epsilon Indi / Poseidon, Eta Cassiopeiae': 'epsilon-indi',
    'Trantor City, Big Top': 'epsilon-indi',
    'Virt': None,
    'UFS Council Session, Virt': None,
    'Virt, Vulcan Post-Life Arcology': None,
    'Bellerophon': None,
    # Book 5
    'Trantor': 'epsilon-indi',
    'Virt / Ragnarök, Epsilon Eridani': 'epsilon-eridani',
    'Ragnarök, Epsilon Eridani': 'epsilon-eridani',
    'Sol System': 'sol',
    'Vulcan': 'omicron2-eridani',
    'On Route to Omicron² Eridani': None,
    'En route to 82 Eridani': None,
    'Jabberwocky': 'jabberwocky',
    'Centaurvania': 'centaurvania',
    'Heading to Centaurvania': None,
    'Alien System': None,
    'Wormhole Network': None,
    'Hub Zero and Roanoke': None,
    'Roanoke': None,
    'Sagittarius A*': None,
    'Skippyland': None,
    'Bobiverse': None,
    'Planet BSC-142-C': None,
    'Somewhere above the galactic plane': None,
    'Somewhere to galactic north': None,
}

# Per-book, per-chapter curation: who is involved and what kind of event it
# is. The wiki's Bob column only names the POV Bob; descriptions involve more.
CHAPTER_BOBS = {
    1: {
        1: ['bob'], 2: ['bob'], 3: ['bob'], 4: ['bob'], 5: ['bob'], 6: ['bob'],
        7: ['bob'], 8: ['bob'], 9: ['bob'], 10: ['bob'], 11: ['bob'], 12: ['bob'],
        13: ['bob'], 14: ['bob'], 15: ['bob'], 16: ['bob'],
        17: ['bob', 'riker', 'bill', 'milo', 'mario'],
        18: ['bill', 'riker'],
        19: ['milo'],
        20: ['bill', 'garfield', 'riker', 'homer'],
        21: ['riker', 'homer'],
        22: ['bill', 'calvin', 'goku', 'linus'],
        23: ['milo'],
        24: ['riker', 'homer'],
        25: ['bill', 'garfield'],
        26: ['riker', 'homer'],
        27: ['bob'],
        28: ['calvin', 'goku'],
        29: ['riker', 'homer'],
        30: ['bob', 'marvin', 'luke', 'bender'],
        31: ['riker', 'charles', 'arthur'],
        32: ['bill', 'garfield'],
        33: ['riker'],
        34: ['homer'],
        35: ['bob'],
        36: ['riker', 'homer'],
        37: ['bob', 'marvin', 'luke', 'bender'],
        38: ['riker'],
        39: ['bob', 'marvin', 'luke', 'bender'],
        40: ['linus', 'henry'],
        41: ['riker', 'homer'],
        42: ['bill', 'garfield'],
        43: ['riker', 'homer', 'charles', 'arthur'],
        44: ['bob'],
        45: ['bill', 'bart'],
        46: ['milo'],
        47: ['riker', 'homer', 'arthur'],
        48: ['bob'],
        49: ['riker', 'homer'],
        50: ['bob'],
        51: ['bill'],
        52: ['riker', 'homer'],
        53: ['bob'],
        54: ['riker', 'homer', 'charles', 'ralph'],
        55: ['bob', 'marvin'],
        56: ['bill', 'garfield'],
        57: ['mario'],
        58: ['riker', 'charles', 'bert', 'ernie', 'howard'],
        59: ['bill'],
        60: ['khan', 'hannibal', 'tom', 'barney', 'fred', 'kyle-jackson', 'ned-hector', 'elmer'],
        61: ['howard', 'bert', 'ernie'],
    },
    2: {
        1: ['bob', 'marvin'],
        2: ['howard'],
        3: ['bob'],
        4: ['mulder', 'skinner', 'jonny'],
        5: ['howard', 'bert', 'ernie'],
        6: ['mulder'],
        7: ['riker', 'charles', 'sam'],
        8: ['howard', 'sam'],
        9: ['bob', 'marvin'],
        10: ['mario'],
        11: ['bob', 'marvin'],
        12: ['bill', 'garfield', 'bob'],
        13: ['mario', 'bashful', 'dopey', 'sleepy', 'hungry'],
        14: ['riker', 'homer'],
        15: ['mario'],
        16: ['howard', 'bill', 'bob'],
        17: ['bob', 'marvin'],
        18: ['riker'],
        19: ['bob', 'marvin'],
        20: ['howard'],
        21: ['riker', 'charles', 'homer'],
        22: ['bob', 'marvin'],
        23: ['riker', 'homer'],
        24: ['bob', 'marvin', 'pete', 'victor'],
        25: ['howard'],
        26: ['riker', 'homer'],
        27: ['bob', 'luke'],
        28: ['riker', 'charles', 'homer'],
        29: ['howard'],
        30: ['bashful'],
        31: ['howard'],
        32: ['bill', 'linus', 'henry'],
        33: ['bob'],
        34: ['bill', 'henry', 'loki'],
        35: ['howard'],
        36: ['bill', 'garfield'],
        37: ['riker', 'charles', 'homer'],
        38: ['hal'],
        39: ['bill'],
        40: ['riker'],
        41: ['bob'],
        42: ['howard'],
        43: ['riker'],
        44: ['bill', 'garfield'],
        45: ['howard', 'riker'],
        46: ['rudy', 'edwin'],
        47: ['bob'],
        48: ['howard'],
        49: ['mulder', 'marcus', 'monty'],
        50: ['loki', 'elmer', 'jeffery', 'milton', 'zeke', 'verne', 'surly', 'hank'],
        51: ['howard', 'dexter'],
        52: ['bill'],
        53: ['hal'],
        54: ['hal'],
        55: ['bill', 'mario'],
        56: ['bob'],
        57: ['bill'],
        58: ['howard', 'dexter'],
        59: ['bill', 'claude', 'jacques'],
        60: ['claude'],
        61: ['oliver'],
        62: ['mulder', 'marcus', 'monty'],
        63: ['jacques'],
        64: ['bill'],
        65: ['bob'],
        66: ['bill'],
        67: ['howard', 'dexter'],
        68: ['jacques'],
        69: ['howard'],
        70: ['howard'],
        71: ['bob'],
        72: ['bill'],
        73: ['phineas', 'ferb'],
        74: ['bill'],
        75: ['howard'],
        76: ['bob'],
        77: ['bill'],
    },
    3: {
        1: ['bob'],
        2: ['howard'],
        3: ['marcus'],
        4: ['howard'],
        5: ['bob'],
        6: ['bill', 'garfield', 'icarus', 'daedalus'],
        7: ['howard'],
        8: ['marcus'],
        9: ['howard'],
        10: ['bob'],
        11: ['bill', 'mario'],
        12: ['riker', 'howard'],
        13: ['marcus'],
        14: ['howard'],
        15: ['riker', 'charles'],
        16: ['marcus'],
        17: ['icarus', 'daedalus'],
        18: ['mack', 'isaac', 'jack', 'owen'],
        19: ['marcus'],
        20: ['howard'],
        21: ['bill', 'mack'],
        22: ['herschel', 'neil'],
        23: ['howard'],
        24: ['herschel', 'neil'],
        25: ['bill'],
        26: ['marcus'],
        27: ['herschel', 'neil', 'bill'],
        28: ['bob'],
        29: ['howard'],
        30: ['bill', 'mack'],
        31: ['marcus'],
        32: ['bill', 'garfield'],
        33: ['herschel', 'neil', 'bill'],
        34: ['bob'],
        35: ['marcus'],
        36: ['riker'],
        37: ['howard', 'bill'],
        38: ['herschel', 'neil'],
        39: ['marcus'],
        40: ['bob'],
        41: ['howard', 'bridget'],
        42: ['bill', 'mack'],
        43: ['icarus', 'daedalus'],
        44: ['howard', 'bridget'],
        45: ['jacques', 'phineas', 'ferb'],
        46: ['howard', 'bridget'],
        47: ['riker', 'bill', 'mario'],
        48: ['jacques', 'phineas', 'ferb'],
        49: ['riker', 'mario'],
        50: ['bob'],
        51: ['bill'],
        52: ['riker', 'charles'],
        53: ['bill', 'claude'],
        54: ['riker'],
        55: ['bill'],
        56: ['howard', 'bridget'],
        57: ['riker'],
        58: ['herschel', 'neil'],
        59: ['howard', 'bridget'],
        60: ['riker', 'bill'],
        61: ['bob'],
        62: ['howard', 'bridget'],
        63: ['herschel', 'neil'],
        64: ['riker'],
        65: ['herschel', 'neil'],
        66: ['bill', 'hannibal'],
        67: ['herschel', 'neil'],
        68: ['riker'],
        69: ['bob'],
        70: ['icarus', 'daedalus'],
        71: ['herschel', 'neil', 'bill', 'riker'],
        72: ['bob'],
        73: ['bill'],
        74: ['jacques'],
        75: ['herschel', 'neil'],
        76: ['bob'],
    },
    '4-1': {
        1: ['jacques', 'ferb'],
        2: ['bob'],
        3: ['bob', 'jeremy'],
        4: ['herschel', 'neil'],
        5: ['bob'],
        6: ['bob', 'bill', 'riker', 'garfield'],
        7: ['riker', 'conan'],
        8: ['bob', 'riker', 'bill', 'garfield'],
        9: ['bob', 'bill', 'riker', 'garfield', 'gandalf', 'hugh', 'locutus'],
        10: ['herschel', 'neil'],
        11: ['bob', 'gandalf'],
        12: ['bob', 'bill', 'garfield', 'bridget', 'riker'],
        13: ['howard', 'bridget', 'marcus'],
        14: ['bob', 'bill', 'riker', 'garfield', 'bridget', 'gandalf', 'hugh', 'locutus'],
        15: ['bob', 'bridget'],
        16: ['riker', 'howard', 'bridget'],
        17: ['bob', 'bill', 'garfield', 'bridget'],
        18: ['riker', 'howard'],
        19: ['bob', 'bill', 'garfield', 'bridget'],
        20: ['marcus'],
        21: ['bob', 'bill', 'garfield', 'bridget'],
        22: ['bob', 'bill', 'garfield', 'bridget'],
        23: ['bill', 'gandalf'],
        24: ['bob', 'hugh', 'riker'],
        25: ['bob', 'bill', 'garfield', 'bridget'],
        26: ['bill', 'garfield'],
        27: ['bob', 'bill', 'garfield', 'bridget'],
        28: ['riker', 'howard'],
        29: ['bob', 'hugh'],
        30: ['bill', 'garfield', 'hugh'],
        31: ['bob', 'bill', 'garfield', 'hugh', 'bridget'],
        32: ['bob'],
        33: ['bill'],
        34: ['bob', 'bender'],
    },
    '4-2': {
        1: ['bob', 'bender'],
        2: ['riker'],
        3: ['bob'],
        4: ['bill', 'garfield', 'riker'],
        5: ['bob', 'hugh'],
        6: ['bill'],
        7: ['claude'],
        8: ['bob', 'hugh'],
        9: ['riker', 'howard'],
        10: ['bob'],
        11: ['riker'],
        12: ['bob', 'bender'],
        13: ['herschel', 'neil', 'riker'],
        14: ['bob', 'bill', 'bender'],
        15: ['howard', 'bridget'],
        16: ['bob', 'bender'],
        17: ['bill', 'gandalf', 'kevin'],
        18: ['bob'],
        19: ['howard', 'bridget'],
        20: ['bob', 'bender'],
        21: ['bill', 'charles'],
        22: ['bob', 'bender'],
        23: ['bob', 'hugh'],
        24: ['bill', 'lenny'],
        25: ['bob', 'hugh'],
        26: ['bill'],
        27: ['bob', 'hugh'],
        28: ['bill'],
        29: ['bob', 'hugh', 'bender'],
        30: ['bob', 'bender', 'hugh', 'bridget'],
        31: ['bill'],
        32: ['bob', 'bill', 'hugh'],
        33: ['bob'],
    },
    5: {
        1: ['icarus', 'daedalus'],
        2: ['bill', 'hugh', 'garfield'],
        3: ['icarus', 'daedalus'],
        4: ['bob'],
        5: ['icarus', 'daedalus'],
        6: ['bill', 'hugh'],
        7: ['herschel', 'neil'],
        8: ['icarus', 'daedalus'],
        9: ['bill', 'hugh'],
        10: ['herschel', 'neil'],
        11: ['bill', 'garfield'],
        12: ['icarus', 'daedalus'],
        13: ['bill', 'hugh'],
        14: ['icarus', 'daedalus'],
        15: ['bill', 'hugh'],
        16: ['bob', 'theresa'],
        17: ['bill', 'riker', 'garfield', 'bob', 'hugh'],
        18: ['icarus', 'daedalus'],
        19: ['bill'],
        20: ['riker'],
        21: ['bill', 'hugh'],
        22: ['bob', 'theresa', 'riker'],
        23: ['howard', 'bridget'],
        24: ['icarus', 'daedalus'],
        25: ['bob', 'theresa'],
        26: ['howard', 'bridget', 'xavier'],
        27: ['bill', 'hugh', 'garfield'],
        28: ['icarus', 'daedalus'],
        29: ['howard', 'bridget'],
        30: ['bob', 'theresa'],
        31: ['howard', 'bridget'],
        32: ['ferb', 'george'],
        33: ['howard'],
        34: ['bill', 'garfield', 'hugh', 'riker'],
        35: ['riker'],
        36: ['howard', 'bridget', 'gandalf'],
        37: ['icarus', 'daedalus'],
        38: ['bill', 'ned-hector'],
        39: ['bob', 'theresa'],
        40: ['howard', 'bridget'],
        41: ['bill', 'charles'],
        42: ['howard', 'bridget'],
        43: ['icarus', 'daedalus', 'gunther'],
        44: ['howard', 'bridget'],
        45: ['howard'],
        46: ['bob'],
        47: ['howard', 'bridget'],
        48: ['icarus', 'daedalus', 'gunther'],
        49: ['bob'],
        50: ['howard', 'bridget'],
        51: ['bill', 'charles'],
        52: ['icarus', 'daedalus'],
        53: ['howard', 'bridget'],
        54: ['icarus', 'daedalus'],
        55: ['howard', 'bridget'],
        56: ['icarus', 'daedalus'],
        57: ['howard', 'bridget'],
        58: ['bill', 'garfield'],
        59: ['howard', 'bridget'],
        60: ['icarus', 'daedalus'],
        61: ['bill', 'hugh', 'mud'],
        62: ['howard', 'bridget'],
        63: ['bill', 'hugh'],
        64: ['ferb', 'george'],
        65: ['icarus', 'daedalus'],
        66: ['herschel', 'neil', 'riker'],
        67: ['bill', 'hugh', 'mud'],
        68: ['icarus', 'daedalus'],
        69: ['herschel', 'neil', 'riker'],
        70: ['bill', 'icarus', 'daedalus'],
        71: ['bill'],
        72: ['bob'],
    },
}

CHAPTER_TYPES = {
    1: {
        8: 'battle', 10: 'battle', 12: 'departure', 13: 'in-flight', 14: 'arrival',
        15: 'battle', 16: 'discovery', 17: 'clone', 19: 'arrival', 20: 'departure',
        21: 'arrival', 22: 'clone', 23: 'departure', 24: 'battle', 25: 'discovery',
        27: 'arrival', 28: 'arrival', 30: 'clone', 31: 'clone', 35: 'battle',
        37: 'battle', 39: 'departure', 40: 'arrival', 44: 'discovery', 46: 'battle',
        47: 'battle', 50: 'battle', 53: 'battle', 57: 'arrival', 58: 'clone',
        60: 'battle', 61: 'arrival',
    },
    2: {
        4: 'clone', 8: 'arrival', 9: 'discovery', 10: 'arrival', 13: 'clone',
        14: 'battle', 17: 'battle', 18: 'battle', 19: 'battle', 20: 'discovery',
        21: 'battle', 22: 'departure', 23: 'battle', 24: 'clone', 26: 'discovery',
        27: 'arrival', 28: 'battle', 29: 'battle', 30: 'battle', 32: 'arrival',
        36: 'discovery', 37: 'battle', 38: 'battle', 40: 'discovery', 43: 'battle',
        46: 'arrival', 49: 'arrival', 50: 'battle', 51: 'departure', 53: 'discovery',
        54: 'in-flight', 55: 'discovery', 58: 'in-flight', 59: 'departure',
        60: 'arrival', 61: 'clone', 62: 'departure', 63: 'discovery', 66: 'departure',
        67: 'arrival', 68: 'discovery', 72: 'battle', 74: 'battle', 77: 'departure',
    },
    3: {
        6: 'clone', 11: 'discovery', 13: 'discovery', 17: 'in-flight', 18: 'arrival',
        19: 'battle', 20: 'discovery', 21: 'battle', 22: 'discovery', 24: 'discovery',
        25: 'battle', 26: 'battle', 27: 'discovery', 30: 'battle', 31: 'battle',
        32: 'discovery', 34: 'battle', 38: 'in-flight', 41: 'clone', 43: 'in-flight',
        45: 'arrival', 48: 'arrival', 55: 'discovery', 56: 'discovery',
        57: 'discovery', 58: 'arrival', 60: 'battle', 63: 'battle', 64: 'battle',
        65: 'battle', 66: 'battle', 67: 'battle', 68: 'battle', 69: 'departure',
        70: 'battle', 71: 'battle', 72: 'departure', 75: 'departure', 76: 'departure',
    },
    '4-1': {
        2: 'departure', 3: 'arrival', 5: 'discovery', 6: 'discovery', 8: 'discovery',
        12: 'discovery', 15: 'discovery', 17: 'arrival', 21: 'battle', 25: 'battle',
        26: 'battle', 29: 'battle', 32: 'battle', 33: 'battle', 34: 'discovery',
    },
    '4-2': {
        1: 'battle', 5: 'arrival', 7: 'battle', 12: 'discovery', 14: 'battle',
        20: 'battle', 22: 'battle', 27: 'battle', 29: 'discovery', 30: 'discovery',
    },
    5: {
        1: 'in-flight', 3: 'discovery', 5: 'discovery', 8: 'discovery', 12: 'discovery',
        14: 'discovery', 16: 'clone', 18: 'discovery', 20: 'discovery', 24: 'discovery',
        28: 'battle', 32: 'discovery', 35: 'in-flight', 37: 'discovery', 40: 'arrival',
        43: 'discovery', 44: 'battle', 47: 'discovery', 48: 'arrival', 52: 'discovery',
        54: 'discovery', 56: 'discovery', 57: 'battle', 58: 'discovery', 59: 'battle',
        60: 'discovery', 61: 'battle', 63: 'battle', 64: 'discovery', 65: 'discovery',
        68: 'discovery', 69: 'departure', 70: 'discovery', 72: 'in-flight',
    },
}

EDITOR_NOTE = re.compile(r'\s*\([^)]*continuity[^)]*\)')


def parse_rows(path):
    src = open(path, encoding='utf-8').read()
    table = re.findall(r'<table.*?</table>', src, re.S)[0]
    rows = re.findall(r'<tr.*?</tr>', table, re.S)
    out, last_year = [], ''
    for r in rows[1:]:
        cells = re.findall(r'<t[hd][^>]*>(.*?)</t[hd]>', r, re.S)
        clean = [re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', c))).strip() for c in cells]
        if len(clean) == 7:
            last_year = clean[0]
        elif len(clean) == 6:
            clean = [last_year] + clean
        else:
            continue
        out.append(clean)
    return out


def norm_month(raw):
    word = raw.split()[0] if raw else ''
    if word in MONTHS:
        return word
    return SEASONS.get(word)


BOOK_ORDER = ['1', '2', '3', '4-1', '4-2', '5']


def main():
    rows = parse_rows(sys.argv[1])
    print("import type { TimelineEvent } from '../types';")
    print()
    print('// GENERATED by scripts/generate-events.py from')
    print('// https://bobiverse.fandom.com/wiki/Timeline — edit the script, not this file.')
    print('// Chapters are NOT chronological; the timeline orders by in-universe date.')
    print('export const timelineEvents: TimelineEvent[] = [')
    for book_key in BOOK_ORDER:
        book = int(book_key.split('-')[0])
        part = int(book_key.split('-')[1]) if '-' in book_key else None
        curation_key = book_key if book_key in CHAPTER_BOBS else book
        book_rows = [r for r in rows if r[3] == book_key]
        for year, month, location, _book, chapter, _bob, desc in book_rows:
            ch = int(chapter)
            m = norm_month(month)
            if location in LOCATION_IDS:
                loc = LOCATION_IDS[location]
            elif location.endswith(", Heaven's River"):
                loc = 'eta-leporis'
            else:
                raise KeyError(f'unmapped location: {location}')
            desc = EDITOR_NOTE.sub('', desc).strip()
            desc = (
                desc.replace('\\', '\\\\')
                .replace("'", "\\'")
                .replace('\n', ' ')
                .replace('\r', ' ')
            )
            bobs = CHAPTER_BOBS[curation_key][ch]
            etype = CHAPTER_TYPES[curation_key].get(ch, 'stationed')
            part_id = f'p{part}' if part else ''
            print('  {')
            print(f"    id: 'event-b{book}{part_id}c{ch:02d}',")
            print(f'    year: {year},')
            if m:
                print(f"    month: '{m}',")
            print(f'    book: {book},')
            if part:
                print(f'    part: {part},')
            print(f'    chapter: {ch},')
            print(f"    bobIds: [{', '.join(repr(b).replace(chr(34), chr(39)) for b in bobs)}],")
            print(f"    type: '{etype}',")
            print(f"    locationId: {'null' if loc is None else repr(loc)},".replace('"', "'"))
            print(f"    description: '{desc}',")
            print('  },')
    print('];')


def run():
    # Optional second arg is the output path. When given, write atomically
    # (temp file + os.replace) so a mid-run crash can't truncate the target.
    out_path = sys.argv[2] if len(sys.argv) > 2 else None
    if out_path is None:
        main()
        return
    out_dir = os.path.dirname(out_path) or '.'
    fd, tmp_path = tempfile.mkstemp(suffix='.ts', dir=out_dir)
    try:
        with os.fdopen(fd, 'w') as tmp:
            original = sys.stdout
            sys.stdout = tmp
            try:
                main()
            finally:
                sys.stdout = original
        os.replace(tmp_path, out_path)
    except BaseException:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)
        raise


if __name__ == '__main__':
    run()

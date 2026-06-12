#!/usr/bin/env python3
"""Regenerate src/data/timelineEvents.ts from the fandom wiki Timeline page.

Usage:
  curl -sL -A "Mozilla/5.0" -o /tmp/bobiverse-timeline.html https://bobiverse.fandom.com/wiki/Timeline
  python3 scripts/generate-events.py /tmp/bobiverse-timeline.html > src/data/timelineEvents.ts

To add a book: curate its CHAPTER_BOBS and CHAPTER_TYPES entries below (and
any new locations in LOCATION_IDS). Chapters without a type default to
'stationed'.
"""
import html
import re
import sys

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


def main():
    rows = parse_rows(sys.argv[1])
    print("import type { TimelineEvent } from '../types';")
    print()
    print('// GENERATED by scripts/generate-events.py from')
    print('// https://bobiverse.fandom.com/wiki/Timeline — edit the script, not this file.')
    print('// Chapters are NOT chronological; the timeline orders by in-universe date.')
    print('export const timelineEvents: TimelineEvent[] = [')
    for book in sorted(CHAPTER_BOBS):
        book_rows = [r for r in rows if r[3].split('-')[0] == str(book)]
        for year, month, location, _book, chapter, _bob, desc in book_rows:
            ch = int(chapter)
            m = norm_month(month)
            loc = LOCATION_IDS[location]
            desc = EDITOR_NOTE.sub('', desc).replace("'", "\\'").strip()
            bobs = CHAPTER_BOBS[book][ch]
            etype = CHAPTER_TYPES[book].get(ch, 'stationed')
            print('  {')
            print(f"    id: 'event-b{book}c{ch:02d}',")
            print(f'    year: {year},')
            if m:
                print(f"    month: '{m}',")
            print(f'    book: {book},')
            print(f'    chapter: {ch},')
            print(f"    bobIds: [{', '.join(repr(b).replace(chr(34), chr(39)) for b in bobs)}],")
            print(f"    type: '{etype}',")
            print(f"    locationId: {'null' if loc is None else repr(loc)},".replace('"', "'"))
            print(f"    description: '{desc}',")
            print('  },')
    print('];')


if __name__ == '__main__':
    main()

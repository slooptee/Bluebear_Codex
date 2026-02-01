/**
 * Bible book metadata and OSIS-style abbreviations
 * Standard 3-letter codes for 66 canonical books
 */

export interface BookInfo {
    /** OSIS-style 3-letter abbreviation */
    abbrev: string;
    /** Full book name */
    name: string;
    /** Testament: 'OT' or 'NT' */
    testament: 'OT' | 'NT';
    /** Order in the Bible (1-66) */
    order: number;
    /** Number of chapters */
    chapters: number;
}

export const BOOKS: BookInfo[] = [
    // Old Testament
    { abbrev: 'GEN', name: 'Genesis', testament: 'OT', order: 1, chapters: 50 },
    { abbrev: 'EXO', name: 'Exodus', testament: 'OT', order: 2, chapters: 40 },
    { abbrev: 'LEV', name: 'Leviticus', testament: 'OT', order: 3, chapters: 27 },
    { abbrev: 'NUM', name: 'Numbers', testament: 'OT', order: 4, chapters: 36 },
    { abbrev: 'DEU', name: 'Deuteronomy', testament: 'OT', order: 5, chapters: 34 },
    { abbrev: 'JOS', name: 'Joshua', testament: 'OT', order: 6, chapters: 24 },
    { abbrev: 'JDG', name: 'Judges', testament: 'OT', order: 7, chapters: 21 },
    { abbrev: 'RUT', name: 'Ruth', testament: 'OT', order: 8, chapters: 4 },
    { abbrev: '1SA', name: '1 Samuel', testament: 'OT', order: 9, chapters: 31 },
    { abbrev: '2SA', name: '2 Samuel', testament: 'OT', order: 10, chapters: 24 },
    { abbrev: '1KI', name: '1 Kings', testament: 'OT', order: 11, chapters: 22 },
    { abbrev: '2KI', name: '2 Kings', testament: 'OT', order: 12, chapters: 25 },
    { abbrev: '1CH', name: '1 Chronicles', testament: 'OT', order: 13, chapters: 29 },
    { abbrev: '2CH', name: '2 Chronicles', testament: 'OT', order: 14, chapters: 36 },
    { abbrev: 'EZR', name: 'Ezra', testament: 'OT', order: 15, chapters: 10 },
    { abbrev: 'NEH', name: 'Nehemiah', testament: 'OT', order: 16, chapters: 13 },
    { abbrev: 'EST', name: 'Esther', testament: 'OT', order: 17, chapters: 10 },
    { abbrev: 'JOB', name: 'Job', testament: 'OT', order: 18, chapters: 42 },
    { abbrev: 'PSA', name: 'Psalms', testament: 'OT', order: 19, chapters: 150 },
    { abbrev: 'PRO', name: 'Proverbs', testament: 'OT', order: 20, chapters: 31 },
    { abbrev: 'ECC', name: 'Ecclesiastes', testament: 'OT', order: 21, chapters: 12 },
    { abbrev: 'SNG', name: 'Song of Solomon', testament: 'OT', order: 22, chapters: 8 },
    { abbrev: 'ISA', name: 'Isaiah', testament: 'OT', order: 23, chapters: 66 },
    { abbrev: 'JER', name: 'Jeremiah', testament: 'OT', order: 24, chapters: 52 },
    { abbrev: 'LAM', name: 'Lamentations', testament: 'OT', order: 25, chapters: 5 },
    { abbrev: 'EZK', name: 'Ezekiel', testament: 'OT', order: 26, chapters: 48 },
    { abbrev: 'DAN', name: 'Daniel', testament: 'OT', order: 27, chapters: 12 },
    { abbrev: 'HOS', name: 'Hosea', testament: 'OT', order: 28, chapters: 14 },
    { abbrev: 'JOL', name: 'Joel', testament: 'OT', order: 29, chapters: 3 },
    { abbrev: 'AMO', name: 'Amos', testament: 'OT', order: 30, chapters: 9 },
    { abbrev: 'OBA', name: 'Obadiah', testament: 'OT', order: 31, chapters: 1 },
    { abbrev: 'JON', name: 'Jonah', testament: 'OT', order: 32, chapters: 4 },
    { abbrev: 'MIC', name: 'Micah', testament: 'OT', order: 33, chapters: 7 },
    { abbrev: 'NAM', name: 'Nahum', testament: 'OT', order: 34, chapters: 3 },
    { abbrev: 'HAB', name: 'Habakkuk', testament: 'OT', order: 35, chapters: 3 },
    { abbrev: 'ZEP', name: 'Zephaniah', testament: 'OT', order: 36, chapters: 3 },
    { abbrev: 'HAG', name: 'Haggai', testament: 'OT', order: 37, chapters: 2 },
    { abbrev: 'ZEC', name: 'Zechariah', testament: 'OT', order: 38, chapters: 14 },
    { abbrev: 'MAL', name: 'Malachi', testament: 'OT', order: 39, chapters: 4 },
    // New Testament
    { abbrev: 'MAT', name: 'Matthew', testament: 'NT', order: 40, chapters: 28 },
    { abbrev: 'MRK', name: 'Mark', testament: 'NT', order: 41, chapters: 16 },
    { abbrev: 'LUK', name: 'Luke', testament: 'NT', order: 42, chapters: 24 },
    { abbrev: 'JHN', name: 'John', testament: 'NT', order: 43, chapters: 21 },
    { abbrev: 'ACT', name: 'Acts', testament: 'NT', order: 44, chapters: 28 },
    { abbrev: 'ROM', name: 'Romans', testament: 'NT', order: 45, chapters: 16 },
    { abbrev: '1CO', name: '1 Corinthians', testament: 'NT', order: 46, chapters: 16 },
    { abbrev: '2CO', name: '2 Corinthians', testament: 'NT', order: 47, chapters: 13 },
    { abbrev: 'GAL', name: 'Galatians', testament: 'NT', order: 48, chapters: 6 },
    { abbrev: 'EPH', name: 'Ephesians', testament: 'NT', order: 49, chapters: 6 },
    { abbrev: 'PHP', name: 'Philippians', testament: 'NT', order: 50, chapters: 4 },
    { abbrev: 'COL', name: 'Colossians', testament: 'NT', order: 51, chapters: 4 },
    { abbrev: '1TH', name: '1 Thessalonians', testament: 'NT', order: 52, chapters: 5 },
    { abbrev: '2TH', name: '2 Thessalonians', testament: 'NT', order: 53, chapters: 3 },
    { abbrev: '1TI', name: '1 Timothy', testament: 'NT', order: 54, chapters: 6 },
    { abbrev: '2TI', name: '2 Timothy', testament: 'NT', order: 55, chapters: 4 },
    { abbrev: 'TIT', name: 'Titus', testament: 'NT', order: 56, chapters: 3 },
    { abbrev: 'PHM', name: 'Philemon', testament: 'NT', order: 57, chapters: 1 },
    { abbrev: 'HEB', name: 'Hebrews', testament: 'NT', order: 58, chapters: 13 },
    { abbrev: 'JAS', name: 'James', testament: 'NT', order: 59, chapters: 5 },
    { abbrev: '1PE', name: '1 Peter', testament: 'NT', order: 60, chapters: 5 },
    { abbrev: '2PE', name: '2 Peter', testament: 'NT', order: 61, chapters: 3 },
    { abbrev: '1JN', name: '1 John', testament: 'NT', order: 62, chapters: 5 },
    { abbrev: '2JN', name: '2 John', testament: 'NT', order: 63, chapters: 1 },
    { abbrev: '3JN', name: '3 John', testament: 'NT', order: 64, chapters: 1 },
    { abbrev: 'JUD', name: 'Jude', testament: 'NT', order: 65, chapters: 1 },
    { abbrev: 'REV', name: 'Revelation', testament: 'NT', order: 66, chapters: 22 },
];

/** Map of abbreviation to book info */
export const BOOK_BY_ABBREV: Record<string, BookInfo> = Object.fromEntries(
    BOOKS.map((book) => [book.abbrev, book])
);

/** Map of lowercase full name to book info */
export const BOOK_BY_NAME: Record<string, BookInfo> = Object.fromEntries(
    BOOKS.map((book) => [book.name.toLowerCase(), book])
);

/** Get all Old Testament books */
export const getOTBooks = (): BookInfo[] => BOOKS.filter((b) => b.testament === 'OT');

/** Get all New Testament books */
export const getNTBooks = (): BookInfo[] => BOOKS.filter((b) => b.testament === 'NT');

/** Check if a book abbreviation is valid */
export const isValidBookAbbrev = (abbrev: string): boolean =>
    abbrev.toUpperCase() in BOOK_BY_ABBREV;

/** Get book info by abbreviation (case-insensitive) */
export const getBookByAbbrev = (abbrev: string): BookInfo | undefined =>
    BOOK_BY_ABBREV[abbrev.toUpperCase()];

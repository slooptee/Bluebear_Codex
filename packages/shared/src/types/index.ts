/**
 * Shared TypeScript types for Bluebear Codex
 */

import { BookInfo } from '../constants/books';

// ============================================================================
// Core Domain Types
// ============================================================================

/**
 * A parsed verse reference like "GEN.1.1"
 */
export interface VerseRef {
    book: string; // 3-letter OSIS abbreviation
    chapter: number;
    verse: number;
}

/**
 * A translation/version of the Bible
 */
export interface Translation {
    id: string;
    code: string; // e.g., "WEB", "KJV"
    name: string; // e.g., "World English Bible"
    language: string;
    sourceId: string;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * A single verse with its text
 */
export interface Verse {
    id: string;
    translationId: string;
    book: string;
    chapter: number;
    verse: number;
    text: string;
    reference: string; // formatted like "GEN.1.1"
}

/**
 * A cross-reference between two verses
 */
export interface CrossRef {
    id: string;
    fromRef: string;
    toRef: string;
    weight: number; // 0-1, strength of connection
    type?: string; // e.g., "quote", "allusion", "parallel"
    notes?: string;
}

/**
 * Provenance/source tracking for data
 */
export interface Source {
    id: string;
    name: string;
    url?: string;
    license: string;
    licenseUrl?: string;
    notes?: string;
    acquiredAt: Date;
}

/**
 * A record of a data ingestion run
 */
export interface IngestionRun {
    id: string;
    sourceId: string;
    filename: string;
    checksum: string;
    recordCount: number;
    diffSummary?: string;
    importerVersion: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
    errorMessage?: string;
    startedAt: Date;
    completedAt?: Date;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    hasMore: boolean;
}

export interface SearchResult {
    verse: Verse;
    translation: Translation;
    highlights: string[];
    score: number;
}

export interface SearchResponse {
    query: string;
    results: SearchResult[];
    total: number;
    processingTimeMs: number;
    filters?: {
        translation?: string;
        book?: string;
        testament?: 'OT' | 'NT';
    };
}

export interface GraphNode {
    id: string;
    ref: string;
    text: string;
    book: string;
    chapter: number;
    verse: number;
}

export interface GraphEdge {
    source: string;
    target: string;
    weight: number;
    type?: string;
}

export interface GraphResponse {
    centerRef: string;
    depth: number;
    minWeight: number;
    nodes: GraphNode[];
    edges: GraphEdge[];
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Parse a verse reference string like "GEN.1.1" into components
 */
export function parseVerseRef(ref: string): VerseRef | null {
    const match = ref.match(/^([A-Z0-9]{2,3})\.(\d+)\.(\d+)$/i);
    if (!match) return null;

    const [, book, chapter, verse] = match;
    return {
        book: book!.toUpperCase(),
        chapter: parseInt(chapter!, 10),
        verse: parseInt(verse!, 10),
    };
}

/**
 * Format a verse reference object to string
 */
export function formatVerseRef(ref: VerseRef): string {
    return `${ref.book}.${ref.chapter}.${ref.verse}`;
}

/**
 * Validate a verse reference string
 */
export function isValidVerseRef(ref: string): boolean {
    return parseVerseRef(ref) !== null;
}

/**
 * Get the book info from a verse reference
 */
export function getBookFromRef(ref: string, bookMap: Record<string, BookInfo>): BookInfo | null {
    const parsed = parseVerseRef(ref);
    if (!parsed) return null;
    return bookMap[parsed.book] || null;
}

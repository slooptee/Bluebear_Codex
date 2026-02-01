/**
 * API client for Bluebear Codex backend
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

async function fetchApi<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${API_BASE}${endpoint}`);
    const json: ApiResponse<T> = await res.json();

    if (!json.success || !json.data) {
        throw new Error(json.error || 'API request failed');
    }

    return json.data;
}

// Types
export interface Translation {
    id: string;
    code: string;
    name: string;
    language: string;
    verseCount: number;
    source: {
        id: string;
        name: string;
        url?: string;
        license: string;
        licenseUrl?: string;
        notes?: string;
        acquiredAt: string;
    };
}

export interface BookInfo {
    abbrev: string;
    name: string;
    testament: 'OT' | 'NT';
    order: number;
    chapters: number;
}

export interface VerseData {
    id: string;
    verse: number;
    reference: string;
    text: string;
    translation: { code: string; name: string };
}

export interface ChapterData {
    book: BookInfo;
    chapter: number;
    verses: VerseData[];
}

export interface SearchResult {
    verse: {
        id: string;
        reference: string;
        book: string;
        chapter: number;
        verse: number;
        text: string;
    };
    translation: { id: string; code: string; name: string };
    highlights: string[];
    score?: number;
}

export interface SearchData {
    query: string;
    total: number;
    processingTimeMs: number;
    results: SearchResult[];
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

export interface GraphData {
    centerRef: string;
    depth: number;
    minWeight: number;
    nodes: GraphNode[];
    edges: GraphEdge[];
}

// API functions
export async function getTranslations(): Promise<Translation[]> {
    return fetchApi<Translation[]>('/translations');
}

export async function getTranslation(code: string): Promise<Translation> {
    return fetchApi<Translation>(`/translations/${code}`);
}

export async function getChapter(
    book: string,
    chapter: number,
    translation?: string
): Promise<ChapterData> {
    const params = translation ? `?translation=${translation}` : '';
    return fetchApi<ChapterData>(`/verses/chapter/${book}/${chapter}${params}`);
}

export async function getVerse(
    ref: string,
    translation?: string
): Promise<{ reference: string; book: BookInfo; chapter: number; verse: number; verses: Array<{ id: string; text: string; translation: { code: string; name: string } }> }> {
    const params = translation ? `?translation=${translation}` : '';
    return fetchApi(`/verses/${ref}${params}`);
}

export async function search(
    query: string,
    options: {
        translation?: string;
        book?: string;
        testament?: 'OT' | 'NT';
        limit?: number;
        offset?: number;
    } = {}
): Promise<SearchData> {
    const params = new URLSearchParams({ q: query });
    if (options.translation) params.set('translation', options.translation);
    if (options.book) params.set('book', options.book);
    if (options.testament) params.set('testament', options.testament);
    if (options.limit) params.set('limit', String(options.limit));
    if (options.offset) params.set('offset', String(options.offset));

    return fetchApi<SearchData>(`/search?${params.toString()}`);
}

export async function getGraph(
    ref: string,
    options: { depth?: number; minWeight?: number; translation?: string } = {}
): Promise<GraphData> {
    const params = new URLSearchParams();
    if (options.depth) params.set('depth', String(options.depth));
    if (options.minWeight) params.set('minWeight', String(options.minWeight));
    if (options.translation) params.set('translation', options.translation);

    const queryStr = params.toString();
    return fetchApi<GraphData>(`/graph/${ref}${queryStr ? '?' + queryStr : ''}`);
}

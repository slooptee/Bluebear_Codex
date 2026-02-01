import { MeiliSearch } from 'meilisearch';

// Singleton Meilisearch client
const globalForMeili = globalThis as unknown as {
    meili: MeiliSearch | undefined;
};

function createMeiliClient(): MeiliSearch {
    const host = process.env.MEILISEARCH_HOST || 'http://localhost:7700';
    const apiKey = process.env.MEILISEARCH_API_KEY;

    return new MeiliSearch({
        host,
        apiKey,
    });
}

export const meili = globalForMeili.meili ?? createMeiliClient();

if (process.env.NODE_ENV !== 'production') {
    globalForMeili.meili = meili;
}

// Index names
export const VERSES_INDEX = 'verses';

/**
 * Initialize Meilisearch indexes with proper settings
 */
export async function initMeiliIndexes(): Promise<void> {
    try {
        const versesIndex = meili.index(VERSES_INDEX);

        // Configure searchable attributes
        await versesIndex.updateSettings({
            searchableAttributes: ['text', 'reference', 'book'],
            filterableAttributes: ['translationId', 'book', 'chapter', 'testament'],
            sortableAttributes: ['book', 'chapter', 'verse'],
            displayedAttributes: ['id', 'translationId', 'book', 'chapter', 'verse', 'text', 'reference'],
        });

        console.info('✅ Meilisearch indexes initialized');
    } catch (error) {
        console.error('Failed to initialize Meilisearch indexes:', error);
        throw error;
    }
}

/**
 * Index a batch of verses
 */
export async function indexVerses(
    verses: Array<{
        id: string;
        translationId: string;
        book: string;
        chapter: number;
        verse: number;
        text: string;
        reference: string;
        testament?: 'OT' | 'NT';
    }>
): Promise<void> {
    const index = meili.index(VERSES_INDEX);
    await index.addDocuments(verses, { primaryKey: 'id' });
}

/**
 * Search verses
 */
export async function searchVerses(
    query: string,
    options: {
        translationId?: string;
        book?: string;
        chapter?: number;
        testament?: 'OT' | 'NT';
        limit?: number;
        offset?: number;
    } = {}
) {
    const index = meili.index(VERSES_INDEX);

    // Build filter array
    const filters: string[] = [];
    if (options.translationId) {
        filters.push(`translationId = "${options.translationId}"`);
    }
    if (options.book) {
        filters.push(`book = "${options.book}"`);
    }
    if (options.chapter) {
        filters.push(`chapter = ${options.chapter}`);
    }
    if (options.testament) {
        filters.push(`testament = "${options.testament}"`);
    }

    return index.search(query, {
        filter: filters.length > 0 ? filters.join(' AND ') : undefined,
        limit: options.limit || 20,
        offset: options.offset || 0,
        attributesToHighlight: ['text'],
        highlightPreTag: '<mark>',
        highlightPostTag: '</mark>',
    });
}

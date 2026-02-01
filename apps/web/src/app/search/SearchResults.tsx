import Link from 'next/link';
import { search } from '@/lib/api';
import styles from './page.module.css';

interface SearchResultsProps {
    query: string;
    translation?: string;
    book?: string;
    testament?: 'OT' | 'NT';
}

export default async function SearchResults({
    query,
    translation,
    book,
    testament,
}: SearchResultsProps) {
    let results;
    let error = null;

    try {
        results = await search(query, { translation, book, testament, limit: 50 });
    } catch (e) {
        error = e instanceof Error ? e.message : 'Search failed';
    }

    if (error) {
        return (
            <div className={styles.error}>
                <p>⚠️ {error}</p>
                <p>Make sure the API is running and Meilisearch is configured.</p>
            </div>
        );
    }

    if (!results || results.results.length === 0) {
        return (
            <div className={styles.empty}>
                <p>No results found for &ldquo;{query}&rdquo;</p>
                <p>Try different keywords or remove filters.</p>
            </div>
        );
    }

    return (
        <div className={styles.results}>
            <div className={styles.meta}>
                <p>
                    Found <strong>{results.total}</strong> results for &ldquo;{query}&rdquo;
                    <span className={styles.timing}> ({results.processingTimeMs}ms)</span>
                </p>
            </div>

            <ul className={styles.list}>
                {results.results.map((result) => (
                    <li key={result.verse.id} className={styles.item}>
                        <div className={styles.itemHeader}>
                            <Link
                                href={`/reader/${result.verse.book}/${result.verse.chapter}?translation=${result.translation.code}#${result.verse.reference}`}
                                className={styles.reference}
                            >
                                {result.verse.reference}
                            </Link>
                            <span className={styles.translation}>[{result.translation.code}]</span>
                        </div>
                        <p
                            className={styles.text}
                            dangerouslySetInnerHTML={{
                                __html: result.highlights[0] || result.verse.text,
                            }}
                        />
                        <div className={styles.actions}>
                            <Link
                                href={`/graph/${result.verse.reference}?translation=${result.translation.code}`}
                                className={styles.graphLink}
                            >
                                View cross-references →
                            </Link>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

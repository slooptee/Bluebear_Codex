import { Suspense } from 'react';
import SearchResults from './SearchResults';
import styles from './page.module.css';

interface SearchPageProps {
    searchParams: { q?: string; translation?: string; book?: string; testament?: string };
}

export default function SearchPage({ searchParams }: SearchPageProps) {
    const { q, translation, book, testament } = searchParams;

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <a href="/" className={styles.backLink}>← Home</a>
                <h1>Search Results</h1>
            </header>

            <div className={styles.content}>
                {!q ? (
                    <div className={styles.empty}>
                        <p>Enter a search query to find verses.</p>
                    </div>
                ) : (
                    <Suspense fallback={<div className={styles.loading}><div className="spinner" /></div>}>
                        <SearchResults
                            query={q}
                            translation={translation}
                            book={book}
                            testament={testament as 'OT' | 'NT' | undefined}
                        />
                    </Suspense>
                )}
            </div>
        </main>
    );
}

import Link from 'next/link';
import SearchBox from '@/components/SearchBox';
import { BOOKS } from '@bluebear-codex/shared';
import styles from './page.module.css';

export default function HomePage() {
    const otBooks = BOOKS.filter((b) => b.testament === 'OT');
    const ntBooks = BOOKS.filter((b) => b.testament === 'NT');

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <div className={styles.logo}>
                    <span className={styles.logoIcon}>📖</span>
                    <h1>Bluebear Codex</h1>
                </div>
                <p className={styles.tagline}>
                    An accurate, source-traceable Bible codex with fast search and graph visualizations.
                </p>
            </header>

            <section className={styles.searchSection}>
                <SearchBox size="large" placeholder="Search for a word, phrase, or verse..." />
            </section>

            <section className={styles.booksSection}>
                <div className={styles.testament}>
                    <h2>Old Testament</h2>
                    <div className={styles.bookGrid}>
                        {otBooks.map((book) => (
                            <Link
                                key={book.abbrev}
                                href={`/reader/${book.abbrev}/1`}
                                className={styles.bookCard}
                            >
                                <span className={styles.bookAbbrev}>{book.abbrev}</span>
                                <span className={styles.bookName}>{book.name}</span>
                            </Link>
                        ))}
                    </div>
                </div>

                <div className={styles.testament}>
                    <h2>New Testament</h2>
                    <div className={styles.bookGrid}>
                        {ntBooks.map((book) => (
                            <Link
                                key={book.abbrev}
                                href={`/reader/${book.abbrev}/1`}
                                className={styles.bookCard}
                            >
                                <span className={styles.bookAbbrev}>{book.abbrev}</span>
                                <span className={styles.bookName}>{book.name}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <footer className={styles.footer}>
                <p>
                    Built by <a href="https://thebluebearstudios.com" target="_blank" rel="noopener">Bluebear Studios LLC</a>
                </p>
                <nav className={styles.footerNav}>
                    <Link href="/about">About</Link>
                    <Link href="/translations">Translations</Link>
                </nav>
            </footer>
        </main>
    );
}

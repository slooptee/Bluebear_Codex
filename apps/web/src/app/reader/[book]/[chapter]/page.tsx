import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getChapter, getTranslations } from '@/lib/api';
import { BOOK_BY_ABBREV } from '@bluebear-codex/shared';
import styles from './page.module.css';

interface ReaderPageProps {
    params: { book: string; chapter: string };
    searchParams: { translation?: string };
}

export default async function ReaderPage({ params, searchParams }: ReaderPageProps) {
    const bookAbbrev = params.book.toUpperCase();
    const chapterNum = parseInt(params.chapter, 10);
    const translation = searchParams.translation || 'WEB';

    // Validate book
    const bookInfo = BOOK_BY_ABBREV[bookAbbrev];
    if (!bookInfo) {
        notFound();
    }

    // Validate chapter
    if (isNaN(chapterNum) || chapterNum < 1 || chapterNum > bookInfo.chapters) {
        notFound();
    }

    let chapter;
    let translations;
    let error = null;

    try {
        [chapter, translations] = await Promise.all([
            getChapter(bookAbbrev, chapterNum, translation),
            getTranslations(),
        ]);
    } catch (e) {
        error = e instanceof Error ? e.message : 'Failed to load chapter';
    }

    // Build chapter navigation
    const prevChapter = chapterNum > 1 ? chapterNum - 1 : null;
    const nextChapter = chapterNum < bookInfo.chapters ? chapterNum + 1 : null;

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <Link href="/" className={styles.backLink}>
                    ← Home
                </Link>
                <div className={styles.titleArea}>
                    <h1>{bookInfo.name}</h1>
                    <span className={styles.chapterLabel}>Chapter {chapterNum}</span>
                </div>
                {translations && (
                    <select
                        className={styles.translationSelect}
                        defaultValue={translation}
                        onChange={(e) => {
                            window.location.href = `/reader/${bookAbbrev}/${chapterNum}?translation=${e.target.value}`;
                        }}
                    >
                        {translations.map((t) => (
                            <option key={t.code} value={t.code}>
                                {t.code} - {t.name}
                            </option>
                        ))}
                    </select>
                )}
            </header>

            <nav className={styles.chapterNav}>
                {prevChapter ? (
                    <Link
                        href={`/reader/${bookAbbrev}/${prevChapter}?translation=${translation}`}
                        className={styles.navBtn}
                    >
                        ← Chapter {prevChapter}
                    </Link>
                ) : (
                    <span />
                )}
                <span className={styles.currentChapter}>
                    {bookInfo.abbrev} {chapterNum}
                </span>
                {nextChapter ? (
                    <Link
                        href={`/reader/${bookAbbrev}/${nextChapter}?translation=${translation}`}
                        className={styles.navBtn}
                    >
                        Chapter {nextChapter} →
                    </Link>
                ) : (
                    <span />
                )}
            </nav>

            <article className={styles.content}>
                {error ? (
                    <div className={styles.error}>
                        <p>⚠️ {error}</p>
                        <p>Make sure the API is running and data has been ingested.</p>
                    </div>
                ) : chapter?.verses.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No verses found for this chapter in {translation}.</p>
                        <p>Try a different translation or ingest more data.</p>
                    </div>
                ) : (
                    <div className={styles.verses}>
                        {chapter?.verses.map((v) => (
                            <p key={v.id} id={v.reference} className="verse-text">
                                <sup className="verse-number">{v.verse}</sup>
                                {v.text}
                                <Link
                                    href={`/graph/${v.reference}?translation=${translation}`}
                                    className={styles.graphLink}
                                    title="View cross-references"
                                >
                                    🔗
                                </Link>
                            </p>
                        ))}
                    </div>
                )}
            </article>

            <nav className={styles.chapterNav}>
                {prevChapter ? (
                    <Link
                        href={`/reader/${bookAbbrev}/${prevChapter}?translation=${translation}`}
                        className={styles.navBtn}
                    >
                        ← Chapter {prevChapter}
                    </Link>
                ) : (
                    <span />
                )}
                <Link href={`/about?translation=${translation}`} className={styles.aboutLink}>
                    About this translation
                </Link>
                {nextChapter ? (
                    <Link
                        href={`/reader/${bookAbbrev}/${nextChapter}?translation=${translation}`}
                        className={styles.navBtn}
                    >
                        Chapter {nextChapter} →
                    </Link>
                ) : (
                    <span />
                )}
            </nav>
        </main>
    );
}

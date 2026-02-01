import { getTranslation, getTranslations } from '@/lib/api';
import Link from 'next/link';
import styles from './page.module.css';

interface AboutPageProps {
    searchParams: { translation?: string };
}

export default async function AboutPage({ searchParams }: AboutPageProps) {
    const code = searchParams.translation;

    let translations;
    let selectedTranslation;
    let error = null;

    try {
        translations = await getTranslations();
        if (code) {
            selectedTranslation = await getTranslation(code);
        }
    } catch (e) {
        error = e instanceof Error ? e.message : 'Failed to load data';
    }

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <Link href="/" className={styles.backLink}>
                    ← Home
                </Link>
                <h1>About This Text</h1>
            </header>

            <div className={styles.content}>
                {error ? (
                    <div className={styles.error}>
                        <p>⚠️ {error}</p>
                    </div>
                ) : (
                    <>
                        {selectedTranslation && (
                            <section className={styles.selected}>
                                <h2>{selectedTranslation.name}</h2>
                                <dl className={styles.details}>
                                    <dt>Code</dt>
                                    <dd>{selectedTranslation.code}</dd>

                                    <dt>Language</dt>
                                    <dd>{selectedTranslation.language}</dd>

                                    <dt>Source</dt>
                                    <dd>
                                        {selectedTranslation.source.url ? (
                                            <a
                                                href={selectedTranslation.source.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                {selectedTranslation.source.name}
                                            </a>
                                        ) : (
                                            selectedTranslation.source.name
                                        )}
                                    </dd>

                                    <dt>License</dt>
                                    <dd>
                                        {selectedTranslation.source.licenseUrl ? (
                                            <a
                                                href={selectedTranslation.source.licenseUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                {selectedTranslation.source.license}
                                            </a>
                                        ) : (
                                            selectedTranslation.source.license
                                        )}
                                    </dd>

                                    {selectedTranslation.source.notes && (
                                        <>
                                            <dt>Notes</dt>
                                            <dd>{selectedTranslation.source.notes}</dd>
                                        </>
                                    )}

                                    <dt>Acquired</dt>
                                    <dd>{new Date(selectedTranslation.source.acquiredAt).toLocaleDateString()}</dd>
                                </dl>
                            </section>
                        )}

                        <section className={styles.translationList}>
                            <h2>Available Translations</h2>
                            {translations && translations.length > 0 ? (
                                <ul className={styles.list}>
                                    {translations.map((t) => (
                                        <li key={t.code} className={styles.item}>
                                            <Link href={`/about?translation=${t.code}`} className={styles.link}>
                                                <span className={styles.code}>{t.code}</span>
                                                <span className={styles.name}>{t.name}</span>
                                                <span className={styles.count}>{t.verseCount} verses</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className={styles.empty}>
                                    No translations available. Run the ingestion pipeline to add data.
                                </p>
                            )}
                        </section>

                        <section className={styles.provenance}>
                            <h2>Data Provenance</h2>
                            <p>
                                Bluebear Codex is committed to accuracy and transparency. All Bible texts are
                                sourced from public domain translations with full provenance tracking.
                            </p>
                            <ul>
                                <li>Each verse is linked to its source translation</li>
                                <li>Each translation tracks its origin, license, and acquisition date</li>
                                <li>All ingestion runs are logged with checksums for reproducibility</li>
                            </ul>
                        </section>
                    </>
                )}
            </div>
        </main>
    );
}

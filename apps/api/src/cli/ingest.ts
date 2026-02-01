#!/usr/bin/env node
/**
 * Bluebear Codex - Data Ingestion CLI
 *
 * Usage:
 *   npm run ingest -- --file <path> --type verses|crossrefs
 *
 * Input format (JSON Lines):
 *   Verses: {"book":"GEN","chapter":1,"verse":1,"text":"..."}
 *   CrossRefs: {"fromRef":"GEN.1.1","toRef":"JHN.1.1","weight":0.8,"type":"parallel"}
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import readline from 'readline';
import { prisma } from '../lib/prisma.js';
import { indexVerses, initMeiliIndexes } from '../lib/meilisearch.js';
import { parseVerseRef, isValidBookAbbrev, BOOK_BY_ABBREV } from '@bluebear-codex/shared';

const IMPORTER_VERSION = '1.0.0';

interface VerseInput {
    book: string;
    chapter: number;
    verse: number;
    text: string;
}

interface CrossRefInput {
    fromRef: string;
    toRef: string;
    weight?: number;
    type?: string;
    notes?: string;
}

interface SourceMetadata {
    name: string;
    url?: string;
    license: string;
    licenseUrl?: string;
    notes?: string;
}

interface IngestOptions {
    file: string;
    type: 'verses' | 'crossrefs';
    translation?: string;
    source?: SourceMetadata;
    dryRun?: boolean;
}

function parseArgs(): IngestOptions {
    const args = process.argv.slice(2);
    const options: Partial<IngestOptions> = {};

    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        switch (arg) {
            case '--file':
            case '-f':
                options.file = args[++i];
                break;
            case '--type':
            case '-t':
                options.type = args[++i] as 'verses' | 'crossrefs';
                break;
            case '--translation':
                options.translation = args[++i];
                break;
            case '--dry-run':
                options.dryRun = true;
                break;
            case '--help':
            case '-h':
                printHelp();
                process.exit(0);
        }
    }

    if (!options.file) {
        console.error('Error: --file is required');
        printHelp();
        process.exit(1);
    }

    if (!options.type) {
        console.error('Error: --type is required (verses or crossrefs)');
        printHelp();
        process.exit(1);
    }

    if (options.type === 'verses' && !options.translation) {
        console.error('Error: --translation is required for verse ingestion');
        process.exit(1);
    }

    return options as IngestOptions;
}

function printHelp(): void {
    console.info(`
Bluebear Codex - Data Ingestion CLI

Usage:
  npm run ingest -- --file <path> --type <verses|crossrefs> [options]

Options:
  --file, -f        Path to JSON Lines file (required)
  --type, -t        Type of data: 'verses' or 'crossrefs' (required)
  --translation     Translation code (e.g., WEB, KJV) - required for verses
  --dry-run         Validate without writing to database
  --help, -h        Show this help message

Input Format (JSON Lines):
  Verses:
    {"book":"GEN","chapter":1,"verse":1,"text":"In the beginning..."}

  Cross-refs:
    {"fromRef":"GEN.1.1","toRef":"JHN.1.1","weight":0.8,"type":"parallel"}

The first line of a verses file can optionally be a source metadata object:
    {"_source":{"name":"World English Bible","license":"Public Domain","url":"..."}}
`);
}

function computeChecksum(filePath: string): string {
    const content = fs.readFileSync(filePath);
    return crypto.createHash('sha256').update(content).digest('hex');
}

async function ingestVerses(options: IngestOptions): Promise<void> {
    const { file, translation, dryRun } = options;
    const filePath = path.resolve(file);

    if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
    }

    const checksum = computeChecksum(filePath);
    console.info(`📁 File: ${filePath}`);
    console.info(`🔐 Checksum: ${checksum}`);

    // Check for existing ingestion with same checksum
    const existingRun = await prisma.ingestionRun.findFirst({
        where: { checksum, status: 'COMPLETED' },
    });

    if (existingRun) {
        console.info(`⚠️  This file was already ingested on ${existingRun.completedAt}`);
        console.info('   Use a modified file or clear the database to re-ingest.');
        return;
    }

    // Read and parse file
    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity,
    });

    const verses: VerseInput[] = [];
    let sourceMetadata: SourceMetadata | null = null;
    let lineNum = 0;
    const errors: string[] = [];

    for await (const line of rl) {
        lineNum++;
        if (!line.trim()) continue;

        try {
            const data = JSON.parse(line);

            // Check for source metadata on first line
            if (lineNum === 1 && data._source) {
                sourceMetadata = data._source;
                console.info(`📜 Source: ${sourceMetadata.name}`);
                continue;
            }

            // Validate verse
            if (!isValidBookAbbrev(data.book)) {
                errors.push(`Line ${lineNum}: Invalid book '${data.book}'`);
                continue;
            }

            if (typeof data.chapter !== 'number' || data.chapter < 1) {
                errors.push(`Line ${lineNum}: Invalid chapter`);
                continue;
            }

            if (typeof data.verse !== 'number' || data.verse < 1) {
                errors.push(`Line ${lineNum}: Invalid verse`);
                continue;
            }

            if (typeof data.text !== 'string' || !data.text.trim()) {
                errors.push(`Line ${lineNum}: Missing or empty text`);
                continue;
            }

            verses.push({
                book: data.book.toUpperCase(),
                chapter: data.chapter,
                verse: data.verse,
                text: data.text.trim(),
            });
        } catch {
            errors.push(`Line ${lineNum}: Invalid JSON`);
        }
    }

    console.info(`📊 Parsed ${verses.length} verses, ${errors.length} errors`);

    if (errors.length > 0) {
        console.error('Errors:');
        errors.slice(0, 10).forEach((e) => console.error(`  ${e}`));
        if (errors.length > 10) {
            console.error(`  ... and ${errors.length - 10} more`);
        }
    }

    if (dryRun) {
        console.info('🔍 Dry run complete - no changes made');
        return;
    }

    if (verses.length === 0) {
        console.error('No valid verses to ingest');
        process.exit(1);
    }

    // Ensure source exists
    const source = await prisma.source.upsert({
        where: { name: sourceMetadata?.name || `${translation} Source` },
        create: {
            name: sourceMetadata?.name || `${translation} Source`,
            url: sourceMetadata?.url,
            license: sourceMetadata?.license || 'Unknown',
            licenseUrl: sourceMetadata?.licenseUrl,
            notes: sourceMetadata?.notes,
        },
        update: {},
    });

    // Ensure translation exists
    const trans = await prisma.translation.upsert({
        where: { code: translation!.toUpperCase() },
        create: {
            code: translation!.toUpperCase(),
            name: sourceMetadata?.name || translation!,
            sourceId: source.id,
        },
        update: {},
    });

    // Create ingestion run
    const ingestionRun = await prisma.ingestionRun.create({
        data: {
            sourceId: source.id,
            filename: path.basename(filePath),
            checksum,
            importerVersion: IMPORTER_VERSION,
            status: 'RUNNING',
        },
    });

    console.info(`🚀 Starting ingestion run: ${ingestionRun.id}`);

    try {
        // Upsert verses in batches
        const BATCH_SIZE = 100;
        let inserted = 0;
        let updated = 0;

        for (let i = 0; i < verses.length; i += BATCH_SIZE) {
            const batch = verses.slice(i, i + BATCH_SIZE);

            for (const v of batch) {
                const reference = `${v.book}.${v.chapter}.${v.verse}`;
                const bookInfo = BOOK_BY_ABBREV[v.book];

                const result = await prisma.verse.upsert({
                    where: {
                        translationId_book_chapter_verse: {
                            translationId: trans.id,
                            book: v.book,
                            chapter: v.chapter,
                            verse: v.verse,
                        },
                    },
                    create: {
                        translationId: trans.id,
                        book: v.book,
                        chapter: v.chapter,
                        verse: v.verse,
                        text: v.text,
                        reference,
                    },
                    update: {
                        text: v.text,
                    },
                });

                // Track if this was an insert or update
                if (result.createdAt.getTime() === result.updatedAt.getTime()) {
                    inserted++;
                } else {
                    updated++;
                }
            }

            process.stdout.write(`\r  Progress: ${Math.min(i + BATCH_SIZE, verses.length)}/${verses.length}`);
        }

        console.info('');
        console.info(`✅ Inserted: ${inserted}, Updated: ${updated}`);

        // Index in Meilisearch
        console.info('🔍 Indexing in Meilisearch...');
        await initMeiliIndexes();

        const versesToIndex = await prisma.verse.findMany({
            where: { translationId: trans.id },
            select: {
                id: true,
                translationId: true,
                book: true,
                chapter: true,
                verse: true,
                text: true,
                reference: true,
            },
        });

        // Add testament info for filtering
        const versesWithTestament = versesToIndex.map((v) => ({
            ...v,
            testament: BOOK_BY_ABBREV[v.book]?.testament || 'OT',
        }));

        await indexVerses(versesWithTestament);
        console.info(`✅ Indexed ${versesToIndex.length} verses in Meilisearch`);

        // Update ingestion run
        await prisma.ingestionRun.update({
            where: { id: ingestionRun.id },
            data: {
                status: 'COMPLETED',
                recordCount: verses.length,
                diffSummary: JSON.stringify({ inserted, updated }),
                completedAt: new Date(),
            },
        });

        console.info('🎉 Ingestion complete!');
    } catch (error) {
        await prisma.ingestionRun.update({
            where: { id: ingestionRun.id },
            data: {
                status: 'FAILED',
                errorMessage: error instanceof Error ? error.message : 'Unknown error',
                completedAt: new Date(),
            },
        });
        throw error;
    }
}

async function ingestCrossRefs(options: IngestOptions): Promise<void> {
    const { file, dryRun } = options;
    const filePath = path.resolve(file);

    if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
    }

    const checksum = computeChecksum(filePath);
    console.info(`📁 File: ${filePath}`);
    console.info(`🔐 Checksum: ${checksum}`);

    // Read and parse file
    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity,
    });

    const crossRefs: CrossRefInput[] = [];
    let lineNum = 0;
    const errors: string[] = [];

    for await (const line of rl) {
        lineNum++;
        if (!line.trim()) continue;

        try {
            const data = JSON.parse(line);

            // Validate references
            if (!parseVerseRef(data.fromRef)) {
                errors.push(`Line ${lineNum}: Invalid fromRef '${data.fromRef}'`);
                continue;
            }

            if (!parseVerseRef(data.toRef)) {
                errors.push(`Line ${lineNum}: Invalid toRef '${data.toRef}'`);
                continue;
            }

            crossRefs.push({
                fromRef: data.fromRef.toUpperCase(),
                toRef: data.toRef.toUpperCase(),
                weight: data.weight ?? 0.5,
                type: data.type,
                notes: data.notes,
            });
        } catch {
            errors.push(`Line ${lineNum}: Invalid JSON`);
        }
    }

    console.info(`📊 Parsed ${crossRefs.length} cross-refs, ${errors.length} errors`);

    if (errors.length > 0) {
        console.error('Errors:');
        errors.slice(0, 10).forEach((e) => console.error(`  ${e}`));
    }

    if (dryRun) {
        console.info('🔍 Dry run complete - no changes made');
        return;
    }

    if (crossRefs.length === 0) {
        console.error('No valid cross-refs to ingest');
        process.exit(1);
    }

    console.info('🚀 Ingesting cross-references...');

    let inserted = 0;
    let skipped = 0;

    for (const xref of crossRefs) {
        try {
            await prisma.crossRef.upsert({
                where: {
                    fromRef_toRef: {
                        fromRef: xref.fromRef,
                        toRef: xref.toRef,
                    },
                },
                create: {
                    fromRef: xref.fromRef,
                    toRef: xref.toRef,
                    weight: xref.weight ?? 0.5,
                    type: xref.type,
                    notes: xref.notes,
                },
                update: {
                    weight: xref.weight,
                    type: xref.type,
                    notes: xref.notes,
                },
            });
            inserted++;
        } catch {
            skipped++;
        }
    }

    console.info(`✅ Inserted/updated: ${inserted}, Skipped: ${skipped}`);
    console.info('🎉 Cross-reference ingestion complete!');
}

async function main(): Promise<void> {
    const options = parseArgs();

    try {
        if (options.type === 'verses') {
            await ingestVerses(options);
        } else {
            await ingestCrossRefs(options);
        }
    } catch (error) {
        console.error('❌ Ingestion failed:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();

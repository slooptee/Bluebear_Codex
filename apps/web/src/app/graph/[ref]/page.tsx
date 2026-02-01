'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import cytoscape from 'cytoscape';
import { getGraph, getVerse, type GraphData, type GraphNode } from '@/lib/api';
import styles from './page.module.css';

interface GraphPageProps {
    params: { ref: string };
    searchParams: { depth?: string; minWeight?: string; translation?: string };
}

export default function GraphPage({ params, searchParams }: GraphPageProps) {
    const ref = params.ref.toUpperCase();
    const initialDepth = parseInt(searchParams.depth || '1', 10);
    const initialMinWeight = parseFloat(searchParams.minWeight || '0');
    const translation = searchParams.translation || 'WEB';

    const containerRef = useRef<HTMLDivElement>(null);
    const cyRef = useRef<cytoscape.Core | null>(null);

    const [graphData, setGraphData] = useState<GraphData | null>(null);
    const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
    const [selectedText, setSelectedText] = useState<string>('');
    const [depth, setDepth] = useState(initialDepth);
    const [minWeight, setMinWeight] = useState(initialMinWeight);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch graph data
    useEffect(() => {
        async function loadGraph() {
            setLoading(true);
            setError(null);
            try {
                const data = await getGraph(ref, { depth, minWeight, translation });
                setGraphData(data);
            } catch (e) {
                setError(e instanceof Error ? e.message : 'Failed to load graph');
            } finally {
                setLoading(false);
            }
        }
        loadGraph();
    }, [ref, depth, minWeight, translation]);

    // Initialize Cytoscape
    useEffect(() => {
        if (!graphData || !containerRef.current) return;

        // Destroy existing instance
        if (cyRef.current) {
            cyRef.current.destroy();
        }

        const cy = cytoscape({
            container: containerRef.current,
            elements: [
                ...graphData.nodes.map((node) => ({
                    data: {
                        id: node.id,
                        label: node.ref,
                        text: node.text,
                        book: node.book,
                        chapter: node.chapter,
                        verse: node.verse,
                        isCenter: node.ref === graphData.centerRef,
                    },
                })),
                ...graphData.edges.map((edge, i) => ({
                    data: {
                        id: `edge-${i}`,
                        source: edge.source,
                        target: edge.target,
                        weight: edge.weight,
                        type: edge.type,
                    },
                })),
            ],
            style: [
                {
                    selector: 'node',
                    style: {
                        'background-color': '#4f9cf9',
                        label: 'data(label)',
                        color: '#f5f5f5',
                        'text-valign': 'bottom',
                        'text-margin-y': 8,
                        'font-size': 12,
                        width: 40,
                        height: 40,
                        'border-width': 2,
                        'border-color': '#8b5cf6',
                    },
                },
                {
                    selector: 'node[?isCenter]',
                    style: {
                        'background-color': '#8b5cf6',
                        width: 50,
                        height: 50,
                        'border-width': 3,
                        'border-color': '#f5f5f5',
                    },
                },
                {
                    selector: 'node:selected',
                    style: {
                        'background-color': '#f59e0b',
                        'border-color': '#f5f5f5',
                    },
                },
                {
                    selector: 'edge',
                    style: {
                        width: 'mapData(weight, 0, 1, 1, 5)',
                        'line-color': '#3a3a3a',
                        'target-arrow-color': '#3a3a3a',
                        'target-arrow-shape': 'triangle',
                        'curve-style': 'bezier',
                        opacity: 0.7,
                    },
                },
                {
                    selector: 'edge:selected',
                    style: {
                        'line-color': '#f59e0b',
                        'target-arrow-color': '#f59e0b',
                        opacity: 1,
                    },
                },
            ],
            layout: {
                name: 'cose',
                animate: true,
                animationDuration: 500,
                nodeRepulsion: () => 8000,
                idealEdgeLength: () => 100,
                gravity: 0.25,
            },
        });

        cy.on('tap', 'node', async (evt) => {
            const node = evt.target;
            const nodeData = node.data() as GraphNode;
            setSelectedNode(nodeData);

            // Fetch full verse text if not available
            if (!nodeData.text) {
                try {
                    const verseData = await getVerse(nodeData.ref, translation);
                    const text = verseData.verses[0]?.text || '';
                    setSelectedText(text);
                } catch {
                    setSelectedText('Unable to load verse text');
                }
            } else {
                setSelectedText(nodeData.text);
            }
        });

        cyRef.current = cy;

        return () => {
            cy.destroy();
        };
    }, [graphData, translation]);

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <Link href="/" className={styles.backLink}>
                    ← Home
                </Link>
                <div className={styles.titleArea}>
                    <h1>Cross-Reference Constellation</h1>
                    <span className={styles.refLabel}>{ref}</span>
                </div>
            </header>

            <div className={styles.controls}>
                <div className={styles.control}>
                    <label htmlFor="depth">Depth (1-3):</label>
                    <input
                        id="depth"
                        type="range"
                        min="1"
                        max="3"
                        value={depth}
                        onChange={(e) => setDepth(parseInt(e.target.value, 10))}
                    />
                    <span>{depth}</span>
                </div>
                <div className={styles.control}>
                    <label htmlFor="minWeight">Min Weight:</label>
                    <input
                        id="minWeight"
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={minWeight}
                        onChange={(e) => setMinWeight(parseFloat(e.target.value))}
                    />
                    <span>{minWeight.toFixed(1)}</span>
                </div>
                {graphData && (
                    <div className={styles.stats}>
                        {graphData.nodes.length} nodes, {graphData.edges.length} edges
                    </div>
                )}
            </div>

            <div className={styles.container}>
                <div className={styles.graphContainer}>
                    {loading && (
                        <div className={styles.loading}>
                            <div className="spinner" />
                        </div>
                    )}
                    {error && (
                        <div className={styles.error}>
                            <p>⚠️ {error}</p>
                            <p>Make sure the API is running and cross-reference data is ingested.</p>
                        </div>
                    )}
                    <div ref={containerRef} className={styles.graph} />
                </div>

                <aside className={styles.sidebar}>
                    <h2>Selected Verse</h2>
                    {selectedNode ? (
                        <div className={styles.versePanel}>
                            <div className={styles.verseRef}>{selectedNode.ref}</div>
                            <p className={styles.verseText}>{selectedText || 'Loading...'}</p>
                            <div className={styles.verseActions}>
                                <Link
                                    href={`/reader/${selectedNode.book}/${selectedNode.chapter}?translation=${translation}#${selectedNode.ref}`}
                                    className="btn btn-secondary"
                                >
                                    Read in context
                                </Link>
                                <Link
                                    href={`/graph/${selectedNode.ref}?translation=${translation}&depth=${depth}&minWeight=${minWeight}`}
                                    className="btn btn-primary"
                                >
                                    Explore from here
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <p className={styles.placeholder}>Click a node to view verse details</p>
                    )}
                </aside>
            </div>
        </main>
    );
}

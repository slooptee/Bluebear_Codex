'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import styles from './SearchBox.module.css';

interface SearchBoxProps {
    className?: string;
    placeholder?: string;
    size?: 'normal' | 'large';
}

export default function SearchBox({
    className = '',
    placeholder = 'Search the Bible...',
    size = 'normal'
}: SearchBoxProps) {
    const [query, setQuery] = useState('');
    const router = useRouter();

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            router.push(`/search?q=${encodeURIComponent(query.trim())}`);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className={`${styles.form} ${styles[size]} ${className}`}
        >
            <div className={styles.inputWrapper}>
                <svg
                    className={styles.icon}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                >
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={placeholder}
                    className={styles.input}
                />
            </div>
            <button type="submit" className={styles.button}>
                Search
            </button>
        </form>
    );
}

import type { Metadata } from 'next';
import { Inter, Merriweather } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const merriweather = Merriweather({
    weight: ['300', '400', '700'],
    subsets: ['latin'],
    variable: '--font-merriweather',
});

export const metadata: Metadata = {
    title: 'Bluebear Codex - Bible Study',
    description: 'An accurate, source-traceable Bible codex with fast search and graph visualizations.',
    keywords: ['Bible', 'codex', 'study', 'search', 'cross-reference'],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className={`${inter.variable} ${merriweather.variable}`}>
            <body>
                {children}
                <Toaster position="bottom-right" />
            </body>
        </html>
    );
}

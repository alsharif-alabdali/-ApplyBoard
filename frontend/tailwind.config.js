/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#eef2ff',
                    100: '#e0e7ff',
                    200: '#c7d2fe',
                    300: '#a5b4fc',
                    400: '#818cf8',
                    500: '#6366f1',
                    600: '#4f46e5',
                    700: '#4338ca',
                    800: '#3730a3',
                    900: '#312e81',
                },
                canvas: 'var(--color-canvas)',
                surface: 'var(--color-surface)',
                'surface-2': 'var(--color-surface-2)',
                'surface-hover': 'var(--color-surface-hover)',
                overlay: 'var(--color-overlay)',
                line: {
                    DEFAULT: 'var(--color-line)',
                    strong: 'var(--color-line-strong)',
                },
                fg: {
                    DEFAULT: 'var(--color-fg)',
                    muted: 'var(--color-fg-muted)',
                    subtle: 'var(--color-fg-subtle)',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            borderRadius: {
                xl: '12px',
                '2xl': '16px',
                '3xl': '20px',
            },
            boxShadow: {
                soft: '0 2px 8px -2px rgb(15 23 42 / 0.06), 0 1px 2px -1px rgb(15 23 42 / 0.04)',
                card: '0 4px 16px -4px rgb(15 23 42 / 0.08), 0 2px 4px -2px rgb(15 23 42 / 0.04)',
                'card-hover': '0 12px 28px -6px rgb(15 23 42 / 0.14), 0 4px 8px -2px rgb(15 23 42 / 0.06)',
                modal: '0 24px 60px -12px rgb(15 23 42 / 0.25), 0 8px 24px -8px rgb(15 23 42 / 0.12)',
                glow: '0 0 0 1px rgb(99 102 241 / 0.08), 0 8px 32px -8px rgb(99 102 241 / 0.35)',
                premium: '0 1px 0 0 rgb(255 255 255 / 0.04) inset, 0 8px 24px -8px rgb(0 0 0 / 0.5), 0 2px 6px -2px rgb(0 0 0 / 0.4)',
                'premium-hover': '0 1px 0 0 rgb(255 255 255 / 0.06) inset, 0 20px 40px -12px rgb(0 0 0 / 0.55), 0 6px 16px -4px rgb(0 0 0 / 0.4)',
                panel: '-24px 0 60px -12px rgb(0 0 0 / 0.35), -8px 0 24px -8px rgb(0 0 0 / 0.2)',
            },
            keyframes: {
                fadeInUp: {
                    '0%': { opacity: '0', transform: 'translateY(6px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                blob: {
                    '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
                    '33%': { transform: 'translate(20px, -30px) scale(1.1)' },
                    '66%': { transform: 'translate(-15px, 15px) scale(0.95)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
            },
            animation: {
                'fade-in-up': 'fadeInUp 0.35s ease-out both',
                blob: 'blob 14s infinite ease-in-out',
                shimmer: 'shimmer 2.5s infinite linear',
            },
        },
    },
    plugins: [],
}

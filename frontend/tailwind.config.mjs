/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // プライマリカラー: モダンで落ち着いた印象のインディゴ系
        primary: {
          DEFAULT: '#4F46E5', // Indigo-600
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FB',
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
          950: '#1E1B4B',
        },
        // セカンダリカラー: プライマリと相性の良いピンク系
        secondary: {
          DEFAULT: '#EC4899', // Pink-500
          50: '#FDF2F8',
          100: '#FCE7F3',
          200: '#FBCFE8',
          300: '#F9A8D4',
          400: '#F472B6',
          500: '#EC4899',
          600: '#DB2777',
          700: '#BE185D',
          800: '#9D174D',
          900: '#831843',
          950: '#500724',
        },
        // アクセントカラー: ユーザーの注意を引く鮮やかなアンバー系
        accent: '#FBBF24', // Amber-400
        // ニュートラルカラー: 背景やテキストに使いやすいグレー系
        // Tailwindのデフォルトのgrayスケールをそのまま使用するか、必要に応じてここで定義
        // 例: background: '#0F172A', // Slate-900
        // 例: text: '#E2E8F0', // Slate-200
        // セマンティックカラー: 成功、警告、エラーなど
        success: '#22C55E', // Green-500
        warning: '#F59E0B', // Amber-500
        danger: '#EF4444', // Red-500
      },
      fontSize: {
        // フォントサイズスケール: Tailwindのデフォルトをベースに、必要に応じて調整
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
        '8xl': ['6rem', { lineHeight: '1' }],
        '9xl': ['8rem', { lineHeight: '1' }],
      },
      // その他のテーマ拡張 (spacing, borderRadius, boxShadowなど)
      spacing: {
        '13': '3.25rem',
        '15': '3.75rem',
      },
    },
  },
  plugins: [],
};

export default config;
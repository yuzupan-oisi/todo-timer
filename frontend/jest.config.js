const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // テスト環境で next.config.js と .env ファイルを読み込むために、Next.js アプリケーションへのパスを指定します
  dir: './',
})

// Jest に渡すカスタム設定を追加します
const customJestConfig = {
  // 各テストの前に実行するセットアップファイルを指定します
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  // テスト環境を指定します
  testEnvironment: 'jest-environment-jsdom',
  // テストファイルのパターンを指定します
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
  // テスト対象から除外するディレクトリを指定します
  testPathIgnorePatterns: ['<rootDir>/__tests__/__mocks__/'],
  // モジュールのエイリアスを設定します
  moduleNameMapper: {
    '^@/components/(.*)$': '<rootDir>/components/$1',
    '^@/app/(.*)$': '<rootDir>/app/$1',
    '^@/lib/(.*)$': '<rootDir>/lib/$1',
    '^@/hooks/(.*)$': '<rootDir>/hooks/$1',
  },
}

// createJestConfig をこのようにエクスポートすることで、next/jest が非同期で Next.js の設定を読み込めるようになります
module.exports = createJestConfig(customJestConfig)

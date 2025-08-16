# Todo Timer

TODOリストと各TODOの時間管理を同時に行うソフトウェアです。

## 概要

このプロジェクトは、モダンなWebアプリケーション開発の技術スタック（Next.js, FastAPI, Docker）を用いて、ローカル環境で完結するフルスタックアプリケーションを構築するものです。

## 技術スタック

本プロジェクトで採用している主要な技術は以下の通りです。

- **フロントエンド:** [React (Next.js)](https://nextjs.org/)
- **バックエンド:** [Python (FastAPI)](https://fastapi.tiangolo.com/) で構築するREST API
- **データベース:** [MySQL](https://www.mysql.com/)
- **開発・実行環境:** [Docker](https://www.docker.com/) / [Docker Compose](https://docs.docker.com/compose/)
- **テスト:**
    - バックエンド: [Pytest](https://pytest.org/)
    - フロントエンド: [Jest](https://jestjs.io/) / [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- **CI/CD:** [GitHub Actions](https://github.co.jp/features/actions)

## アーキテクチャ

Docker Composeを使用して、フロントエンド、バックエンド、データベースの3つのサービスを連携させています。

```mermaid
graph TD
    subgraph "User's Machine (Local)"
        subgraph "Docker Environment (docker-compose up)"
            direction LR
            subgraph "Frontend Container"
                F[Next.js Server]
            end
            subgraph "Backend Container"
                B[FastAPI Server]
            end
            subgraph "Database Container"
                DB[(MySQL)]
            end
        end
        U[User] -- "Access http://localhost:3000" --> F
    end

    F -- "API Request" --> B
    B -- "DB Query" --> DB

    style F fill:#cde4ff,stroke:#333,stroke-width:2px
    style B fill:#d5e8d4,stroke:#333,stroke-width:2px
    style DB fill:#ffe6cc,stroke:#333,stroke-width:2px
```

## 開発方法
GEMINI CLI を用いる。
AIコーディングエージェントの特徴から、以下のような開発を行う。
- タスクを細分化させたほうが精度が向上する
  - → 機能開発ごとにフェーズ分割する（後述）
- 長期的な記憶が苦手
  - → 各タスクごとにドキュメントを残し、そのドキュメントを参照して次タスク・関連タスクを行わせるようにする

### 手順
各機能開発単位でTDDを下にした以下のサイクルを回す

1. 機能開発セットアップ
2. 各フェーズごとにプロンプトテンプレートを使用して実施
  1. 調査・要件分析
  2. テスト設計
  3. アーキテクチャ設計
  4. テストコード実装
  5. 最小実装
  6. リファクタリング
3. プルリクエスト・マージ
4. 後処理

### ドキュメント管理
- docs/{ブランチ名}に各機能開発で作成したドキュメントを格納
- ブランチ名は連番にする

### プロンプト管理
- prompts内に各フェーズのプロンプトテンプレートを配置
- 各プロンプトは必要に応じて適宜更新を行い、改善すること・このプロジェクトに合わせることを意識する
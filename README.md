# Todo Timer

TODOリストと各TODOの時間管理を同時に行うソフトウェア

## AIとの協調開発フロー

本プロジェクトは、AI(Gemini CLI)を開発パートナーとし、効率的な開発フローを探求しています。AIの特性（長期記憶が苦手、段階的プロセスが得意）を踏まえ、以下の原則を導入しました。

1. 開発単位の分離: 機能開発を独立させ、AIが必要とする背景知識を最小化。
2. 工程の細分化とドキュメント駆動: 開発工程を細かく分け、各成果物を次工程の入力とすることで、AIへの指示を明確化。
3. TDDサイクルの採用: テストを起点に、品質を担保しながら段階的に実装。

本リポジトリは、このアプローチにより、AIとの体系的な協調開発をした記録となります。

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

## アプリケーションの起動とアクセス

このアプリケーションはDocker Composeを使用して起動します。

### 初回セットアップ

1.  `.env`ファイルの準備:
    プロジェクトルートに`.env`ファイルを作成し、以下の環境変数を設定してください。
    ```
    MYSQL_ROOT_PASSWORD=your_root_password
    MYSQL_DATABASE=your_database_name
    MYSQL_USER=your_user_name
    MYSQL_PASSWORD=your_password
    ```
    これらの値は、開発環境に合わせて適宜変更してください。

### アプリケーションの起動

1.  Docker Composeの実行:
    プロジェクトルートディレクトリで以下のコマンドを実行します。

    初回起動時やイメージの再ビルドが必要な場合:
    ```bash
    docker-compose up --build
    ```
    2回目以降の起動時（イメージの再ビルドが不要な場合）:
    ```bash
    docker-compose up
    ```
    これにより、フロントエンド、バックエンド、データベースの各サービスが起動します。
    初回起動時には、Dockerイメージのビルドとデータベースの初期化が行われるため、時間がかかる場合があります。

### アクセス先

サービスが正常に起動した後、以下のURLで各サービスにアクセスできます。

-   **フロントエンド (Next.js):** `http://localhost:3000`
-   **バックエンド (FastAPI):** `http://localhost:8000` (APIドキュメントは `http://localhost:8000/docs` で確認できます)
-   **データベース (MySQL):**
- **ホスト名**: `127.0.0.1` または `localhost`
    - **ポート番号**: `3306`
    - **ユーザー名**: `.env`ファイルで設定した`MYSQL_USER`
    - **パスワード**: `.env`ファイルで設定した`MYSQL_PASSWORD`
    - **データベース名**: `.env`ファイルで設定した`MYSQL_DATABASE`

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
4.  後処理

### ドキュメント管理
- docs/{ブランチ名}に各機能開発で作成したドキュメントを格納
- ブランチ名は連番にする

### プロンプト管理
- prompts内に各フェーズのプロンプトテンプレートを配置
- 各プロンプトは必要に応じて適宜更新を行い、改善すること・このプロジェクトに合わせることを意識する
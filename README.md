# Todo Timer

TODOリストと各TODOの時間管理を同時に行うソフトウェアです。

## 概要

このプロジェクトは、モダンなWebアプリケーション開発の技術スタック（Next.js, FastAPI, Docker）を用いて、ローカル環境で完結するフルスタックアプリケーションを構築するものです。

## 技術スタック

本プロジェクトで採用している主要な技術は以下の通りです。

- **フロントエンド:** [React (Next.js)](https://nextjs.org/)
- **バックエンド:** [Python (FastAPI)](https://fastapi.tiangolo.com/)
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
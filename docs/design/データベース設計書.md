# データベース設計書

`MVP開発計画書`および`MVPコンポーネント機能一覧`に基づき、本プロジェクトのデータベース設計を以下のように定義します。

## 設計思想

- **正規化の優先 (データ整合性の確保)**:
  - MVP開発段階では、UI表示のパフォーマンスよりもデータの整合性と設計のシンプルさを優先します。
  - そのため、`tasks`テーブルに累計時間などのキャッシュ（非正規化データ）を持たず、必要に応じて`time_logs`テーブルから都度計算する正規化された設計を採用します。
  - これにより、データ不整合のリスクを根本的に排除し、アプリケーションロジックを簡潔に保ちます。パフォーマンスが問題になった時点で、非正規化（キャッシュ導入）を再検討します。
- **作業時間の履歴管理**:
  - 将来的な詳細分析やタイムライン表示機能を考慮し、すべての作業セッション（開始・停止時刻）を`time_logs`テーブルに記録します。
- **状態管理の明確化とシンプル化**:
  - タスクの状態（未着手, 実行中, 一時停止中など）は、`tasks.status`カラムのみで管理します。
  - 複数のカラムの組み合わせで状態を表現する設計（例: `status='active'` かつ `started_at IS NULL`）は、ロジックを複雑化させ、バグの温床となるため避けます。
  - `status`の値を明示的に分けることで、アプリケーション側での状態判定をシンプルかつ堅牢にします。
- **責務の分離**:
  - 「同時に実行できるタスクは1つだけ」という排他制御は、データベースの制約ではなく、**アプリケーション層のロジックで保証**します。
- **効率性 (順序管理)**:
  - ドラッグ＆ドロップによるタスクやカテゴリの並べ替えを効率的に処理するため、順序を管理する`position`カラムには`INTEGER`型ではなく`DOUBLE`型を採用します。
  - **`INTEGER`型の場合**: ある項目をリストの途中に挿入すると、それ以降のすべての項目の順序番号を更新する必要があり、データ量が増えるほどパフォーマンスが低下します。
  - **`DOUBLE`型の場合**: 項目を2つの既存項目の間に挿入する際、それらの`position`値の中間値（例: `1.0`と`2.0`の間に`1.5`）を新しい項目に割り当てるだけで済みます。これにより、書き込み処理が最小限（1行の更新）で完了し、UIの応答性が向上します。この手法は "Fractional Indexing" とも呼ばれ、高頻度の並べ替え操作に対して非常にスケーラブルです。

---

## テーブル定義

### 1. `categories` テーブル
ユーザーが作成するタスクの分類を管理します。

| カラム名 (Column) | データ型 (Type) | 説明 (Description) | 制約 (Constraints) |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | カテゴリーID | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `name` | `VARCHAR(255)` | カテゴリー名 | `NOT NULL`, `UNIQUE` |
| `position` | `DOUBLE` | 表示順序を管理するための数値。 | `NOT NULL` |
| `created_at` | `DATETIME` | 作成日時 | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `DATETIME` | 更新日時 | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` |

### 2. `tasks` テーブル
個々のタスクの詳細情報を管理します。

| カラム名 (Column) | データ型 (Type) | 説明 (Description) | 制約 (Constraints) |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | タスクID | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `category_id` | `INT` | 紐づくカテゴリーのID | `FOREIGN KEY (categories.id) ON DELETE CASCADE`, `NOT NULL` |
| `title` | `VARCHAR(255)` | タスクのタイトル | `NOT NULL` |
| `status` | `ENUM('todo', 'doing', 'paused', 'completed', 'trash')` | タスクの状態（未着手, 実行中, 一時停止, 完了, ゴミ箱） | `NOT NULL`, `DEFAULT 'todo'` |
| `position` | `DOUBLE` | カテゴリー内での表示順序。 | `NOT NULL` |
| `completed_at` | `DATETIME` | タスクの完了日時。未完了の場合はNULL。 | `NULLABLE` |
| `created_at` | `DATETIME` | 作成日時 | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `DATETIME` | 更新日時 | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` |

### 3. `time_logs` テーブル
個々の作業セッション（開始から停止まで）の履歴をすべて記録します。

| カラム名 (Column) | データ型 (Type) | 説明 (Description) | 制約 (Constraints) |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | ログID | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `task_id` | `INT` | 関連するタスクのID | `FOREIGN KEY (tasks.id) ON DELETE CASCADE`, `NOT NULL` |
| `start_time` | `DATETIME` | この作業セッションの開始時刻 | `NOT NULL` |
| `end_time` | `DATETIME` | この作業セッションの終了時刻。**実行中はNULL**。 | `NULLABLE` |

---

## ER図 (簡易)

```mermaid
erDiagram
    categories {
        INT id PK
        VARCHAR(255) name
        DOUBLE position
        DATETIME created_at
        DATETIME updated_at
    }

    tasks {
        INT id PK
        INT category_id FK
        VARCHAR(255) title
        ENUM('todo', 'doing', 'paused', 'completed', 'trash') status
        DOUBLE position
        DATETIME completed_at
        DATETIME created_at
        DATETIME updated_at
    }

    time_logs {
        INT id PK
        INT task_id FK
        DATETIME start_time
        DATETIME end_time
    }

    categories ||--|{ tasks : "has"
    tasks ||--|{ time_logs : "has"
```
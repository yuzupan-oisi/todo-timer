# APIエラーハンドリング詳細設計書

## 1. はじめに

### 1.1. 本書の目的

本書は、「todo-timer」プロジェクトにおけるAPIのエラーハンドリングと入力バリデーションの強化に関する詳細設計を定義するものです。
現在のAPIはエラーハンドリングが不十分であり、フロントエンドでのエラー表示の不統一や、障害調査の困難性といった課題を抱えています。

この設計に基づき、API全体で統一されたエラーハンドリング機構を導入することで、以下の実現を目指します。

*   **ユーザー体験の向上**: フロントエンドで一貫性のある適切なエラーフィードバックを提供します。
*   **開発者体験の向上**: バックエンド・フロントエンド間の連携を円滑にし、エラーの仕様を明確にします。
*   **保守性・信頼性の向上**: エラー処理を共通化し、堅牢なシステム基盤を構築します。また、詳細なエラーログにより、迅速な障害調査を可能にします。

### 1.2. 前提情報

*   **プロジェクト名**: todo-timer
*   **目的**: API全体で統一されたエラーハンドリング機構を導入し、堅牢性と開発者体験を向上させる。
*   **対象システム**:
    *   バックエンド: FastAPI (Python)
    *   フロントエンド: Next.js (TypeScript)
    *   データベース: MySQL
*   **APIドキュメント**: なし (本書が設計を兼ねる)
*   **対象APIエンドポイント**:
    *   `POST /categories/`: カテゴリ作成
    *   `POST /tasks/`: タスク作成

## 2. 全体方針・共通設計

### 2.1. エラーレスポンス形式の統一

APIがエラーを返す場合、HTTPステータスコードに加え、レスポンスボディとして以下の構造を持つJSONを返却します。

```json
{
  "code": "RESOURCE_NOT_FOUND",
  "message": "指定されたリソースが見つかりませんでした。",
  "details": [
    {
      "field": ["path", "category_id"],
      "message": "指定されたIDのカテゴリは存在しません。"
    }
  ]
}
```

*   **`code` (string)**: プログラムでエラー種別を識別するためのユニークなエラーコード。
*   **`message` (string)**: ユーザーに提示することを想定した、簡潔で分かりやすい日本語のエラーメッセージ。
*   **`details` (array, optional)**: エラーの詳細情報。主にバリデーションエラー時に、どの項目がどのような理由でエラーになったかを示すために使用します。
    *   `field`: エラーが発生したフィールド。FastAPIの`RequestValidationError`の`loc`に相当します。
    *   `message`: そのフィールド固有の具体的なエラー内容。

### 2.2. HTTPステータスコードの利用方針

エラーの種類に応じて、以下のHTTPステータスコードを使い分けます。

| ステータスコード | 名称 | 利用シーン |
| :--- | :--- | :--- |
| `400 Bad Request` | 不正なリクエスト | リクエストの構文が無効な場合。JSONの形式が不正など。 |
| `422 Unprocessable Entity` | 処理できないエンティティ | リクエストの構文は正しいが、意味的に処理できない場合。**入力バリデーションエラー**で主に使用します。（例: 値の範囲外、存在しない関連リソースのID指定） |
| `404 Not Found` | 未検出 | リクエストURIで指定されたリソースそのものが存在しない場合。（例: `GET /categories/999` など） |
| `409 Conflict` | 競合 | リソースの現在の状態と競合するリクエストが行われた場合。（例: ユニーク制約違反） |
| `500 Internal Server Error` | サーバー内部エラー | データベース接続断やコードのバグなど、サーバー側で発生した予期せぬエラー。 |

### 2.3. エラーコード体系

レスポンスJSONに含める`code`は、`{リソース}_{状態}` のような命名規則を基本とし、直感的に理解できるものとします。

| エラーコード | 意味 | 主なHTTPステータス |
| :--- | :--- | :--- |
| `INPUT_VALIDATION_ERROR` | 入力バリデーションエラー | 422 |
| `RESOURCE_NOT_FOUND` | リソースが見つからない | 404 |
| `RESOURCE_CONFLICT` | リソースの競合 | 409 |
| `INTERNAL_SERVER_ERROR` | 予期せぬサーバーエラー | 500 |

### 2.4. ロギング方針

エラー発生時には、原因調査を迅速化するために以下のログを記録します。

*   **ログレベル `ERROR`**:
    *   **対象**: `500 Internal Server Error` となる予期せぬ例外すべて。
    *   **記録内容**: タイムスタンプ, リクエスト情報 (Method, URL, IP), **スタックトレース**, エラーメッセージ。ユーザーに返却しない詳細な情報を記録します。
*   **ログレベル `WARN`**:
    *   **対象**: `409 Conflict` など、ビジネスロジック上の重要なエラー。
    *   **記録内容**: タイムスタンプ, リクエスト情報, 発生したエラーの概要。
*   **ログレベル `INFO`**:
    *   **対象**: `422 Unprocessable Entity` (バリデーションエラー) や `404 Not Found`。
    *   **記録内容**: タイムスタンプ, リクエスト情報, エラーの概要。クライアント側の問題であり、サーバーの異常ではないためINFOレベルとします。

## 3. APIごとの詳細設計

### 3.1. カテゴリ API (`/categories`)

#### `POST /categories/` (カテゴリ作成)

| エラー発生条件 | HTTPステータスコード | レスポンスボディ例 (`code`と`message`) |
| :--- | :--- | :--- |
| `name`が空、または長すぎる (例: 256文字以上) | `422 Unprocessable Entity` | `code`: `INPUT_VALIDATION_ERROR`<br>`message`: "入力内容に誤りがあります。" |
| 既に同じ`name`のカテゴリが存在する | `409 Conflict` | `code`: `RESOURCE_CONFLICT`<br>`message`: "同じ名前のカテゴリが既に存在します。" |

### 3.2. タスク API (`/tasks`)

#### `POST /tasks/` (タスク作成)

| エラー発生条件 | HTTPステータスコード | レスポンスボディ例 (`code`と`message`) |
| :--- | :--- | :--- |
| `title`が空、または長すぎる (例: 256文字以上) | `422 Unprocessable Entity` | `code`: `INPUT_VALIDATION_ERROR`<br>`message`: "入力内容に誤りがあります。" |
| `category_id`に該当するカテゴリが存在しない | `422 Unprocessable Entity` | `code`: `INPUT_VALIDATION_ERROR`<br>`message`: "指定されたカテゴリは有効ではありません。" |

## 4. 実装方針

### 4.1. 共通エラーハンドリング機構 (バックエンド)

FastAPIの例外ハンドラ機能を利用して、エラー処理を一元化します。`main.py`に以下のハンドラを登録します。

1.  **カスタム例外クラスの定義**:
    ビジネスロジック層からのエラー通知を明確にするため、`app/exceptions.py` (新規作成) にカスタム例外を定義します。

    ```python
    # app/exceptions.py
    class ResourceNotFound(Exception):
        pass

    class ResourceConflict(Exception):
        pass
    ```

2.  **例外ハンドラの登録**:
    `main.py`で、各種例外を捕捉し、2.1で定義した統一形式のレスポンスを生成するハンドラを実装・登録します。

    ```python
    # app/main.py
    from fastapi import FastAPI, Request, status
    from fastapi.responses import JSONResponse
    from fastapi.exceptions import RequestValidationError
    from . import exceptions # カスタム例外をインポート

    app = FastAPI()

    # ... (ルーターのインクルードなど) ...

    # カスタム例外: Resource Not Found
    @app.exception_handler(exceptions.ResourceNotFound)
    async def resource_not_found_exception_handler(request: Request, exc: exceptions.ResourceNotFound):
        return JSONResponse(
            status_code=status.HTTP_404_NOT_FOUND,
            content={"code": "RESOURCE_NOT_FOUND", "message": str(exc) or "指定されたリソースが見つかりません。"},
        )

    # カスタム例外: Resource Conflict
    @app.exception_handler(exceptions.ResourceConflict)
    async def resource_conflict_exception_handler(request: Request, exc: exceptions.ResourceConflict):
        return JSONResponse(
            status_code=status.HTTP_409_CONFLICT,
            content={"code": "RESOURCE_CONFLICT", "message": str(exc) or "リソースが競合しています。"},
        )

    # バリデーションエラー
    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        # ... exc.errors() をパースしてdetailsを生成するロジック ...
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={"code": "INPUT_VALIDATION_ERROR", "message": "入力内容に誤りがあります。", "details": ...},
        )

    # 予期せぬエラー (500)
    @app.exception_handler(Exception)
    async def general_exception_handler(request: Request, exc: Exception):
        # ここでロギングを行う (スタックトレースを含む)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"code": "INTERNAL_SERVER_ERROR", "message": "サーバー内部でエラーが発生しました。"},
        )
    ```

### 4.2. 既存コードの修正方針

*   **`crud.py`**:
    *   リソース取得系の関数で、オブジェクトが見つからなかった場合に`None`を返している箇所を、`raise exceptions.ResourceNotFound("該当の〇〇が見つかりません。")` のように、カスタム例外をスローするように修正します。
*   **`routers/*.py`**:
    *   `crud`層で発生する可能性のあるDBの`IntegrityError`（ユニーク制約違反など）を`try...except`で捕捉し、`raise exceptions.ResourceConflict("同じ名前の〇〇が既に存在します。")` のように、カスタム例外に変換して再スローします。

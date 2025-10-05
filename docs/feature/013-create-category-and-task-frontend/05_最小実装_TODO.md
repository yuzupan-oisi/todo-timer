# 最小実装TODOリスト: カテゴリー・タスク作成機能（フロントエンド）

## 1. テストコードの修正
- [ ] `frontend/__tests__/CreateCategoryForm.test.tsx` を削除する。
- [ ] `frontend/__tests__/CreateTaskForm.test.tsx` を削除する。
- [ ] `frontend/__tests__/CategoryItem.test.tsx` に `isEditing` モードのテストケースを追加する。
- [ ] `frontend/__tests__/TaskItem.test.tsx` に `isEditing` モードのテストケースを追加する。

## 2. コンポーネントの実装・修正
- [ ] `frontend/components/Workspace.tsx` を詳細設計に基づいて修正する。
  - `pendingCategory` と `pendingTask` のStateを追加。
  - `handleAddNewCategory` と `handleAddNewTask` 関数を追加。
  - `handleCreateCategory` と `handleCreateTask` 関数を追加。
- [ ] `frontend/components/CategoryList.tsx` を詳細設計に基づいて修正する。
  - `pendingCategory` と `onCategoryCreate`, `onCancelCreate` Propsを追加。
  - `pendingCategory` が存在する場合、`CategoryItem` をレンダリングするロジックを追加。
- [ ] `frontend/components/TaskList.tsx` を詳細設計に基づいて修正する。
  - `pendingTask` と `onTaskCreate`, `onCancelCreate` Propsを追加。
  - `pendingTask` が存在する場合、`TaskItem` をレンダリングするロジックを追加。
- [ ] `frontend/components/CategoryItem.tsx` を詳細設計に基づいて修正する。
  - `isEditing`, `onCreate`, `onCancel` Propsを追加。
  - `isEditing` が `true` の場合、入力フォームを表示するロジックを追加。
- [ ] `frontend/components/TaskItem.tsx` を詳細設計に基づいて修正する。
  - `isEditing`, `onCreate`, `onCancel` Propsを追加。
  - `isEditing` が `true` の場合、入力フォームを表示するロジックを追加。

## 3. 備考
- 上記のタスクは、既存のテストがパスするように、かつYAGNI原則を遵守して最小限の実装を行います。
- 各タスク完了後、`frontend`ディレクトリで `npm test` を実行し、テストがパスすることを確認します。

# MVPコンポーネント機能一覧
ワイヤーフレームをもとに、必要なコンポーネントを洗い出したドキュメント
マークダウンのネストとコンポーネントのネストを対応させて記述
以下の形式で記述
``` markdown
## `コンポーネントA` (`<ComponentA />`)
- 機能：{機能一覧} (`handleFunction`, `onFunction`)
- 状態：{状態一覧} (`state`, `setState`)
### `コンポーネントA_A`（Aの子コンポーネント）
...
```

* 機能 (Function): WHAT (何をするか)
   * ユーザーができること、コンポーネントの役割。
* 状態 (State): MEMORY (何を覚えているか)
   * UIを変化させるために、コンポーネント自身が記憶しておく必要のある、時
     間変化するデータ。



# `メイン画面` (`<MainPage />`)
## `ヘッダー` (`<Header />`)
- 機能：
  - アプリ名の表示
## `ワークスペース` (`<Workspace />`)
- 状態 (state):
  - すべてのカテゴリー、タスクの情報 (`categories`, `tasks`)
  - 現在実行中のタスクID (`currentTaskId`, `setCurrentTaskId`)
### `タスクパネル` (`<TaskPanel />`)
#### `カテゴリーセクション` (`<CategorySection />`)
##### `カテゴリー追加ボタン` (`<CreateCategoryButton />`)
- 機能 (handler):
  - カテゴリーの追加 (`handleCreateCategory`)
##### `カテゴリーリスト` (`<CategoryList />`)
- 機能 (handler):
  - ドラッグアンドドロップによるカテゴリーの並べ替え (`handleReorderCategory`)
###### `カテゴリーアイテム` (`<CategoryItem />`)
- 機能 (props):
  - カテゴリー名の表示
  - タスクを追加 (`onAddTask`)
  - タスク全数、完了数の表示
  - 全タスク実施時間を表示

####### `タスクリスト` (`<TaskList />`)
- 機能 (handler):
  - ドラッグアンドドロップによるタスクの並べ替え (`handleReorderTask`)
######## `タスクアイテム` (`<TaskItem />`)
- 機能 (props):
  - タスク開始 (`onStartTask`)
  - タスク名表示
  - タスク実施時間表示
  - メニュー表示（ごみ箱へ機能） (`onOpenMenu`)
  - タスク実施時の背景色変更

####### `完了タスクセクション` (`<CompletedTaskSection />`)
- 機能：
  - 完了タスクリストの折りたたみ
- 状態 (state):
  - 折りたたみフラグ (`isCollapsed`, `setIsCollapsed`)
######## `完了タスクヘッダー` (`<CompletedTaskHeader />`)
- 機能 (props):
  - 折りたたみ・展開 (`onToggleCollapse`)
  - 折りたたみ・展開を示すアイコン表示
  - 完了タスク数に応じたアイコン表示
######## `完了タスクリスト` (`<CompletedTaskList />`)
- 機能 (handler):
  - ドラッグアンドドロップによる完了タスクの並べ替え (`handleReorderCompletedTask`)
######### `完了タスクアイテム` (`<CompletedTaskItem />`)
- 機能 (props):
  - タスクを戻す (`onRestoreTask`)
  - タスク名表示
  - タスク実施時間表示
  - メニュー表示（ごみ箱へ機能） (`onOpenMenu`)
- 状態 (state):
  - ホバー (`isHovered`, `setIsHovered`)

####### `ごみタスクセクション` (`<TrashSection />`)
- 機能：
  - ごみタスクリストの折りたたみ
- 状態 (state):
  - 折りたたみフラグ (`isCollapsed`, `setIsCollapsed`)
######## `ゴミタスクヘッダー` (`<TrashHeader />`)
- 機能 (props):
  - 折りたたみ・展開 (`onToggleCollapse`)
  - 折りたたみ・展開を示すアイコン表示
####### `ごみタスクリスト` (`<TrashList />`)
- 機能 (handler):
  - ドラッグアンドドロップによるごみタスクの並べ替え (`handleReorderTrash`)
######## `ごみタスクアイテム` (`<TrashItem />`)
- 機能 (props):
  - タスクを戻す（完了or完了済み） (`onRestoreTask`)
  - タスク名表示
  - タスク実施時間表示
  - メニュー表示（ごみ箱へ機能） (`onOpenMenu`)
- 状態 (state):
  - ホバー (`isHovered`, `setIsHovered`)

### `サイドパネル` (`<SidePanel />`)
#### `対象タスク表示` (`<CurrentTaskDisplay />`)
- 機能：
  - 対象タスクのカテゴリー表示
  - 対象タスク名表示
#### `タイマー` (`<Timer />`)
##### `タイマー表示` (`<TimerDisplay />`)
- 機能：
  - タスク実施時間を示すタイマー表示
  - タイマーの手動編集（タイマー停止時）
##### `タイマーコントロール` (`<TimerControls />`)
- 機能 (handler):
  - タイマーの一時停止、再開 (`handleToggleTimer`)
  - 対象タスクの完了 (`handleCompleteTask`)


# 汎用コンポーネント

| コンポーネント名 | 説明 | 設計書での使用箇所 |
| :--- | :--- | :--- |
| **`Button`** | クリック可能な操作の基本単位。アイコンのみ、テキストのみ、アイコン＋テキストなど、複数のバリエーションが考えられます。 | カテゴリー追加、タスク開始、タスク完了、メニューアイコンなど、多数。 |
| **`Card` / `Panel`** | コンテンツを囲む枠。影や角丸などのスタイルを持ちます。 | `タスクパネル`、`サイドパネル`の基礎部分。 |
| **`Icon`** | アイコンを表示するためのコンポーネント。SVGを扱うことが多いです。 | 折りたたみアイコン、メニューアイコン、ゴミ箱アイコンなど。 |
| **`Accordion`** | コンテンツの表示・非表示を切り替える折りたたみ要素。 | `完了タスクセクション`、`ごみタスクセクション`。 |
| **`DropdownMenu`** | ボタンクリック時に表示されるメニュー。 | `タスクアイテム`などの「メニュー表示」機能。 |
| **`Input` / `TextField`** | 文字入力フィールド。将来的にはタスク追加や編集で使用が想定されます。 | `カテゴリー追加ボタン`や`タスク追加`機能の実装時。 |
| **`DraggableList`** | ドラッグ＆ドロップで並べ替え可能なリスト。 | `カテゴリーリスト`、`タスクリスト`など。 |

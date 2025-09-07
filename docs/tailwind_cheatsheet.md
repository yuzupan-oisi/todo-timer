### **Tailwind CSS チートシート (Todo Timerプロジェクト向け)**

このプロジェクトで頻繁に使用が予測されるTailwind CSSのユーティリティクラスをまとめました。

#### **1. レイアウト (Layout)**
コンポーネントの配置や構造を定義します。

| カテゴリ | クラスの例 | 説明 |
| :--- | :--- | :--- |
| **表示形式** | `block`, `inline-block`, `flex`, `grid`, `hidden` | 要素の表示形式を指定します。`hidden`は非表示です。 |
| **Flexbox** | `flex-row`, `flex-col`, `items-center`, `justify-between`, `gap-4` | `flex`コンテナの挙動（方向、配置、間隔）を制御します。 |
| **Position** | `relative`, `absolute`, `fixed`, `top-0`, `left-0` | 要素の配置方法を指定します。 |
| **Z-Index** | `z-10`, `z-20`, `z-50` | 要素の重なりの順序（奥行き）を制御します。 |
| **Overflow** | `overflow-auto`, `overflow-hidden`, `overflow-y-scroll` | コンテンツが要素の境界を越えたときの処理を指定します。 |

#### **2. スペース (Spacing)**
要素の内側と外側の余白を調整します。

| カテゴリ | クラスの例 | 説明 |
| :--- | :--- | :--- |
| **Padding** | `p-4`, `px-2`, `py-1`, `pt-6` | 内側の余白。`p-`(全), `px-`(左右), `py-`(上下)のように指定します。 |
| **Margin** | `m-4`, `mx-auto`, `my-2`, `mb-6` | 外側の余白。`mx-auto`はブロック要素の水平中央揃えで多用します。 |
| **Space Between** | `space-x-4`, `space-y-2` | Flexbox/Gridの子要素間に均等な間隔を設けます。 |

#### **3. サイズ (Sizing)**
要素の幅と高さを設定します。

| カテゴリ | クラスの例 | 説明 |
| :--- | :--- | :--- |
| **Width** | `w-full`, `w-1/2`, `w-screen`, `w-fit`, `w-auto` | 幅を指定します。`w-full`は親要素の100%、`w-fit`はコンテンツ幅です。 |
| **Height** | `h-full`, `h-10`, `h-screen`, `h-fit`, `h-auto` | 高さを指定します。`h-screen`は画面全体の高さです。 |
| **Max/Min** | `min-w-0`, `max-w-md`, `min-h-screen` | 幅/高さの最小値・最大値を指定します。レスポンシブ対応で役立ちます。 |

#### **4. タイポグラフィ (Typography)**
テキストの見た目を調整します。

| カテゴリ | クラスの例 | 説明 |
| :--- | :--- | :--- |
| **Font Size** | `text-sm`, `text-base`, `text-lg`, `text-2xl` | 文字のサイズ。`text-base`が基本サイズです。 |
| **Font Weight** | `font-light`, `font-normal`, `font-medium`, `font-bold` | 文字の太さ。 |
| **Color** | `text-gray-900`, `text-white`, `text-blue-500` | 文字の色。 |
| **Text Align** | `text-left`, `text-center`, `text-right` | テキストの水平方向の揃え。 |
| **Line Clamp** | `line-clamp-2` | テキストを指定した行数で切り捨て、「...」を表示します。タスク名が長い場合に便利です。 |

#### **5. 背景・ボーダー・エフェクト (Appearance)**
要素の見た目を装飾します。

| カテゴリ | クラスの例 | 説明 |
| :--- | :--- | :--- |
| **Background Color** | `bg-transparent`, `bg-white`, `bg-gray-100`, `bg-slate-800` | 背景色。 |
| **Border Radius** | `rounded-md`, `rounded-lg`, `rounded-full` | 角の丸みを指定します。カードやボタンで多用します。 |
| **Border** | `border`, `border-2`, `border-gray-200`, `border-dashed` | 境界線の太さ、色、スタイル。 |
| **Shadow** | `shadow`, `shadow-md`, `shadow-lg`, `shadow-inner` | ドロップシャドウ。要素を立体的に見せます。 |
| **Opacity** | `opacity-50`, `opacity-100` | 要素の透明度。 |

#### **6. インタラクションと状態 (Interaction & States)**
ユーザー操作や状態変化に応じたスタイルを定義します。

| カテゴリ | クラスの例 | 説明 |
| :--- | :--- | :--- |
| **Hover** | `hover:bg-gray-100`, `hover:scale-105` | マウスカーソルが乗ったときのスタイル。 |
| **Focus** | `focus:ring-2`, `focus:ring-blue-500`, `focus:outline-none` | 要素がフォーカスされたときのスタイル。入力欄やボタンで重要です。 |
| **Active** | `active:bg-gray-300` | 要素がクリックされている間のスタイル。 |
| **Disabled** | `disabled:opacity-50`, `disabled:cursor-not-allowed` | 要素が無効化されたときのスタイル。 |
| **Cursor** | `cursor-pointer`, `cursor-not-allowed`, `cursor-wait` | マウスカーソルの形状。 |
| **Transition** | `transition`, `duration-300`, `ease-in-out` | `hover`などの状態変化を滑らかにします。 |

#### **7. ダークモード (Dark Mode)**
ダークモード用のスタイルを定義します。

| カテゴリ | クラスの例 | 説明 |
| :--- | :--- | :--- |
| **Dark Mode** | `dark:bg-gray-900`, `dark:text-white`, `dark:hover:bg-gray-700` | `darkMode: 'class'` 設定時、`<html>`に`dark`クラスがあると適用されます。 |

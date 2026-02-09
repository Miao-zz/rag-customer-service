# RAG ナレッジベース Q&A システム

ドキュメントをアップロードして知識ベースを構築し、AIがドキュメントの内容に基づいて質問に回答するインテリジェントカスタマーサービスシステムです。

## デモ画面

```
┌──────────────┬────────────────────────────────┐
│  📄 知識ベース  │        💬 チャット画面            │
│              │                                │
│  ファイル      │  ユーザー: 保証期間は？           │
│  アップロード   │                                │
│              │  AI: ドキュメントによると、         │
│  ドキュメント   │  保証期間は2年間です。            │
│  一覧         │       [引用: 製品マニュアル.pdf]   │
└──────────────┴────────────────────────────────┘
```

## 特徴

- **RAG（検索拡張生成）**: アップロードされたドキュメントのみに基づいて回答し、情報を捏造しません
- **複数フォーマット対応**: PDF / Word / Markdown / テキストファイルをサポート
- **セマンティック検索**: キーワード一致ではなく、意味的に関連するコンテンツを検索
- **引用元表示**: 回答の根拠となったドキュメントを明示
- **ドラッグ&ドロップ**: ファイルをドラッグするだけで簡単アップロード

## 技術スタック

### フロントエンド
| 技術 | 用途 |
|------|------|
| React 18 | UIコンポーネント構築 |
| Vite 5 | 開発サーバー・ビルドツール |
| Tailwind CSS 3 | スタイリング |
| react-markdown | AI回答のMarkdownレンダリング |

### バックエンド
| 技術 | 用途 |
|------|------|
| FastAPI | REST API フレームワーク |
| ChromaDB | ベクトルデータベース（セマンティック検索） |
| OpenAI API（通義千問） | テキスト埋め込み・チャット生成 |
| pypdf / python-docx | ドキュメント解析 |

## アーキテクチャ

```
ブラウザ (React:3000)
    │  /api/* リクエスト（Viteプロキシ）
    ▼
FastAPI サーバー (:8000)
    ├── /api/upload    → ファイル解析 → チャンク分割 → ベクトル化 → 保存
    ├── /api/chat      → セマンティック検索 → AI回答生成
    ├── /api/documents → ドキュメント一覧
    └── /api/documents/:id → ドキュメント削除
          │                    │
          ▼                    ▼
     ChromaDB              通義千問 API
    (ベクトルDB)            (LLM)
```

## セットアップ

### 必要条件
- Python 3.10+
- Node.js 18+
- 通義千問（DashScope）APIキー

### インストール

```bash
# リポジトリをクローン
git clone https://github.com/<your-username>/rag-customer-service.git
cd rag-customer-service

# バックエンドのセットアップ
cd backend
pip install -r requirements.txt
cp .env.example .env
# .env を編集して API キーを設定

# フロントエンドのセットアップ
cd ../frontend
npm install
```

### 起動

```bash
# ターミナル1: バックエンド起動
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# ターミナル2: フロントエンド起動
cd frontend
npm run dev
```

ブラウザで `http://localhost:3000` にアクセスしてください。

## プロジェクト構成

```
backend/
  .env.example          # 環境変数テンプレート
  requirements.txt      # Python依存パッケージ
  app/
    config.py           # 設定読み込み
    main.py             # FastAPIエントリーポイント・ルート定義
    models.py           # Pydanticデータモデル
    rag/
      loader.py         # ドキュメント解析（PDF/DOCX/MD/TXT → テキスト）
      chunker.py        # テキスト再帰分割（デフォルト500文字、重複50文字）
      store.py          # ベクトル保存・検索（OpenAI Embedding + ChromaDB）
      retriever.py      # セマンティック検索（top_k関連チャンク取得）
      generator.py      # LLM回答生成

frontend/
  src/
    App.jsx             # メインレイアウト
    api/index.js        # API通信関数
    components/
      ChatWindow.jsx    # チャットウィンドウ
      FileUpload.jsx    # ファイルアップロード・ドキュメント管理
      MessageBubble.jsx # メッセージバブル（Markdown対応）
```

## RAG の仕組み

**RAG（Retrieval-Augmented Generation）** は、LLMが回答する前にナレッジベースから関連情報を検索する手法です。

```
1. ドキュメントアップロード時:
   ファイル → テキスト抽出 → チャンク分割 → ベクトル化 → ChromaDB保存

2. 質問時:
   質問 → ベクトル化 → 類似チャンク検索 → 質問+チャンクをLLMに送信 → 回答生成
```

通常のLLMチャットとの違い：
- **通常のLLM**: 学習データの記憶に基づいて回答（ハルシネーションのリスク）
- **RAG**: アップロードされたドキュメントに基づいて回答（根拠のある回答）

## ライセンス

MIT

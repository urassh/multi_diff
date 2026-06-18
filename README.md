# multi_diff_tool

左右 2 つの textarea を 1 組として、任意個の組に対して unified diff を生成し、すべての結果を 1 つのテキストとして bundle ・コピーできる Web アプリ。

- Vite + React + TypeScript (SPA)
- Vercel デプロイ対応

## 開発

```bash
npm install
npm run dev
```

## ビルド

```bash
npm run build
npm run preview
```

## Vercel デプロイ

Vercel のプロジェクト設定で以下を指定する (Vite プリセットで自動検出可能):

- Framework Preset: `Vite`
- Build Command: `npm run build`
- Output Directory: `dist`

リポジトリのこのディレクトリ (`multi_diff_tool/`) を Root Directory として指定すること。

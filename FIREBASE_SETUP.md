# Firebase Google認証 + Firestore データ分離 対応メモ

友達と自分でデータを分けて管理できるように、Google認証(Firebase Auth)でログインし、
ユーザーごとにFirestoreへデータを保存する仕組みを実装中。

## 状況(2026-08-03時点)

コード実装は完了。**未コミット**(`git status`で確認可能)。
残っているのは Firebase コンソール側のセットアップと、値の受け渡しのみ。

## 実装済みのコード変更

- `src/firebase.js`(新規) — Firebase初期化。設定値は環境変数(`VITE_FIREBASE_*`)から読み込み
- `src/components/AuthGate.jsx`(新規) — 未ログイン時にGoogleログインボタンを表示するゲート
- `src/main.jsx` — `App`を`AuthGate`でラップ、ログイン済みユーザーを`user`propとして渡す
- `src/App.jsx` — Firestore同期を追加
  - 初回ログイン時: ブラウザのlocalStorageに既存データがあればFirestoreへ引き継ぐ(データ消失防止)
  - 2回目以降: `users/{uid}` ドキュメントを正として読み込み・書き込み
  - ヘッダーにユーザーのアイコンとログアウトボタンを追加
- `firestore.rules`(新規) — 本人(`request.auth.uid`)のドキュメントしか読み書きできない設定
- `.env.example`(新規) — 必要な環境変数一覧(値は空)
- `.github/workflows/deploy.yml` — ビルド時にGitHub Secretsから`VITE_FIREBASE_*`を注入
- `package.json` / `package-lock.json` — `firebase`パッケージ追加済み

ビルド確認済み(`npm run build`成功)。ローカルでの動作確認はまだ(Firebaseプロジェクト未作成のため)。

## 明日やること(ユーザー側の作業)

### 1. Firebaseコンソールでプロジェクト作成
https://console.firebase.google.com

1. 新規プロジェクト作成
2. `Build > Authentication` → `Sign-in method` → **Google** を有効化
3. `Build > Firestore Database` → データベース作成(本番環境モード、リージョン任意)
4. `プロジェクトの設定(⚙️)` → `マイアプリ` → `</> ウェブアプリを追加` → 表示される `firebaseConfig` の値をコピー
   - `apiKey` / `authDomain` / `projectId` / `storageBucket` / `messagingSenderId` / `appId`
5. `Authentication > Settings > 承認済みドメイン` に `kokiiiiiiii.github.io` を追加

### 2. コピーした値をClaudeに渡す
`.env` ファイルを作成してローカル動作確認する(`.env`は`.gitignore`済みなので安全)。

### 3. GitHubリポジトリにSecrets登録
リポジトリの `Settings > Secrets and variables > Actions` で以下6つを登録:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

### 4. Firestoreルールを反映
Firestoreコンソールの「ルール」タブに `firestore.rules` の内容をそのまま貼り付けて公開。

## 続きの作業の流れ(Claude側)

1. ユーザーから`firebaseConfig`の値を受け取る
2. `.env`作成 → `npm run dev`でGoogleログイン〜データ保存の動作確認
3. 問題なければコミット・プッシュ(GitHub Secretsが登録済みならそのままデプロイされる)
4. 実機(スマホのホーム画面追加後)でも動作確認

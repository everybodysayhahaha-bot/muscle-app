# 背中の筋肉と骨格

背中の種目で骨と筋肉がどう動くかを立体で見る、ホーム画面に置けるアプリ。診断・治療には使えません。

アプリ: https://everybodysayhahaha-bot.github.io/muscle-app/

「自分の動画」で撮った動画は、端末の中だけで処理・保存し、外へは送りません。

### YouTubeの動画を筋肉の図にする(「動画」→「選手の動きを分析する」)
- パソコンの Chrome / Edge: 埋め込みプレーヤーの画面を直接読み取ります。
- スマホ: ブラウザに画面を読み取る機能が無いので、画面録画を使います。アプリが動画のまわりに緑の枠を出して流し、録画を選ぶ(または Android の「共有」で送る)と、`film.js` が枠から動画の部分と使う範囲を見つけます。

## 筋肥大ログ(記録アプリ)
筋トレの重さ・回数・余力を記録し、次回の目標を出すアプリ。`log/` にあり、上のアプリとは別にホーム画面に置けます。

アプリ: https://everybodysayhahaha-bot.github.io/muscle-app/log/

記録は端末の中だけに保存し、外へは送りません。設計は `docs/log-app-design.html`。

## 直すとき
- `node tools/stamp.js`: ファイルを変えたら実行します。使っている端末に新しい中身が届くようになります。
- `node --test`: 計算、控え、指紋のテスト。

## ライセンス
- `body.bin` と `body.json`: BodyParts3D, © ライフサイエンス統合データベースセンター licensed under CC表示-継承2.1日本 (https://creativecommons.org/licenses/by-sa/2.1/jp/) を軽量化・関連付け・着色したもの。同じライセンスです。
- `three.min.js` と `OrbitControls.js`: three.js (MIT)。`three-LICENSE.txt`
- `vision.js`、`vision_wasm.js`、`vision_wasm.wasm`、`pose.task`: MediaPipe (Apache License 2.0)。`mediapipe-LICENSE.txt`

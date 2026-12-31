# 掲載先を照合する / Check publication coverage

## 日本語

公開前に作品、採用版、掲載先、公開範囲、投稿本文、画像の順序と点数を一覧にします。掲載先は承認された計画から取り、過去の投稿履歴から推定しません。公開の許可は作品と媒体ごとに確認します。この教材は投稿しません。

| 作品の例 | 掲載先の例 |
| --- | --- |
| 読切と定時連載に共通 | X、Facebook、AI MANGA、MOOTOON、ジャンプルーキー！、pixiv、めちゃコミック クリエイターズ、アルファポリス、note |
| 読切だけに追加 | SAiSAiSAi、マンガノ |

この例では読切11媒体、定時連載9媒体です。各自の許可に合わせて [計画](examples/destinations.json) のコピーを作ります。承認後はその版を保存し、投稿できなかった媒体も計画に残します。媒体の条件、AI作品の申告、賞への自動応募、公開枠を投稿前に確認してください。

1. 読切は独立した作品として扉から結末までを読順に登録する想定です。設定画を添えるSNSでは本編の後に置きます。連載は既存の作品ID、日付、話ID、巻内のページ位置を照合します。例えば前日7本と当日4本を日別にまとめれば、2話に11本が入ります。話数だけで欠落を判定せず、表紙、見開き用の空白、サイトの案内ページを区別します。
2. 画像1枚の容量、1回に選ぶ全ファイルの合計、作品全体の上限を別々に確認します。例えば1回20MBまでの画面で8MBの画像を3枚選ぶと合計24MBです。追加に対応する画面では2枚と1枚に分け、登録済み枚数と順序を毎回照合します。エラー後は処理中・下書き・登録済みの確認を先に行います。
3. 送信前に媒体ごとの試行を記録します。応答不明なら同じ作品を再送せず、管理画面で作品と話のIDを確認します。審査中は申請を維持し、反映中は同じURLを後で開きます。別の媒体の確認は進めます。
4. 読者画面で作者・題名・公開範囲・AI表記・採用画像の順序と最終ページを照合します。連載は当日の題名と掲載位置も記録します。各媒体・各版の最新状態を1行にまとめ、試行履歴は別に残します。非公開の記録には必要な範囲だけを保存し、認証情報、個人名、公開範囲の除外リストを配布物に入れません。

## English

Make an approved list of destinations for each work and revision before posting. Preserve that list even when an upload fails. In this example both formats use X, Facebook, AI MANGA, MOOTOON, Jump Rookie!, pixiv, Mecha Comic Creators, AlphaPolis and note. The standalone story also uses SAiSAiSAi and Mangano. Make a personal copy of the [plan](examples/destinations.json) and check platform terms, AI disclosure, automatic award entry and daily allowances. These examples grant no permissions.

1. Keep standalone stories separate from serials. Check title page, story order and any approved social extras. In a serial, record the series, date, episode and page. Seven stories on one day and four on another may appear as two episodes. Exclude covers, layout blanks and platform end cards when counting stories.
2. Check the limits per image, per upload and per work. Three 8 MB files exceed a 20 MB upload limit. If the site supports appending, submit two files and then one, checking count and order at each step. After an error, check pending transfers, drafts and existing items first.
3. Record each attempt before sending. If the response is uncertain, inspect the work and episode IDs in the dashboard. Keep a pending application intact and revisit the same reader URL after processing. Continue checking other destinations independently.
4. Verify author, title, audience, AI disclosure and every page in the reader, including the last one. For a serial, check the latest title and position. Keep one current row per destination for the selected revision and a separate private attempt history. Never distribute credentials or private audience details.

## オフライン演習 / Offline exercise

```sh
node check-publication.mjs
node --test
```

[架空の結果 / Sample results](examples/publication.json) と計画の差を表示します。照合済み1件、申請中1件、反映中1件、記録のない8件で `complete` は `false` です。引数なしでは架空の例だけを読みます。実際の照合には計画JSON、結果JSONの順に必ず2つ指定します。終了コード0は集計の成功です。実際のサイトや画像は検査しません。

The sample has one verified destination, one pending review, one processing and eight missing. The report returns `complete: false`. With no arguments, both files are examples. For local records, supply both files in order, plan first and results second. Exit code zero means the report ran. This tool reads local JSON only and relies on your checks of the actual reader pages.

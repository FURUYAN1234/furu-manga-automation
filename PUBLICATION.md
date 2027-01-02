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

## AIの終了報告と実際の結果を比べる / Check the evidence separately

```sh
node delivery-guard.mjs examples/delivery-plan.json examples/delivery-menu.json
node delivery-guard.mjs examples/delivery-plan.json examples/delivery-ok.json
node --test
```

最初の検査では、メニューを開いた記録とクリックだけの記録が残ります。終了コードは1です。次は架空の3件すべてに確定と読者確認の記録がそろい、0になります。読めないファイルや不正な入力形式は2です。従来の簡易検査も使えます。新しい検査は計画に作品と版を固定し、媒体ごとにアカウント、公開範囲、画像点数、既知の個別URLとその先頭部分を指定します。新規投稿でIDが事前に分からない場合は、受け付けたIDと掲載先の現物を別に照合してください。この例で想定する末尾のIDは英数字とハイフン、下線だけです。URLの形と記録内容を検査するので、実際のページの確認は別途必要です。

1. 送信前に、依頼と照らして予定を保存します。媒体ごとに試行を一度だけ記録し、個別ページで照合した結果を別に残します。実際のサイトでは、フォームの中にある有効な確定ボタンを特定します。同名のメニュー、下書き、受付通知を公開の証拠に使いません。
2. `supervise.mjs` の親は初回を含め最大3回、子の終了後に記録を読み直します。練習ではローカルのファイルが投稿先の役割を果たします。試行だけ残った場合は照合専用です。実運用で記録が欠けたときは、先に送信履歴と掲載先を調べ、未着手と確かめた工程だけを許可と期限の範囲内で引き継ぎます。
3. 本人の停止・中止は自動復旧より優先します。例では作業フォルダーの `STOP` が次の操作を止めます。プログラムはこれを消しません。STOP.txt でも停止します。進行中の送信は取り消せないことがあるため、明示的な再開指示を受けてから現物を確認します。
4. サンプルの記録先にはハードリンクを作れるローカルディスクを使ってください。親ごと停止した場合は、次に同じコマンドが起動したときに続きます。常駐や予約はしません。実運用では起動元にも未完了を返し、理由、担当、次の確認時刻、確認先を残します。審査や認証を待つ間に、他の許可済み作業を進めます。時間切れの投稿を後日まとめて送りません。

The first audit exits 1 for a menu and a click. The second exits 0 for three complete fictional records. File or format errors exit 2. The stricter plan pins the work, revision, account, audience, image count and known individual HTTPS URL with its prefix per destination. For new posts, independently match the issued ID to the live page. The example accepts a single ID made of letters, digits, hyphens and underscores. Records cannot prove that a page exists. Check the actual reader view separately.

Use a local filesystem with hard link support. The parent gives the local worker at most three runs, checking receipts after each. The local files stand in for a publisher. Claim each attempt before submission. An attempt without confirmation requires a read-only lookup. In production, verify actual history before treating absent records as untouched work. Resume only within the original authorization and time window. A persistent `STOP` takes precedence over retries. Never clear an operator stop automatically. Check any in-flight action after explicit permission to resume. If the parent also stops, the next invocation reads the same files. No scheduler is installed. Surface open items, their owner and the next check to the caller. Keep unrelated work moving during reviews or outages.

操作履歴と掲載先の両方で、メニューを開いただけで送信していないと確定できた場合は、根拠を残す。元の指示で試行後の再操作が禁止されていれば再送しない。初回の確定操作がまだ許可され、期限内で、本人の停止指示もない場合に限り、その操作を一度だけ進める。

If history and the destination both prove that only a menu opened, preserve that evidence. Make the first submission only once, while authorized and in time. Never override a no-retry rule or a user stop.

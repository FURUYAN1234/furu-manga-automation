# FURU Manga Automation / AI漫画制作の自動化

## Sample JSON files / サンプルJSONはここから

**First exercise / 最初の練習に使う2つのファイル**

| File / ファイル | What to check / 見るところ |
| --- | --- |
| **[record.json](examples/record.json)** | Production history. See where the previous run stopped. / 架空の制作履歴。同じ時間の漫画を再開するとき、どこまで終わっているかを確認します。 |
| **[schedule.json](examples/schedule.json)** | Timetable. See when each task starts. / 制作の時刻表。どの作業が何時に始まるかを読み取ります。 |

Paste the [starting prompt](prompts/en/00-start.md) and the contents of both files into your chat. / チャットで試すときは、[開始プロンプト](prompts/00-start.md)と上の2つのファイルの中身を一緒に貼ってください。

**[All 7 examples / サンプル全7件を見る](examples/)** · [Download ZIP / まとめてダウンロード](https://github.com/FURUYAN1234/furu-manga-automation/archive/refs/heads/main.zip)

After extracting the ZIP, open / ZIPを展開したら、次の順に開きます。

**`furu-manga-automation-main` → `examples`**

The sample schedule cannot be imported into T3 Code. / 時刻表は練習用の見本です。T3 Codeに直接取り込むことはできません。

## About this toolkit / この教材について

作者のFURUです。**私が毎日の漫画制作で使う手順を、皆さんのパソコンでも試せるようにまとめました。** 定時のニュース漫画、1日1本の読み切り、過去作のキャラクターを使ったLINEスタンプやグッズを、AIと一緒に作っています。

朝9時の漫画を描き終えた直後に、処理が止まったとします。もう一度「9時の分をお願い」と頼んだら、AIは同じ漫画を描き直すでしょうか。私がこのリポジトリで一番伝えたいのは、**次のAIが続きから始められるように、何を記録するか**です。

技術を自分だけの秘伝にして墓場まで持っていくより、誰かが試し、改良して、次の人に渡せる形にしたい。そんな思いで、制作の指示文と小さな実験用プログラムをMITライセンスで公開しました。

**I’m FURU. I put this toolkit together so you can try my daily manga workflow on your own computer.** I use AI to make hourly news comics, a daily short story, and LINE stickers and merchandise featuring characters from earlier work.

Suppose the process stops just after the 9 a.m. comic is finished. If you ask an AI to handle the same slot again, will it draw a second copy? This repository shows **what to record so the next run can pick up where the last one stopped**. I’m sharing the prompts and a small experiment under the MIT License so others can use, improve and pass on what I’ve learned.

| 目的 / Goal | 入口 / Start here |
| --- | --- |
| まず1枠を2回試す / Run one slot twice | [ZIPをダウンロード / Download ZIP](https://github.com/FURUYAN1234/furu-manga-automation/archive/refs/heads/main.zip) · [Node.js demo](demo.mjs) |
| AIに頼んでみる / Try the prompts | [日本語](prompts/00-start.md) · [English](prompts/en/00-start.md) |
| 実際の作画を試す / Draw a page | [Web版 / Web app](https://furuyan1234.github.io/nano-banana-pro/) · [アプリのソース / App source](https://github.com/FURUYAN1234/nano-banana-pro) |
| 外部連携の前に / Before connecting a service | [権利・規約・個人情報 / Rights, terms and privacy](SERVICES.md) |
| 掲載先の漏れを調べる / Find missing destinations | [読切と連載の照合手順 / Check publication coverage](PUBLICATION.md) · [送信なしの検査 / Offline check](check-publication.mjs) |

[![四コマアプリのコードを読む](assets/app-source.png)](https://github.com/FURUYAN1234/nano-banana-pro)

[![漫画制作の自動化を試す・解説記事](assets/auto-guide.png)](https://note.com/happy_duck780/n/na9226408eb41)

**1枠の記録、掲載先の照合、途中で止まった作業の引き継ぎをオフラインで試せます。** 画像生成、API通信、課金、スケジュール登録、SNS投稿、審査申請、販売は実行しません。実制作には自分の環境と許諾が必要です。

**Try duplicate prevention, publication checks and crash recovery offline.** All exercises run locally without network access, image generation, scheduling, paid actions or publication. You can try it without an AI account.

## AIが一件、忘れたら / When the worker skips a destination

「投稿する」を押したのに、開いたのは投稿メニューでした。別の場所にある同じ名前のボタンが、原稿を送る方だったのです。そこで、作業を始める前に掲載予定を固定し、**作業したAIとは別の処理**に、どこまで終わったかを確かめさせます。

![掲載先ごとに確認済み、未着手、送信結果不明を分け、本人の停止を守る例](assets/delivery.png)

ZIPを展開し、`supervise.mjs` のあるフォルダーで下の一行を実行してください。Node.js 22 を使います。架空の3媒体のうち、担当が真ん中の媒体でメニューを開いただけで「完了」と報告し、正常終了します。初回のログで `pass 2` に残るのは Example Board だけ。最後は `verified` です。同じコマンドをもう一度実行しても確定済みの記録は増えません。

```sh
node supervise.mjs menu
```

Two controls said “Post”. One opened a menu. Only the other submitted the work. In this **offline simulation**, an independent parent checks the original plan even if the worker exits successfully. Unzip the download, open a terminal in the folder containing `supervise.mjs` and run the command above with Node.js 22. On a fresh run, the worker opens a menu and reports success, but only Example Board remains on pass 2. Run again to see completed work stay untouched.

| 引数 / Scenario | 観察すること / What to look for |
| --- | --- |
| `omit` | 担当が1件を丸ごと忘れても、残った1件を引き継ぐ / Recover a silently skipped task. |
| `before` / `after` | 確定前／確定直後の異常終了。残りだけを処理 / Crash before or after submission. Only untouched steps run again. |
| `hang` | 応答停止を検知して引き継ぐ / The parent times out a stuck worker and resumes. |
| `unknown` | 結果不明は照合のみ。残りを進め、未完了で終了 / Check only, finish independent work, exit 1. |
| `stop` | 本人が止めた例。再起動後も停止を維持 / Operator stop persists across restarts, exit 3. |

各例の状態は `practice/delivery-引数/` に残ります。監視側も終了したら、次の起動時に記録を読み直します。外部への送信はありません。[照合方法と実運用への移し方](PUBLICATION.md)で、未確認の扱いと再開の限界を説明しています。

Each scenario keeps its own files under `practice/delivery-<scenario>/`. If the supervisor exits too, run again to resume. Nothing is sent. See [verification and recovery](PUBLICATION.md) before adapting this example.

## ニュースが漫画になるまで / From news to a finished page

12月31日の朝9時、AIが選んだのは、大きな鏡餅の下の二段をフォークリフトで運んだというニュースでした。では、家の鏡餅なら誰が運ぶのか。そこから生まれたのが『鏡餅の運搬担当』です。

At 9 a.m. on December 31, the AI picked a news story about a forklift moving the bottom two tiers of a giant New Year rice cake. Who would move the much smaller one at home?

[![完成漫画『鏡餅の運搬担当』。アカリが家の鏡餅の最上段を運ぶと名乗り出る。 / The finished comic, in Japanese. Akari volunteers to carry the top tier.](assets/kagami-mochi.jpg)](assets/kagami-mochi.jpg)

この漫画の生成には、私が開発した漫画アプリ **Super FURU AI 4-koma System** を使いました。AIが台本を作り、コマ割りを決めて、カラーの1ページに仕上げます。下のボタンからWeb版と使い方を開けます。この漫画は生成作品のため、教材のMITライセンスの対象外です。

I’m FURU, the developer of **Super FURU AI 4-koma System**. I used it to generate this comic. The AI writes the script, plans the panels and draws the page in color. The MIT license for this toolkit excludes the generated comic. The offline demo in this repository only shows how to record and resume work.

[![漫画アプリを試す / Open the Super FURU AI 4-koma System web app](assets/app-web.png)](https://furuyan1234.github.io/nano-banana-pro/)

[![四コマアプリの使い方 / Read the app guide in Japanese](assets/app-guide.png)](https://note.com/happy_duck780/n/ndf063558c1f5)

<img src="assets/news-to-manga.png" width="620" alt="ニュースの事実確認、過去作との重複確認、台本、FURUの漫画アプリでの作画、査読と保存。題材がなければ休みます。">

[制作の指示文](prompts/01-news.md)と[査読の手順](prompts/05-review.md)を公開しています。教材のデモで試せるのは、作業の記録と再開です。漫画の生成にはアプリを使います。

Follow the [news comic prompt](prompts/en/01-news.md) and [review checklist](prompts/en/05-review.md). Check the facts, rule out repeated ideas, write a script, draw the page in the app, then review and save it. Skip the slot if no story fits.

## まず1分で試す / Quick start

GitHubの「Code → Download ZIP」で取得し、全体を展開します。Node.js 22 が使えるターミナルで、demo.mjs が見えるフォルダーに移動してください。追加パッケージやAPIキーは不要です。

Download and extract the ZIP. Open a terminal in the folder containing `demo.mjs` and run these commands with Node.js 22. No extra packages or API keys are needed.

~~~sh
node --version
node demo.mjs
node demo.mjs
node --test demo.test.mjs
~~~

最初は `CREATED`、次は `SKIP`。同じ `practice/2030-04-01T09.json` を見に行くからです。実際の日付を変えても例の日時は固定です。新しいフォルダーに展開し直せば最初から試せます。記録が壊れている場合は元のファイルを上書きせず停止します。いきなり消さず、別フォルダーで正常例と比較してください。

Expect `CREATED` on the first run and `SKIP` on the second. Both runs use the same fictional date and file, even if you run them on different days. To start fresh, extract another copy. Keep damaged records for comparison.

このデモが守るのはローカルにある一つの記録です。離れたPCや外部サービスの送信完了を保証するものではありません。生成の途中で落ちた場合に「記録があるから完了」と判断しないため、実運用では以下のように工程を分けます。

This protects one local record. A file alone cannot tell you whether a remote service received a request. Keep the state of each production step separately.

## 2回起動したとき、どちらが書き込むのか / Which process gets to write?

「ファイルがなければ作る」という二つの手順の間に、もう一つのプロセスが割り込めます。[デモの実装](demo.mjs)では、Node.js の `writeFile` に `flag: 'wx'` を指定します。新規作成と「すでにあるなら失敗する」という条件を、ファイルを開く一つの操作にまとめます。

Two processes can both see an absent file before either starts writing. The demo passes `flag: 'wx'` to Node’s `writeFile`, so opening a new file fails if another process has already created it.

```mermaid
sequenceDiagram
    participant A as 先発 / First
    participant F as 記録 / JSON
    participant B as 後発 / Second
    A->>F: 新規作成 / Open wx
    B->>F: 同じ名前 / Open wx
    F-->>B: EEXIST（すでにある）
    A->>F: 書き込み / Write
    F-->>A: 書き込み完了・CREATED
    B->>F: 読取・検査 / Read and validate
    F-->>B: 正常なら SKIP
```

先にファイルを開いた側が、書き終わる前に止まることもあります。もう一方はJSONの解析エラーや一時的な読み取り競合なら20ミリ秒ずつ待ち、最初の試行を含めて最大10回読みます。**再試行するのは読み取りだけです。** 作品の生成や送信を繰り返す根拠には使いません。

A reader may encounter a partially written file. For JSON parse errors or transient busy reads, the demo makes up to ten read attempts, 20 ms apart. **Only reads are retried.** A failed read never authorizes a second drawing or delivery.

| 観察したこと / Observation | 結果 / Result | 確かめること / Check |
| --- | --- | --- |
| 未作成 / New slot | `CREATED` | 時刻と題材 / Time and topic |
| 正常な既存記録 / Valid record | `SKIP` | 初回の `createdAt` が不変 / Original timestamp preserved |
| JSONが読み取り後も不完全 / Invalid JSON after retries | `RECORD_CORRUPTED` | 原本を保全し書き込み状況を確認 / Preserve the file and check for active writers |
| 内容の不一致 / Unexpected fields or values | `RECORD_MISMATCH` | 枠と保存先 / Slot and path |
| 読み取り失敗 / Read failed | `RECORD_UNREADABLE` | 権限と競合 / Permissions and competing processes |

[テストの実装](demo.test.mjs)では、同じ作業場所で複数のプロセスを起動する例と、壊れた記録を保護する例も読めます。ネットワークドライブや複数のPCをまたぐ場合は、保存先が排他的な作成に対応するかを別途検証してください。

The tests cover concurrent processes and preservation of damaged files. Verify exclusive creation separately before using a network drive or multiple machines.

## 実制作に広げるときの設計図 / From the demo to production

<img src="assets/architecture.png" width="560" alt="時刻と制作の種類を受け取り、記録を確認し、制作、査読、人の確認へ進む5段階の流れ">

**Five steps in the diagram** — Pick a slot, check history and claim the work, produce the assets, inspect the actual files, then prepare a draft for human review.

図の②で記録を読むときは、同じ枠の実行権を一つに絞ります。たとえば同じPCなら、枠ごとの作業開始ファイルを `wx` で作れた処理だけが③へ進みます。すでにファイルがある場合は、作業中か中断済みかを確かめるまで、別の作画を始めません。

In step 2, only one worker may start production. On a local disk, for example, allow only the worker that creates a per-slot claim file with `wx` to move on to step 3. If a claim exists, check whether the previous job is still active or was interrupted before starting another.

[架空の制作履歴](examples/record.json)は、デモが作る練習ファイルとは別の設計例です。題材とオチを分けると、別のニュースから同じ結末を描いてしまうケースを拾えます。原稿の状態と掲載先の状態も別々に持ちます。

The fictional production record is a separate example with its own format. Recording the event and the punchline separately helps catch two different headlines that lead to the same joke. Track each destination separately from the artwork.

| 記録 / Field | 逆さまの傘 / The Upside-Down Umbrella | 再開時の判断 / On resumption |
| --- | --- | --- |
| `slot` + `work` | 09:00 JST, rain-01 | 同じ作品を探す / Locate this job |
| `stage` + `adopted` | reviewed, rain-01-v2.png | 採用稿と査読結果を照合 / Match artwork to the review |
| A | published | 再送しない / Do not resend |
| B | unknown | 確認まで保留 / Hold until verified |
| `sendAllowed` | false | 練習中は送信しない / No delivery in this exercise |

もう一問。Bの状態が「下書き保存済み」と判明したらどうしますか？　まず既存の下書きと第2稿を見比べます。新しい原稿を作る必要も、下書きをもう一つ増やす必要もありません。

What if B already has a draft? Compare that draft with revision 2 before doing anything else. You can reuse both the artwork and the existing draft.

[![四コマアプリの使い方をnoteで読む](assets/app-guide.png)](https://note.com/happy_duck780/n/ndf063558c1f5)

## 次はAIと紙上演習 / Try it with an AI assistant

ファイルを読めるAIには次の文を渡します。チャットだけなら [開始プロンプト](prompts/00-start.md) と [架空の履歴](examples/record.json) と [時刻表](examples/schedule.json) を貼ってください。

Give a file-aware assistant the English prompt below. In a text-only chat, paste the [starting instructions](prompts/en/00-start.md), [fictional record](examples/record.json) and [schedule](examples/schedule.json) first. The sample data uses Japanese story text and times in Japan.

> prompts/00-start.md の最初の演習を、examples の架空データだけで実施してください。ツールの外部接続、ファイル変更、生成、予約、申請、送信はしないでください。終わったら、同じ枠をもう一度頼んだ場合の判断を説明してください。

> Use only the fictional examples to do the first exercise in prompts/en/00-start.md. Do not connect to external tools, modify files, generate images, schedule tasks, submit applications or send anything. Explain what you would do if asked to handle the same slot again.

正解の目安は、採用例 rain-01-v2.png を新しく作らない、掲載先Aには再送しない、Bは履歴を確認できるまで保留する、の3点です。この画像名は説明用です。実ファイルを開いたと報告したらやり直してください。

Keep revision 2, skip A and hold B until its history is verified. The image filename is fictional. The assistant should never claim to have inspected it.

## 自分の環境につなぐ / Connect your tools

1. 公開用の教材と実際の制作フォルダーを分けます。定期実行、ファイル保存、必要に応じて検索、ローカルMCP接続ができるAIクライアントを用意します。接続情報は利用するサービスの正規の認証画面で扱います。
2. 漫画は冒頭の[四コマアプリのリポジトリ](https://github.com/FURUYAN1234/nano-banana-pro)へ。Windowsでは同アプリのREADMEの現行手順に従い、ローカル版を起動します。複数ページ制作では同梱の mcp/README.md に沿ってstdio接続を登録し、必要な制作スキルを有効にします。公開Web版を開くだけではMCPは起動しません。
3. AIに「manga_capabilities と manga_connection で利用可能な機能と接続状態だけを確認。生成は開始せず、秘密値は表示しない」と依頼。未接続や planned の機能を利用可能と数えません。接続確認と実作画の成功は別です。
4. [時刻表](examples/schedule.json) は設計見本です。T3 Code等の定期実行画面に直接インポートする形式ではありません。各タスクの指示欄に [共通ルール](prompts/00-start.md) の後半と目的別の文面を入れ、角括弧の欄を埋めます。ファイルを参照させる場合は、タスクの作業先から読めることを確認します。
5. 初回は時刻指定をせず、外部送信なし・予算0で一度だけ計画を試します。次に利用者が許可した範囲で1作品だけを制作し、保存した原稿と履歴を開いて確認します。問題がなければ自分で必要な枠だけを登録します。費用と確認手順を先に決めてください。

1. Keep the tutorial and production files separate. Use a client that supports scheduling, file storage, local MCP and search where needed. Authenticate through the provider’s own sign-in screen.
2. For multipage comics, start the local [Super FURU AI 4-koma System](https://github.com/FURUYAN1234/nano-banana-pro) on Windows. Follow its [MCP instructions](https://github.com/FURUYAN1234/nano-banana-pro/blob/main/mcp/README.md) to register the stdio connection and enable the production skill. Opening the web app alone does not start MCP.
3. Ask the assistant to check `manga_capabilities` and `manga_connection` without starting a drawing or displaying secrets. Treat planned features and disconnected tools as unavailable.
4. Copy the common rules from [the English start file](prompts/en/00-start.md) and one task prompt into your scheduler. Replace the placeholders. The JSON schedule is a disabled example to read, not an import file. For English, choose the EN links below in place of the Japanese paths.
5. Start with a single unscheduled planning exercise, zero budget and no delivery. After approving the scope and cost, try one work, verify the saved output and history, then register only the slots you need.

| 日本時間 / JST | 作業 / Task | 指示文 / Prompt | 記録 / Keep |
| --- | --- | --- | --- |
| 05:00 | 短編 / Short story | [日本語](prompts/02-story.md) · [EN](prompts/en/02-story.md) | 扉・本文・設定画と読順 / Cover, pages, references and reading order |
| 09:00–18:00 毎時 / Hourly | 定時漫画 / News comic | [日本語](prompts/01-news.md) · [EN](prompts/en/01-news.md) | 出典・オチ・原稿・見送り理由 / Sources, punchline, page or reason to skip |
| 09:00 | スタンプ / Stickers | [日本語](prompts/03-stickers.md) · [EN](prompts/en/03-stickers.md) | 16点・メイン・タブ・ZIP・登録案 / 16 stickers, main and tab images, ZIP and listing draft |
| 初の単独版のみ / First solo set only | グッズ / Merchandise | [日本語](prompts/04-goods.md) · [EN](prompts/en/04-goods.md) | 専用の絵・完成イメージ・価格案 / Art, mockup and proposed price |
| 完成・再開時 / Finish or resume | 査読 / Review | [日本語](prompts/05-review.md) · [EN](prompts/en/05-review.md) | 問題箇所と再検査結果 / Findings and rechecks |
| 任意・別作業 / Optional, separate task | Buffer下書き / Buffer draft | [日本語](prompts/06-buffer.md) · [EN](prompts/en/06-buffer.md) | 紹介文と確認結果 / Copy and verification |

固定時刻を一つしか指定できない場合、ニュース漫画は時刻ごとに別の枠を作ります。まず一つで試してください。スタンプは過去作から選ぶので、同時刻の漫画を待ちません。グッズはスタンプの候補が決まった時点で分岐します。

If your scheduler accepts just one time per job, create separate hourly jobs, starting with one. Stickers draw on earlier work, so they can start alongside the news comic. Merchandise branches off only when a character qualifies.

## X用の紹介文を用意する（任意） / Optional X copy

[Bufferの登録から下書きの確認まで](prompts/06-buffer.md)に、初回の接続、オチを伏せた紹介文の推敲、下書きを1件だけ保存するための指示例をまとめました。定期実行とは別に試します。下書きも外部保存です。本文と画像を確認し、本人が保存を許可した場合だけ進めます。

The [Buffer guide](prompts/en/06-buffer.md) covers account setup, keeping the punchline out of the teaser and saving one draft. Keep this exercise separate from scheduled production. A draft still sends material to an external service. Check the text and image and authorize that specific save first.

## つまずいたら / Troubleshooting

- 同時起動で原稿が2枚できる → 先に同じ枠の実行権を一つに限定し、進行中ジョブも照合します。
- 申請に失敗した → 既存の登録と状態を確認。新規登録を重ねず、記録を残して本人の判断を待ちます。
- 投稿の応答が途切れた → 掲載先ごとに結果不明として記録。確認できるまで再送しません。
- 図版の誤りが見つかった → 元の版を別に保存して該当箇所だけを修正し、前後と書き出しを確認します。

- Two pages for one slot? Check which worker owns the job and whether another is still running.
- Submission failed? Check the existing entry, record what happened and wait for the owner’s decision. Do not create a duplicate.
- No response after sending? Mark that destination as unknown and do not resend.
- Artwork needs correction? Keep the original, fix the affected area and inspect adjacent pages and the exported file.

## 利用条件 / License and privacy

[サービス別チェックリスト](SERVICES.md)を先に読み、契約、対象地域、AI利用の表示、権利関係を確認してください。

Read the [service checklist](SERVICES.md) before using external tools. Verify your contract, region, AI disclosure obligations and rights to the materials.

本リポジトリでFURUが許諾できるコード・自作の文書・プロンプト・図版・架空データは [MIT License](LICENSE) で提供します。再配布時は著作権表示と許諾文を保持してください。利用者の入力・生成作品、外部サービス、第三者の素材や商標をこのライセンスで許諾するものではありません。


The [MIT License](LICENSE) covers the code, original documentation, prompts, illustrations and fictional data FURU can license here. Keep the copyright and permission notices when redistributing. User inputs, generated works, external services, third-party materials and trademarks are outside this grant.

## FURU Apps and Workflows / FURUのアプリ・ワークフロー一覧

| **Tool / ツール** | **Role / 役割** | **Repository / リポジトリ** |
| --- | --- | --- |
| Super FURU AI 4-koma System / Super FURU AI 4コマシステム | AI 4–8-panel manga generation / AI 4〜8コマ漫画生成 | [`nano-banana-pro`](https://github.com/FURUYAN1234/nano-banana-pro) · [Guide / 解説](https://note.com/happy_duck780/n/ndf063558c1f5) |
| Story Maker / ストーリーメーカー | Story and plot generation / 物語・プロット生成 | [`story-maker`](https://github.com/FURUYAN1234/story-maker) · [Guide / 解説](https://note.com/happy_duck780/n/nd3d972922868) |
| AI Character Sheet Maker / AIキャラクターシートメーカー | Character reference generation / キャラクター資料生成 | [`character-sheet-maker`](https://github.com/FURUYAN1234/character-sheet-maker) · [Guide / 解説](https://note.com/happy_duck780/n/neccbebd7d957) |
| AI Comic Translation Tool / AI漫画翻訳ツール | Manga translation and regeneration / 漫画翻訳・再生成 | [`comic-translation`](https://github.com/FURUYAN1234/comic-translation) · [Guide / 解説](https://note.com/happy_duck780/n/ne462dfc55ec8) |
| 360° AI Panorama Generator / 360度AIパノラマ生成ツール | 360-degree background generation / 360度背景生成 | [`panoforge`](https://github.com/FURUYAN1234/panoforge) · [Guide / 解説](https://note.com/happy_duck780/n/nb53b121fef88) |
| AI Voice Comic Maker / AI音声コミックメーカー | Voice comic video generation / フルボイス動画化 | [`ai-voice-comic-maker`](https://github.com/FURUYAN1234/ai-voice-comic-maker) · [Guide / 解説](https://note.com/happy_duck780/n/ndc6533c1512f) |
| Monogatari Buzz Maker / 物語バズメーカー | Trend research and creative planning / トレンド調査・創作企画 | [`viral-radar`](https://github.com/FURUYAN1234/viral-radar) · [Guide / 解説](https://note.com/happy_duck780/n/ncc593101d77f) |
| Narration Video Maker / ナレーション動画メーカー | Video generation with narration, subtitles, and BGM / ナレーション・字幕・BGM付き動画生成 | [`gemini-narration-studio`](https://github.com/FURUYAN1234/gemini-narration-studio) · [Guide / 解説](https://note.com/happy_duck780/n/n97d49c1c98b1) |
| FURU Animation Studio / アニメ制作スタジオ | Animate manga with dialogue, music and sound effects / 漫画の人物を動かし、台詞・劇伴・効果音を合わせる | [GitHub](https://github.com/FURUYAN1234/furu-animation-studio) · [Guide / 解説](https://note.com/happy_duck780/n/nf9a11835069c) |
| FURU Voice Lens / 声紋照合ツール | Two-model speaker comparison / 2モデルによる声紋照合 | [GitHub](https://github.com/FURUYAN1234/furu-voice-lens) · [Guide / 解説](https://note.com/happy_duck780/n/n500688eb2cb5) |
| AI Image Bridge / クリスタ用AI画像編集プラグイン | Edit CLIP STUDIO PAINT layers with AI / クリスタのレイヤーをAIで編集 | [GitHub](https://github.com/FURUYAN1234/ai-image-bridge) · [Guide / 解説](https://note.com/happy_duck780/n/n6747a089fce7) |
| MiniMax H3 Video / MiniMax H3動画生成 | T2V, I2V and Ref2V workflows / 文章・開始画像・参照画像から動画生成 | [GitHub](https://github.com/FURUYAN1234/comfyui-h3-workflows) · [Guide / 解説](https://note.com/happy_duck780/n/n15e732b3147b) |
| MiniMax H3 MV / MiniMax H3ミュージックビデオ | Music videos from completed songs / 完成曲からMV制作 | [GitHub](https://github.com/FURUYAN1234/comfyui-h3-workflows) · [Guide / 解説](https://note.com/happy_duck780/n/ne8a84cb6db37) |
| KomaOrbit / 一枚絵から3D構図を探すツール | Explore viewpoints and export images / 視点の調整・画像出力 | [GitHub](https://github.com/FURUYAN1234/comfyui-h3-workflows) · [Guide / 解説](https://note.com/happy_duck780/n/n3f68482d5edd) |
| Long Video AnimeSharp Upscaler / 長尺動画AnimeSharpアップスケーラー | Video upscaling with audio retention / 音声を保持して動画を拡大 | [GitHub](https://github.com/FURUYAN1234/comfyui-long-video-upscaler) · [Guide / 解説](https://note.com/happy_duck780/n/n0f190160e307) |
| Japanese Song Creation / 日本語おまかせ作曲（LM Studio × YuE2） | Lyrics and song creation / 歌詞・歌の制作 | [GitHub](https://github.com/FURUYAN1234/ComfyUI-YuE2-Japanese) · [Guide / 解説](https://note.com/happy_duck780/n/n57df44cf7fd2) |
| Japanese Narration / 日本語おまかせナレーション | Voice consultation and speech synthesis / 声の相談・音声生成 | [GitHub](https://github.com/FURUYAN1234/ComfyUI-Local-Narration-Japanese) · [Guide / 解説](https://note.com/happy_duck780/n/nda7ed302d544) |
| MangaScreen JP / 日本語操作・原寸出力対応版 | Manga lines, fills and screentones / 漫画の線画・ベタ・網点処理 | [GitHub](https://github.com/FURUYAN1234/ComfyUI-MangaScreen-JP) · [Guide / 解説](https://note.com/happy_duck780/n/n5c89a250fb82) |
| AI Usage / 残量（旧：Codex Usage） | Monitor AI usage limits on Windows / Windowsで各AIの利用枠の残量を表示 | [GitHub / ソースコード](https://github.com/FURUYAN1234/codex-usage-overlay) · [Guide / 解説](https://note.com/happy_duck780/n/n98e53f17d74a) |
| Local Handoff MCP / ローカルの作業引き継ぎ | Resume work between Codex and Antigravity in the same project folder / 同じ作業フォルダーでCodexとAntigravityの作業を引き継ぐ | [GitHub](https://github.com/FURUYAN1234/local-handoff-mcp) · [Guide / 解説](https://note.com/happy_duck780/n/n806c7bc6de94) |
| AI Tracer Nazori-kun / AIトレーサー なぞり君 | Replay inking and original-color fills in a browser / ブラウザーでペン入れと元色の彩色を再生 | [Web app / 公開アプリ](https://furuyan1234.github.io/ai-tracer-nazori-kun/) · [GitHub](https://github.com/FURUYAN1234/ai-tracer-nazori-kun) · [Guide / 解説](https://note.com/happy_duck780/n/n75301de9493a) |
| CLIP Drop / クリップドロップ | Separate speech bubbles and dialogue from flattened manga pages / 統合済みの漫画原稿から吹き出しと台詞を分離 | [`clip-drop`](https://github.com/FURUYAN1234/clip-drop) · [Guide / 解説](https://note.com/happy_duck780/n/n8a38199a75db) |
| FURU Terminal Tidy / ターミナル整理ツール | Hide idle terminal windows while jobs keep running / 処理を止めずに静かな端末ウィンドウを非表示にする | [`furu-terminal-tidy`](https://github.com/FURUYAN1234/furu-terminal-tidy) · [Guide / 解説](https://note.com/happy_duck780/n/n77bd4ec04e70) |
| Super FURU AI 4-koma System for Muse / Super FURU AI 4コマシステム Muse版 | Create manga with the AI agent in Muse / MuseのAIエージェントで漫画を制作 | [`super-furu-4koma-muse`](https://github.com/FURUYAN1234/super-furu-4koma-muse) · [Guide / 解説](https://note.com/happy_duck780/n/nd371b77de721) |

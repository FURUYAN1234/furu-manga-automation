# FURU Manga Automation / AI漫画制作の自動化

**漫画は第2稿で決まり。紹介文だけ「オチを伏せて」と頼み直した。次の担当に、何を渡しますか？**

FURUです。毎日作っているニュース漫画や短編のほか、過去の登場人物からLINEスタンプやグッズを作るときにも、途中で担当が替わります。私が引き継ぐのは、採用した原稿、どんな条件で読んだか、その後に変わった点です。ここでは架空の漫画で、続きをどこから始めるか試せます。

**The second draft is final. Then the author asks for a teaser that keeps the ending secret. What should the next editor check?**

I’m FURU. I make news comics, short stories, stickers and merchandise. This kit lets you practice handing over a job with the chosen artwork, the instructions used to review it and the changes since then. All sample runs stay on your computer.

## 最初に開くファイル / Your first two files

[制作履歴 record.json](examples/record.json) と [時刻表 schedule.json](examples/schedule.json) を開き、[日本語の開始文](prompts/00-start.md)とともにAIに渡します。ZIPでは `furu-manga-automation-main/examples/` にあります。[サンプル全8件](examples/) · [最新版ZIP](https://github.com/FURUYAN1234/furu-manga-automation/archive/refs/heads/main.zip)

Open the two files above and paste them into your assistant with the [English starter](prompts/en/00-start.md). Download the ZIP to run the exercises locally. The timetable is fictional and disabled.

「朝9時の『逆さまの傘』を続けて」と伝えてみてください。第2稿を残し、公開済みのAはそのまま、結果が分からないBの履歴を確認する、という答えなら筋が通ります。Bに下書きがあれば採用稿と見比べます。サンプルの画像名は架空なので、絵を見たとは言えません。

Ask for the 9 a.m. umbrella comic. Keep draft two, leave published destination A alone and look up B. If B already has a draft, compare it with the chosen copy. The sample names a fictional image. No one has inspected its pixels.

[![四コマアプリのコードを読む](assets/app-source.png)](https://github.com/FURUYAN1234/nano-banana-pro)

[![漫画制作の自動化を試す・解説記事](assets/auto-guide.png)](https://note.com/happy_duck780/n/na9226408eb41)

## 紹介文を直す実験 / Which review still counts?

![紹介文の条件だけが変わった例。原稿の確認は残し、紹介文を読み直す。 / Only the teaser needs a new review.](assets/desk.png)

ZIPを展開し、Node.js 22のターミナルで `recheck.mjs` があるフォルダーに移ります。追加パッケージもAPIキーも不要です。

Extract the ZIP. Open a terminal in the folder containing the scripts and use Node.js 22. No dependencies or API keys are needed.

~~~sh
node recheck.mjs
~~~

[練習用データ](examples/desk.json)では、絵を見た人は「4コマ目に開いた傘が一本」と記録しました。紹介文の担当は「天気に触れる」という条件で読んでいます。その後で条件が「オチを伏せる」に変わり、文章も差し替わりました。

The art check still concerns one open umbrella in panel four. The teaser originally had to mention the weather. Its wording and the brief both changed after review.

| 結果 / Output | 何をするか / Interpretation |
|---|---|
| `art → current` | 原稿IDと条件が一致。以前の確認を残す / Keep the review for the unchanged page. |
| `caption → changed` | `rule` と `input` に差がある / Read the new copy under the revised rule. |
| `next → review/caption` | 次に確認するのは紹介文。終了コード1はこの例の正解 / Exit 1 is expected here. Review the teaser next. |

履歴 `history` に入れるのは各IDの直近の記録1件です。履歴の旧版は別に保管します。 / Keep one latest record per ID in `history`. Archive earlier reviews separately.

**一つずつ変えてみる。** ファイルをコピーし、`node recheck.mjs copy.json` で読みます。履歴の方は残して、下の操作を毎回元の例から試してください。

**Try one change at a time.** Copy the example, run `node recheck.mjs copy.json` and start each experiment with a fresh copy. Leave the review history intact.

| 変える箇所 / Edit in job | 次の判断 / Next step |
|---|---|
| 絵の `input` を `page-03` に / Replace the page ID | `review/art`。絵から再確認。紹介文の差も残る / Both changes remain visible. |
| `delivery` を `unknown` に / Lost response | `lookup-only`。まず掲載先を調べる / Check the destination first. |
| `delivery` を `published` に / Already live | `compare-published`。公開中のものと照合 / Compare the live copy. |
| `stopped` を `true` に / Author stopped the work | `hold`。他の判断より優先 / A stop takes priority. |

[照合コード](recheck.mjs)は同じIDの作品・条件・入力を文字列で比較します。未確認や根拠のない記録は残り、項目の削除にも確認が必要です。全件一致なら `prepare-draft`（終了0）、要確認は1、入力エラーは2。どの結果も `sendAllowed: false` です。記録の真偽や絵の良し悪しは判断できません。同名のファイルを上書きする環境では、入力に実ファイルのハッシュなど変更を特定できる値を用います。

The checker compares the work, rule and input for each ID. A missing check or proof stays open. Removing a check calls for a scope review. Exit 0 means ready to prepare a draft, 1 means attention needed, and 2 means invalid input. Nothing is sent. The checker cannot authenticate a receipt or judge the artwork. Use a content digest if a file name can be reused.

## 「投稿する」が二つあった / When two buttons both say Post

上のボタンで開いたのはメニューでした。確定する方は画面の下です。これを手元で再現するのが次の実験です。最初に三つの掲載先を決め、担当が正常終了しても、別の処理が架空の掲載ページを読みます。初回の2巡目には Example Board だけが残ります。もう一度実行して、済んだ分が増えないことも確認してください。

The first button opened a menu. The lower button submitted the page. Here the worker exits successfully after opening a menu, but its supervisor reads three simulated destinations. Only Example Board needs a second pass on a fresh run. Run it again to see completed pages stay put.

![掲載先ごとに確認済み、未着手、送信結果不明を分け、本人の停止を守る例](assets/delivery.png)

~~~sh
node supervise.mjs menu
node check-publication.mjs
node delivery-guard.mjs examples/delivery-plan.json examples/delivery-menu.json
node delivery-guard.mjs examples/delivery-plan.json examples/delivery-ok.json
~~~

| 引数 / Scenario | 観察すること / What to look for |
| --- | --- |
| `omit` | 担当が1件を丸ごと忘れても、残った1件を引き継ぐ / Recover a silently skipped task. |
| `before` / `after` | 確定前／確定直後の異常終了。残りだけを処理 / Crash before or after submission. Only untouched steps run again. |
| `hang` | 応答停止を検知して引き継ぐ / The parent times out a stuck worker and resumes. |
| `unknown` | 結果不明は照合のみ。残りを進め、未完了で終了 / Check only, finish independent work, exit 1. |
| `stop` | 本人が止めた例。再起動後も停止を維持 / Operator stop persists across restarts, exit 3. |

`practice/delivery-引数/` に実験ごとの履歴が残り、監視役も終了したら次回起動で照合します。読切と連載は別の予定表で確認します。[照合と復旧の詳しい手順 / Coverage and recovery](PUBLICATION.md)

Each scenario keeps its own record. Restarting the supervisor checks that record. Compare one-shots and serials against their respective lists.

## 二重作成を防ぐ / Claiming a time slot

~~~sh
node demo.mjs
node demo.mjs
node --test
~~~

最初は `CREATED`、次は `SKIP`。固定の `practice/2030-04-01T09.json` で最初の作成時刻を確認します。最初から試す場合は別の場所に展開してください。[実装](demo.mjs)では作成時に `wx` を指定し、既存ファイルを上書きできないようにしています。先発が書き込み中なら、後発はJSONの解析失敗や一時的な競合に限り、20ミリ秒間隔で初回を含め最大10回読みます。

Expect CREATED followed by SKIP. Check the original timestamp in the fixed practice record. Extract a new copy to start over. Exclusive creation with wx protects the local file. A competing reader makes up to ten read attempts, 20 ms apart, for transient errors or incomplete JSON.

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

読み取りの再試行を再作画や再送の根拠にしません。 / Retry reads only. Never repeat drawing or delivery on that basis.

| 観察したこと / Observation | 結果 / Result | 確かめること / Check |
| --- | --- | --- |
| 未作成 / New slot | `CREATED` | 時刻と題材 / Time and topic |
| 正常な既存記録 / Valid record | `SKIP` | 初回の `createdAt` が不変 / Original timestamp preserved |
| JSONが読み取り後も不完全 / Invalid JSON after retries | `RECORD_CORRUPTED` | 原本を保全し書き込み状況を確認 / Preserve the file and check for active writers |
| 内容の不一致 / Unexpected fields or values | `RECORD_MISMATCH` | 枠と保存先 / Slot and path |
| 読み取り失敗 / Read failed | `RECORD_UNREADABLE` | 権限と競合 / Permissions and competing processes |

[競合時のテスト](demo.test.mjs)も確認できます。壊れた記録は保全して正常例と比較します。複数PC間やネットワークドライブでは排他的作成の動作を確かめ、進行中の処理も調べます。ファイルの存在だけでは外部の受付結果は分かりません。

See the [concurrency tests](demo.test.mjs). Preserve damaged records. Verify exclusive creation on shared storage and check active workers. A local file cannot prove a remote delivery.

## 制作例『鏡餅の運搬担当』 / The New Year rice cake

12月31日の朝9時、大きな鏡餅の下二段をフォークリフトで運んだニュースから「うちの鏡餅なら誰が運ぶ？」という話ができました。Super FURU AI 4-koma SystemでAIが台本とコマ割りを組み、カラーの1ページを描いた例です。

At 9 a.m. on December 31, a story about a forklift carrying two tiers of a giant rice cake inspired a domestic question. Who carries ours? The separate manga app created the script, panel layout and color page.

『鏡餅の運搬担当』は生成作品です。教材のMITライセンスの対象から外しています。

The generated rice cake comic below is excluded from this toolkit’s MIT license.

[![完成漫画『鏡餅の運搬担当』。アカリが家の鏡餅の最上段を運ぶと名乗り出る。 / The finished comic, in Japanese. Akari volunteers to carry the top tier.](assets/kagami-mochi.jpg)](assets/kagami-mochi.jpg)

[![漫画アプリを試す / Open the Super FURU AI 4-koma System web app](assets/app-web.png)](https://furuyan1234.github.io/nano-banana-pro/)

[![四コマアプリの使い方 / Read the app guide in Japanese](assets/app-guide.png)](https://note.com/happy_duck780/n/ndf063558c1f5)

<img src="assets/news-to-manga.png" width="620" alt="ニュースの事実確認、過去作との重複確認、台本、FURUの漫画アプリでの作画、査読と保存。題材がなければ休みます。">

[定時漫画](prompts/01-news.md)では出典と過去のオチを調べ、題材が合わなければ見送ります。[査読](prompts/05-review.md)では画像を開き、手や台詞、読む順を確認します。実際の作画には別途アプリを使います。

The [news brief](prompts/en/01-news.md) checks sources and repeated endings. Skip unsuitable stories. The [review brief](prompts/en/05-review.md) calls for opening the actual page to check hands, dialogue and reading order.

## 自分の仕事に置き換える / Run your own production

<img src="assets/architecture.png" width="560" alt="時刻と制作の種類を受け取り、記録を確認し、制作、査読、人の確認へ進む5段階の流れ">

制作を始める人は枠ごとに一人。先に開始記録を作れた担当が作画に進みます。ほかの担当は処理中か中断かを確かめます。記録には題材とオチを別々に書くと、別のニュースで同じ結末を描くのも見つけられます。

Only the worker that claims a slot starts drawing. Others check whether it is active or interrupted. Recording the premise and ending separately helps spot repeated punchlines across unrelated stories.

| 記録 / Field | 逆さまの傘 / The Upside-Down Umbrella | 再開時の判断 / On resumption |
| --- | --- | --- |
| `slot` + `work` | 09:00 JST, rain-01 | 同じ作品を探す / Locate this job |
| `stage` + `adopted` | reviewed, rain-01-v2.png | 採用稿と査読結果を照合 / Match artwork to the review |
| A | published | 再送しない / Do not resend |
| B | unknown | 確認まで保留 / Hold until verified |
| `sendAllowed` | false | 練習中は送信しない / No delivery in this exercise |

[![四コマアプリの使い方をnoteで読む](assets/app-guide.png)](https://note.com/happy_duck780/n/ndf063558c1f5)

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

## 外部サービスと費用 / External services and cost

同梱のコードはオフライン演習専用です。画像生成、通信、課金、予約、投稿、審査申請、販売は行いません。接続する場合は[サービス別の条件](SERVICES.md)で地域、権利、AI表示、料金を先に確認します。[Bufferの手順](prompts/06-buffer.md)は別作業です。下書きも外部へ保存されるので、アカウント・本文・添付を確かめ、許可された1件だけを保存します。

The exercises do not generate art, connect to APIs, spend money, schedule, publish, submit or sell. Review [service terms](SERVICES.md) for region, rights, disclosure and fees. The [Buffer guide](prompts/en/06-buffer.md) is optional. Verify the destination, text and image before authorizing one external draft.

## つまずいたら / Troubleshooting

- 同時起動で原稿が2枚できる → 先に同じ枠の実行権を一つに限定し、進行中ジョブも照合します。
- 申請に失敗した → 既存の登録と状態を確認。新規登録を重ねず、記録を残して本人の判断を待ちます。
- 投稿の応答が途切れた → 掲載先ごとに結果不明として記録。確認できるまで再送しません。
- 図版の誤りが見つかった → 元の版を別に保存して該当箇所だけを修正し、前後と書き出しを確認します。

- Two pages for one slot? Check which worker owns the job and whether another is still running.
- Submission failed? Check the existing entry, record what happened and wait for the owner’s decision. Do not create a duplicate.
- No response after sending? Mark that destination as unknown and do not resend.
- Artwork needs correction? Keep the original, fix the affected area and inspect adjacent pages and the exported file.


## 公開した理由と利用条件 / Sharing and licensing

制作中につまずいたところも残しました。どこで手を止め、何を確かめればよいか、自分の仕事に合わせて改良してもらえたらうれしいです。作業をファイルに残す考え方の参考にしたのは [Planning with Files](https://github.com/OthmanAdi/planning-with-files) です。今回の例と照合処理はFURUの漫画制作に合わせて書き起こしました。

I share the mistakes along with the working examples so you can adapt the checks. Planning with Files inspired the idea of keeping durable task records. The examples and comparison logic here were written for this manga workflow.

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

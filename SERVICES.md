# Preflight checklist / 公開前のチェックリスト

配布物のMITライセンスと、外部サービスを使う条件は別です。以下は導入時に見直す項目で、個別の作品の適法性や各社の許可を保証しません。規約、地域、プラン、用途が変わったら再確認してください。

The MIT License covers the materials in this repository. Each service has separate terms. Check again when your region, plan or use changes. This guide cannot establish that a particular work is lawful or approved.

| 対象 / Service | 確認すること / What to check |
| --- | --- |
| [OpenAI 利用規約](https://openai.com/policies/terms-of-use/)・[API等の契約](https://openai.com/policies/services-agreement/)・[利用ポリシー](https://openai.com/policies/usage-policies/) | 契約と対象機能を確認。一般向け画面から出力を自動抽出する手順は含めていません。連携には許可されたAPI等を使い、入力の権利を確認し、AI出力を人だけが制作したと表示しない。<br><br>Check the contract and feature in use. Use authorized integrations such as the API. Do not automate output extraction from consumer interfaces. Confirm input rights and never claim AI output was made solely by a human. |
| [Gemini API](https://ai.google.dev/gemini-api/terms) | 開発者向けの業務・事業目的、年齢、提供地域、データの扱いを確認。無料サービスの入力・出力は製品改善や人による確認の対象になり得る。個人情報、秘密、未公開の依頼原稿を練習に使わない。<br><br>Verify that your use fits the professional or business purposes specified for developers. Check eligibility, age, region and data handling. Unpaid services may use input and output for improvement and human review. Keep personal data, secrets and unpublished client work out of exercises. |
| [GitHub](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)・[MIT原文](https://opensource.org/license/mit) | 公開権限のある資料だけを含める。コードやプロンプトのコピーまたは重要部分を再配布する際は著作権表示と許諾表示を残す。Gitの履歴・作者メールも公開対象になり得る。<br><br>Publish only what you can share. Preserve the copyright and permission notices with copies or substantial portions. Check commit history and author email for unintended disclosures. |
| [note](https://note.com/terms) | 既存記事の引用、資料・画像の利用権、第三者の情報、他の利用者やサービスに負担をかける行為を確認。記事にする際は本人が最新のプレビューを読む。<br><br>Check quotations, rights to media, other people’s data and the load on the service. Read the latest preview before publishing. |
| [X](https://help.x.com/ja/rules-and-policies/x-automation)・[Buffer](https://buffer.com/legal) | [Bufferの公式API連携](https://support.buffer.com/articles/where-does-buffer-publish-my-post-from-and-which-regions-will-see-it-gmMvh4C3KX)と下書きの設定を確認。Xのウェブ操作の自動化、Xのトレンドトピックに関する自動投稿、重複・ほぼ同文の投稿は禁止。Bufferを経由しても配信先の規則は適用される。自動アカウントの表示要件やAPIの上限も確認。<br><br>Check the official integration and draft settings. X prohibits automated website actions, automated posts about X trends, and duplicate or substantially similar posts. The destination platform’s rules still apply when using Buffer. Check labeling and rate limits too. |
| [Facebook](https://www.facebook.com/legal/terms) | Metaの事前許可がない自動アクセス・収集は行わない。アカウントの所有やログインは自動化の許可を意味しない。掲載先と公開範囲を確認。[Bufferの対応範囲](https://support.buffer.com/en-us/articles/troubleshooting-facebook-connections-9RFdJRZF2s)では個人プロフィールとプロフェッショナルモードのプロフィールは対象外。<br><br>Do not access or collect data by automated means without prior permission from Meta. Owning or signing in to the account does not authorize automation. Check the intended audience. Buffer does not support personal profiles, including professional mode. |
| [LINE Creators Market](https://terms2.line.me/usersticker?lang=ja)・[審査](https://creator.line.me/ja/review_guideline/)・[画像仕様](https://creator.line.me/ja/guideline/sticker/)・[AI使用](https://help2.line.me/creators/web/search/pc?lang=ja&q=AI) | 審査、権利者の同意、販売地域、AIの使用有無を正しく確認。BOT等による不正操作や申請上限の回避はしない。承認と実際の発売を区別する。<br><br>Verify permissions, sales regions, AI disclosures and review requirements. Do not misuse bots or bypass submission limits. Approval and availability for purchase are separate states. |
| [SUZURI](https://suzuri.jp/terms)・[権利侵害について](https://help.suzuri.jp/hc/ja/articles/360060484933) | 商用の商品化・販売まで許されるかを確認。第三者のキャラ、著名人の顔、ブランドやロゴ、フォントや素材の条件に注意。グッズとコミッションの個別ルールを混同しない。<br><br>Verify commercial and merchandising rights for the art, likenesses, brands, fonts and other assets. Check product and commission rules separately. |

一覧にないAIクライアント、使用モデル、外部連携にも個別の条件があります。利用する提供元の公式規約とデータ送信先を確認してください。

Verify the terms and data destinations of every additional AI client, model and integration.

## 何を外へ出さないか / Keep these out of public files

- APIキー、Cookie、アクセストークン、認証画面、共有用の非公開URL、投稿先の個人ID、友達の名前、端末固有のパス、実行ログ。
- 個人の顔や住所を含む資料、画像の位置情報、制作アプリが埋め込んだプロンプトや非公開の制作情報。必要なら原本を保管し、公開用コピーを別に作って再検査する。
- 権利を確認していない参照画像、ニュース本文の丸写し、実在人物がしていない発言を事実に見せたもの。

- Credentials, cookies, tokens, sign-in screens, private URLs, personal IDs, names, device paths and production logs.
- Faces, addresses, geolocation and private metadata, including embedded prompts. Inspect a separate export and keep the original private.
- Unlicensed references, copied articles and fabricated quotes presented as statements by real people.

**迷った場合は生成・申請・投稿の手前で止める。** 確認できたものと不明なものを分けて出し、公開先の最新の利用条件に照らして判断してください。

**If uncertain, pause before generation, submission or publication.** Separate verified facts from unresolved issues and check current terms.

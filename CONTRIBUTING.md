# 総合案内の更新

[GitHub Projects](https://github.com/users/radiann-kswg/projects/1) の連携リポジトリのうち、公開されているものを [README](README.md) に掲載します。この総合案内自体は一覧から除きます。非公開のリポジトリ名・URL・作業内容は公開資料に記載しません。

## リポジトリを追加するとき

1. GitHub Projects に対象リポジトリを連携し、公開範囲を確認します。
2. README と [製品サイト](docs/index.html) の該当分野に、リポジトリのトップへのリンクを 1 件と、何を調べたり試したりできるかを追加します。README の「製品一覧」と「関連資料」で掲載件数を数えます。「どこから見るか」の入口表では同じリポジトリを再度案内できます。GUIDE.md では仕様書や例などのファイルに直接リンクします。
3. 仕様や検証結果は各リポジトリを参照します。設計案、シミュレーション結果、実機確認のどれに当たるかを区別します。
4. 次のコマンドで照合し、Markdown のプレビューで見出しと表を確認します。移転・非公開化・連携解除のときも、本文中の関連リンクを含めて見直します。

## 掲載漏れとリンク切れを調べる

Node.js と、対象の Projects を読み取れるアカウントで認証した GitHub CLI（`gh`）を使います。リポジトリ直下で実行します。

```sh
node check-catalog.mjs
```

README と [製品をつないで読む](GUIDE.md) の Markdown インラインリンクを対象に、公開リポジトリの過不足・重複、Projects へのリンク、GitHub の `blob/<ブランチ>/<パス>` 形式のファイルの存在を確認します。ファイルへのリンクには現在の各リポジトリの `main` を使います。製品サイトでも、掲載順を含めて README と同じリポジトリを案内し、Projects・ガイド・総合案内へ移動できることをリンク先の比較で確認します。説明文や見出しの照合は手動で行います。スクリプトは GitHub とローカルファイルを読み取るだけです。

## VRChat 3館の意見箱

[意見箱](https://github.com/radiann-kswg/LustrousTechnica_Instrument/issues/new?template=vrchat-feedback.yml) は本体の公開 Issue です。感想だけでも歓迎します。不具合は、分かれば階や目印、見た方向、操作とその結果、期待した動きを添えてください。投稿者名と添付画像を含めて公開されるため、個人情報や非公開の情報は書かないでください。

受付後は通常の案件として Project に取り込みます。毎時の同期で、意見箱の投稿やタイトルに `[VRChat]` を付けた本体の Issue は、系列が空欄なら `VRChat` に設定します。新規の未完了 Issue では、優先度が空欄なら `P3` を設定します。すでに指定した系列や優先度は保持します。

担当者は `node sync-project.mjs --priority` で、Project の優先度順に未完了の VRChat 関連 Issue 番号を確認できます。[運用要件](PROJECT-REQUIREMENTS.md) の R5 に自動設定の対象と開始日時を記載しています。

担当者は再現条件と直ったと判断できる条件を整理し、同じ造りの別の階・館も確認します。制作側との対応は非公開側に記録し、公開 Issue には来館者が確認できる結果を返します。修正とワールドへの反映は区別します。

## 複数のリポジトリに関わる作業

個別の修正は対象リポジトリの Issue や PR で扱います。公開できる横断案件は、このリポジトリに目的と完了条件を記した Issue を作り、各リポジトリの公開 Issue へリンクします。非公開の案件は閲覧を許可された範囲で管理します。

連携先の元の Issue と PR は [全件](https://github.com/users/radiann-kswg/projects/1/views/8) で扱います。非公開の項目には元の閲覧権限が必要です。[主要案件](https://github.com/users/radiann-kswg/projects/1/views/7) は公開案件に Focus の Featured を指定して選びます。Issue を Done に移すと元の Issue も閉じます。

Project には系列を指定した案内用の下書き（製品カード）を 1 製品につき 1 枚置きます。Project の「製品(独自DIP IC)一覧」は独自の DIP IC を型番別に見る画面で、製品カードは出ません。製品カードの追加・更新は画面担当に引き継ぎます。案件にも系列を指定できます。詳しくは [GitHub Projects 運用要件](PROJECT-REQUIREMENTS.md) と [用語集](GLOSSARY.md) を参照してください。

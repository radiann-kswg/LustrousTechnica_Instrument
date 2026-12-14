# LustrousTechnica_Instrument - ラストラステクニカ・インストゥルメント feat. RadianN_kswg

Meaning forever as lustrous, our machines' signals continue.
我らの信号灯は、永遠に輝く存在価値だ。

機械演算・自作CPUにまつわる開発を「ラストラステクニカ・インストゥルメント」という架空のメーカとして個人で開発しています。

**このリポジトリは製品カタログです。** 設計やコードは製品ごとのリポジトリにあり、ここでは製品の一覧と、製品どうしのつながりを紹介します。横断の進行は [GitHub Project](https://github.com/users/radiann-kswg/projects/1) で管理しています。

[製品サイト](https://radiann-kswg.github.io/LustrousTechnica_Instrument/) · [製品をつないで読む](GUIDE.md) · [カタログの更新手順](CONTRIBUTING.md)

## 製品一覧

### 7400 シリーズ — 汎用ロジック IC と自作 CPU

| 製品 | 何であるか |
| --- | --- |
| [7400SeriesCollection](https://github.com/radiann-kswg/7400SeriesCollection) | 7400 シリーズ汎用ロジック IC を、調べる・配線する・中身を見る・現物を動かして見せるためのデータベース |
| [7400SeriesStructures](https://github.com/radiann-kswg/7400SeriesStructures) | 7400 シリーズ IC の中身の構造を、ゲートとトランジスタの 2 つの深さで読む資料 |
| [7400SeriesProcessor](https://github.com/radiann-kswg/7400SeriesProcessor) | コレクションの IC に役割を与えて動かす、自作 8bit CPU「7400sCCP8」の設計 |

### 4000 シリーズ — CMOS ロジック IC

| 製品 | 何であるか |
| --- | --- |
| [4000SeriesCollection](https://github.com/radiann-kswg/4000SeriesCollection) | CMOS 4000 シリーズのロジック IC を、型番ひとつから調べられる収集データベース |
| [4000SeriesStructure](https://github.com/radiann-kswg/4000SeriesStructure) | 4000B / 4000UB が中でどう組まれているかを読む資料 |

### Bi-Quinary — 陰陽 2 択 × 五行 5 択の十進論理

| 製品 | 何であるか |
| --- | --- |
| [BiQuinaryDecimalistStructure](https://github.com/radiann-kswg/BiQuinaryDecimalistStructure) | 十進 1 桁を 2×5 で計算する回路設計草案と、同じ動きの仮想回路 |
| [7400SeriesDecimalistProcessor](https://github.com/radiann-kswg/7400SeriesDecimalistProcessor) | 2×5 符号で数える二桁の十進 CPU「X5Y2DP」の設計案 |

### MultiValuedLogic — 2〜7 値の論理と平衡 n 進の算術

| 製品 | 値の数 | 何であるか |
| --- | --- | --- |
| [bit-logic-cheatsheat](https://github.com/radiann-kswg/bit-logic-cheatsheat) | 2 | ビット演算の応用 18 例の早見集 |
| [trit-logic](https://github.com/radiann-kswg/trit-logic) | 3 | `true`・`null`・`false` の三値論理 |
| [quadit-logic](https://github.com/radiann-kswg/quadit-logic) | 4 | W・X・Y・Z の四値論理 |
| [quint-logic](https://github.com/radiann-kswg/quint-logic) | 5 | 五行の五値論理 |
| [sext-logic](https://github.com/radiann-kswg/sext-logic) | 6 | 六値論理 |
| [sept-logic](https://github.com/radiann-kswg/sept-logic) | 7 | 七値論理 |
| [balanced-radix](https://github.com/radiann-kswg/balanced-radix) | 3〜7 | 平衡 n 進の、桁数の決まった数の算術 |

## 関連資料

[CheatSheet-of_Numbers](https://github.com/radiann-kswg/CheatSheet-of_Numbers) では、数の数学的な性質と、科学・文化にまつわる出典を数字ごとに調べられます。

作者のサイト [RadianNs_WebSite](https://www.numbertales-radiann.net/) の活動履歴では、これらの製品を公開した経緯を読めます。

## 製品どうしのつながり

- 7400SeriesProcessor は 7400SeriesCollection と 7400SeriesStructures をサブモジュールに持ちます。Collection も Structures を同梱します。
- 4000 シリーズは、同じ番号を引き継いだ 74 系品との対応で 7400 シリーズにつながります。
- BiQuinaryDecimalistStructure は quint-logic と balanced-radix を取り込み、X5Y2DP の上流になります。
- 7400sCCP8 と X5Y2DP は独立した CPU 設計です。どちらも部品資料として 7400SeriesCollection を参照します。

## ライセンス

製品ごとに異なります。各リポジトリの LICENSE を見てください。

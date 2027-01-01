<a href="brand/README.md"><picture><source media="(prefers-color-scheme: dark)" srcset="brand/LustrousTechnica-Instrument-light.svg"><img src="brand/LustrousTechnica-Instrument.svg" alt="LustrousTechnica Instrument" width="64" align="right"></picture></a>

# LustrousTechnica_Instrument - ラストラステクニカ・インストゥルメント feat. RadianN_kswg

Meaning forever as lustrous, our machines' signals continue.
我らの信号灯は、永遠に輝く存在価値だ。

機械演算・自作CPUにまつわる開発を「ラストラステクニカ・インストゥルメント」という架空のメーカとして個人で開発しています。

**このリポジトリは製品カタログです。** 設計やコードは製品ごとのリポジトリにあり、ここでは製品の一覧と、製品どうしのつながりを紹介します。横断の進行は [GitHub Project](https://github.com/users/radiann-kswg/projects/1) で管理しています。

![ラストラステクニカ・インストゥルメントのロゴと標語。製品は 6 系列 21 件。7400 シリーズ 2、4000 シリーズ 2、自作CPU 4、MultiValuedLogic 7、7Vn4 3、PenchantManufacture 3](docs/design/images/maker_overview.png)

[製品サイト](https://lustrous-tech.radiann6631.net/) · [アンオースドロジカ公式サイト](https://www.unauthedlogica-radiann.com/)（百花繚乱研究所との合同・7400 シリーズをモチーフにしたメカが登場するAI倫理創作IP） · [IC図鑑](https://lustrous-tech.radiann6631.net/ic/) · [製品をつないで読む](GUIDE.md) · [カタログの更新手順](CONTRIBUTING.md)

## どこから見るか

| やりたいこと | 入口 |
| --- | --- |
| ロジック IC を型番から調べる | [7400SeriesCollection](https://github.com/radiann-kswg/7400SeriesCollection/blob/main/README.md)（74 系）・[4000SeriesCollection](https://github.com/radiann-kswg/4000SeriesCollection/blob/main/README.md)（CMOS 4000 系） |
| ロジック IC の中身（ゲート・トランジスタ）を読む | [7400SeriesStructure](https://github.com/radiann-kswg/7400SeriesStructure/blob/main/README.md)・[4000SeriesStructure](https://github.com/radiann-kswg/4000SeriesStructure/blob/main/README.md) |
| 自作 CPU の設計を見る | [7400SeriesProcessor](https://github.com/radiann-kswg/7400SeriesProcessor/blob/main/README.md)（8 ビット）・[7400SeriesDecimalistProcessor](https://github.com/radiann-kswg/7400SeriesDecimalistProcessor/blob/main/README.md)（十進）・[LustrousSignalProcessor](https://github.com/radiann-kswg/LustrousSignalProcessor/blob/main/README.md)（電圧と数の両方で計算する構想）・[7400SeriesEmulator](https://github.com/radiann-kswg/7400SeriesEmulator/blob/main/README.md)（7400sCCP8 と X5Y2DP の動作を確かめる） |
| 多値論理・n 進の算術をプログラムから使う | [trit-logic](https://github.com/radiann-kswg/trit-logic/blob/main/README.md)（3 値）から [sept-logic](https://github.com/radiann-kswg/sept-logic/blob/main/README.md)（7 値）まで・[balanced-radix](https://github.com/radiann-kswg/balanced-radix/blob/main/README.md)（算術） |
| 多値の電圧で動く論理 IC 基板の設計を見る | [7V3400SeriesDIPComponent](https://github.com/radiann-kswg/7V3400SeriesDIPComponent/blob/main/README.md)（3 値）・[7V4400SeriesDIPComponent](https://github.com/radiann-kswg/7V4400SeriesDIPComponent/blob/main/README.md)（4 値）・[7V5400SeriesDIPComponent](https://github.com/radiann-kswg/7V5400SeriesDIPComponent/blob/main/README.md)（5 値） |
| 独自フォントと、その図柄絵文字・数式組版を使う | [PenchantManufacture_ImageAssets](https://github.com/radiann-kswg/PenchantManufacture_ImageAssets/blob/main/README.md)（英数字フォントと図柄絵文字）・[PenchantManufacture_ImageAssets-CJK](https://github.com/radiann-kswg/PenchantManufacture_ImageAssets-CJK/blob/main/README.md)（かな・漢字対応版）・[PenchantManufacture_ImagePipeline](https://github.com/radiann-kswg/PenchantManufacture_ImagePipeline/blob/main/README.md)（数式の画像組版） |
| 回路やCPUの動作を試す | [7400SeriesEmulator](https://github.com/radiann-kswg/7400SeriesEmulator/blob/main/README.md)（ブラウザで信号を追う・DigitalでCPUを実行する） |
| SRAM・EEPROM などの記憶器の DIP IC を調べる | [MemoryDIPSeriesCollection](https://github.com/radiann-kswg/MemoryDIPSeriesCollection/blob/main/README.md)（汎用型番から、実型番と外形をたどる） |
| A/D・D/A コンバータや計装アンプを調べる | [MCPAndAnalogDIPSeriesCollection](https://github.com/radiann-kswg/MCPAndAnalogDIPSeriesCollection/blob/main/README.md)（アナログ信号用の DIP IC） |
| タイマー・インターフェースなど、74 系・4000 系以外の DIP の IC を調べる | [VariousDIPSeriesCollection](https://github.com/radiann-kswg/VariousDIPSeriesCollection/blob/main/README.md)（汎用型番から、メーカー資料と照合した実型番と外形をたどる） |
| キリル文字の型番のロジック IC を調べる | [K155SeriesCollection](https://github.com/radiann-kswg/K155SeriesCollection/blob/main/README.md)（К155・К555 などの原綴りやラテン表記から、機能が対応する 74 系をたどる）・[K1802SeriesCollection](https://github.com/radiann-kswg/K1802SeriesCollection/blob/main/README.md)（К1802 系の演算用 IC） |
| VRChat で展示を見て回る | [VRChat の展示](#vrchat-の展示)・[3館の意見箱](#3館の意見箱) |

## 製品一覧

各表の下の挿絵は、各製品のリポジトリと作者のサイトの図・写真を縮小したものです。利用条件は出どころに従います。画像を選ぶと製品のリポジトリを開きます。

### 7400 シリーズ — 汎用ロジック IC の資料

| 製品 | 何であるか |
| --- | --- |
| [7400SeriesCollection](https://github.com/radiann-kswg/7400SeriesCollection) | 7400 シリーズ汎用ロジック IC を、調べる・配線する・中身を見る・現物を動かして見せるためのデータベース |
| [7400SeriesStructure](https://github.com/radiann-kswg/7400SeriesStructure) | 7400 シリーズ IC の中身の構造を、ゲートとトランジスタの 2 つの深さで読む資料 |

<p align="center">
<a href="https://github.com/radiann-kswg/7400SeriesCollection"><img src="docs/images/products/7400SeriesCollection.webp" width="49%" alt="7400SeriesCollection の図" title="7400SeriesCollection"></a>
<a href="https://github.com/radiann-kswg/7400SeriesStructure"><img src="docs/images/products/7400SeriesStructure.webp" width="49%" alt="7400SeriesStructure の図" title="7400SeriesStructure"></a>
</p>

### 4000 シリーズ — CMOS ロジック IC

| 製品 | 何であるか |
| --- | --- |
| [4000SeriesCollection](https://github.com/radiann-kswg/4000SeriesCollection) | CMOS 4000 シリーズのロジック IC を、型番ひとつから調べられる収集データベース |
| [4000SeriesStructure](https://github.com/radiann-kswg/4000SeriesStructure) | 4000B / 4000UB が中でどう組まれているかを読む資料 |

<p align="center">
<a href="https://github.com/radiann-kswg/4000SeriesCollection"><img src="docs/images/products/4000SeriesCollection.webp" width="49%" alt="4000SeriesCollection の図" title="4000SeriesCollection"></a>
<a href="https://github.com/radiann-kswg/4000SeriesStructure"><img src="docs/images/products/4000SeriesStructure.webp" width="49%" alt="4000SeriesStructure の図" title="4000SeriesStructure"></a>
</p>

### 自作CPU — 自作 CPU の設計と、その回路・動作を確かめるシミュレーター

| 製品 | 何であるか |
| --- | --- |
| [7400SeriesProcessor](https://github.com/radiann-kswg/7400SeriesProcessor) | コレクションの IC に役割を与えて動かす、自作 8bit CPU「7400sCCP8」の設計 |
| [7400SeriesDecimalistProcessor](https://github.com/radiann-kswg/7400SeriesDecimalistProcessor) | 2×5 符号で数える二桁の十進 CPU「X5Y2DP」の設計案 |
| [7400SeriesEmulator](https://github.com/radiann-kswg/7400SeriesEmulator) | 7400系・CMOS 4000系の論理回路と自作CPU（7400sCCP8／X5Y2DP）の動作を、ブラウザとDigitalで確かめるシミュレーター |
| [BiQuinaryDecimalistStructure](https://github.com/radiann-kswg/BiQuinaryDecimalistStructure) | 十進 1 桁を 2×5 で計算する回路設計草案と、同じ動きの仮想回路 |

<p align="center">
<a href="https://github.com/radiann-kswg/7400SeriesProcessor"><img src="docs/images/products/7400SeriesProcessor.webp" width="24%" alt="7400SeriesProcessor の図" title="7400SeriesProcessor"></a>
<a href="https://github.com/radiann-kswg/7400SeriesDecimalistProcessor"><img src="docs/images/products/7400SeriesDecimalistProcessor.webp" width="24%" alt="7400SeriesDecimalistProcessor の図" title="7400SeriesDecimalistProcessor"></a>
<a href="https://github.com/radiann-kswg/7400SeriesEmulator"><img src="docs/images/products/7400SeriesEmulator.webp" width="24%" alt="7400SeriesEmulator の図" title="7400SeriesEmulator"></a>
<a href="https://github.com/radiann-kswg/BiQuinaryDecimalistStructure"><img src="docs/images/products/BiQuinaryDecimalistStructure.webp" width="24%" alt="BiQuinaryDecimalistStructure の図" title="BiQuinaryDecimalistStructure"></a>
</p>

#### 構想・設計中の計算機

次の 5 件は、製品 21 件には数えていません。

[LustrousSignalProcessor](https://github.com/radiann-kswg/LustrousSignalProcessor) は、16 ビット CPU「7400sCCP16」の計画を 7400sCCP 系列から切り離し、2027-01-01 に名前を改めた独自の計算機「LustrousSignal」の構想です。同じ式を、連続した電圧で解くアナログ層と、8 桁と既約分数を正確に数えるデジタル層の両方で計算し、答えの差を見せます。回路と部品は未定で、実機はまだありません。ライセンスは [CC BY-NC 4.0（表示・非営利）](https://creativecommons.org/licenses/by-nc/4.0/deed.ja) です。

<p align="center">
<a href="https://github.com/radiann-kswg/LustrousSignalProcessor"><img src="docs/images/products/LustrousSignalProcessor.webp" width="49%" alt="1÷3 を、アナログ層は 3 桁、十進 8 桁の専用部は 8 桁で答える LustrousSignal の全体図" title="LustrousSignalProcessor"></a>
</p>

[NumberHardwareCalculateStructure](https://github.com/radiann-kswg/NumberHardwareCalculateStructure) では、符号付き 8 ビット整数の加算・乗算と桁あふれの判定を、ブロック単位の設計案とモデルで追えます。

[NumberHardwareCalculateProcessor](https://github.com/radiann-kswg/NumberHardwareCalculateProcessor) では、ブロックの位置と向きで計算式を組む NumHwCP8x2 の論理モデルを試せます。3 と 5 から和の 8 と積の 15 を同時に求める例があります。実機での動作は未検証です。

[NumberDisplay8x2_for-GFX-and-LVGL](https://github.com/radiann-kswg/NumberDisplay8x2_for-GFX-and-LVGL) は、符号付き整数や半精度浮動小数点数を表示する C++ の表示器です。128×64 ドットの画面で、十進値と十六進表記のビット列、桁あふれなどの状態を見比べられます。

[NumberHardwareCalculateEmulator](https://github.com/radiann-kswg/NumberHardwareCalculateEmulator) は、NumHwCP8x2 と NumHwCP16x2 の計算式をブループリント形式で組み立てる、WebGL 対応のエミュレーターの構想です。2026-12-31 時点で公開されているのはライセンスのみです。

<p align="center">
<a href="https://github.com/radiann-kswg/NumberHardwareCalculateStructure"><img src="docs/images/products/NumberHardwareCalculateStructure.png" width="32%" alt="100 と 50 の加算で起きる桁あふれ"></a>
<a href="https://github.com/radiann-kswg/NumberHardwareCalculateProcessor"><img src="docs/images/products/NumberHardwareCalculateProcessor.png" width="32%" alt="3 と 5 の和と積を同時に求める配置"></a>
<a href="https://github.com/radiann-kswg/NumberDisplay8x2_for-GFX-and-LVGL"><img src="docs/images/products/NumberDisplay8x2_for-GFX-and-LVGL.png" width="32%" alt="整数と浮動小数点数の表示例"></a>
</p>

### MultiValuedLogic — 2〜7 値の論理と平衡 n 進の算術

| 製品 | 値の数 | 何であるか |
| --- | --- | --- |
| [bit-logic-cheatsheet](https://github.com/radiann-kswg/bit-logic-cheatsheet) | 2 | ビット演算の応用 18 例の早見集 |
| [trit-logic](https://github.com/radiann-kswg/trit-logic) | 3 | `true`・`null`・`false` の三値論理 |
| [quadit-logic](https://github.com/radiann-kswg/quadit-logic) | 4 | W・X・Y・Z の四値論理 |
| [quint-logic](https://github.com/radiann-kswg/quint-logic) | 5 | 五行の五値論理 |
| [sext-logic](https://github.com/radiann-kswg/sext-logic) | 6 | 六値論理 |
| [sept-logic](https://github.com/radiann-kswg/sept-logic) | 7 | 七値論理 |
| [balanced-radix](https://github.com/radiann-kswg/balanced-radix) | 3〜7 | 平衡 n 進の、桁数の決まった数の算術 |

<p align="center">
<a href="https://github.com/radiann-kswg/bit-logic-cheatsheet"><img src="docs/images/products/bit-logic-cheatsheet.webp" width="24%" alt="bit-logic-cheatsheet の図" title="bit-logic-cheatsheet"></a>
<a href="https://github.com/radiann-kswg/trit-logic"><img src="docs/images/products/trit-logic.webp" width="24%" alt="trit-logic の図" title="trit-logic"></a>
<a href="https://github.com/radiann-kswg/quadit-logic"><img src="docs/images/products/quadit-logic.webp" width="24%" alt="quadit-logic の図" title="quadit-logic"></a>
<a href="https://github.com/radiann-kswg/quint-logic"><img src="docs/images/products/quint-logic.webp" width="24%" alt="quint-logic の図" title="quint-logic"></a>
<a href="https://github.com/radiann-kswg/sext-logic"><img src="docs/images/products/sext-logic.webp" width="24%" alt="sext-logic の図" title="sext-logic"></a>
<a href="https://github.com/radiann-kswg/sept-logic"><img src="docs/images/products/sept-logic.webp" width="24%" alt="sept-logic の図" title="sept-logic"></a>
<a href="https://github.com/radiann-kswg/balanced-radix"><img src="docs/images/products/balanced-radix.webp" width="24%" alt="balanced-radix の図" title="balanced-radix"></a>
</p>

### 7Vn4 — 多値論理DIP ICの開発

| 製品 | 値の数 | 何であるか |
| --- | --- | --- |
| [7V3400SeriesDIPComponent](https://github.com/radiann-kswg/7V3400SeriesDIPComponent) | 3 | 3 値論理（0V・5V・10V、12V 単電源）の IC を、DIP 互換の基板部品として設計する |
| [7V4400SeriesDIPComponent](https://github.com/radiann-kswg/7V4400SeriesDIPComponent) | 4 | 4 値論理（0V・10/3V・20/3V・10V、12V 単電源）の IC を、DIP 互換の基板部品として設計する。3 値の試作を先行する別規格 |
| [7V5400SeriesDIPComponent](https://github.com/radiann-kswg/7V5400SeriesDIPComponent) | 5 | 5 値論理（0V・3V・6V・9V・12V、12V 単電源）の IC を、DIP 互換の基板部品として設計する |

<p align="center">
<a href="https://github.com/radiann-kswg/7V3400SeriesDIPComponent"><img src="docs/images/products/7V3400SeriesDIPComponent.webp" width="32%" alt="7V3400SeriesDIPComponent の図" title="7V3400SeriesDIPComponent"></a>
<a href="https://github.com/radiann-kswg/7V4400SeriesDIPComponent"><img src="docs/images/products/7V4400SeriesDIPComponent.webp" width="32%" alt="7V4400SeriesDIPComponent の図" title="7V4400SeriesDIPComponent"></a>
<a href="https://github.com/radiann-kswg/7V5400SeriesDIPComponent"><img src="docs/images/products/7V5400SeriesDIPComponent.webp" width="32%" alt="7V5400SeriesDIPComponent の図" title="7V5400SeriesDIPComponent"></a>
</p>

7Vn4 の 3 製品は構想・試作設計の段階です。掲載の電気的数値は設計目標で、基板の試作と実測はまだ行われていません。5 値は、論理レベルと型番の付け方などの仕様の要点が定まった段階で、最初の試作範囲と AL 方式の回路構成は未確定です。

### PenchantManufacture — 工業・情報工学向けの烙印モチーフの独自英数字フォントと、その図柄絵文字・数式組版

| 製品 | 何であるか |
| --- | --- |
| [PenchantManufacture_ImageAssets](https://github.com/radiann-kswg/PenchantManufacture_ImageAssets) | 独自の英数字フォント「PenchantManufacture」と、そのグリフから作る SNS・チャット向けの図柄絵文字アセット集 |
| [PenchantManufacture_ImageAssets-CJK](https://github.com/radiann-kswg/PenchantManufacture_ImageAssets-CJK) | PenchantManufacture のかな・カタカナ・漢字対応版。アプリや Web に埋め込むフォントと、図柄絵文字を作る |
| [PenchantManufacture_ImagePipeline](https://github.com/radiann-kswg/PenchantManufacture_ImagePipeline) | PenchantManufacture のグリフで、分数・根号・行列などの複数行の数式を 1 枚の画像に組版するパイプライン |

<p align="center">
<a href="https://github.com/radiann-kswg/PenchantManufacture_ImageAssets"><img src="docs/images/products/PenchantManufacture_ImageAssets.webp" width="32%" alt="PenchantManufacture_ImageAssets の図" title="PenchantManufacture_ImageAssets"></a>
<a href="https://github.com/radiann-kswg/PenchantManufacture_ImageAssets-CJK"><img src="docs/images/products/PenchantManufacture_ImageAssets-CJK.webp" width="32%" alt="PenchantManufacture_ImageAssets-CJK の図" title="PenchantManufacture_ImageAssets-CJK"></a>
<a href="https://github.com/radiann-kswg/PenchantManufacture_ImagePipeline"><img src="docs/images/products/PenchantManufacture_ImagePipeline.webp" width="32%" alt="PenchantManufacture_ImagePipeline の図" title="PenchantManufacture_ImagePipeline"></a>
</p>

PenchantManufacture_ImageAssets-CJK は alpha で、収録字は五十音の一部です。3 製品のライセンスは、各リポジトリの README では CC BY 4.0 と表示されています。

## VRChat の展示

リンクから入れる限定公開のワールドです。

| ワールド | 内容 |
| --- | --- |
| [7400 シリーズ IC ショールーム](https://vrchat.com/home/world/wrld_73cbc541-fe4e-4240-a223-2687be5748ae) | 7400 シリーズ IC を触って確かめる 3 階建ての展示 |
| [MultiValueLogic 多値論理科学館](https://vrchat.com/home/world/wrld_9ec21691-7082-486c-80fb-dd223316a031) | n 値論理を触りながら学ぶ 3 階建ての科学館 |

「8点のひみつ」を含む [3館の紹介と入口](https://www.numbertales-radiann.net/#vrchat-worlds) は作者のサイトにあります。

### 3館の意見箱

[展示の感想・改善案・不具合を送る](https://github.com/radiann-kswg/LustrousTechnica_Instrument/issues/new?template=vrchat-feedback.yml)には、GitHub にログインして館を選び、気づいたことを書いてください。館名が分からない場合や、複数の館に共通するご意見も受け付けています。

**投稿は公開されます。** GitHub のアカウント名・本文・添付画像は誰でも閲覧できます。個人情報やほかの来館者の名札、限定のインスタンス URL は載せないでください。

## 関連資料

[CheatSheet-of_Numbers](https://github.com/radiann-kswg/CheatSheet-of_Numbers) では、数の数学的な性質と、科学・文化にまつわる出典を数字ごとに調べられます。

[CheatSheet-of_HttpResponceDataCode](https://github.com/radiann-kswg/CheatSheet-of_HttpResponceDataCode) では、HTTP ステータスコードの意味・よくある原因・レスポンス例を、コードごとに調べられます。

<p align="center">
<a href="https://radiann-kswg.github.io/CheatSheet-of_Numbers/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/cheatsheet-numbers-dark.webp"><img src="docs/images/cheatsheet-numbers-light.webp" width="49%" alt="CheatSheet of Numbers の閲覧画面"></picture></a>
<a href="https://radiann-kswg.github.io/CheatSheet-of_HttpResponceDataCode/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/cheatsheet-http-dark.webp"><img src="docs/images/cheatsheet-http-light.webp" width="49%" alt="HTTP Status CheatSheet の閲覧画面"></picture></a>
<br>
<sub>閲覧ページの画面（左：数の資料・CC BY-SA 4.0／右：HTTP ステータスコード・MIT）。画像を選ぶと閲覧ページを開きます。</sub>
</p>

[VariousDIPSeriesCollection](https://github.com/radiann-kswg/VariousDIPSeriesCollection) では、タイマーやインターフェースなど DIP パッケージの IC を、汎用型番から調べられます。型番ページでメーカー・末尾記号・外形を資料の該当ページと照合します。74 系と CMOS 4000 系の実品は、上の 7400SeriesCollection と 4000SeriesCollection が対象です。

[VariousDIPSeriesStructure](https://github.com/radiann-kswg/VariousDIPSeriesStructure) では、555 タイマーや SRAM などの内部回路を型番からたどれます。たとえば、555 タイマーの二つの比較器とラッチが出力を切り替える仕組みを回路図で読めます。

[MemoryDIPSeriesCollection](https://github.com/radiann-kswg/MemoryDIPSeriesCollection) では、SRAM・EEPROM・EPROM などの記憶器を、汎用型番から調べてメーカー資料と照合できます。2027-01-01 の最初の版は 10 型番です。

[MemoryDIPSeriesStructure](https://github.com/radiann-kswg/MemoryDIPSeriesStructure) では、端子の配置と制御線の組み合わせを読めます。見本は 28C64 の 1 頁です。

[MCPAndAnalogDIPSeriesCollection](https://github.com/radiann-kswg/MCPAndAnalogDIPSeriesCollection) では、A/D・D/A コンバータ、計装アンプ、アナログ演算などの IC を調べられます。最初の版は 59 型番で、レア度は 16 型番の暫定判定です。

[MCPAndAnalogDIPSeriesStructure](https://github.com/radiann-kswg/MCPAndAnalogDIPSeriesStructure) では、端子の役割と電気特性を読めます。見本は MCP3208 の 1 頁です。

[K155SeriesCollection](https://github.com/radiann-kswg/K155SeriesCollection) では、К155・КМ155・К555 などキリル文字の型番のロジック IC を、原綴り・ラテン表記・74 系の対応番号から調べられます。74 系との対応は機能の比較用です。端子・定格・外形はメーカー資料との照合が済んでいないため、置き換えの可否は示していません。

[K155SeriesStructure](https://github.com/radiann-kswg/K155SeriesStructure) では、К155・К131・К555 などの TTL の内部回路を型番からたどれます。同じ論理機能を持つ 74 系の IC と、出力段などの回路構成を比較できます。

[K1802SeriesCollection](https://github.com/radiann-kswg/K1802SeriesCollection) では、К1802 系の演算用 IC を原綴りとラテン転写で検索できます。西側の比較先は 3 件で、残りの型番は対応が未確認です。

[K1802SeriesStructure](https://github.com/radiann-kswg/K1802SeriesStructure) では、КР1802ВР1・ВР2・ВР3 の演算機能を内部ブロックの役割から読めます。実装用の配線図ではありません。

<p align="center">
<a href="https://github.com/radiann-kswg/VariousDIPSeriesCollection"><img src="docs/images/products/VariousDIPSeriesCollection.webp" width="24%" alt="VariousDIPSeriesCollection の図" title="VariousDIPSeriesCollection"></a>
<a href="https://github.com/radiann-kswg/VariousDIPSeriesStructure"><img src="docs/images/products/VariousDIPSeriesStructure.webp" width="24%" alt="VariousDIPSeriesStructure の図" title="VariousDIPSeriesStructure"></a>
<a href="https://github.com/radiann-kswg/K155SeriesCollection"><img src="docs/images/products/K155SeriesCollection.webp" width="24%" alt="K155SeriesCollection の図" title="K155SeriesCollection"></a>
<a href="https://github.com/radiann-kswg/K155SeriesStructure"><img src="docs/images/products/K155SeriesStructure.webp" width="24%" alt="K155SeriesStructure の図" title="K155SeriesStructure"></a>
</p>

<p align="center">
<a href="https://github.com/radiann-kswg/MemoryDIPSeriesCollection"><img src="docs/images/products/MemoryDIPSeriesCollection.png" width="32%" alt="記憶器の型番からたどれる資料" title="MemoryDIPSeriesCollection"></a>
<a href="https://github.com/radiann-kswg/MemoryDIPSeriesStructure"><img src="docs/images/products/MemoryDIPSeriesStructure.png" width="32%" alt="28C64 の制御線と動作" title="MemoryDIPSeriesStructure"></a>
<a href="https://github.com/radiann-kswg/MCPAndAnalogDIPSeriesCollection"><img src="docs/images/products/MCPAndAnalogDIPSeriesCollection.png" width="32%" alt="アナログ信号用 IC の分類と信号の流れ" title="MCPAndAnalogDIPSeriesCollection"></a>
<a href="https://github.com/radiann-kswg/MCPAndAnalogDIPSeriesStructure"><img src="docs/images/products/MCPAndAnalogDIPSeriesStructure.png" width="32%" alt="MCP3208 の端子の役割" title="MCPAndAnalogDIPSeriesStructure"></a>
<a href="https://github.com/radiann-kswg/K1802SeriesCollection"><img src="docs/images/products/K1802SeriesCollection.png" width="32%" alt="К1802 系の型番の読み方" title="K1802SeriesCollection"></a>
<a href="https://github.com/radiann-kswg/K1802SeriesStructure"><img src="docs/images/products/K1802SeriesStructure.png" width="32%" alt="К1802 系の構造資料の読み進め方" title="K1802SeriesStructure"></a>
</p>

### TESLA 製 MH シリーズ

[TeslaMHSeriesCollection](https://github.com/radiann-kswg/TeslaMHSeriesCollection) では、刻印の型番やロジック番号から、チェコスロバキアの TESLA 製 IC の機能・外形・出典を調べられます。調査候補や計画品も含みます。

[TeslaMHSeriesStructure](https://github.com/radiann-kswg/TeslaMHSeriesStructure) では、出力段の回路とゲートの端子配置を読めます。たとえば MH74ALS00 と MH74ALS02 では、同じ 1 番端子が一方では入力、もう一方では出力になります。

<p align="center">
<a href="https://github.com/radiann-kswg/TeslaMHSeriesCollection"><img src="docs/images/products/TeslaMHSeriesCollection.png" width="49%" alt="MH シリーズの型番から引ける資料"></a>
<a href="https://github.com/radiann-kswg/TeslaMHSeriesStructure"><img src="docs/images/products/TeslaMHSeriesStructure.png" width="49%" alt="MH シリーズの内部回路資料の読み方"></a>
</p>

作者のサイト [RadianNs_WebSite](https://www.numbertales-radiann.net/) の活動履歴では、これらの製品を公開した経緯を読めます。

## 製品どうしのつながり

```mermaid
flowchart LR
  subgraph S74[7400 シリーズ]
    C7[7400SeriesCollection]
    S7[7400SeriesStructure]
  end
  subgraph S40[4000 シリーズ]
    C4[4000SeriesCollection]
    S4[4000SeriesStructure]
  end
  subgraph CPU[自作CPU]
    P8[7400SeriesProcessor]
    DP[7400SeriesDecimalistProcessor]
    EM[7400SeriesEmulator]
    BQ[BiQuinaryDecimalistStructure]
  end
  subgraph MVL[MultiValuedLogic]
    TR[trit-logic]
    QD[quadit-logic]
    QN[quint-logic]
    BR[balanced-radix]
  end
  subgraph PM[PenchantManufacture]
    PA[PenchantManufacture_ImageAssets]
    PC[PenchantManufacture_ImageAssets-CJK]
    PI[PenchantManufacture_ImagePipeline]
  end
  subgraph V7[7Vn4]
    V3[7V3400SeriesDIPComponent]
    V4[7V4400SeriesDIPComponent]
    V5[7V5400SeriesDIPComponent]
  end
  S7 -- サブモジュール --> C7
  C7 -- サブモジュール --> P8
  S7 -- サブモジュール --> P8
  C7 -- サブモジュール --> EM
  C4 -- サブモジュール --> EM
  P8 -- サブモジュール --> EM
  DP -- サブモジュール --> EM
  C4 <-- 74 系の対応品 --> C7
  S4 -. 構成をそろえる .-> S7
  QN -- サブモジュール --> BQ
  BR -- サブモジュール --> BQ
  BQ -- 上流 --> DP
  V3 -. 3 値の試作を先行 .-> V4
  TR -- サブモジュール --> V3
  QD -- サブモジュール --> V4
  QN -- サブモジュール --> V5
  PA -- サブモジュール --> PC
  PA -- サブモジュール --> PI
```

- 7400SeriesProcessor は 7400SeriesCollection と 7400SeriesStructure をサブモジュールに持ちます。Collection も Structures を同梱します。
- 4000 シリーズは、同じ番号を引き継いだ 74 系品との対応で 7400 シリーズにつながります。
- BiQuinaryDecimalistStructure は quint-logic と balanced-radix をサブモジュールに持ち、X5Y2DP（7400SeriesDecimalistProcessor）の上流になります。
- 7400sCCP8 と X5Y2DP は独立した CPU 設計です。どちらも部品資料として 7400SeriesCollection を参照します。
- LustrousSignal は 7400sCCP16 の改称で、7400sCCP8 とは別に開発します。集めた 7400 シリーズの IC を動かして見せる役割は、7400sCCP8 が受け持ちます。
- PenchantManufacture_ImageAssets-CJK と PenchantManufacture_ImagePipeline は、PenchantManufacture_ImageAssets をサブモジュールに持ちます。CJK 版は欧文の字形と送り幅を本家のまま使い、ImagePipeline は本家のフォントの実メトリクスとアウトラインだけを入力にします。1 行で完結する表記は ImageAssets、複数行の数式は ImagePipeline が受け持ちます。
- 7Vn4 の 3 値・4 値の基板は、既存の自作 CPU や 5V 系の IC とは接続しない独立したファミリです。3 値を先行し、4 値は 3 値の試作結果を得てから設計します。論理の定義を真理値表と照合するため、3 値・4 値・5 値の基板はそれぞれ trit-logic・quadit-logic・quint-logic をサブモジュール `logic/` に持ちます。

## ライセンス

本体では新たな一括の利用許諾を設けていません。[ライセンスと権利の案内](RIGHTS.md) に、公開 21 製品のライセンス原文、会話用プロンプトの別条件、関連資料、製品サイト、GitHub Project、VRChat 展示と第三者素材の確認先をまとめています。

ロゴ（紋章）の正本は [brand/](brand/README.md) にあり、[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ja) で提供します。製品の各リポジトリに置いた写しも、それぞれの MIT License の対象に含みません。

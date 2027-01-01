# 製品をつないで読む

[製品一覧に戻る](README.md) · [自作 CPU](#自作-cpu) · [ロジック IC](#ロジック-ic) · [多値論理](#多値論理) · [位取りと算術](#位取りと算術) · [フォントと図柄絵文字](#フォントと図柄絵文字)

## 自作 CPU

| 機種 | 計算を試す | 設計を読む |
| --- | --- | --- |
| **7400sCCP8** · 8 ビット CPU | [7400SeriesProcessor](https://github.com/radiann-kswg/7400SeriesProcessor/blob/main/README.md) のエミュレータで `13 × 11` を計算し、ニキシー管用の表示出力 `00000143` を見る。 | [命令セット](https://github.com/radiann-kswg/7400SeriesProcessor/blob/main/docs/ARCHITECTURE.md) · [乗算器カード](https://github.com/radiann-kswg/7400SeriesProcessor/blob/main/hw/cards/mul/DESIGN.md) |
| **X5Y2DP** · 十進 2 桁 CPU | [7400SeriesDecimalistProcessor](https://github.com/radiann-kswg/7400SeriesDecimalistProcessor/blob/main/README.md) のシミュレータで `08 + 07` を計算し、`OUT` で `15` を表示する。 | [4 つの命令と表示](https://github.com/radiann-kswg/7400SeriesDecimalistProcessor/blob/main/docs/ARCHITECTURE.md) · [回路の検証手順](https://github.com/radiann-kswg/7400SeriesDecimalistProcessor/blob/main/hw/README.md) |

機種ごとのリンクから README の「まず試す」を開くと、実行手順があります。上の表示例はソフトウェア上の結果です。実機での動作は未確認です。

**両機の出力を追う**　[7400SeriesEmulator](https://github.com/radiann-kswg/7400SeriesEmulator/blob/main/README.md) の[「まず試す」](https://github.com/radiann-kswg/7400SeriesEmulator/blob/main/README.md#まず試す)と[「CPU の比較試験」](https://github.com/radiann-kswg/7400SeriesEmulator/blob/main/README.md#cpu-の比較試験)から、7400sCCP8 と X5Y2DP の動作をブラウザと Digital で確かめられます。シミュレーションであり、実機の電圧・遅延・駆動能力は未検証です。

**十進 1 桁のしくみ**　[BiQuinaryDecimalistStructure](https://github.com/radiann-kswg/BiQuinaryDecimalistStructure/blob/main/README.md) は X5Y2DP が使う 2×5 符号と一桁回路を扱います。たとえば 8 は「5 以上」と「5 で割った余り 3」の組です。[符号と桁上げ](https://github.com/radiann-kswg/BiQuinaryDecimalistStructure/blob/main/docs/ARCHITECTURE.md)から[電気設計](https://github.com/radiann-kswg/BiQuinaryDecimalistStructure/blob/main/docs/ELECTRICAL.md)へ進めます。

**電圧と数で同じ式を解く**　LustrousSignal（旧称 7400sCCP16）は構想の段階です。[構想書](https://github.com/radiann-kswg/LustrousSignalProcessor/blob/main/docs/concept/LustrousSignal_concept.md)で、1÷3 をアナログ層が約 3 桁、デジタル層が 8 桁で答える見込みと、その理由を読めます。

**ブロックで式を組む**　NumHwCP8x2 の[実行手順](https://github.com/radiann-kswg/NumberHardwareCalculateProcessor/blob/main/README.md#動かす)と[試験盤の配置例](https://github.com/radiann-kswg/NumberHardwareCalculateProcessor/blob/main/examples/board-pair.json)で、3 と 5 の和と積を同時に求める論理モデルを試せます。[演算の仕様](https://github.com/radiann-kswg/NumberHardwareCalculateStructure/blob/main/docs/ARCHITECTURE.md)と[表示器の例](https://github.com/radiann-kswg/NumberDisplay8x2_for-GFX-and-LVGL/blob/main/README.md)を見比べると、8 ビットの符号付き加算で `100 + 50` の表示が `−106` になり、桁あふれを示す `OV` が点灯する理由を追えます。

## ロジック IC

| 系列 | 型番・使い方・資料の出典 | ゲートとトランジスタの構造 |
| --- | --- | --- |
| 7400 シリーズ | [7400SeriesCollection](https://github.com/radiann-kswg/7400SeriesCollection/blob/main/README.md) · [型番一覧](https://github.com/radiann-kswg/7400SeriesCollection/blob/main/usage/index.md) · [展示基板](https://github.com/radiann-kswg/7400SeriesCollection/blob/main/pcb-demo/index.md) | [7400SeriesStructure](https://github.com/radiann-kswg/7400SeriesStructure/blob/main/README.md) · [仮想 IC の使い方](https://github.com/radiann-kswg/7400SeriesStructure/blob/main/unity/Documentation~/usage.md) |
| CMOS 4000 シリーズ | [4000SeriesCollection](https://github.com/radiann-kswg/4000SeriesCollection/blob/main/README.md) · [型番一覧](https://github.com/radiann-kswg/4000SeriesCollection/blob/main/usage/index.md) | [4000SeriesStructure](https://github.com/radiann-kswg/4000SeriesStructure/blob/main/README.md) · [4000B](https://github.com/radiann-kswg/4000SeriesStructure/blob/main/families/cmos_4000b/README.md) · [4000UB](https://github.com/radiann-kswg/4000SeriesStructure/blob/main/families/cmos_4000ub/README.md) |
| TESLA MH シリーズ | [型番一覧](https://github.com/radiann-kswg/TeslaMHSeriesCollection/blob/main/usage/index.md) · [ロジック番号別索引](https://github.com/radiann-kswg/TeslaMHSeriesCollection/blob/main/usage/checklist.md) | [ゲートと端子配置](https://github.com/radiann-kswg/TeslaMHSeriesStructure/blob/main/patterns/README.md) · [ALS の出力段](https://github.com/radiann-kswg/TeslaMHSeriesStructure/blob/main/families/ttl_als/README.md) |

- **7400系・4000系の回路を動かして確かめる**　[7400SeriesEmulator](https://github.com/radiann-kswg/7400SeriesEmulator/blob/main/README.md) で、7400系と CMOS 4000系の論理回路を試せます。たとえば 74x00 の NAND と 4030 の XOR に同じ入力を与え、両方が L のときの出力を比べてみましょう。製品一覧では「自作 CPU」に掲載しています。
- **4 ビットの演算器を 8 ビットに広げるには？**　[74x181 の使い方](https://github.com/radiann-kswg/7400SeriesCollection/blob/main/usage/10_arithmetic/74x181/74x181.md) → [内部の論理](https://github.com/radiann-kswg/7400SeriesStructure/blob/main/parts/74x181.md) → [7400sCCP8 で 2 個を組み合わせる回路](https://github.com/radiann-kswg/7400SeriesProcessor/blob/main/hw/cards/alu8/DESIGN.md)
- **NAND ゲートの中はどうなっている？**　[4011 の使い方](https://github.com/radiann-kswg/4000SeriesCollection/blob/main/usage/parts/4011/4011.md) → [4011 の内部構造](https://github.com/radiann-kswg/4000SeriesStructure/blob/main/parts/4011.md)
- **SRAM や EEPROM の型番を調べる**　[MemoryDIPSeriesCollection の型番一覧](https://github.com/radiann-kswg/MemoryDIPSeriesCollection/blob/main/usage/index.md)から実型番と外形をたどり、[28C64 の頁](https://github.com/radiann-kswg/MemoryDIPSeriesStructure/blob/main/parts/28C64.md)で制御線の組み合わせを読めます。
- **A/D コンバータの端子の役割を調べる**　[MCPAndAnalogDIPSeriesCollection の型番一覧](https://github.com/radiann-kswg/MCPAndAnalogDIPSeriesCollection/blob/main/usage/index.md)で型番を選び、[MCP3208 の頁](https://github.com/radiann-kswg/MCPAndAnalogDIPSeriesStructure/blob/main/parts/MCP3208.md)で端子の役割を読めます。
- **タイマーやインターフェースなど、74 系・4000 系以外の DIP を調べる**　[VariousDIPSeriesCollection の型番一覧](https://github.com/radiann-kswg/VariousDIPSeriesCollection/blob/main/usage/index.md)から、汎用型番ごとに実型番と外形をたどれます。[照合手順](https://github.com/radiann-kswg/VariousDIPSeriesCollection/blob/main/usage/checklist.md)でメーカー資料の該当ページと突き合わせます。
- **555 タイマーの出力が切り替わる仕組みを調べる**　[555 タイマーの内部回路](https://github.com/radiann-kswg/VariousDIPSeriesStructure/blob/main/patterns/14_system_controllers_timing/README.md)で、二つの比較器からラッチまで信号を追えます。
- **キリル文字の型番の IC を調べる**　[K155SeriesCollection の型番一覧](https://github.com/radiann-kswg/K155SeriesCollection/blob/main/usage/index.md)から、原綴りやラテン表記で型番を探せます。[互換ロジックの比較](https://github.com/radiann-kswg/K155SeriesCollection/blob/main/usage/checklist.md)では、機能が対応する 74 系と、配線を流用する前に確かめる点をたどれます。
- **К155 の NAND ゲートを比較する**　[К155 の NAND 回路](https://github.com/radiann-kswg/K155SeriesStructure/blob/main/families/ttl_k155/README.md)で、放電に抵抗を使う回路とトランジスタを使う回路を見比べられます。
- **К1802 系の乗算器を調べる**　[K1802SeriesCollection の型番一覧](https://github.com/radiann-kswg/K1802SeriesCollection/blob/main/usage/index.md)から、[КР1802ВР3 の頁](https://github.com/radiann-kswg/K1802SeriesStructure/blob/main/parts/КР1802ВР3.md)へ進んで構成図の着目点を読めます。

## 多値論理

真理値の数を選び、同じ入力に対して否定・連言・選言・含意がどう変わるかを演算表で比較できます。各パッケージは JavaScript、Unity C#、.NET C# で使えます。

| 真理値 | パッケージ | 演算表 | 位取りの応用例 |
| --- | --- | --- | --- |
| 3 値 | [trit-logic](https://github.com/radiann-kswg/trit-logic/blob/main/README.md) | [true・null・false](https://github.com/radiann-kswg/trit-logic/blob/main/docs/OPERATIONS.md) | [3 進](https://github.com/radiann-kswg/trit-logic/blob/main/cheatsheat/README.md) |
| 4 値 | [quadit-logic](https://github.com/radiann-kswg/quadit-logic/blob/main/README.md) | [四元素](https://github.com/radiann-kswg/quadit-logic/blob/main/docs/OPERATIONS.md) | [4 進](https://github.com/radiann-kswg/quadit-logic/blob/main/cheatsheat/README.md) |
| 5 値 | [quint-logic](https://github.com/radiann-kswg/quint-logic/blob/main/README.md) | [五行](https://github.com/radiann-kswg/quint-logic/blob/main/docs/OPERATIONS.md) | [5 進](https://github.com/radiann-kswg/quint-logic/blob/main/cheatsheat/README.md) |
| 6 値 | [sext-logic](https://github.com/radiann-kswg/sext-logic/blob/main/README.md) | [光の六色](https://github.com/radiann-kswg/sext-logic/blob/main/docs/OPERATIONS.md) | [6 進](https://github.com/radiann-kswg/sext-logic/blob/main/cheatsheat/README.md) |
| 7 値 | [sept-logic](https://github.com/radiann-kswg/sept-logic/blob/main/README.md) | [七つの美徳](https://github.com/radiann-kswg/sept-logic/blob/main/docs/OPERATIONS.md) | [7 進](https://github.com/radiann-kswg/sept-logic/blob/main/cheatsheat/README.md) |

**電圧で動く多値ロジック IC を作るには？**　[7V3400SeriesDIPComponent](https://github.com/radiann-kswg/7V3400SeriesDIPComponent/blob/main/README.md)（3 値：0V・5V・10V）・[7V4400SeriesDIPComponent](https://github.com/radiann-kswg/7V4400SeriesDIPComponent/blob/main/README.md)（4 値：0V・10/3V・20/3V・10V）・[7V5400SeriesDIPComponent](https://github.com/radiann-kswg/7V5400SeriesDIPComponent/blob/main/README.md)（5 値：0V・3V・6V・9V・12V）は、多値の IC を DIP 互換の基板部品として設計する構想です。設計目標の段階で、試作と実測はまだ行われていません（5 値は仕様の要点が定まった段階で、最初の試作範囲と AL 方式の回路構成は未確定です）。

四元素や五行などは値の解釈の一例です。右端の `cheatsheat/` は、桁を使った計算を試す独立したサンプル集で、本体の公開 API には含まれません。

## 位取りと算術

- **ビット演算をほかの基数に移す**　[bit-logic-cheatsheet](https://github.com/radiann-kswg/bit-logic-cheatsheet/blob/main/README.md) で[二進の応用例](https://github.com/radiann-kswg/bit-logic-cheatsheet/blob/main/docs/index.md)を選び、[2〜7 進の比較表](https://github.com/radiann-kswg/bit-logic-cheatsheet/blob/main/docs/radix.md)で成立条件を調べられます。
- **桁数を決めて計算する**　[balanced-radix](https://github.com/radiann-kswg/balanced-radix/blob/main/README.md) は平衡 3・5・7 進と、2 本の信号で表す 4・6 進を扱います。[固定幅の演算表](https://github.com/radiann-kswg/balanced-radix/blob/main/docs/OPERATIONS.md)で桁上げやあふれを確認できます。三値論理の `null` と平衡三進の数字 `0` は別の概念です。
- **数そのものを調べる**　[数字別索引](https://github.com/radiann-kswg/CheatSheet-of_Numbers/blob/main/index.md)から、数学的な性質や科学・文化にまつわる出典をたどれます。

## フォントと図柄絵文字

| 製品 | 読むもの |
| --- | --- |
| [PenchantManufacture_ImageAssets](https://github.com/radiann-kswg/PenchantManufacture_ImageAssets/blob/main/README.md) | [工業烙印 5 種のバリアント仕様](https://github.com/radiann-kswg/PenchantManufacture_ImageAssets/blob/main/docs/DECAL_VARIANTS.md) |
| [PenchantManufacture_ImageAssets-CJK](https://github.com/radiann-kswg/PenchantManufacture_ImageAssets-CJK/blob/main/README.md) | [CJK グリフの拡張計画](https://github.com/radiann-kswg/PenchantManufacture_ImageAssets-CJK/blob/main/docs/GLYPH_EXTENSION_PLAN.md) |
| [PenchantManufacture_ImagePipeline](https://github.com/radiann-kswg/PenchantManufacture_ImagePipeline/blob/main/README.md) | [数式の組版仕様](https://github.com/radiann-kswg/PenchantManufacture_ImagePipeline/blob/main/docs/TYPESET_SPEC.md) |

PenchantManufacture_ImageAssets-CJK と PenchantManufacture_ImagePipeline は、PenchantManufacture_ImageAssets をサブモジュールに持ちます。1 行で完結する技術表記は ImageAssets のカスタム絵文字、2 行以上の数式は ImagePipeline が受け持ちます。ImageAssets-CJK は alpha で、収録字は五十音の一部です。

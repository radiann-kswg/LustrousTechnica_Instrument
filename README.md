# LustrousTechnica_Instrument - ラストラステクニカ・インストゥルメント feat. RadianN_kswg
Meaning forever as lustrous, our machines' signals continue.
我らの信号灯は、永遠に輝く存在価値だ。

機械演算・自作CPUにまつわる開発を「ラストラステクニカ・インストゥルメント」という架空のメーカとして個人で開発しています。

このリポジトリは、そのメーカの**総合案内（ハブ）**です。各リポジトリは独立して公開していて、ここからは「何がどのリポジトリにあるか」と「リポジトリ同士のつながり」をたどれます。進行中の作業は [GitHub Project](https://github.com/users/radiann-kswg/projects/1) にまとめています。

## どこから見るか

| やりたいこと | 入口 |
| --- | --- |
| ロジック IC を型番から調べる | [7400SeriesCollection](https://github.com/radiann-kswg/7400SeriesCollection)（74 系）・[4000SeriesCollection](https://github.com/radiann-kswg/4000SeriesCollection)（CMOS 4000 系） |
| ロジック IC の中身（ゲート・トランジスタ）を読む | [7400SeriesStructures](https://github.com/radiann-kswg/7400SeriesStructures)・[4000SeriesStructure](https://github.com/radiann-kswg/4000SeriesStructure) |
| 自作 CPU の設計を見る | [7400SeriesProcessor](https://github.com/radiann-kswg/7400SeriesProcessor)（8 ビット）・[7400SeriesDecimalistProcessor](https://github.com/radiann-kswg/7400SeriesDecimalistProcessor)（十進） |
| 多値論理・n 進演算のパッケージを使う | [n 値論理シリーズ](#n-値論理シリーズ) |
| VRChat で展示を見て回る | [VRChat の展示](#vrchat-の展示) |

## リポジトリ一覧

### ロジック IC の資料

| リポジトリ | 内容 |
| --- | --- |
| [7400SeriesCollection](https://github.com/radiann-kswg/7400SeriesCollection) | 7400 シリーズ汎用ロジック IC の収集データベース。型番ごとの機能・レア度・データシートの出典・配線の要点を、汎用型番 `74xNN` でつなぐ |
| [7400SeriesStructures](https://github.com/radiann-kswg/7400SeriesStructures) | 7400 シリーズ IC の回路構造を、ゲートレベルとトランジスタレベルで読む資料。Collection へ `structures/` サブモジュールとして同梱される |
| [4000SeriesCollection](https://github.com/radiann-kswg/4000SeriesCollection) | CMOS 4000 シリーズ（4000B・4000UB、4500 番台、40100 番台）の収集データベース。同じ番号を引き継いだ 74 系品との対応を持つ |
| [4000SeriesStructure](https://github.com/radiann-kswg/4000SeriesStructure) | CMOS 4000 シリーズ IC の回路構造の資料。構成と規則は 7400SeriesStructures にそろえてある |

### 自作 CPU

| リポジトリ | 内容 |
| --- | --- |
| [7400SeriesProcessor](https://github.com/radiann-kswg/7400SeriesProcessor) | 集めた 7400 シリーズ IC で組む自作 8 ビット CPU「7400sCCP8」の設計・エミュレータ・回路図の生成器 |
| [7400SeriesDecimalistProcessor](https://github.com/radiann-kswg/7400SeriesDecimalistProcessor) | 十進の 1 桁を陰陽と五行の 2×5 符号で持つ、二桁の十進 CPU「X5Y2DP」の設計案（7400sCCP8 とは独立した設計） |
| [BiQuinaryDecimalistStructure](https://github.com/radiann-kswg/BiQuinaryDecimalistStructure) | 十進 1 桁を「5 以上か」と「5 で割った余り」に分ける 2×5（Bi-Quinary）の回路設計草案。X5Y2DP の上流 |

### n 値論理シリーズ

JavaScript・Unity C#・.NET C# で使える、依存ライブラリなしのパッケージ群です。値の数ごとにリポジトリを分けています。

| リポジトリ | 内容 |
| --- | --- |
| [bit-logic-cheatsheat](https://github.com/radiann-kswg/bit-logic-cheatsheat) | 2 値（ビット演算）の応用 18 例の早見集 |
| [trit-logic](https://github.com/radiann-kswg/trit-logic) | 三値論理 |
| [quadit-logic](https://github.com/radiann-kswg/quadit-logic) | 四値論理 |
| [quint-logic](https://github.com/radiann-kswg/quint-logic) | 五値論理 |
| [sext-logic](https://github.com/radiann-kswg/sext-logic) | 六値論理 |
| [sept-logic](https://github.com/radiann-kswg/sept-logic) | 七値論理 |
| [balanced-radix](https://github.com/radiann-kswg/balanced-radix) | 平衡 3・5・7 進と 4・6 進の語の算術。自作 CPU の ALU の参照モデルとしても使う |

### VRChat の展示

リンクを知っている人だけが閲覧できる限定公開です。

| ワールド | 内容 |
| --- | --- |
| [7400 シリーズ IC ショールーム](https://vrchat.com/home/world/wrld_73cbc541-fe4e-4240-a223-2687be5748ae) | 7400 シリーズ IC を触って確かめる 3 階建ての展示 |
| [MultiValueLogic 多値論理科学館](https://vrchat.com/home/world/wrld_9ec21691-7082-486c-80fb-dd223316a031) | n 値論理を触りながら学ぶ 3 階建ての科学館 |

## つながり

```mermaid
flowchart LR
  subgraph IC[ロジック IC の資料]
    C7[7400SeriesCollection]
    S7[7400SeriesStructures]
    C4[4000SeriesCollection]
    S4[4000SeriesStructure]
  end
  subgraph CPU[自作 CPU]
    P8[7400SeriesProcessor]
    DP[7400SeriesDecimalistProcessor]
    BQ[BiQuinaryDecimalistStructure]
  end
  subgraph LOGIC[n 値論理シリーズ]
    BL[bit-logic-cheatsheat]
    NL[trit / quadit / quint / sext / sept-logic]
    BR[balanced-radix]
  end
  S7 -- サブモジュールで同梱 --> C7
  S4 -. 構成をそろえる .-> S7
  C4 <-- 74 系との対応品 --> C7
  C7 -- 集めた IC --> P8
  BQ -- 上流 --> DP
  BR -- ALU の参照モデル --> P8
  BL --- NL --- BR
```

## 運用メモ

- 各リポジトリは独立して更新します。このリポジトリには、案内と一覧だけを置きます。
- リポジトリを足したり名前を変えたりしたときは、このリポジトリの一覧も更新します。

# Luna Deck · MJ Prompts · 22 张大阿卡纳

> 每张牌的 **ready-to-paste** Midjourney prompt。你直接复制对应那一块，贴到 MJ 的 `/imagine` 就能跑。
> 不用自己改 style / 负向 / 参数——只有每张的**主焦点描述**（subject 段）是特殊的，那部分我已经按 Luna 的设定写好。
>
> 工作顺序按 `art/style-bible.md` §7.3 的批次来——先做隐者系（已完成 IX 隐者 + 下面的月亮、教皇、皇帝、倒吊人）。
>
> 最后更新：**2026-04-19**

---

## 使用方法

### 1. 第一步：上传 anchor 到 MJ

IX 隐者已经是你的 anchor。两种做法任选一种：

**网页版（midjourney.com）**：  
在 Create 页面找到 **Style References 槽**，把 `public/cards/luna/hermit.png` 拖进去。之后你写的每个 prompt 都会自动把这张作为 style reference —— **你可以把 prompt 里的 `--sref <HERMIT_URL>` 整段删掉**，只保留 `--sw 500`（权重）。UI 帮你管 URL。

**Discord 版**：  
新开一次 `/imagine`，把 hermit.png 拖进输入框发送，MJ 会给你一个 URL。**把那个 URL 复制下来**，然后下面每张 prompt 里把 `<HERMIT_URL>` 替换成它。例如：
```
https://cdn.midjourney.com/....../hermit.png
```

### 2. 每张牌的 4 步

1. **找到下面对应牌的 block**，整段复制
2. **把 `<HERMIT_URL>` 替换**成真实 URL
3. 在 MJ 里 `/imagine` 粘贴，跑 10-20 次选最佳
4. Upscale（U1/U2/U3/U4）→ 保存到 `public/cards/luna/<card-id>.png`
5. 告诉 Claude / 或在 `lib/card-art.ts` 里把 card-id 加到 `LUNA_ART` set

### 3. 卡住怎么办

如果某张牌怎么跑都不对：
- 先看 `art/style-bible.md` §5 黑名单——是不是出了禁止元素？
- 再看 §6.4 的 10 条 checklist——哪一条没过？
- 把 `--sw`（sref 权重）从 500 调到 700 / 800 / 1000（更像 anchor），或 300（允许更大自由度）
- 把 `--chaos` 从 5 调到 15（更多变体）
- 主 prompt 砍 20% 的字（模型常被长 prompt 搞晕）

---

## Style block（所有 prompt 共用，不要改）

这一段出现在**每个 prompt 的末尾**。你复制整块 prompt 时它已经在里面了，但如果你需要重组就抄这段：

```
Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the single focal
light source only), faint warm brown, cream paper tone. No digital
gloss, no gradient backgrounds, no particle effects, no glowing auras
beyond the intended amber focal point. 19th-century book plate
engraving feel, not modern digital art. Generous negative space, at
least 40% background breathing room. NO text, NO Roman numerals,
NO borders — the card frame is added separately in code.
```

---

## 负向 prompt（不要改）

```
--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, Instagram aesthetic, busy backgrounds,
multiple focal points, color saturation, deckle edge, torn paper border,
rough paper edges, vintage paper frame, aged paper border, irregular
frame, uneven edges
```

**再在主 prompt 结尾加一句正向引导**：`Clean rectangular bleed to edge, no decorative border or torn paper frame.`

（边框由代码侧画双线，painting 本体必须铺满到矩形边，不能有毛边/做旧包边）

---

## MJ 参数（不要改）

```
--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

`--sw 500` 是 style reference 权重（0-1000 可调）。500 是中高权重——保证 22 张一致，又允许每张的主角不同。漂了就调到 800 / 1000；太死板了就调低到 300。

**如果用 MJ 网页版**：把 hermit.png 拖进 **Style References 槽**后，UI 已经帮你放好了 `--sref`，你只需要在 prompt 末尾保留 `--sw 500`（或删掉整串 `--sref <HERMIT_URL>` 让 UI 管）。

---

# 22 张 Prompt

## 0 · The Fool 愚者

**传统符号**：悬崖边的年轻人、包袱挂在木棍上、小白狗、远处太阳、正要迈出一步
**Luna 版调整**：不要"正要跳崖"的戏剧性——换成"停下来，看向远方"的沉思。不画太阳（我们琥珀只用在一个点上）

```
A quiet illustration for a tarot card: a young hooded traveler standing
still at the edge of a high path, pausing before a valley below. A small
bindle on a walking stick rests over one shoulder. A small dog sits
patiently by the traveler's feet, looking up at them. The traveler's
face is partly hidden by the hood, gazing into the distance. A single
small amber lantern hangs from the bindle — the only warm light source.
Foreground: sparse grass and a single stone. Background: soft ink-wash
distant hills fading to cream paper. Composition is centered, figure
occupies central 60%, with generous negative space above and below.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the single focal
light source only), faint warm brown, cream paper tone. No digital
gloss, no gradient backgrounds, no particle effects. 19th-century book
plate engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, Instagram aesthetic, busy backgrounds,
multiple focal points, color saturation, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## I · The Magician 魔术师

**传统符号**：桌前站立者、举杖朝天、桌上放杯/剑/硬币/杖四元素、头顶无限符号、玫瑰百合
**Luna 版调整**：不要无限符号（§5 黑名单）、不要四元素展示。换成一个人在一张朴素木桌前专注地做某件事——有"工匠"感而不是"仪式"感

```
A quiet illustration for a tarot card: a figure in a plain linen shirt
standing at a small wooden worktable, hands engaged in a focused,
craft-like gesture (perhaps arranging a few simple objects: a quill,
a folded letter, a stone). The figure leans slightly forward in
concentration, face in three-quarter view, expression calm. A single
amber candle burns on the corner of the table — the only warm light
source. Dark deep-ink background fades to cream at the edges. The
table and figure occupy the central 60% of the composition, with
negative space around.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the single focal
light source only), faint warm brown, cream paper tone. No digital
gloss, no gradient backgrounds, no particle effects. 19th-century book
plate engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, infinity symbol, Instagram aesthetic, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## II · The High Priestess 女祭司

**传统符号**：坐在两根柱子间、头戴月冠、怀抱 Torah 卷、身后石榴帷幕、脚边新月
**Luna 版调整**：去掉月冠、Torah、石榴帷幕——保留"在两根柱子间静坐、有本书"的结构。一个书卷代替 Torah（书店气质）

```
A quiet illustration for a tarot card: a hooded seated figure between
two tall narrow stone pillars, an open book resting on their lap, one
hand placed softly on the page. The figure's face is hidden in deep
shadow under the hood. The pillars are simple, unadorned, stone —
slightly chipped, ancient-feeling. A single amber candle sits on the
ground beside the figure, casting a low warm glow on the pages. A
thin faint crescent shape is etched into the stone floor at the
figure's feet. Background is softly washed-out cream paper. Symmetrical
composition, figure centered between pillars.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the single focal
light source only), faint warm brown, cream paper tone. No digital
gloss, no gradient backgrounds, no particle effects. 19th-century book
plate engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, Instagram aesthetic, elaborate robes, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## III · The Empress 皇后

**传统符号**：怀孕妇女穿长袍、12 星冠、麦田、维纳斯符号盾牌
**Luna 版调整**：去掉怀孕 + 星冠 + 维纳斯符号。换成"一个坐在自然中的女人，手轻抚植物"的安静感

```
A quiet illustration for a tarot card: a woman in a simple flowing
dress seated on a wooden bench in a quiet garden. Her hand rests
lightly on a single tall stalk of wheat that grows beside her. She
wears no crown, no jewelry, just a thin ribbon in her hair. Her
expression is calm, eyes half-closed, looking down at the wheat. A
single ripe amber-colored pear sits on the bench beside her — the
only warm accent in the scene. Background: soft ink-wash suggestion
of leafy plants, fading to cream paper. Composition centered,
slightly left-weighted.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the fruit only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, crown of stars, elaborate robes, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## IV · The Emperor 皇帝

**传统符号**：老王坐于公羊头石座、手持安卡与球、身后红山
**Luna 版调整**：去掉公羊头、安卡、球。保留"严肃老人坐于简朴椅上、手持手杖、背景远山"

```
A quiet illustration for a tarot card: an older man with a short
greying beard seated on a plain stone chair, upright posture, both
hands resting calmly on a wooden staff laid across his knees. He wears
a simple dark robe without ornament. His expression is stern but not
harsh — long-thought-out rather than angry. A single amber signet ring
on his right hand catches the light — the only warm accent. Background:
faint distant mountain ridges drawn in light ink wash, fading to cream
paper. Composition centered, figure occupies 60% of frame, symmetrical.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the ring only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, crown, elaborate throne, armor, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## V · The Hierophant 教皇

**传统符号**：坐于两柱间、头戴三层冠、手持三叉教杖、两个跪下的弟子
**Luna 版调整**：去掉教皇冠、教杖、弟子。换成"一个学者在讲台后、打开一本厚书、简朴书店气质"——和 Luna 的旧书店强关联

```
A quiet illustration for a tarot card: a figure in a plain dark robe
standing behind a simple wooden lectern, one hand resting on an open
thick leather-bound book, the other gesturing softly as if mid-sentence.
The figure's face is partly hidden by a hood, only the lower jaw and
one hand visible. A single amber reading lamp sits on the corner of
the lectern, casting warm light onto the page. No audience, no
decorations. Background: plain bookcases suggested in ink wash,
fading to cream. Composition centered, figure slightly left of
center, lectern and book anchor the scene.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the lamp only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, papal crown, papal tiara, religious
iconography, stained glass, gothic architecture, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## VI · The Lovers 恋人

**传统符号**：亚当夏娃、天使、伊甸园、蛇缠苹果树
**Luna 版调整**：去掉天使 / 蛇 / 苹果 / 伊甸园。换成"两个侧面剪影面对面、中间一盏灯"——强调"选择 / 对话"而不是"爱情神话"

```
A quiet illustration for a tarot card: two hooded figures in silhouette,
seated facing each other across a small low stone table. Between them,
a single amber lantern glows softly — the only warm light source. The
figures are equal in size, left and right mirroring each other;
their faces are hidden in the hoods' shadow. Their hands rest on
either side of the lantern but do not touch it. Behind them, a faint
suggestion of a tree branch in ink wash, and beyond that, empty cream
paper. Composition perfectly symmetrical, like two halves of a book
page facing each other.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the lantern only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, angel, wings, apple, serpent, Adam and
Eve, romance clichés, hearts, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## VII · The Chariot 战车

**传统符号**：穿甲士兵站在战车上、黑白狮身人面像、星空冠、城墙
**Luna 版调整**：去掉军人甲胄、城墙。保留"一个斗篷人物稳立于一辆简朴木车上、两匹头低垂的深色马"——强调"带着两股不同力量向前"，不强调战斗

```
A quiet illustration for a tarot card: a hooded figure standing tall
on a simple wooden cart, holding two sets of reins. Two dark heavy
horses pull the cart, their heads lowered, manes long, moving in
quiet agreement. The figure's cloak falls over their shoulders, face
hidden under the hood. A single amber bell hangs on the front of
the cart, glinting — the only warm accent. Background: faint ink-wash
dunes or wide road, fading to cream paper. Composition centered,
figure in upright vertical line.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the bell only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, armor, military, sphinxes, crown of stars, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## VIII · Strength 力量

**传统符号**：白衣妇女温柔按住狮子口、头顶无限符号、玫瑰花环
**Luna 版调整**：去掉无限符号、花环。保留"一个人跪下、温柔的手放在一只温顺大兽头上"

```
A quiet illustration for a tarot card: a hooded figure kneeling calmly
beside a large powerful beast — a big wolf or a big-boned shepherd dog,
quiet and calm, not aggressive. The figure's hand rests gently on the
top of the beast's head. The beast's eyes are closed, as if trusting.
The figure's face is mostly hidden by the hood. A single amber
pendant hangs around the figure's neck, resting between them — the
only warm accent. Background: soft ink-wash grasses, fading to cream
paper. Composition centered, both figure and beast form a low
horizontal shape.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the pendant only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, infinity symbol, flower wreath, crown, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## IX · The Hermit 隐者 · ANCHOR（已完成）

**已完成**，图在 `public/cards/luna/hermit.png`。

原 prompt 在 `art/style-bible.md` §6.3。

---

## X · Wheel of Fortune 命运之轮

**传统符号**：大圆轮 + 四种动物、斯芬克斯在顶、蛇下滑、阿努比斯上升
**Luna 版调整**：去掉全部生物和符号。换成一个**朴素木轮**在一片平地上，一个远处的小人物在看

```
A quiet illustration for a tarot card: a large old wooden cartwheel
resting upright on a grassy hillside, leaning slightly. The wheel is
plain, weathered, unornamented. In the mid-distance below the wheel,
a small hooded figure stands at the base of the hill, looking up at
it. The figure is very small in the frame — the wheel dominates. A
single amber glow rises from behind the wheel, suggesting a lantern
or the last light of dusk on the other side. Background: sparse grass
and a thin horizon line, fading to cream paper. Composition:
wheel center-upper, figure center-lower, strong vertical axis.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the back-light only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, sphinx, serpent, winged creatures,
zodiac signs, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XI · Justice 正义

**传统符号**：坐在王座的裁判、手持直立剑、另一手秤、紫红袍
**Luna 版调整**：去掉剑（暴力意象）、紫袍。保留"坐着的人、前方悬秤"——正义是权衡，不是审判

```
A quiet illustration for a tarot card: a hooded figure seated straight
on a plain stone bench, facing forward. Suspended from a wooden beam
above, a pair of simple brass scales hangs directly in front of them.
The scales are level, not weighted to either side. The figure's hands
rest palms-down on their knees, still. Face mostly hidden under the
hood, only a faint chin visible. A single amber glow on one pan of
the scales — the only warm accent. Background: faint stone wall in
ink wash, fading to cream paper. Composition perfectly centered
and vertically symmetric.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for one scale pan only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, sword, crown, throne, courtroom, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XII · The Hanged Man 倒吊人

**传统符号**：被吊在 T 形木架上、一腿弯曲呈 4 字形、头部光环
**Luna 版调整**：去掉光环（§5 禁）。保留"一人倒吊、姿态奇异"——加一点 Luna 气质：他选择这个姿势，像在静观

```
A quiet illustration for a tarot card: a hooded figure suspended upside
down from a thick tree branch by one foot, the other leg bent loosely
behind the straight one. The figure's arms hang slightly crossed at
the chest, relaxed. Cloak and hood fall downward with gravity. Face
is hidden in the hood's deep shadow. A single amber leaf falls beside
the figure, mid-air — the only warm accent. Background: faint bare
tree branches in ink wash, fading to cream paper. Composition centered,
figure forms a vertical inverted line.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the falling leaf
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, halo around head, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XIII · Death 死神

**传统符号**：黑甲骨骼骑士 + 黑旗白玫瑰 + 倒地人物
**Luna 版调整**：去掉骨骼骑士 + 倒地人物（太吓人、太戏剧）。换成"一个斗篷人走一条路、远方有光"——强调"转变"，不强调"终结"

```
A quiet illustration for a tarot card: a hooded figure in a long dark
cloak walking away from the viewer along a narrow winding path. The
path curves gently over a hill and disappears into soft mist. The
figure is small, occupying the lower third of the frame. In the far
distance, visible through the mist, a single amber window-light glows
from a small house — the only warm point. Background: sparse dead
grasses along the path, hills fading to cream paper. Composition:
vertical axis, figure in lower center, light in upper-right distance.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the distant window
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, skeleton, skull, scythe, horse, blood,
gothic horror, black flag, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XIV · Temperance 节制

**传统符号**：天使、双杯倒水、单脚入水、身后路径与花丛、额头金冠
**Luna 版调整**：去掉天使、翅膀、金冠。换成"一个人蹲在水边、往另一个容器里倒水"——节制的本质就是调配

```
A quiet illustration for a tarot card: a hooded figure kneeling beside
a still, shallow pond, pouring water slowly from a simple ceramic
pitcher into a wooden bowl resting on a stone. The stream of water is
visible as a fine line. The figure's face is hidden in the hood's
shadow. The water surface of the pond is smooth. A single amber
reflection on the pouring stream — as if sunset light catches it — is
the only warm accent. Background: faint reeds along the pond edge,
fading to cream paper. Composition centered, figure slightly
right-weighted, bowl and pitcher anchor the focus.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the water
reflection only), faint warm brown, cream paper tone. No digital gloss,
no gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, angel, wings, crown, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XV · The Devil 恶魔

**传统符号**：角魔王坐于石台、脚链困住两个裸人、倒五角星
**Luna 版调整**：去掉裸人、倒五角星。换成"一个戴角面具的黑影坐在石头上、脚边松散的链条"——强调"链其实没锁紧"而不是宗教恶魔

```
A quiet illustration for a tarot card: a shadowy hooded figure wearing
a horned mask, seated on a large rough stone, body mostly in silhouette.
Loose iron chains lie coiled at the figure's feet, the links clearly
slack — not attached to anything, just resting on the ground. One of
the figure's hands holds the end of a chain loosely. The other hand
rests palm-up, open. The mask is plain wood, no ornament. A single
amber light glows faintly from within the shadow where the figure's
eyes would be — the only warm accent. Background: rough cave wall or
dark ink-wash cliff, fading to cream paper. Composition centered,
figure occupies central 60% vertically.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the eye-glow only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, pentagram, nude figures, gothic horror,
fire, flames, red eyes, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XVI · The Tower 塔

**传统符号**：高塔被闪电击中起火、两个人从窗口坠落、王冠飞离、乌云
**Luna 版调整**：去掉坠落的人、飞离的王冠（太戏剧）。保留"一座塔、正在裂开、一处起火"——强调破坏正在发生，但克制

```
A quiet illustration for a tarot card: a tall narrow stone tower
standing alone on a dark hilltop, with a deep visible crack running
down its side. A small amber fire burns at the base of the crack,
the only warm point in the scene. Thin smoke rises from the fire in a
delicate ink-wash line. The tower is otherwise simple, no crown at
top, no windows with figures. Background: the sky above is rendered
in soft ink wash (not starry, not stormy — just deep), fading to cream
paper at the edges. No rain, no lightning bolt visible. Composition
centered, tower is vertical dominant.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the fire only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, lightning bolt, falling figures,
storm clouds, crown, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XVII · The Star 星星

**传统符号**：裸女跪水边一手一瓶倒水、身后大星 + 七小星、远景鸟树
**Luna 版调整**：去掉裸体（不需要）、七小星（简化）、鸟树。保留"一人跪于水边从罐倾水、天空一颗大星"

```
A quiet illustration for a tarot card: a hooded figure kneeling by the
edge of a still pond at night, pouring water slowly from a simple clay
jar into the pond. The figure's face is hidden by the hood. Above, a
single large amber star hangs in the ink-wash sky — not a cluster, not
a galaxy, just one star, and it is the only warm light source in the
scene. The star's reflection appears faintly on the still water.
Background: dark ink-wash reeds behind the figure, sky fading from
deep ink at top to cream at edges. Composition vertical: star upper
third, figure lower two-thirds.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the single star
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky of many stars, lens flare, nude figure, bird on tree, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XVIII · The Moon 月亮

**传统符号**：大月在天 + 滴水、狼与狗对月嚎、水中螯虾、远处两塔
**Luna 版调整**：去掉螯虾（奇怪符号）、两塔、狗（留狼一只）、滴水。保留"大月 + 一匹狼的剪影 + 静水"

```
A quiet illustration for a tarot card: a large pale full moon low in
the night sky over a still, reflective lake. In the foreground on the
near shore, the silhouette of a single lone wolf stands watching the
moon, head slightly raised. The wolf's form is rendered as dark ink
against the soft cream sky. The moon's reflection on the water is a
long thin amber-tinted line — the only warm accent in the otherwise
grayscale scene. The moon itself is rendered in faint ink wash, pale
and calm, not dramatic. Background: sparse reeds along the shore,
fading to cream paper. Composition: moon upper third, wolf lower
center, strong vertical axis.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the moon's
reflection on water only), faint warm brown, cream paper tone. No
digital gloss, no gradient backgrounds, no particle effects.
19th-century book plate engraving feel. At least 40% negative space.
NO text, NO borders.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, crayfish, lobster, towers, howling dog,
multiple animals, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XIX · The Sun 太阳

**传统符号**：有脸的太阳、向日葵花墙、裸体小孩骑白马、红旗
**Luna 版调整**：去掉太阳脸（拟人化太幼稚）、裸体孩子、马、红旗。保留"孩子 + 太阳 + 开阔"，但简化

```
A quiet illustration for a tarot card: a small child figure in a
simple white shirt standing in the middle of a wide open field, arms
slightly outstretched, face turned up toward the sky with a soft smile.
The child is small in the frame — the open space around matters more.
Above, a plain amber sun disc hangs in the upper sky — a simple
circle, no face, no rays drawn literally, just a warm circle of amber
light. It is the only warm color in the image. Background: tall sparse
grasses at the child's feet, ink-wash distant horizon, fading to cream
paper. Composition: sun upper-right or upper-center, child lower
center, open field between.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the sun disc only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, sun with face, anthropomorphic sun,
sunflowers, horse, nude figures, red flag, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XX · Judgement 审判

**传统符号**：吹号角的天使 + 人从棺中起立 + 十字旗
**Luna 版调整**：去掉天使 + 棺材 + 起立的人 + 十字旗（宗教过重）。换成"一人站在水/雾中抬头看远方"——审判是承认而不是被宣判

```
A quiet illustration for a tarot card: a single hooded figure standing
still at the edge of a shallow body of still water, waist-deep in
faint morning mist. The figure's face is tilted upward, looking
toward the horizon. A hand rests on their chest. The air around them
is rendered in soft ink wash, suggesting mist and first dawn. On the
horizon in the distance, a single thin amber line marks the coming of
dawn — the only warm color in the scene. Background: faint distant
hills, cream paper sky. Composition centered, figure vertical, horizon
line one-third from bottom.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the dawn line only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, angel, trumpet, coffins, crosses,
religious iconography, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XXI · The World 世界

**传统符号**：裸舞者于花环中、四角四种生物（狮牛鹰人）
**Luna 版调整**：去掉舞者和四生物。换成"一个月桂花环放在石头上、中间一个小物件"——完成感的静态纪念

```
A quiet illustration for a tarot card: a circular woven laurel wreath
made of dark ink-wash leaves, resting on a flat gray stone in the
center of the frame. Inside the wreath, a single small amber key (or
a small smooth stone) rests — the only warm point. The wreath is not
ornate, just a simple continuous circle of leaves, the kind you might
weave by hand. Around the stone, empty cream paper with just a faint
horizon line suggesting outdoor light. Composition: perfectly centered
and circular; negative space dominates everything around the wreath.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the key/stone only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, dancer, nude figure, lion, bull, eagle,
winged beings, elaborate wreath with flowers, deckle edge, torn paper border, rough paper edges, vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## 建议的绘制顺序

跟 `art/style-bible.md` §7.3 对齐。**不要按 0-XXI 顺序画**——先做气质最像隐者的，再扩展到差异更大的。

**第一批**（和隐者最像，练手 + 检验风格稳定）：
1. ✅ IX 隐者（已完成）
2. **XVIII 月亮**（下一张推荐）
3. V 教皇
4. IV 皇帝
5. XII 倒吊人

**第二批**（对称 / 仪式）：
6. II 女祭司
7. VI 恋人
8. XI 正义
9. III 皇后

**第三批**（戏剧 / 行动）：
10. VII 战车
11. VIII 力量
12. X 命运之轮
13. XX 审判
14. XXI 世界
15. I 魔术师
16. XIV 节制
17. XVII 星星
18. XIX 太阳

**第四批**（最难，容易翻车，放最后磨手）：
19. 0 愚者（被画烂）
20. XIII 死神（容易做得太黑暗）
21. XV 恶魔（同上）
22. XVI 塔（同上）

---

## 文件命名（提醒）

保存到 `public/cards/luna/<card-id>.png`，`<card-id>` 要和 `lib/tarot.ts` 里的 `card.id` 严格一致：

| 牌 | card-id |
|---|---|
| 0 愚者 | `fool` |
| I 魔术师 | `magician` |
| II 女祭司 | `high_priestess` |
| III 皇后 | `empress` |
| IV 皇帝 | `emperor` |
| V 教皇 | `hierophant` |
| VI 恋人 | `lovers` |
| VII 战车 | `chariot` |
| VIII 力量 | `strength` |
| IX 隐者 | `hermit` ✅ |
| X 命运之轮 | `wheel` |
| XI 正义 | `justice` |
| XII 倒吊人 | `hanged` |
| XIII 死神 | `death` |
| XIV 节制 | `temperance` |
| XV 恶魔 | `devil` |
| XVI 塔 | `tower` |
| XVII 星星 | `star` |
| XVIII 月亮 | `moon` |
| XIX 太阳 | `sun` |
| XX 审判 | `judgement` |
| XXI 世界 | `world` |

---

*Prompt 版本：v1 · 2026-04-19 · Luna deck.*

# Luna Deck · MJ Prompts · 22 张大阿卡纳

> 每张牌的 **ready-to-paste** Midjourney prompt。直接复制对应那一块贴到 MJ 就能跑。
> **v2 (2026-04-19)** —— 重写了除 Hermit / Fool / Moon 之外所有 prompt。v1 把原型也剥掉了（皇后变农妇、教皇变教书先生），v2 遵循新原则：**保留原型，剥掉堆砌**（详见 `art/style-bible.md` §1.4）。
>
> Hermit / Fool / Moon 的 prompt 维持 v1（已画且效果好）。

---

## 使用方法

### 1. 第一步：上传 anchor 到 MJ

IX 隐者是 anchor。两种做法任选一种：

**网页版（midjourney.com）**：  
在 Create 页面找到 **Style References 槽**，把 `public/cards/luna/hermit.png` 拖进去。之后你写的每个 prompt 都会自动把这张作为 style reference —— **你可以把 prompt 里的 `--sref <HERMIT_URL>` 整段删掉**，只保留 `--sw 500`（权重）。UI 帮你管 URL。

**Discord 版**：  
`/imagine` 里把 hermit.png 拖进输入框发送，MJ 会给你一个 URL。复制下来，prompt 里把 `<HERMIT_URL>` 替换成真实 URL。

### 2. 每张牌的 4 步

1. **找到下面对应牌的 block**，整段复制
2. **把 `<HERMIT_URL>` 替换**成真实 URL（或用 UI 方式管）
3. 在 MJ 里粘贴，跑 10-20 次选最佳
4. Upscale 后保存到 `public/cards/luna/<card-id>.png`（id 对照文末表）
5. 刷新 `/art-preview` 就能看到（新版不用再手动改 `LUNA_ART`）

### 3. 卡住怎么办

- 看 `art/style-bible.md` §5 黑名单——是不是出了禁止元素？
- 看 §6.4 checklist——哪一条没过？
- **§1.4 自检**：去掉牌名，观察者能识别这是哪张牌吗？
- `--sw`（sref 权重）从 500 调到 700-1000 更贴 anchor，或 300 允许更大自由度
- `--chaos` 从 5 调到 15 更多变体

---

## Style block（共用，不要改）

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
Clean rectangular bleed to edge, no decorative border or torn paper frame.
```

## 共用负向 prompt（每张 prompt 都已嵌入，不要改）

```
--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, Instagram aesthetic, busy backgrounds,
multiple focal points, color saturation, deckle edge, torn paper border,
rough paper edges, vintage paper frame, aged paper border, irregular
frame, uneven edges
```

## MJ 参数（共用）

```
--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

# 22 张 Prompt

## 0 · The Fool 愚者 · 已完成 ✅

已画，见 `public/cards/luna/fool.png`。

v1 prompt（留档备查）：

```
A quiet illustration for a tarot card: a small hooded figure in a
simple dark gray cloak standing still at the edge of a high path,
pausing before a valley below. The figure's face is hidden in the
hood's deep shadow. A small walking stick in one hand. A small dark
dog sits at the figure's feet looking up. A single small amber
lantern hangs from the end of the walking stick — the ONLY warm color
in the entire composition. Foreground: sparse grass and a single
stone. Background: soft ink-wash distant hills fading to cream paper.
Composition centered, figure occupies central 60%, generous negative
space above and below.

[共用 Style block + 共用负向 + 共用参数 + --sw 500]
```

---

## I · The Magician 魔术师

**原型**：掌握元素、将意志化为现实的 mage。不是工匠，是在**施展**。

**保留**：四元素器物（杯 / 剑 / 币 / 杖）摆在低坛上；直立的 mage 姿态；"as above, so below"手势（一手上一手下）；专注凝视
**剥离**：无限符号、天花板玫瑰、亮金桌布、学究气

```
A quiet illustration for a tarot card: an upright figure in a flowing
robe standing behind a low stone altar, one hand raised palm-up toward
the sky and the other hand pointing down toward the altar — the
classic mage gesture of channeling. On the altar, four simple objects
arranged: a plain cup, a bare iron blade, a round coin, and a short
rod. The figure's face is calm, focused, in three-quarter view. Their
robe has classical drapery — this is someone of craft and authority,
not a workman. A single amber candle burns at the front of the altar
— the only warm light source. Background: dark ink-wash room
interior fading to cream paper at the edges. Composition centered,
figure vertical, altar anchors the lower third.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the candle only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, infinity symbol, floating objects,
craftsman workbench, carpenter tools, casual clothing, deckle edge,
torn paper border, rough paper edges, vintage paper frame, aged paper
border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## II · The High Priestess 女祭司

**原型**：通晓神秘的守秘者——沉默、知晓、介于已知和未知之间。

**保留**：两根柱子（B 和 J）、月相、书卷或卷轴、兜帽与幕帘的遮蔽感
**剥离**：Torah 字样、石榴帷幕、埃及月冠

```
A quiet illustration for a tarot card: a hooded seated figure between
two tall narrow stone pillars — one pillar lighter than the other,
creating subtle duality. An open book rests across the figure's lap,
one hand placed softly on the page. The figure's face is hidden deep
in the hood's shadow, only the chin faintly visible. Behind her, a
thin veil of softly rendered ink wash (suggesting a curtain, not
literal patterned cloth). A crescent moon shape is etched into the
stone floor at her feet. A single amber candle burns on the ground
beside her, casting warm light onto the book page — the only warm
accent. Composition symmetrical, figure centered between pillars,
generous negative space above.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the candle only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, Torah text, pomegranate pattern,
Egyptian crown, ornate robes, exposed face, deckle edge, torn paper
border, rough paper edges, vintage paper frame, aged paper border,
irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## III · The Empress 皇后

**原型**：王后——从容的权柄、女性的富饶、掌管自己的领地。

**v2.1 update (2026-04-19)**：v2 出来仍然像农妇，因为 Hermit sref 的"沉静孤坐"气质把一切主体都拉成 contemplative。v2.1 用了三个对策：①命令式大写语言打 sref 引力 ②加负向"no demure posture, no seated sideways" ③`--sw` 降到 **300**。王权类牌（本卡 / Emperor / Hierophant / Justice）都应该用 `--sw 300`。

**保留**：古典袍（Roman imperial portrait 参考）、石王座（高背、monumental）、权杖、王后姿态（正面、挺直）、私家花园
**剥离**：12 星冠、孕肚、维纳斯、豪华 throne、以及**任何 Hermit 家族的 solitary demure 姿态**

```
A stately sovereign queen seated on a HIGH-BACKED CARVED STONE THRONE
— monumental, unmistakably regal — at the center of her private
cultivated garden. She faces the viewer directly with a straight
spine, chin slightly lifted, unmistakably in command of this space.
She is NOT demure, NOT seated sideways, NOT contemplative. She wears
heavy ceremonial robes of state with classical Greek drapery — think
Roman imperial portrait, not pastoral dress. A slim laurel crown of
leaves sits in her dark hair. Her right hand grips a long smooth
wooden scepter held UPRIGHT beside the throne. Her left hand rests
composed on the throne's carved arm. She is a woman who has reigned
for years. The garden around her: cultivated and ordered — a few
intentional plantings, a single tall stalk of grain nearby, HERS.
A single amber fruit sits on a low stone beside the throne — the
only warm accent. Background: soft ink-wash distant foliage, fading
to cream paper. Composition centered, throne dominates the lower
half, figure upright and commanding.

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
galaxy, starry sky, lens flare, crown of stars, pregnant figure,
Venus shield, peasant clothing, farm girl, simple modern dress,
wooden bench, small stool, demure posture, seated sideways,
contemplative downward gaze, pastoral setting, rustic cottage,
folk costume, deckle edge, torn paper border, rough paper edges,
vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 300
```

---

## IV · The Emperor 皇帝

**原型**：王者——沉稳的权威、秩序的守护、领土的拥有者。

**保留**：石座（有 throne 的重量，不是凳子）、仪制袍、手杖、远方领土
**剥离**：公羊头王座、安卡、金球、红披风、军阵旌旗

```
A quiet illustration for a tarot card: an older man with a short grey
beard seated on a high-backed stone throne carved from a single block
of rough granite. He wears heavy ceremonial robes draped over his
shoulders and knees — not ornate, but unmistakably robes of office.
Both hands rest on a long wooden staff held vertical between his
knees, the staff's iron cap catching a single amber gleam — the only
warm accent. His expression is stern, long-thought-out. His stance is
still, commanding; he is seated as a man who has held this seat for
years. Behind and below the throne, faint ink-wash distant mountain
ridges suggest the territory he governs. Background fades to cream
paper. Composition centered, vertical symmetry, throne dominates the
lower half, figure upright.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the staff cap
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, ram heads, ankh, golden orb, crown
with jewels, red cape, armor, military banner, peasant, simple stool,
commoner clothing, deckle edge, torn paper border, rough paper edges,
vintage paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## V · The Hierophant 教皇

**原型**：神圣权威——传承、典籍、介于世俗与神圣之间的解释者。

**保留**：升起的座（elevated，观者仰视）、仪典袍、典籍、钥匙（权力之 symbol）、石拱建筑
**剥离**：三重冠（papal tiara）、两个跪拜弟子、三叉权杖、过度彩色 stained glass

```
A quiet illustration for a tarot card: an elder figure in long
ceremonial robes seated on a raised stone seat between two shorter
stone columns — he is elevated above the viewer's eye line, authority
implicit. His face is partly hidden in shadow, only the chin and
hands visible. In one hand he holds a large iron key hanging from a
simple chain; the other hand rests on an open leather-bound tome on a
carved wooden lectern beside him. The lectern and key together signal
his role as keeper of sacred knowledge. A single amber candle burns
on the lectern, casting warm light onto the open page — the only warm
accent. Background: faint ink-wash stone archway behind him, fading
to cream paper. Composition centered, symmetrical; figure occupies
upper-middle 60% of the frame, seat anchors bottom.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the candle only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, papal tiara, triple crown, papal
crown, acolytes, two kneeling figures, ornate gold scepter, stained
glass colors, teacher, schoolmaster, classroom, deckle edge, torn
paper border, rough paper edges, vintage paper frame, aged paper
border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## VI · The Lovers 恋人

**原型**：神圣联盟 / 重大选择——被更高的存在见证的"是或不是"。

**保留**：两个对立人物、中央的抉择象征、一棵树（知识树的回响）、一个暗示的更高见证
**剥离**：亚当夏娃裸体、长翅膀的天使、蛇与苹果

```
A quiet illustration for a tarot card: two standing figures facing
each other in classical robes — one slightly taller, one slightly
shorter — their hands meeting at chest level. Between their palms, a
single amber point of light glows softly, as if held between them —
the sacred exchange. Behind them, a simple bare tree with two
branches — one branch bare of leaves, the other with a single leaf
or small fruit — representing the choice. Above, in the upper
portion of the frame, a simple arc of faint ink-wash suggests a
presence watching — no literal angel or wings, just a suggestion of
something larger bearing witness. Background fades to cream paper.
Composition: perfectly symmetrical left-right, the two figures
equal in size and weight, the light between them dead center.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the shared light
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, angel, wings, apple, serpent, Adam
and Eve, nude figures, romance clichés, hearts, Eden, deckle edge,
torn paper border, rough paper edges, vintage paper frame, aged paper
border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## VII · The Chariot 战车

**原型**：victor——驾驭对立力量、胜利的推进、意志的掌控。

**保留**：直立的驾车者姿态、两匹对立朝向的马（一深一浅保留二元性）、胜利花环或简徽、向前的方向感
**剥离**：全身铠甲、城墙背景、 sphinxes（斯芬克斯）、星冠 + 披风

```
A quiet illustration for a tarot card: a figure standing upright and
tall in a simple ancient war-chariot, wearing classical robes with a
simple belt — not medieval armor, more Greek or Roman charioteer.
They hold the reins of two strong horses, one dark and one light,
positioned at the front of the chariot. The horses' heads strain in
slightly opposite directions but the figure holds them in control,
posture calm and commanding. A simple laurel wreath rests on the
figure's brow — victor's signal — catching a single amber gleam (the
only warm accent). Background: empty horizon, faint ink-wash ground
beneath the wheels, the chariot has left whatever city it came from.
Composition centered, strong vertical axis, figure upright and
dominant.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the laurel only),
faint warm brown, cream paper tone. No digital gloss, no gradient
backgrounds, no particle effects. 19th-century book plate engraving
feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, full medieval armor, helmet, city
walls, sphinxes, crown of stars, military banner, rustic farm cart,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## VIII · Strength 力量

**原型**：温柔之强——与野兽共处、以意志驯服而非以武力制服。

**保留**：庞大的野兽（狮）、人物与兽近距离的亲密、沉着的手势、人在兽**上方或平视**（不下跪）、一种"力来自内里"的气场
**剥离**：无限符号、纯白长裙少女、玫瑰花环、狮子咆哮张开血盆大口

```
A quiet illustration for a tarot card: a robed figure standing or
seated beside a large powerful lion, one hand resting gently but
firmly on the lion's mane or on top of its head. The figure is at
eye level with the lion or slightly above — this is composure, not
supplication. The lion's mouth is closed, eyes half-lidded, accepting
the contact; it is calm. The figure's face is mostly hidden by a
light hood or shadow, only showing quiet focus. The figure's robe
has classical drapery, slightly worn. A single amber pendant hangs
at the figure's chest — the only warm accent. Background: faint
ink-wash grasses, fading to cream paper. Composition centered,
figure and lion forming a low strong horizontal mass.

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
galaxy, starry sky, lens flare, infinity symbol, flower wreath,
kneeling figure, pure white gown, roaring lion, fangs, aggression,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## IX · The Hermit 隐者 · ANCHOR ✅

已画，`public/cards/luna/hermit.png`。完整 prompt 见 `art/style-bible.md` §6.3。

---

## X · Wheel of Fortune 命运之轮

**原型**：不可抗的循环——非人格的运转、起落、时间之轮。

**保留**：庞大的轮（古老、沉重、有 presence）、明暗对立的两侧（一半光一半影）、轮上刻有简单的辐条或符号
**剥离**：希伯来字母、四生物角标、斯芬克斯、jackal、serpent

```
A quiet illustration for a tarot card: a large ancient stone wheel,
monumental and worn, standing upright on a bare windswept hillside.
The wheel is etched with simple radial spokes and a single faint
inscription (not legible, just suggested). One half of the wheel is
bathed in a faint amber glow — as if from a hidden light source
behind — while the other half falls into ink-wash shadow, creating
a sharp duality of light and dark across its surface. In the far
distance below, a very small hooded figure stands at the base of
the hill, watching the wheel; the figure is tiny, the wheel
dominates. Background: sparse grass, thin horizon line, fading to
cream paper. Composition: wheel center-upper occupying 60% of the
frame, figure lower center very small, strong vertical axis.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the wheel's lit
side only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, sphinx, serpent, jackal, winged
creatures in corners, Hebrew letters, zodiac signs, tarot letters,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XI · Justice 正义

**原型**：审判的权柄——以剑衡量、以秤权衡，裁决不是温柔。

**保留**：**剑**（必须保留，是 Justice 的核心符号）、秤、升起的石座、正面姿态
**剥离**：红披风、金冠、紫袍、背景柱间大帷幕

```
A quiet illustration for a tarot card: a seated figure on a raised
stone seat, facing the viewer directly. In one hand, held upright
across the figure's shoulder or knee, a simple double-edged sword —
the blade plain iron, no ornament. In the other hand, held out to
the side, a pair of simple brass scales, suspended from a beam, the
pans perfectly level. The figure's head is slightly tilted forward,
face partly in shadow — neither fully hidden nor fully revealed. The
figure's robes are plain but formal, suggesting office. A single
amber glint catches the edge of the sword — the only warm accent.
Background: faint stone wall or column in ink wash, fading to cream
paper. Composition perfectly centered and vertically symmetric.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the sword edge
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, red cape, purple robe, golden crown,
ornate throne, courtroom decoration, deckle edge, torn paper border,
rough paper edges, vintage paper frame, aged paper border, irregular
frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XII · The Hanged Man 倒吊人

**原型**：倒置的视角——主动选择的悬挂、静观、脱离常规时空。

**保留**：倒挂的姿态、绑脚的绳、松弛的手臂（放下、放弃挣扎）、T 形木
**剥离**：头部光环（§5 禁）、金色装饰

```
A quiet illustration for a tarot card: a hooded figure suspended
upside down from a horizontal tree branch by one foot, the other leg
bent loosely behind the straight one to form a soft figure-four
shape. The figure's arms hang relaxed, slightly crossed at the chest
— deliberately NOT struggling. Cloak and hood fall downward with
gravity. Face is hidden in the hood's deep shadow. The tree branch
above is bare, drawn in confident ink wash, just two or three
secondary twigs visible. A single amber leaf drifts mid-air beside
the figure, frozen in descent — the only warm accent. Background:
faint suggestion of more bare tree shapes, fading to cream paper.
Composition centered, figure forms a strong vertical inverted line.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the falling leaf
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo around head, occult
symbols, runes, galaxy, starry sky, lens flare, golden halo, deckle
edge, torn paper border, rough paper edges, vintage paper frame,
aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XIII · Death 死神

**原型**：蜕变——不是谋杀者，是收割者。庄严的、仪典的、不可拒绝的变化。

**保留**：死神本体（高长、带斗篷、持镰刀）、前行的步态、凋零的地面、远方的光（新日 / 新起点）
**剥离**：骨骼骑马、倒地的国王、墓碑、血

```
A quiet illustration for a tarot card: a tall hooded figure in a long
dark cloak walking slowly along a narrow path at dusk, carrying a
long-shafted scythe resting across one shoulder. The figure's face is
completely hidden in the hood's deep shadow. The figure has presence
— solemn, deliberate, processional. Along the path, scattered: a
single fallen leaf, a dried flower, a small stone — suggestions of
what passes. In the far distance behind the figure, a single thin
amber line marks a rising horizon — the coming of new light. The
figure walks toward the viewer. Background: sparse dead grasses
along the path, hills fading to cream paper. Composition: path curves
slightly, figure occupies central 50% vertical axis, horizon at upper
third.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the distant horizon
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, skeleton face, visible skull, horse,
fallen king, bleeding body, gothic horror, black flag with bones,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XIV · Temperance 节制

**原型**：调配、回流——两股力量的安静融合；一个半人半神的介于者。

**保留**：两只容器之间的水流（必留）、一脚在水一脚在地（介于两界）、仪典袍、远方通往的路
**剥离**：天使翅膀、额头金冠、背景太阳、马赛克花丛

```
A quiet illustration for a tarot card: a robed figure standing upright
beside a shallow still pond, one foot resting on a stone at the water's
edge and one foot submerged in the water — bridging two elements. In
each hand, a simple ceramic vessel; water flows in a thin steady
stream from the raised vessel into the lower one. The stream catches a
single amber glint as it falls — the only warm accent. The figure
wears classical robes, face partly in shadow. Behind, a faint path
leads away into soft ink-wash distance. Background: a few sparse reeds
along the pond's edge, fading to cream paper. Composition centered,
figure vertical, water stream anchors the middle.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the water stream
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, angel, wings, forehead crown,
background sun, flower mosaics, deckle edge, torn paper border, rough
paper edges, vintage paper frame, aged paper border, irregular frame,
uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XV · The Devil 恶魔

**原型**：看不见的枷锁、诱惑的力量——**庞大威压**，但链条其实松的（你可以走）。

**保留**：庞大的头角剪影（压过画面）、两个较小人形在脚边、**松弛的**链条（这是核心 insight）、黑暗洞穴或石台
**剥离**：倒五角星、裸体人物、地狱火焰、红眼

```
A quiet illustration for a tarot card: a massive shadowy horned
figure seated on a rough stone platform at the top of a dark cave
— the figure dominates the upper two-thirds of the frame. Its body
is a dense ink silhouette, two curved horns rising from its head.
At the figure's feet, two much smaller human figures kneel on
either side; loose iron chains run from each of their necks up toward
the larger figure's hands, but the chains lie slack, clearly
unattached at the top — they could walk away. The smaller figures
are hooded, faces hidden. A single amber point of light glows from
within the shadow where the big figure's eyes would be — the only
warm accent, cold and unsettling. Background: rough cave walls in
ink wash, fading to cream paper at the edges. Composition: big
figure dominates upper two-thirds, smaller figures lower.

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
galaxy, starry sky, lens flare, pentagram, inverted star, nude
figures, gothic horror, fire, flames, red eyes, demonic gore, deckle
edge, torn paper border, rough paper edges, vintage paper frame,
aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XVI · The Tower 塔

**原型**：突然的破坏——不可拒绝的解构，根基垮塌的一刻。

**保留**：高塔、**明显的破坏正在发生**（裂、倾、冒烟或冒火）、下方见证的小人物（是 SUDDEN RUPTURE 不是 quiet decay）
**剥离**：闪电、坠落的人、飞离的王冠、风暴云

```
A quiet illustration for a tarot card: a tall narrow stone tower
standing alone on a dark hilltop, its upper portion clearly tilted
and cracked — the top block has just shifted, a few stones visibly
dislodged. A thin plume of ink-wash smoke rises from the crack. At
the base of the tower, a small amber fire burns where the crack
meets the ground — the only warm accent. Below, a very small hooded
figure stands frozen on the path leading up to the tower, looking
up at the destruction. The figure is tiny — the tower dominates. The
sky above is dark ink wash, no stars, no lightning bolt, no storm
clouds — just the quiet dark of a moment of rupture. Background
fades to cream paper at edges. Composition: tower center, strong
vertical, figure small in lower third.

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
galaxy, starry sky, lens flare, lightning bolt, falling human figures,
storm clouds, crown flying, intact pristine tower, deckle edge, torn
paper border, rough paper edges, vintage paper frame, aged paper
border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XVII · The Star 星星

**原型**：希望、疗愈——困顿之后的平静重建；再一次相信。

**保留**：从容器倒水（生命之流）、人物跪或半蹲于水边、**一颗大星 + 几颗小星**（不是全天星河，是一小群星给大星作伴）、夜的安静
**剥离**：全裸少女、7 星 + 1 星的精确数字构图、远处鸟站树枝

```
A quiet illustration for a tarot card: a robed kneeling figure at
the edge of a still pond at night, pouring water slowly from a simple
clay jar into the pond. The figure's face is partly hidden, posture
gentle and contemplative. Above in the dark ink-wash sky, a single
large amber star glows clearly; three smaller faint stars surround
it in a loose cluster — not a dense starry sky, just a small
constellation giving the main star company. The star's reflection
appears faintly in the still water below. Background: a few dark
reeds along the pond's edge, sky fading from deep ink at top to
cream paper at edges. Composition vertical: stars in upper third,
figure in lower two-thirds.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the main star
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
dense galaxy, full starry night sky, lens flare, nude figure, bird
on tree, deckle edge, torn paper border, rough paper edges, vintage
paper frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XVIII · The Moon 月亮 · 已完成 ✅

已画，`public/cards/luna/moon.png`。

---

## XIX · The Sun 太阳

**原型**：简单的喜悦、通透的孩童心、被照亮的一日。

**保留**：孩童 / 少年形象（不是大人）、下方某种生机（简单向日葵 / 野花）、**简洁的太阳圆盘**（不是拟人脸）
**剥离**：白马、孩子裸体、太阳有脸、四朵对称向日葵、红色飘扬旌旗

```
A quiet illustration for a tarot card: a small child or young figure
in a simple light robe standing in the center of a wide open field,
arms slightly raised or outstretched, face turned up toward the sky
with a soft smile. Below the child, a few simple wildflowers grow —
drawn lightly, suggestion only, not a literal sunflower wall. Above,
in the upper center of the sky, a plain amber sun disc hangs — a
simple warm circle, NO face drawn on it, NO literal rays emanating,
just a warm disc of light. It is the only warm color in the image.
Background: tall sparse grasses, ink-wash distant horizon, fading to
cream paper. Composition: sun upper third, child lower center, open
field between them.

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
four sunflower wall, horse, nude figure, red flag, crown of flowers,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XX · Judgement 审判

**原型**：召唤 / 清算——被更高的存在呼唤起立，承认自己已经成为的那个人。

**保留**：**召唤感**（不是"一个人在看远方"）——风吹起的衣襟、被光照的姿势、头抬起仰望、一个暗示的上方存在（鸟 / 号声的残响 / 光线束）
**剥离**：天使吹号角、从棺材起立的人、十字架旗

```
A quiet illustration for a tarot card: a single figure standing still
in waist-deep calm water at dawn, body turned forward, face tilted up
toward the sky, hands slightly raised palms-up in the posture of
being called. A wind lifts the figure's cloak and hair backward —
something is pulling upward. Far above, in the upper portion of the
frame, a single dark bird (eagle or large crane) in silhouette
soars downward toward the figure — the summoning presence, abstracted.
On the far horizon, a single bright amber line of dawn breaks — the
only warm color, and stronger than just ambient morning light. The
water around the figure shows a subtle radial ripple as if the bird's
passing has disturbed it. Background: soft ink-wash distant hills
below the dawn line, fading to cream paper. Composition centered,
figure in lower middle, bird upper center, dawn line horizon.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the dawn line
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, angel, trumpet, coffins, crosses,
cross-banner flag, religious iconography, deckle edge, torn paper
border, rough paper edges, vintage paper frame, aged paper border,
irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XXI · The World 世界

**原型**：完满 / 整合——旅程的终点，所有元素各就其位。有舞动感、**人在其中**、圈形的环抱。

**保留**：中央人物（完满者）、月桂环 / mandorla 圆环、四元素在四角的**抽象暗示**（不画成满布的生物）、展开的姿势
**剥离**：人物裸体、四生物角标完整画出（狮 / 牛 / 鹰 / 人脸）、彩带飘扬

```
A quiet illustration for a tarot card: a robed figure standing in
the center of a large oval wreath of laurel leaves — a classical
mandorla shape framing the figure from head to foot. The figure's
arms are slightly raised and open in a gesture of quiet completion,
face serene, gaze forward. Classical drapery on the robe pools
around the feet. At the four cardinal points just inside the wreath,
subtle iconographic traces — an eagle's wingtip at top, a lion's
tail curl at bottom, a leaf at left, a wave at right — suggestions
only, not full creatures. A single amber glint at the figure's
chest, as if a small medallion catches light — the only warm accent.
Background: soft ink-wash empty space outside the wreath, fading to
cream paper. Composition perfectly centered, mandorla oval vertical.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the chest medallion
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, nude dancer, full lion, full bull,
full eagle, full human face in corners, flying ribbons, ornate
decoration, deckle edge, torn paper border, rough paper edges,
vintage paper frame, aged paper border, irregular frame, uneven
edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## 建议的绘制顺序

按 `art/style-bible.md` §7.3：

**第一批 · 隐者家族**（和 anchor 最接近，先确认风格稳定）：
1. ✅ IX 隐者
2. ✅ XVIII 月亮
3. V 教皇（v2 重写）
4. IV 皇帝（v2 重写）
5. XII 倒吊人

**第二批 · 对称 / 仪式**：
6. ✅ II 女祭司
7. III 皇后（v2）
8. VI 恋人（v2）
9. XI 正义（v2 —— 注意剑回来了）

**第三批 · 戏剧 / 行动**：
10. ✅ 0 愚者（破例：已在第一批做完了）
11. ✅ I 魔术师（破例同上）
12. VII 战车（v2）
13. VIII 力量（v2）
14. X 命运之轮（v2）
15. XX 审判（v2 —— 加了召唤感）
16. XXI 世界（v2 —— 加回了中央人物）
17. XIV 节制（v2）
18. XVII 星星（v2）
19. XIX 太阳（v2）

**第四批 · 最难**：
20. XIII 死神（v2 —— 加回了镰刀的庄严感）
21. XV 恶魔（v2 —— 加了威压）
22. XVI 塔（v2 —— 加回了"正在发生的破坏"）

---

## 文件命名

保存到 `public/cards/luna/<card-id>.png`，`<card-id>` 严格对照 `lib/tarot.ts` 里的 `card.id`：

| 牌 | card-id |
|---|---|
| 0 愚者 | `fool` ✅ |
| I 魔术师 | `magician` ✅ |
| II 女祭司 | `high_priestess` ✅ |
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
| XVIII 月亮 | `moon` ✅ |
| XIX 太阳 | `sun` |
| XX 审判 | `judgement` |
| XXI 世界 | `world` |

---

*Prompt 版本：v2 · 2026-04-19 · Luna deck · 保留原型，剥掉堆砌*

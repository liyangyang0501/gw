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

**原型**：大地母神 / 丰饶之源。

**v2.11 update (2026-04-19)**：v2.10 还是被 MJ 读成"站在石台上的雕像手里拿个球"。原因是 statue framing + orb 两个明确信号把"活的寓言人物"完全压掉。user 反馈 "这还是雕塑啊，手里还是拿个莫名其妙的东西...参考皇帝那张"。v2.11 彻底抛弃 statue 路线，完全 **mirror 皇帝 v2.9**：活寓言女性站像 + 铁冠 + 手按 scepter 在腰间（不持任何其它东西）+ 空 ink-wash 背景 + 露脸。amber 按之前指示放王冠前部 inlay（不放胸前，因为皇帝胸前 medallion 是皇帝的 identity marker；皇后的是冠）。halo trap 用三重防御：`inlay` 不是 `gleam`、`center-front` 位置、显式 `halo / disc above crown` 负向。

**保留**：王冠（amber 前部 inlay）、scepter 手按腰间、长 mantle of state、站姿、露脸、空背景
**剥离**：statue / 石台 / orb / 花园 / 麦穗 / 所有"活生生丰饶女神"暗示

```
A symbolic allegorical book-plate illustration for a tarot card,
rendered in the stylized manner of a 19th-century book engraving.
An allegorical female figure — TALL and STATUESQUE, of noble
classical proportions, lean and upright — stands erect, representing
sovereign stewardship and the settled order of the realm, not
depicting any specific person. Her stature is tall and noble, NOT
short, NOT plump, NOT bending. On her head sits a prominent simple
iron crown, a thin circular band with small upright points clearly
visible. AT THE CENTER-FRONT OF THE CROWN, a single small
amber-colored inlay is set into the metal (as if a warm amber
stone embedded into the crown band) — this is the only warm color
in the entire image, small and low on the head, NOT glowing, NOT
floating, NOT behind or above the head. She wears a long flowing
ceremonial mantle of state that falls to her ankles, over a
straight classical gown — in the manner of ancient ceremonial
robes of state, NOT medieval fantasy dress, NOT a peasant gown,
NOT a goddess's drapery. One hand rests calmly on the pommel of a
slim ceremonial scepter held across her hip at waist height; the
other rests calmly at her side. She holds NOTHING else in her
hands — no orb, no fruit, no staff. Her face is visible in
three-quarter view, composed and queenly, drawn in the simplified
stylized manner of an old printed engraving — not a realistic
portrait. Her hair is gathered simply. Background: plain dark
ink-wash empty space fading to cream paper at the edges — NO
garden, NO pedestal, NO wall, NO plants, NO outdoor scenery, NO
sculpture base. Composition centered, tall vertical figure, strong
upright axis.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the crown inlay
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, halo behind head,
aura, light ring, radiant circle, floating orb above head, orange
disc above crown, glowing crown, occult symbols, runes, galaxy,
starry sky, lens flare, stone statue, sculpture, statue on pedestal,
carved stone figure, stone skin, weathered sculpture, orb in hand,
round ball in hand, globe in hand, fruit in hand, apple, pomegranate,
wheat sheaf, garden, walled garden, foliage, plants around figure,
peasant woman, pregnant figure, mother goddess, Demeter, Venus,
generic Greek goddess, elaborate jeweled crown, golden crown,
gem-encrusted crown, formal portrait, historical queen, named
historical figure, public figure, realistic facial detail, deckle
edge, torn paper border, rough paper edges, vintage paper frame,
aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 300
```
---

## IV · The Emperor 皇帝

**原型**：王者——沉稳的权威。

**v2.9 update (2026-04-19)**：v2.8 过审但出来是 Tolkien 矮人王。3 个根因：①"broad-shouldered and solidly built" → stocky / short → 矮人身材；②短胡子没压住 → MJ 给了大胡子；③rocky ground + mountain ridges + iron crown + beard = MJ 脑中 Thorin / 矮人王的完整视觉套装。v2.9 三管齐下：**TALL STATUESQUE 身材** + **clean-shaven 无胡子** + **去掉山脉 / 岩地背景**。amber accent 移到 chest medallion（物理低于下巴，不会变头顶光环）。

**保留**：铁冠、短权杖、mantle of state、站姿
**剥离**：矮胖身材、大胡子、山脉背景、任何矮人 / 先知 / 战士 暗示

```
A symbolic allegorical book-plate illustration for a tarot card,
rendered in the stylized manner of a 19th-century book engraving.
An allegorical male figure — TALL and STATUESQUE, of noble
classical proportions, lean and upright — stands erect, representing
stable order and worldly authority, not depicting any specific
person. His stature is tall and noble, NOT stocky, NOT short,
NOT broad. He is clean-shaven, or has only very short stubble — NO
long beard, NO thick beard. On his head sits a prominent simple
iron crown, a thin circular band with four upright points clearly
visible. He wears a long flowing ceremonial mantle that falls to
his ankles, over a straight tunic — in the manner of ancient
ceremonial robes of state, NOT medieval fantasy armor, NOT a
dwarf-king's stout garb. One hand rests on the pommel of a short
ceremonial scepter held across his hip at waist height; the other
rests calmly at his side. His face is visible in three-quarter
view, composed and kingly, drawn in the simplified stylized manner
of an old printed engraving. Background: plain dark ink-wash empty
space fading to cream paper at the edges — NO mountains, NO rocky
terrain, NO outdoor scenery. A single amber gleam catches a small
medallion hanging at his chest — the only warm accent. Composition
centered, tall vertical figure, strong upright axis.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the chest medallion
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, halo behind head,
aura, light ring, radiant circle, occult symbols, runes, galaxy,
starry sky, lens flare, long flowing beard, thick beard, full beard,
dwarf, gnome, Tolkien dwarf, fantasy dwarf king, mountain dwarf,
stocky figure, short figure, short stature, broad stocky build,
prophet, sage, wandering hermit, biblical figure, Moses, monk, saint,
ascetic, walking staff, mountains in background, rocky terrain,
elaborate jeweled crown, seated on throne, formal portrait,
historical emperor, named historical figure, public figure,
realistic facial detail, armor, breastplate, deckle edge, torn paper
border, rough paper edges, vintage paper frame, aged paper border,
irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 300
```
---

## V · The Hierophant 教皇

**原型**：神圣权威——传承、典籍、介于世俗与神圣之间的解释者。

**v2.4 update (2026-04-19)**：v2.3 出来和女祭司撞脸——两张都是"兜帽 + 坐 + 书 + 石建筑"。v2.4 显式引入**视点差**（仰视 vs 平视）+ **姿势差**（teaching gesture + 钥匙外递 vs 静守）+ **建筑差**（台阶 + 拱顶亭 vs 两根独立立柱）。

**保留**：石阶 + 拱顶亭、讲台上的书、teaching gesture、钥匙外递、仰视视点
**剥离**：与 HP 相同的书在膝上 + 平视姿态 + 两根独立立柱

```
A symbolic allegorical book-plate illustration for a tarot card, not
a portrait — a stylized archetypal figure rendered in the manner of
a 19th-century book engraving. A hooded robed figure is seated on a
raised stone throne at the TOP of a wide stone staircase, viewed
from BELOW — the viewer is looking UP at the figure. The figure
sits beneath a stone arched canopy supported by two short columns.
Beside the throne stands a tall carved wooden lectern at shoulder
height, holding an open leather-bound tome. The figure's RIGHT hand
is raised at chest height in a soft gesture of teaching — fingers
slightly spread, palm open. The LEFT hand holds a large iron key by
a simple chain, extended slightly forward as an offering to the
viewer below. The figure's face is completely hidden in deep shadow
beneath the hood. Two low stone steps lead up to the throne
platform. A single amber candle burns atop the lectern, casting warm
light onto the open page — the only warm accent. Background: faint
ink-wash temple walls fading to cream paper. Composition centered,
strong vertical axis, figure occupies upper two-thirds of frame.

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
galaxy, starry sky, lens flare, papal tiara, triple crown, acolytes,
two kneeling figures, ornate gold scepter, stained glass, classroom,
realistic portrait, portrait of a person, specific facial features,
historical figure, religious leader, famous person, book on lap,
book on knees, identical to High Priestess, floor-level viewpoint,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 300
```

---

## VI · The Lovers 恋人

**原型**：神圣联盟 / 重大选择——被更高的存在见证的"是或不是"。

**v2.3 update (2026-04-19)**：v2 "one slightly taller, one slightly shorter" 模糊了性别，MJ 生成两个男人。塔罗 Lovers 核心是男女（亚当夏娃原型），**必须明写**。v2.3 显式指定 `one man on the left ... one woman on the right`，用服饰（tunic / dress）区分视觉。

**保留**：明确的**男女二元**、中央抉择象征、树、上方见证
**剥离**：亚当夏娃裸体、天使、苹果、蛇、罗曼气

```
A symbolic allegorical book-plate illustration for a tarot card, not
a portrait — stylized archetypal figures rendered in the manner of a
19th-century book engraving. Two archetypal figures facing each other
across a small distance — one man on the left in a simple long
tunic, one woman on the right in a flowing dress with classical
drapery. Their hands meet at chest level between them. Between their
palms, a single amber point of light glows softly — the sacred
exchange. Both figures' faces are mostly hidden in soft veils and
shadow — features only faintly suggested, never detailed. Behind
them, a simple bare tree with two branches — one branch bare, the
other with a single leaf or small fruit — representing the choice.
Above, in the upper portion of the frame, a faint ink-wash arc
suggests a witnessing presence. Background fades to cream paper.
Composition perfectly symmetrical left-right, the two figures equal
in size and visual weight, the light between them dead center.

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
and Eve, unclothed subjects, romance clichés, hearts, Eden, two men,
two women, identical figures, realistic portrait, portrait of a
person, specific facial features, historical figure, famous couple,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 300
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

**v2.5 update (2026-04-19)**：v2 兜帽遮脸 + 下跪丢了"力量"气势。露脸 + 直立 + 与野兽近身接触才是这张牌的核心。

**保留**：大型野兽（狮）+ 人物与兽的**近身接触**（手放在狮口或鬃毛上）+ 人物**站立或挺直姿态** + 露脸
**剥离**：无限符号、花环、下跪姿态、兽咆哮张牙舞爪的戏剧感

```
A symbolic allegorical book-plate illustration for a tarot card, not
a portrait — a stylized archetypal figure rendered in the manner of
a 19th-century book engraving. A woman stands upright beside a large
powerful lion, her posture calm and composed. One of her hands rests
firmly but gently on the lion's open jaw or mane — the signature
gesture of this card, intimate close contact with the beast. Her
face is visible — serene, features stylized in the manner of an old
engraving, not a realistic portrait. She wears a simple classical
robe with sculptural drapery. A slim laurel crown of leaves rests in
her hair. The lion is large, its mouth slightly open in quiet
panting, not roaring; eyes half-lidded, submitting to her hand. A
single amber pendant at her chest catches warm light — the only
warm accent. Background: faint ink-wash grasses fading to cream
paper. Composition centered, woman upright on the central vertical
axis, lion anchoring the lower half beside her.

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
kneeling figure, pure white gown, roaring lion, gore, realistic
portrait, portrait of a person, specific facial features, historical
figure, woman patting pet dog, farm scene, deckle edge, torn paper
border, rough paper edges, vintage paper frame, aged paper border,
irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 300
```
---

## IX · The Hermit 隐者 · ANCHOR ✅

已画，`public/cards/luna/hermit.png`。完整 prompt 见 `art/style-bible.md` §6.3。

---

## X · Wheel of Fortune 命运之轮

**原型**：不可抗的循环——非人格的运转、起落、时间之轮。

**v2.1 update (2026-04-20)**：v2 跑出来 MJ 把 "wheel" 全读成 "stone archway / portal / moongate"——空心石环站在山上，像门不像轮。原因：①"wheel" 太抽象、没具体视觉参考；②"standing upright on a hillside" + "monumental stone" → 石阵 / 纪念门；③"inscription" 让环内出现"门内发光"。v2.1 三处修：①引入具体参考 **"like a giant ancient millwheel or wooden cartwheel"**；②写死结构 **轮缘 + 中心轮毂 + 8 根实心辐条**（不是抽象的 "radial spokes"）；③轮子 **架在短石轴上或斜靠木支架**（不是站地上），打破 portal 视觉；④砍掉 inscription。光暗二元保留。

**保留**：庞大的轮（古老、沉重）、明显的轮毂 + 辐条 + 轮缘、明暗对立的两侧、底部小见证者
**剥离**：inscription、石门 / portal 暗示、空心石环、站立地面的纪念碑形

```
A quiet illustration for a tarot card: an enormous ancient weathered
wooden wheel — LIKE A GIANT MILLWHEEL OR OLD CARTWHEEL, thick
wooden construction, clearly a functional wheel and NOT a stone
archway or gate. The wheel has a thick solid circular RIM at its
outer edge, a solid central circular HUB at its axis, and EIGHT
thick wooden SPOKES radiating from the hub outward to the rim like
the spokes of a cartwheel. The wheel is set vertically in the
landscape, its axle resting on a short stone support or wooden
trestle at its base — the wheel is raised slightly off the ground,
clearly a wheel on an axle, NOT a standing stone monument. One
half of the wheel (left side) is bathed in a warm amber glow as if
caught by hidden lantern-light from behind — the ONLY warm color
in the image. The other half (right side) falls into deep ink-wash
shadow, creating a sharp duality of light and dark split down the
wheel's vertical center. The wheel's surface is bare — no text, no
letters, no carved inscriptions, no symbols. In the far distance
below, a very small hooded figure stands on sparse grass at the
base of the slope, watching the wheel; the figure is tiny,
occupying less than 8% of the frame height. Background: bare
windswept ground, thin ink-wash horizon, fading to cream paper.
Composition: wheel dominates the upper two-thirds of the frame,
figure small in the lower third, strong vertical axis.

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
carved inscription, carved text, engraved symbols on rim, stone
archway, stone arch, stone gate, moongate, stargate, portal, doorway,
gateway, ring of stones, hollow stone ring, standing stone monument,
dolmen, henge, opening in stone, stone portal with light inside,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 400
```

---

## XI · Justice 正义

**原型**：审判的权柄——以剑衡量、以秤权衡，裁决不是温柔。

**v2.5 update (2026-04-19)**：v2.3 遮脸撞脸家族。v2.5 露脸 + 头戴 thin iron circlet 做身份 marker。剑 + 秤双元素保留。

**保留**：**剑 + 秤**（双元素必不可少）、升起石座、正面对称、**露脸 + 头戴 iron circlet**
**剥离**：写实肖像描述、courtroom 暗示

```
A symbolic allegorical book-plate illustration for a tarot card, not
a portrait — a stylized archetypal figure rendered in the manner of
a 19th-century book engraving. A woman sits upright on a raised
stone seat, facing the viewer directly. Her face is visible — calm
and composed, features stylized in the manner of an old engraving,
never a realistic portrait. On her head, a thin plain iron circlet
— a clear marker of role. She wears formal robes with classical
drapery. In her right hand, held upright across the shoulder, a
plain double-edged iron sword. In her left hand, held out to the
side, a pair of simple brass scales suspended from a single beam,
pans perfectly level. A single amber glint catches the sword edge
— the only warm accent. Background: faint ink-wash stone column or
wall behind, fading to cream paper. Composition perfectly centered
and vertically symmetric.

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
ornate throne, courtroom, realistic portrait, portrait of a person,
specific facial features, historical figure, famous judge, deckle
edge, torn paper border, rough paper edges, vintage paper frame,
aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 300
```

---

## XII · The Hanged Man 倒吊人

**原型**：倒置的视角——主动选择的悬挂、静观、脱离常规时空。

**v2.3 update (2026-04-20)**：v2.2 修好了裹尸布问题 ✓ 但出了**人体结构错乱**——脸朝左、脚尖朝右，身体扭曲违反解剖学。同时 "A" 字母水印继续出现（v2.2 负向只堵了罗马数字和 Hanged/Man 词）。根因：①缺**视角锚点**——prompt 里 "face down"、"feet up"、"left leg straight"、"right leg bent"、"hair falls" 一堆独立方位指令，MJ 没拿到统一身体朝向，把不同参考视图拼到一起；②字母 A 是 MJ 书卷风常带的 "Plate A" / 签名 A 水印，单独穷举。v2.3：①**前置视角锚点**（"viewed from the front, chest facing the viewer directly, front view"），后续所有方位都从这个参考框架描述；②穷举所有 26 字母到负向；③补充 "anatomically natural, body in one consistent front view"。

**保留**：v2.2 的情绪基调 + 露脸 + 简洁衣着 + figure-4 + amber 落叶
**剥离**：多视角拼接的错乱解剖、字母水印

```
A quiet illustration for a tarot card: a serene living human figure
hangs INVERTED and PEACEFUL in mid-air, as if floating in restful
meditation — this is a card about contemplation, NOT an execution,
NOT a corpse.

VIEWPOINT — this is the single most important framing instruction:
the figure is viewed from the FRONT, with the figure's CHEST FACING
THE VIEWER DIRECTLY. The entire body is in one consistent front
view — anatomically natural, no impossible twist, no mismatched
body parts, head and feet belong to the same front-facing body.

ORIENTATION — the figure is upside down: the HEAD is at the
BOTTOM of the picture frame, the FEET are at the TOP of the
picture frame. Hair falls downward with gravity toward the bottom
of the frame. The face looks gently toward the viewer.

POSE — a thick horizontal bare tree branch runs across the upper
edge of the frame. The figure's LEFT ankle is tied by a simple
rope to the underside of the branch; the left leg extends straight
upward (toward the top of the frame) from hip to branch. The right
leg is bent sharply at the knee, with the right foot crossed behind
the left calf. The two legs together form a clearly visible "4"
shape when seen from this front view. Both feet belong to the same
front-facing body — the feet and the face are on the same side of
the body (the viewer's side). The figure's arms are folded behind
the back at the waist, elbows projecting outward to the sides.

CLOTHING — a plain fitted long tunic and loose trousers, light
natural fabric hanging smoothly downward (toward the head) —
clothing is NEAT and NATURAL, NOT wrapped, NOT bunched into a
shroud, NOT bandaged, NOT like a mummy. The head is BARE — NO
hood, NO cowl. Face clearly visible: eyes half-closed or softly
shut, expression calmly meditative, almost smiling — a living
person resting peacefully.

ACCENT — beside the figure in mid-air, a single small bright
amber autumn leaf drifts in mid-descent — warm amber orange, the
ONLY warm color in the image. Background: faint ink-wash
suggestion of more bare tree shapes, fading to cream paper.
Composition centered, the figure occupies the vertical center
of the frame and takes up roughly 70% of the frame height, branch
runs across the top, amber leaf floats near the figure's hands
area.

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
symbols, runes, galaxy, starry sky, lens flare, golden halo,
right-side-up figure, upright figure, figure sitting normally,
figure standing, figure in upright orientation, execution scene,
noose around neck, gallows, hanged by the neck, strangled, face
twisted in pain, dead body, corpse, mummy, mummified figure, body
wrapped in bandages, wrapped in cloth shroud, bandaged figure,
cocooned figure, burial shroud, decaying flesh, skeletal figure,
gothic horror, hooded figure, hood over head, cowl, robe bunched
around shoulders, cloth wrapping the torso, both legs dangling
straight down, parallel legs, legs swinging, legs without figure-4,
head at top of frame, feet at bottom of frame, body hanging in
normal orientation, figure cropped at edges, tiny figure in corner,
Roman numerals, Roman numeral I, Roman numeral II, Roman numeral III,
Roman numeral IV, Roman numeral V, Roman numeral VI, Roman numeral
VII, Roman numeral VIII, Roman numeral IX, Roman numeral X, Roman
numeral XII, the letters XII, the letter A, the letter B, the letter
C, the letter D, the letter E, the letter F, the letter G, the
letter H, the letter I, the letter J, the letter K, the letter L,
the letter M, the letter N, the letter O, the letter P, the letter
Q, the letter R, the letter S, the letter T, the letter U, the
letter V, the letter W, the letter X, the letter Y, the letter Z,
single letter in corner, "Plate A" label, plate number, figure
caption, card name at bottom, text label at bottom, the word hanged,
the word man, any letters, any numbers, any printed text, any
typography, signature, watermark, card caption, anatomy errors,
twisted body, impossible pose, feet facing opposite direction from
face, mismatched body parts, body split between two viewpoints,
face in one direction feet in another, broken human anatomy,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 300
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
fallen king, gothic horror, black flag with bones,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XIV · Temperance 节制

**原型**：调配、回流——两股力量的安静融合；**介于两界**的桥梁。

**v2.7 update (2026-04-20)**：v2.6 两罐高度差太大（肩 vs 腰），MJ 读成"上罐倒水到地，下罐只是手上另拎着的道具"，水流不在两罐之间。兜帽 + 小岛站姿还是顶不住 Hermit anchor。v2.7 做两个决断：①**两罐改为同高、几乎相挨**（经典 Waite Temperance 姿势：两杯在胸前对接，短距离水流）②**暂时放弃双域站姿**——这个次要 gesture 在分散 MJ 注意力；先把核心的"罐间水流"画对，双域以后有空间再加回。sw 再降到 200。

**保留**：两罐 + 短距离罐间水流（唯一核心）、露脸、古典袍
**剥离**：兜帽、小岛站姿、垂直长水流、单瓶倒池、双域站姿（暂时）

```
A symbolic allegorical book-plate illustration for a tarot card, not
a portrait — a stylized archetypal figure rendered in the manner of
a 19th-century book engraving. The single defining gesture of this
image is this: a standing robed figure holds two simple ceramic
jugs CLOSE TOGETHER at chest height, one in each hand. Both jugs
are at roughly the same height and positioned side by side, almost
touching each other, held in front of her chest. Her right jug is
tilted gently so its mouth pours into the mouth of her left jug,
which is held upright and slightly lower to receive. A short
continuous amber stream — NO MORE than a hand-span long — flows
from the tilted jug DIRECTLY into the receiving jug. The stream
is brief and horizontal, not a long vertical waterfall; it exists
only in the small space between the two vessel mouths. The stream
catches warm light and is the ONLY warm color in the image.
The figure's head is BARE — NO hood, NO veil over head, hair
simply gathered. Her face is clearly visible in three-quarter
view, serene and composed, drawn in the simplified stylized manner
of an old printed engraving — not a realistic portrait. She wears
flowing classical robes with sculptural drapery. She stands upright
on simple flat ground.
Background: plain dark ink-wash empty space behind her, a few
sparse grasses at her feet, fading to cream paper at the edges —
NO pond, NO water below, NO rocks, NO stream falling to the
ground. Composition centered, figure vertical, the two jugs and
the brief stream between them anchor the chest-level middle of
the image.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the water stream
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, halo behind head,
aura, light ring, radiant circle, occult symbols, runes, galaxy,
starry sky, lens flare, angel, wings, forehead crown, background sun,
flower mosaics, realistic portrait, portrait of a person, specific
facial features, historical figure, hooded figure, hood pulled up,
face hidden in hood, veil over face, monk, lantern on chain, lamps
hanging from hands, single jug pouring into pond, figure standing on
a small island stone, long vertical waterfall, stream falling to
ground, stream falling past lower jug, stream going past the vessel,
jugs at different heights, one jug at shoulder one at waist,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 200
```
---

## XV · The Devil 恶魔

**原型**：看不见的枷锁、诱惑的力量——**庞大的压迫感**，但链其实是松的（你可以走）。

**v2.5 update (2026-04-19)**：v2 还可以，但压迫感可以更强。强调尺寸对比（big 在上，small 在下）+ 明显的角 + 链条明显松弛。

**保留**：**庞大的头角剪影**（压过画面）+ 两个小人物 + **明显松弛的**链条 + 黑暗洞穴 / 石台
**剥离**：倒五角星、地狱火焰、红眼、gore

```
A symbolic allegorical book-plate illustration for a tarot card, not
a portrait — a stylized archetypal figure rendered in the manner of
a 19th-century book engraving. A massive shadowy horned figure sits
on a rough stone platform at the top of a dark cavern — the figure
is towering, occupying the upper two-thirds of the frame, dominating
the scene. Two curved horns rise from its head. Its body is a dense
ink silhouette, menacing but stylized (not realistic / not gore).
At the figure's feet, two much smaller human figures stand or sit,
loose iron chains running from each of their necks upward; the
chains lie visibly slack, sagging, clearly unattached at the top —
the smaller figures could walk away if they chose. The smaller
figures are hooded, faces hidden. A single amber point of light
glows from within the shadow where the big figure's eyes would be
— the only warm accent, cold and unsettling. Background: rough cave
walls in ink wash fading to cream paper at edges. Composition:
huge figure dominates upper two-thirds vertically, smaller figures
tiny in lower third — strong scale contrast.

Style: ink wash illustration on aged cream paper, in the tradition of
Penguin Classics book covers, Alan Lee's Tolkien illustrations, and
simplified Art Nouveau. Confident hand-drawn lines with varying weight.
Limited palette of deep ink black, warm amber (for the eye-glow
only), faint warm brown, cream paper tone. No digital gloss, no
gradient backgrounds, no particle effects. 19th-century book plate
engraving feel. At least 40% negative space. NO text, NO borders.
Clean rectangular bleed to edge, no decorative border or torn paper frame.

--no crystal ball, gemstones, purple, blue sky, rainbow, neon, cyberpunk,
anime, 3D render, photorealistic, glowing halo, occult symbols, runes,
galaxy, starry sky, lens flare, pentagram, inverted star, unclothed
subjects, gothic horror, fire, flames, red eyes, gore, blood,
realistic horror, satanic imagery, deckle edge, torn paper border,
rough paper edges, vintage paper frame, aged paper border, irregular
frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 300
```
---

## XVI · The Tower 塔

**原型**：突然的破坏——不可拒绝的解构，根基垮塌的**正在发生**的一刻。

**v2.5 update (2026-04-19)**：v2 "裂 + 小火"太静态，读起来是"一座有裂缝的旧塔"。Tower 的核心是**ruputure-in-progress**——正在塌、正在碎。加强破坏的动感。

**保留**：高塔 + **明显的破坏正在发生**（裂开 + 落石 + 烟 / 火）+ 下方小人物见证
**剥离**：闪电、坠落的人、飞离王冠、风暴云

```
A symbolic allegorical book-plate illustration for a tarot card, not
a portrait — a stylized archetypal figure rendered in the manner of
a 19th-century book engraving. A tall narrow stone tower on a dark
hilltop caught in the moment of structural collapse. The upper
section of the tower has just cracked open, top block visibly
tilted and beginning to fall, a few stones breaking loose and
mid-flight through the air. A thin plume of ink-wash smoke and dust
curls upward from the fracture. At the base of the tower, where
the crack meets the ground, a small amber fire burns — the only
warm accent. On the small path below the hill, a tiny hooded figure
stands frozen, looking up at the destruction — tiny against the
falling tower. The sky above is dark ink wash, no stars, no
literal lightning bolt, just the quiet dark of the moment. Background
fades to cream paper at edges. Composition: tower center, strong
vertical, dust/broken stones mid-air in upper third, figure small
in lower third.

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
storm clouds, crown flying, intact pristine tower, modern demolition,
explosion debris, realistic disaster scene, deckle edge, torn paper
border, rough paper edges, vintage paper frame, aged paper border,
irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 300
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
dense galaxy, full starry night sky, lens flare, unclothed subject, bird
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

**v2.12 update (2026-04-20)**：v2 "plain amber disc, NO rays" → MJ 画成饼。古罗马 Sol Invictus 的经典形象是**放射冠**：圆盘中心 + 向外辐射的**直线光芒**（不是光晕、不是面部）。v2.12 加回光芒但严格约束成"古典雕刻式的直线放射"，仍然拒绝太阳脸。

**保留**：孩童 / 少年形象、下方野花、**Sol Invictus 放射冠式太阳**（disc + 直线 rays）
**剥离**：白马、孩子裸体、太阳有脸、四朵对称向日葵、红色飘扬旌旗、pancake disc

```
A quiet illustration for a tarot card: a small child or young figure
in a simple light robe standing in the center of a wide open field,
arms slightly raised or outstretched, face turned up toward the sky
with a soft smile. Below the child, a few simple wildflowers grow —
drawn lightly, suggestion only, not a literal sunflower wall. Above,
in the upper center of the sky, a classical Sol Invictus radiate
sun — a warm amber disc at the center with straight engraved rays
emanating outward in all directions like a Roman radiate crown.
The rays are CLEAN STRAIGHT LINES of varying length, drawn in the
stylized manner of a 19th-century book engraving or an ancient
Roman coin relief — NOT soft glow, NOT gradient aura, NOT literal
flames. The sun bears NO face, NO features — it is a symbolic
radiate disc, like the sun on an antique Roman coin. The sun is
the only warm color in the image.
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
smiling sun, sun god portrait, four sunflower wall, horse, unclothed
subject, red flag, crown of flowers, flat disc, featureless pancake sun,
soft glowing aura around sun, gradient sunburst, fire rays, flame rays,
deckle edge, torn paper border, rough paper edges, vintage paper
frame, aged paper border, irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 500
```

---

## XX · Judgement 审判

**原型**：召唤 / 清算——被更高的存在呼唤起立。**不是"一个人看远方"，是"被召唤到"**。

**v2.5 update (2026-04-19)**：v2 只有"站水中看远方"，完全没有召唤感。v2.5 加回关键的**被召唤姿态**——手臂张开承接、风吹拂衣襟、明确的远方光源、上方俯冲的鸟影（abstracted 号角声的承载）。

**保留**：**召唤感**（手臂张开 + 风吹起袍角 + 远方 dawn）+ 上方见证（bird 代替 angel + trumpet）+ 水的 between-realm 感
**剥离**：天使吹号角、棺材起立的人、十字架旗

```
A symbolic allegorical book-plate illustration for a tarot card, not
a portrait — a stylized archetypal figure rendered in the manner of
a 19th-century book engraving. A single figure stands in waist-deep
calm water at dawn. The figure's arms are raised and open, palms up,
in a posture of receiving a call from above. The wind is visibly
lifting the figure's cloak and hair backward — something is pulling
the figure upward. The figure's face is visible, tilted up toward
the sky, expression awakened and grave. High above in the upper
portion of the frame, a single dark bird (eagle or crane) in
silhouette soars downward toward the figure — the summoning
presence, abstracted from the traditional trumpeting angel. On the
far horizon, a single bright amber line of dawn breaks strongly —
the only warm color, reading as strong morning light, not just
ambient glow. The water around the figure shows a radial ripple, as
if the bird's passing has disturbed it. Background: soft ink-wash
distant hills below the dawn line, fading to cream paper.
Composition centered, figure in lower middle with arms open, bird
upper center, dawn line at horizon.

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
cross-banner flag, religious iconography, realistic portrait,
specific facial features, historical figure, deckle edge, torn paper
border, rough paper edges, vintage paper frame, aged paper border,
irregular frame, uneven edges

--ar 2:3 --style raw --s 150 --chaos 5 --v 7 --sref <HERMIT_URL> --sw 300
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
galaxy, starry sky, lens flare, unclothed dancer, full lion, full bull,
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

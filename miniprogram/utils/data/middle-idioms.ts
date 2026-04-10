import { IdiomEntry } from "../types";
const data: IdiomEntry[] = [
  {
    "word": "井底之蛙",
    "pinyin": "jǐng dǐ zhī wā",
    "explanation": "井底的蛙只能看到井口那么大的一块天。比喻见识狭窄的人。"
  },
  {
    "word": "久而久之",
    "pinyin": "jiǔ ér jiǔ zhī",
    "explanation": "经过了相当长的时间。"
  },
  {
    "word": "举世闻名",
    "pinyin": "jǔ shì wén míng",
    "explanation": "举世全世界。全世界都知道。形容非常著名。"
  },
  {
    "word": "举一反三",
    "pinyin": "jǔ yī fǎn sān",
    "explanation": "反类推。比喻从一件事情类推而知道其他许多事情。"
  },
  {
    "word": "聚精会神",
    "pinyin": "jù jīng huì shén",
    "explanation": "会集中。原指君臣协力，集思广益◇形容精神高度集中。"
  },
  {
    "word": "居安思危",
    "pinyin": "jū ān sī wēi",
    "explanation": "居处于；思想。虽然处在平安的环境里，也想到有出现危险的可能。指随时有应付意外事件的思想准备。"
  },
  {
    "word": "鞠躬尽瘁",
    "pinyin": "jū gōng jìn cuì",
    "explanation": "指恭敬谨慎，竭尽心力。"
  },
  {
    "word": "举足轻重",
    "pinyin": "jǔ zú qīng zhòng",
    "explanation": "只要脚移动一下，就会影响两边的轻重。指处于重要地位，一举一动都足以影响全局。"
  },
  {
    "word": "开诚布公",
    "pinyin": "kāi chéng bù gōng",
    "explanation": "开诚敞开胸怀，显示诚意。指以诚心待人，坦白无私。"
  },
  {
    "word": "开卷有益",
    "pinyin": "kāi juàn yǒu yì",
    "explanation": "开卷打开书本，指读书；益好处。读书总有好处。"
  },
  {
    "word": "开天辟地",
    "pinyin": "kāi tiān pì dì",
    "explanation": "古代神话传说盘古氏开辟天地，开始有人类历史◇常比喻空前的，自古以来没有过的。"
  },
  {
    "word": "慷慨激昂",
    "pinyin": "kāng kǎi jī áng",
    "explanation": "慷慨情绪激动；激昂振奋昂扬。精神振奋，情绪激昂，充满正气。"
  },
  {
    "word": "刻骨铭心",
    "pinyin": "kè gǔ míng xīn",
    "explanation": "铭刻在心灵深处。形容记忆深刻，永远不忘。"
  },
  {
    "word": "空前绝后",
    "pinyin": "kōng qián jué hòu",
    "explanation": "从前没有过，今后也不会再有。夸张性地形容独一无二。"
  },
  {
    "word": "口口声声",
    "pinyin": "kǒu kǒu shēng shēng",
    "explanation": "形容一次一次地说，或经常说。"
  },
  {
    "word": "口蜜腹剑",
    "pinyin": "kǒu mì fù jiàn",
    "explanation": "嘴上说的很甜美，凡里却怀着害人的主意。形容两面派的狡猾阴险。"
  },
  {
    "word": "苦尽甘来",
    "pinyin": "kǔ jìn gān lái",
    "explanation": "甘甜，比喻幸福。艰难的日子过完，美好的日子来到了。"
  },
  {
    "word": "苦思冥想",
    "pinyin": "kǔ sī míng xiǎng",
    "explanation": "尽心地思索和想象。"
  },
  {
    "word": "夸夸其谈",
    "pinyin": "kuā kuā qí tán",
    "explanation": "形容说话浮夸不切实际。"
  },
  {
    "word": "宽宏大量",
    "pinyin": "kuān hóng dà liàng",
    "explanation": "形容度量大，能容人。"
  },
  {
    "word": "来龙去脉",
    "pinyin": "lái lóng qù mài",
    "explanation": "本指山脉的走势和去向。现比喻一件事的前因后果。"
  },
  {
    "word": "滥用职权",
    "pinyin": "làn yòng zhí quán",
    "explanation": "指过分地或非法地行使自己掌握的权力。"
  },
  {
    "word": "狼狈不堪",
    "pinyin": "láng bèi bù kān",
    "explanation": "狼狈窘迫的样子。困顿、窘迫得不能忍受。形容非常窘迫的样子。"
  },
  {
    "word": "劳苦功高",
    "pinyin": "láo kǔ gōng gāo",
    "explanation": "出了很多力，吃了很多苦，立下了很大的功劳。"
  },
  {
    "word": "乐此不疲",
    "pinyin": "lè cǐ bù pí",
    "explanation": "此这。因酷爱干某事而不感觉厌烦。形容对某事特别爱好而沉浸其中。"
  },
  {
    "word": "乐极生悲",
    "pinyin": "lè jí shēng bēi",
    "explanation": "高兴到极点时，发生使人悲伤的事。"
  },
  {
    "word": "雷厉风行",
    "pinyin": "léi lì fēng xíng",
    "explanation": "厉猛烈。象雷那样猛烈，象风那样快。比喻执行政策法令严厉迅速。也形容办事声势猛烈，行动迅速。"
  },
  {
    "word": "冷嘲热讽",
    "pinyin": "lěng cháo rè fěng",
    "explanation": "冷不热情，引伸为严峻；热温度高，引伸为辛辣。用尖刻辛辣的语言进行讥笑和讽刺。"
  },
  {
    "word": "冷若冰霜",
    "pinyin": "lěng ruò bīng shuāng",
    "explanation": "冷得象冰霜一样。比喻待人接物毫无感情，象冰霜一样冷。也比喻态度严正，不可接近。"
  },
  {
    "word": "力不从心",
    "pinyin": "lì bù cóng xīn",
    "explanation": "心里想做，可是力量够不上。"
  },
  {
    "word": "力所能及",
    "pinyin": "lì suǒ néng jí",
    "explanation": "力体力，能力；及达到。在自己力量的限度内所能做到的。"
  },
  {
    "word": "历历在目",
    "pinyin": "lì lì zài mù",
    "explanation": "历历清楚，分明的样子。指远方的景物看得清清楚楚，或过去的事情清清楚楚地重现在眼前。"
  },
  {
    "word": "立竿见影",
    "pinyin": "lì gān jiàn yǐng",
    "explanation": "在阳光下把竿子竖起来，立刻就看到影子。比喻立刻见到功效。"
  },
  {
    "word": "连绵不断",
    "pinyin": "lián mián bù duàn",
    "explanation": "连绵连续不断的样子。形容连续不止，从不中断。"
  },
  {
    "word": "良辰美景",
    "pinyin": "liáng chén měi jǐng",
    "explanation": "良美好；辰时辰。美好的时光和景物。"
  },
  {
    "word": "两败俱伤",
    "pinyin": "liǎng bài jù shāng",
    "explanation": "俱都。斗争双方都受到损伤，谁也没得到好处。"
  },
  {
    "word": "量力而行",
    "pinyin": "liàng lì ér xíng",
    "explanation": "量估量；行行事。按照自己力量的大小去做，不要勉强。"
  },
  {
    "word": "了如指掌",
    "pinyin": "liǎo rú zhǐ zhǎng",
    "explanation": "了明白；指掌指着手掌。形容对事物了解得非常清楚，象把东西放在手掌里给人家看一样。"
  },
  {
    "word": "临危不惧",
    "pinyin": "lín wēi bù jù",
    "explanation": "临遇到；危危险；惧怕。遇到危难的时候，一点也不怕。"
  },
  {
    "word": "临阵脱逃",
    "pinyin": "lín zhèn tuō táo",
    "explanation": "临到打仗时逃跑了。也比喻到了紧要关头退缩逃避。"
  },
  {
    "word": "琳琅满目",
    "pinyin": "lín láng mǎn mù",
    "explanation": "琳琅精美的玉石。满眼都是珍贵的东西。形容美好的事物很多。"
  },
  {
    "word": "另眼相看",
    "pinyin": "lìng yǎn xiāng kàn",
    "explanation": "用另一种眼光看待。指看待某个人不同一般。也指不被重视的人得到重视。"
  },
  {
    "word": "流连忘返",
    "pinyin": "liú lián wàng fǎn",
    "explanation": "流连留恋不止。玩乐时留恋不愿离开。留恋得忘记了回去。"
  },
  {
    "word": "流言蜚语",
    "pinyin": "liú yán fēi yǔ",
    "explanation": "毫无根据的话。指背后散布的诽谤性的坏话。"
  },
  {
    "word": "龙马精神",
    "pinyin": "lóng mǎ jīng shén",
    "explanation": "龙马古代传说中形状象龙的骏马。比喻人精神旺盛。"
  },
  {
    "word": "炉火纯青",
    "pinyin": "lú huǒ chún qīng",
    "explanation": "纯纯粹。道士炼丹，认为炼到炉里发出纯青色的火焰就算成功了◇用来比喻功夫达到了纯熟完美的境界。"
  },
  {
    "word": "乱七八糟",
    "pinyin": "luàn qī bā zāo",
    "explanation": "形容无秩序，无条理，乱得不成样子。"
  },
  {
    "word": "略知一二",
    "pinyin": "lüè zhī yī èr",
    "explanation": "一二形容为数不多。略微知道一点。"
  },
  {
    "word": "落花流水",
    "pinyin": "luò huā liú shuǐ",
    "explanation": "原形容暮春景色衰败◇常用来比喻被打得大败。"
  },
  {
    "word": "落井下石",
    "pinyin": "luò jǐng xià shí",
    "explanation": "看见人要掉进陷井里，不伸手救他，反而推他下去，又扔下石头。比喻乘人有危难时加以陷害。"
  },
  {
    "word": "满不在乎",
    "pinyin": "mǎn bù zài hū",
    "explanation": "满全；在乎在意。丝毫不在意。形容对事情一点也不重视。"
  },
  {
    "word": "满载而归",
    "pinyin": "mǎn zài ér guī",
    "explanation": "载装载；归回来。装得满满地回来。形容收获很大。"
  },
  {
    "word": "漫不经心",
    "pinyin": "màn bù jīng xīn",
    "explanation": "漫随便。随随便便，不放在心上。"
  },
  {
    "word": "忙里偷闲",
    "pinyin": "máng lǐ tōu xián",
    "explanation": "在忙碌中抽出一点时间来做别的不关重要的事，或者消遣。"
  },
  {
    "word": "毛手毛脚",
    "pinyin": "máo shǒu máo jiǎo",
    "explanation": "毛举动轻率。做事粗心，不细致。"
  },
  {
    "word": "眉飞色舞",
    "pinyin": "méi fēi sè wǔ",
    "explanation": "色脸色。形容人得意兴奋的样子。"
  },
  {
    "word": "眉清目秀",
    "pinyin": "méi qīng mù xiù",
    "explanation": "眉、目眉毛和眼睛，泛指容貌。形容人容貌清秀不俗气。"
  },
  {
    "word": "美中不足",
    "pinyin": "měi zhōng bù zú",
    "explanation": "大体很好，但还有不足。"
  },
  {
    "word": "门当户对",
    "pinyin": "mén dāng hù duì",
    "explanation": "旧时指男女双方的社会地位和经济情况相当，结亲很适合。"
  },
  {
    "word": "闷闷不乐",
    "pinyin": "mèn mèn bù lè",
    "explanation": "闷闷心情不舒畅，心烦。形容心事放不下，心里不快活。"
  },
  {
    "word": "梦寐以求",
    "pinyin": "mèng mèi yǐ qiú",
    "explanation": "寐睡着。做梦的时候都在追求。形容迫切地期望着。"
  },
  {
    "word": "面面俱到",
    "pinyin": "miàn miàn jù dào",
    "explanation": "各方面都能照顾到，没有遗漏疏忽。也指虽然照顾到各方面，但一般化。"
  },
  {
    "word": "面红耳赤",
    "pinyin": "miàn hóng ěr chì",
    "explanation": "脸笔耳朵都红了。形容因激动或羞惭而脸色发红。"
  },
  {
    "word": "妙不可言",
    "pinyin": "miào bù kě yán",
    "explanation": "妙美妙。形容好得难以用文字、语言表达。"
  },
  {
    "word": "名不虚传",
    "pinyin": "míng bù xū chuán",
    "explanation": "虚假。传出的名声不是虚假的。指实在很好，不是空有虚名。"
  },
  {
    "word": "名列前茅",
    "pinyin": "míng liè qián máo",
    "explanation": "比喻名次列在前面。"
  },
  {
    "word": "名正言顺",
    "pinyin": "míng zhèng yán shùn",
    "explanation": "名名分，名义；顺合理、顺当。原指名分正当，说话合理◇多指做某事名义正当，道理也说得通。"
  },
  {
    "word": "明察秋毫",
    "pinyin": "míng chá qiū háo",
    "explanation": "明察看清；秋毫秋天鸟兽身上新长的细毛。原形容人目光敏锐，任何细小的事物都能看得很清楚◇多形容人能洞察事理。"
  },
  {
    "word": "明明白白",
    "pinyin": "míng míng bái bái",
    "explanation": "清清楚楚，明确无误；正大光明。"
  },
  {
    "word": "明争暗斗",
    "pinyin": "míng zhēng àn dòu",
    "explanation": "明里暗里都在进行争斗。形容各用心思，互相排挤。"
  },
  {
    "word": "目不转睛",
    "pinyin": "mù bù zhuǎn jīng",
    "explanation": "眼珠子一动不动地盯着看。形容注意力集中。"
  },
  {
    "word": "目瞪口呆",
    "pinyin": "mù dèng kǒu dāi",
    "explanation": "形容因吃惊或害怕而发愣的样子。"
  },
  {
    "word": "耐人寻味",
    "pinyin": "nài rén xún wèi",
    "explanation": "耐禁得起；寻味探索体味。意味深长，值得人仔细体会琢磨。"
  },
  {
    "word": "南来北往",
    "pinyin": "nán lái běi wǎng",
    "explanation": "有的从南往北，有的从北往南。也泛指来来往往。"
  },
  {
    "word": "难以置信",
    "pinyin": "nán yǐ zhì xìn",
    "explanation": "不容易相信。"
  },
  {
    "word": "难分难解",
    "pinyin": "nán fēn nán jiě",
    "explanation": "指双方争吵、斗争、比赛等相持不下，难以分开。有时也形容双方关系十分亲密，分不开。"
  },
  {
    "word": "难能可贵",
    "pinyin": "nán néng kě guì",
    "explanation": "难能极难做到。指不容易做到的事居然能做到，非常可贵。"
  },
  {
    "word": "恼羞成怒",
    "pinyin": "nǎo xiū chéng nù",
    "explanation": "由于羞愧到了极点，下不了台而发怒。"
  },
  {
    "word": "能说会道",
    "pinyin": "néng shuō huì dào",
    "explanation": "形容很会讲话。"
  },
  {
    "word": "你追我赶",
    "pinyin": "nǐ zhuī wǒ gǎn",
    "explanation": "形容竞赛激烈，大家都不甘落后。"
  },
  {
    "word": "逆来顺受",
    "pinyin": "nì lái shùn shòu",
    "explanation": "指对恶劣的环境或无礼的待遇采取顺从和忍受的态度。"
  },
  {
    "word": "年复一年",
    "pinyin": "nián fù yī nián",
    "explanation": "一年又一年。比喻日子久，时间长。也形容光阴白白地过去。"
  },
  {
    "word": "念念有词",
    "pinyin": "niàn niàn yǒu cǐ",
    "explanation": "念念连续不断地念叨。旧指和尚念经，现指低声自语或含糊不清地说个不停。"
  },
  {
    "word": "怒不可遏",
    "pinyin": "nù bù kě è",
    "explanation": "遏止。愤怒地难以抑制。形容十分愤怒。"
  },
  {
    "word": "拍案叫绝",
    "pinyin": "pāi àn jiào jué",
    "explanation": "拍桌子叫好。形容非常赞赏。"
  },
  {
    "word": "旁若无人",
    "pinyin": "páng ruò wú rén",
    "explanation": "身旁好象没有人。形容态度傲慢，不把别人放在眼里。"
  },
  {
    "word": "抛头露面",
    "pinyin": "pāo tóu lù miàn",
    "explanation": "抛暴露。露出头和面孔。原指妇女出现在大庭广众之中。现指公开露面。"
  },
  {
    "word": "披星戴月",
    "pinyin": "pī xīng dài yuè",
    "explanation": "身披星星，头戴月亮。形容连夜奔波或早出晚归，十分辛苦。"
  },
  {
    "word": "平步青云",
    "pinyin": "píng bù qīng yún",
    "explanation": "平平稳；步行走；青云高空。指人一下子升到很高的地位上去。"
  },
  {
    "word": "平心而论",
    "pinyin": "píng xīn ér lùn",
    "explanation": "平心心情平和，不动感情；论评论。平心静气地给予客观评价。"
  },
  {
    "word": "破釜沉舟",
    "pinyin": "pò fǔ chén zhōu",
    "explanation": "比喻下决心不顾一切地干到底。"
  },
  {
    "word": "迫不及待",
    "pinyin": "pò bù jí dài",
    "explanation": "近紧急。急迫得不能等待。形容心情急切。"
  },
  {
    "word": "七零八碎",
    "pinyin": "qī líng bā suì",
    "explanation": "①形容残破不堪。②零星琐碎。③指零星的物品。"
  },
  {
    "word": "其貌不扬",
    "pinyin": "qí mào bù yáng",
    "explanation": "不扬不好看。形容人容貌难看。"
  },
  {
    "word": "奇形怪状",
    "pinyin": "qí xíng guài zhuàng",
    "explanation": "不同一般的，奇奇怪怪的形状。"
  },
  {
    "word": "其乐无穷",
    "pinyin": "qí lè wú qióng",
    "explanation": "其中的乐趣没有穷尽。指朝廷某一工作，感到乐在其中。"
  },
  {
    "word": "气喘吁吁",
    "pinyin": "qì chuǎn xū xū",
    "explanation": "形容呼吸急促，大声喘气。"
  },
  {
    "word": "气急败坏",
    "pinyin": "qì jí bài huài",
    "explanation": "上气不接下气，狼狈不堪。形容十分荒张或恼怒。"
  },
  {
    "word": "千篇一律",
    "pinyin": "qiān piān yī lǜ",
    "explanation": "一千篇文章都一个样。指文章公式化。也比喻办事按一个格式，非常机械。"
  },
  {
    "word": "千真万确",
    "pinyin": "qiān zhēn wàn què",
    "explanation": "形容情况非常确实。"
  },
  {
    "word": "前赴后继",
    "pinyin": "qián fù hòu jì",
    "explanation": "前面的冲上去了，后面的紧跟上来。形容不断投入战斗，奋勇冲杀向前。"
  },
  {
    "word": "前思后想",
    "pinyin": "qián sī hòu xiǎng",
    "explanation": "往前想想，再退后想想。形容一再考虑。"
  },
  {
    "word": "强词夺理",
    "pinyin": "qiǎng cí duó lǐ",
    "explanation": "强词强辩；夺争。指无理强辩，明明没理硬说有理。"
  },
  {
    "word": "悄然无声",
    "pinyin": "qiǎo rán wú shēng",
    "explanation": "悄然寂静无声的样子。静悄悄的，听不到一点声音。"
  },
  {
    "word": "青出于蓝",
    "pinyin": "qīng chū yú lán",
    "explanation": "青靛青；蓝蓼蓝之类可作染料的草。青是从蓝草里提炼出来的，但颜色比蓝更深。比喻学生超过老师或后人胜过前人。"
  },
  {
    "word": "轻而易举",
    "pinyin": "qīng ér yì jǔ",
    "explanation": "形容事情容易做，不费力气。"
  },
  {
    "word": "倾家荡产",
    "pinyin": "qīng jiā dàng chǎn",
    "explanation": "倾倒出；荡扫除，弄光。全部家产都被弄光了。"
  },
  {
    "word": "情不自禁",
    "pinyin": "qíng bù zì jìn",
    "explanation": "禁抑制。感情激动得不能控制。强调完全被某种感情所支配。"
  },
  {
    "word": "情同手足",
    "pinyin": "qíng tóng shǒu zú",
    "explanation": "手足比喻兄弟。交情很深，如同兄弟一样。"
  },
  {
    "word": "穷困潦倒",
    "pinyin": "qióng kùn liáo dǎo",
    "explanation": "穷困贫穷、困难；潦倒失意。生活贫困，失意颓丧。"
  },
  {
    "word": "求同存异",
    "pinyin": "qiú tóng cún yì",
    "explanation": "求寻求；存保留；异不同的。找出共同点，保留不同意见。"
  },
  {
    "word": "取长补短",
    "pinyin": "qǔ cháng bǔ duǎn",
    "explanation": "吸取别人的长处，来弥补自己的不足之处。也泛指在同类事物中吸取这个的长处来弥补那个的短处。"
  },
  {
    "word": "全力以赴",
    "pinyin": "quán lì yǐ fù",
    "explanation": "赴前往。把全部力量都投入进去。"
  },
  {
    "word": "群策群力",
    "pinyin": "qún cè qún lì",
    "explanation": "群大家，集体；策谋划，主意。指发挥集体的作用，大家一起来想办法，贡献力量。"
  },
  {
    "word": "人山人海",
    "pinyin": "rén shān rén hǎi",
    "explanation": "人群如山似海。形容人聚集得非常多。"
  },
  {
    "word": "人云亦云",
    "pinyin": "rén yún yì yún",
    "explanation": "云说；亦也。人家怎么说，自己也跟着怎么说。指没有主见，只会随声附和。"
  },
  {
    "word": "忍无可忍",
    "pinyin": "rěn wú kě rěn",
    "explanation": "再也忍受不下去了。"
  },
  {
    "word": "如法炮制",
    "pinyin": "rú fǎ páo zhì",
    "explanation": "炮制用烘、炒等针药材制成中药。本指按照一定的方法制作中药。现比喻照着现成的样子做。"
  },
  {
    "word": "如饥似渴",
    "pinyin": "rú jī sì kě",
    "explanation": "形容要求很迫切，好象饿了急着要吃饭，渴了急着要喝水一样。"
  },
  {
    "word": "如泣如诉",
    "pinyin": "rú qì rú sù",
    "explanation": "好象在哭泣，又象在诉说。形容声音悲切。"
  },
  {
    "word": "如影随形",
    "pinyin": "rú yǐng suí xíng",
    "explanation": "好象影子总是跟着身体一样。比喻两个人关系亲密，常在一起。"
  },
  {
    "word": "如鱼得水",
    "pinyin": "rú yú dé shuǐ",
    "explanation": "好象鱼得到水一样。比喻有所凭借。也比喻得到跟自己十分投合的人或对自己很合适的环境。"
  },
  {
    "word": "如愿以偿",
    "pinyin": "rú yuàn yǐ cháng",
    "explanation": "偿实现、满足。按所希望的那样得到满足。指愿望实现。"
  },
  {
    "word": "入木三分",
    "pinyin": "rù mù sān fēn",
    "explanation": "相传王羲之在木板上写字，木工刻时，发现字迹透入木板三分深。形容书法极有笔力。现多比喻分析问题很深刻。"
  },
  {
    "word": "若无其事",
    "pinyin": "ruò wú qí shì",
    "explanation": "象没有那回事一样。形容遇事沉着镇定或不把事情放在心上。"
  },
  {
    "word": "若有所思",
    "pinyin": "ruò yǒu suǒ sī",
    "explanation": "若好像∶像在思考着什么。"
  },
  {
    "word": "三长两短",
    "pinyin": "sān cháng liǎng duǎn",
    "explanation": "指意外的灾祸或事故。特指人的死亡。"
  },
  {
    "word": "三番五次",
    "pinyin": "sān fān wǔ cì",
    "explanation": "番遍数。一再，多次。"
  },
  {
    "word": "三头六臂",
    "pinyin": "sān tóu liù bì",
    "explanation": "三个脑袋，六条胳臂。原为佛家语，指佛的法相◇比喻神奇的本领。"
  },
  {
    "word": "三五成群",
    "pinyin": "sān wǔ chéng qún",
    "explanation": "几个人、几个人在一起。"
  },
  {
    "word": "煞费苦心",
    "pinyin": "shà fèi kǔ xīn",
    "explanation": "煞委。形容费尽心思。"
  },
  {
    "word": "姗姗来迟",
    "pinyin": "shān shān lái chí",
    "explanation": "姗姗形容走得缓慢从容。慢腾腾地来晚了。"
  },
  {
    "word": "赏心悦目",
    "pinyin": "shǎng xīn yuè mù",
    "explanation": "悦目看了舒服。指看到美好的景色而心情愉快。"
  },
  {
    "word": "舍己为人",
    "pinyin": "shě jǐ wèi rén",
    "explanation": "舍弃自己的利益去帮助别人。"
  },
  {
    "word": "身不由己",
    "pinyin": "shēn bù yóu jǐ",
    "explanation": "由听从。身体不由自己作主。"
  },
  {
    "word": "身临其境",
    "pinyin": "shēn lín qí jìng",
    "explanation": "临到；境境界，地方。亲自到了那个境地。"
  },
  {
    "word": "身无分文",
    "pinyin": "shēn wú fēn wén",
    "explanation": "形容非常贫穷。"
  },
  {
    "word": "深思熟虑",
    "pinyin": "shēn sī shú lǜ",
    "explanation": "反复深入地考虑。"
  },
  {
    "word": "神采奕奕",
    "pinyin": "shén cǎi yì yì",
    "explanation": "奕奕精神焕发的样子。形容精神饱满，容光焕发。"
  },
  {
    "word": "神出鬼没",
    "pinyin": "shén chū guǐ mò",
    "explanation": "出出现；没消失。象神鬼那样出没无常。形容出没无常，不可捉摸◇泛指行动变化迅速。"
  },
  {
    "word": "神魂颠倒",
    "pinyin": "shén hún diān dǎo",
    "explanation": "神魂精神，神志。精神恍惚，颠三倒四，失去常态。"
  },
  {
    "word": "声东击西",
    "pinyin": "shēng dōng jī xī",
    "explanation": "声声张。指造成要攻打东边的声势，实际上却攻打西边。是使对方产生错觉以出奇制胜的一种战术。"
  },
  {
    "word": "声情并茂",
    "pinyin": "shēng qíng bìng mào",
    "explanation": "并都；茂草木丰盛的样子，引伸为美好。指演唱的音色、唱腔和表达的感情都很动人。"
  },
  {
    "word": "声势浩大",
    "pinyin": "shēng shì hào dà",
    "explanation": "声势声威和气势；浩广大。声威和气势非常壮大。"
  },
  {
    "word": "生机勃勃",
    "pinyin": "shēng jī bó bó",
    "explanation": "形容自然界充满生命力，或社会生活活跃。"
  },
  {
    "word": "生灵涂炭",
    "pinyin": "shēng líng tú tàn",
    "explanation": "生灵百姓；涂泥沼；炭炭火。人民陷在泥塘和火坑里。形容人民处于极端困苦的境地。"
  },
  {
    "word": "生死攸关",
    "pinyin": "shēng sǐ yōu guān",
    "explanation": "攸所。关系到生和死。指生死存亡的关键。"
  },
  {
    "word": "生死与共",
    "pinyin": "shēng sǐ yǔ gòng",
    "explanation": "同生共死，相依为命。形容情谊极深重。"
  },
  {
    "word": "声名狼藉",
    "pinyin": "shēng míng láng jí",
    "explanation": "声名名誉；狼藉杂乱不堪。名声败坏到了极点。"
  },
  {
    "word": "势不可挡",
    "pinyin": "shì bù kě dǎng",
    "explanation": "来势迅猛，不可抵挡。"
  },
  {
    "word": "势均力敌",
    "pinyin": "shì jūn lì dí",
    "explanation": "均平；敌相当。双方力量相等，不分高低。"
  },
  {
    "word": "事半功倍",
    "pinyin": "shì bàn gōng bèi",
    "explanation": "指做事得法，因而费力小，收效大。"
  },
  {
    "word": "事出有因",
    "pinyin": "shì chū yǒu yīn",
    "explanation": "事情的发生是有原因的。"
  },
  {
    "word": "事过境迁",
    "pinyin": "shì guò jìng qiān",
    "explanation": "境境况；迁改变。事情已经过去，情况也变了。"
  },
  {
    "word": "事与愿违",
    "pinyin": "shì yǔ yuàn wéi",
    "explanation": "事实与愿望相反。指原来打算做的事没能做到。"
  },
  {
    "word": "视若无睹",
    "pinyin": "shì ruò wú dǔ",
    "explanation": "睹看见。虽然看见了，却象没有看见一样。指对眼前事物莫不关心。"
  },
  {
    "word": "守株待兔",
    "pinyin": "shǒu zhū dài tù",
    "explanation": "株露出地面的树根。原比喻希图不经过努力而得到成功的侥幸心理。现也比喻死守狭隘经验，不知变通。"
  },
  {
    "word": "守口如瓶",
    "pinyin": "shǒu kǒu rú píng",
    "explanation": "守口紧闭着嘴不讲话。闭口不谈，象瓶口塞紧了一般。形容说话谨慎，严守秘密。"
  },
  {
    "word": "守望相助",
    "pinyin": "shǒu wàng xiāng zhù",
    "explanation": "守望防守了望。为了对付来犯的敌人或意外的灾祸，邻近各村落互相警戒，互相援助。"
  },
  {
    "word": "受宠若惊",
    "pinyin": "shòu chǒng ruò jīng",
    "explanation": "宠宠爱。因为得到宠爱或赏识而又高兴，又不安。"
  },
  {
    "word": "首屈一指",
    "pinyin": "shǒu qū yī zhǐ",
    "explanation": "首首先。扳指头计算，首先弯下大拇指，表示第一。指居第一位。引申为最好的。"
  },
  {
    "word": "书声琅琅",
    "pinyin": "shū shēng lǎng lǎng",
    "explanation": "形容读书声音响亮。"
  },
  {
    "word": "熟能生巧",
    "pinyin": "shú néng shēng qiǎo",
    "explanation": "熟练了，就能找到窍门。"
  },
  {
    "word": "数不胜数",
    "pinyin": "shǔ bù shèng shǔ",
    "explanation": "数计算。数都数不过来。形容数量极多，很难计算。"
  },
  {
    "word": "水落石出",
    "pinyin": "shuǐ luò shí chū",
    "explanation": "水落下去，水底的石头就露出来。比喻事情的真相完全显露出来。"
  },
  {
    "word": "水深火热",
    "pinyin": "shuǐ shēn huǒ rè",
    "explanation": "老百姓所受的灾难，象水那样越来越深，象火那样越来越热。比喻人民生活极端痛苦。"
  },
  {
    "word": "顺理成章",
    "pinyin": "shùn lǐ chéng zhāng",
    "explanation": "顺依顺；理条理；章章法。指写文章或做事情顺着条理就能做好。也比喻某种情况自然产生某种结果。"
  },
  {
    "word": "顺手牵羊",
    "pinyin": "shùn shǒu qiān yáng",
    "explanation": "顺手把人家的羊牵走。比喻趁势将敌手捉住或乘机利用别人。现比喻乘机拿走别人的东西。"
  },
  {
    "word": "说长道短",
    "pinyin": "shuō cháng dào duǎn",
    "explanation": "议论别人的好坏是非。"
  },
  {
    "word": "四分五裂",
    "pinyin": "sì fēn wǔ liè",
    "explanation": "形容不完整，不集中，不团结，不统一。"
  },
  {
    "word": "似懂非懂",
    "pinyin": "sì dǒng fēi dǒng",
    "explanation": "好象懂，又好象不懂。"
  },
  {
    "word": "似是而非",
    "pinyin": "sì shì ér fēi",
    "explanation": "似象；是对；非不对∶象是对的，实际上不对。"
  },
  {
    "word": "随波逐流",
    "pinyin": "suí bō zhú liú",
    "explanation": "逐追随。随着波浪起伏，跟着流水漂荡。比喻没有坚定的立场，缺乏判断是非的能力，只能随着别人走。"
  },
  {
    "word": "随心所欲",
    "pinyin": "suí xīn suǒ yù",
    "explanation": "随任凭；欲想要。随着自己的意思，想要干什么就干什么。"
  },
  {
    "word": "所向披靡",
    "pinyin": "suǒ xiàng pī mǐ",
    "explanation": "所向指力所到达的地方；披靡溃败。比喻力量所达到的地方，一切障碍全被扫除。"
  },
  {
    "word": "索然无味",
    "pinyin": "suǒ rán wú wèi",
    "explanation": "索然没有意味、没有兴趣的样子。形容事物枯燥无味（多指文章）。"
  },
  {
    "word": "提心吊胆",
    "pinyin": "tí xīn diào dǎn",
    "explanation": "形容十分担心或害怕。"
  },
  {
    "word": "体贴入微",
    "pinyin": "tǐ tiē rù wēi",
    "explanation": "体贴细心体谅别人的心情和处境，给予关心和照顾；入微达到细微的程度。形容对人照顾或关怀非常细心、周到。"
  },
  {
    "word": "天翻地覆",
    "pinyin": "tiān fān dì fù",
    "explanation": "覆翻过来。形容变化巨大。也形容闹得很凶。"
  },
  {
    "word": "天罗地网",
    "pinyin": "tiān luó dì wǎng",
    "explanation": "天罗张在空中捕鸟的网。天空地面，遍张罗网。指上下四方设置的包围圈。比喻对敌人、逃犯等的严密包围。"
  },
  {
    "word": "天涯海角",
    "pinyin": "tiān yá hǎi jiǎo",
    "explanation": "形容极远的地方，或相隔极远。"
  },
  {
    "word": "天真烂漫",
    "pinyin": "tiān zhēn làn màn",
    "explanation": "天真指心地单纯，没有做作和虚伪；烂漫坦率自然的样子。形容儿童思想单纯、活泼可爱，没有做作和虚伪。"
  },
  {
    "word": "听天由命",
    "pinyin": "tīng tiān yóu mìng",
    "explanation": "由听从，随顺。听任事态自然发展变化，不做主观努力。也比喻碰机会，该怎么样就怎么样。"
  },
  {
    "word": "同仇敌忾",
    "pinyin": "tóng chóu dí kài",
    "explanation": "同仇共同对敌；敌对抗，抵拒；忾愤怒。指全体一致痛恨敌人。"
  },
  {
    "word": "同甘共苦",
    "pinyin": "tóng gān gòng kǔ",
    "explanation": "甘甜。共同享受幸福，共同担当艰苦。"
  },
  {
    "word": "同流合污",
    "pinyin": "tóng liú hé wū",
    "explanation": "流流俗；污肮脏。指跟坏人一起干坏事。"
  },
  {
    "word": "同舟共济",
    "pinyin": "tóng zhōu gòng jì",
    "explanation": "舟船；济渡，过洒。坐一条船，共同渡河。比喻团结互助，同心协力，战胜困难。也比喻利害相同。"
  },
  {
    "word": "头头是道",
    "pinyin": "tóu tóu shì dào",
    "explanation": "本为佛家语，指道无所不在◇多形容说话做事很有条理。"
  },
  {
    "word": "突飞猛进",
    "pinyin": "tū fēi měng jìn",
    "explanation": "突、猛形容急速。形容进步和发展特别迅速。"
  },
  {
    "word": "脱颖而出",
    "pinyin": "tuō yǐng ér chū",
    "explanation": "颖尖子。锥尖透过布囊显露出来。比喻本领全部显露出来。"
  },
  {
    "word": "唾手可得",
    "pinyin": "tuò shǒu kě dé",
    "explanation": "唾手往手上吐唾沫。动手就可以取得。比喻极容易得到。"
  },
  {
    "word": "挖空心思",
    "pinyin": "wā kōng xīn sī",
    "explanation": "比喻想尽一切办法。"
  },
  {
    "word": "万众一心",
    "pinyin": "wàn zhòng yī xīn",
    "explanation": "千万人一条心。形容团结一致。"
  },
  {
    "word": "万紫千红",
    "pinyin": "wàn zǐ qiān hóng",
    "explanation": "形容百花齐放，色彩艳丽。也比喻事物丰富多彩。"
  },
  {
    "word": "亡羊补牢",
    "pinyin": "wáng yáng bǔ láo",
    "explanation": "亡逃亡，丢失；牢关牲口的圈。羊逃跑了再去修补羊圈，还不算晚。比喻出了问题以后想办法补救，可以防止继续受损失。"
  },
  {
    "word": "妄自菲薄",
    "pinyin": "wàng zì fěi bó",
    "explanation": "妄胡乱的；菲薄小看，轻视。过分看轻自己。形容自卑。"
  },
  {
    "word": "微不足道",
    "pinyin": "wēi bù zú dào",
    "explanation": "微细，小；足值得；道谈起。微小得很，不值得一提。指意义、价值等小得不值得一提。"
  },
  {
    "word": "闻风而动",
    "pinyin": "wén fēng ér dòng",
    "explanation": "风风声，消息。一听到风声，就立刻起来响应。"
  },
  {
    "word": "闻名遐迩",
    "pinyin": "wén míng xiá ěr",
    "explanation": "遐远；迩近。形容名声很大，远近都知道。"
  },
  {
    "word": "稳操胜券",
    "pinyin": "wén cāo shèng quàn",
    "explanation": "稳有把握；操掌握；胜券能够制胜的计谋。指有把握取得胜利。"
  },
  {
    "word": "无边无际",
    "pinyin": "wú biān wú jì",
    "explanation": "际边缘处。形容范围极为广阔。"
  },
  {
    "word": "无动于衷",
    "pinyin": "wú dòng yú zhōng",
    "explanation": "衷内心。心里一点儿也没有触动。指对应该关心、注意的事情毫不关心，置之不理。"
  },
  {
    "word": "无关紧要",
    "pinyin": "wú guān jǐn yào",
    "explanation": "紧要急切的，重要的。不重要，不会影响大局。"
  },
  {
    "word": "无可奈何",
    "pinyin": "wú kě nài hé",
    "explanation": "奈何如何，怎么办。指感到没有办法，只有这样了。"
  },
  {
    "word": "无理取闹",
    "pinyin": "wú lǐ qǔ nào",
    "explanation": "毫无理由地跟人吵闹。指故意捣乱。"
  },
  {
    "word": "无微不至",
    "pinyin": "wú wēi bù zhì",
    "explanation": "微微细；至到。没有一处细微的地方不照顾到。形容关怀、照顾得非常细心周到。"
  },
  {
    "word": "无懈可击",
    "pinyin": "wú xiè kě jī",
    "explanation": "懈松懈，引伸为漏洞、破绽。没有一点弱点可以让人攻击。形容十分严密，找不到一点漏洞。"
  },
  {
    "word": "无与伦比",
    "pinyin": "wú yǔ lún bǐ",
    "explanation": "伦比类比，匹敌。指事物非常完美，没有能跟它相比的。"
  },
  {
    "word": "无中生有",
    "pinyin": "wú zhōng shēng yǒu",
    "explanation": "道家认为，天下万物生于有，有生于无。把没有的说成有。比喻毫无事实，凭空捏造。"
  },
  {
    "word": "五光十色",
    "pinyin": "wǔ guāng shí sè",
    "explanation": "形容色彩鲜艳，花样繁多。"
  },
  {
    "word": "五花八门",
    "pinyin": "wǔ huā bā mén",
    "explanation": "原指五行阵和八门阵。这是古代两种战术变化很多的阵势。比喻变化多端或花样繁多。"
  },
  {
    "word": "五体投地",
    "pinyin": "wǔ tǐ tóu dì",
    "explanation": "两手、两膝和头一起着地。是佛教一种最恭敬的行礼仪式。比喻佩服到了极点。"
  },
  {
    "word": "物尽其用",
    "pinyin": "wù jìn qí yòng",
    "explanation": "各种东西凡有可用之处，都要尽量利用。指充分利用资源，一点不浪费。"
  },
  {
    "word": "物是人非",
    "pinyin": "wù shì rén fēi",
    "explanation": "东西还是原来的东西，可是人已不是原来的人了。多用于表达事过境迁。因而怀念故人。"
  },
  {
    "word": "息息相关",
    "pinyin": "xī xī xiāng guān",
    "explanation": "息呼吸时进出的气◆吸也相互关联。形容彼此的关系非常密切。"
  },
  {
    "word": "喜出望外",
    "pinyin": "xǐ chū wàng wài",
    "explanation": "望希望，意料。由于没有想到的好事而非常高兴。"
  },
  {
    "word": "喜闻乐见",
    "pinyin": "xǐ wén lè jiàn",
    "explanation": "喜欢听，乐意看。指很受欢迎。"
  },
  {
    "word": "细水长流",
    "pinyin": "xì shuǐ cháng liú",
    "explanation": "比喻节约使用财物，使经常不缺用。也比喻一点一滴不间断地做某件事。"
  },
  {
    "word": "下落不明",
    "pinyin": "xià luò bù míng",
    "explanation": "下落着落，去处。指不知道要寻找的人或物在什么地方。"
  },
  {
    "word": "先发制人",
    "pinyin": "xiān fā zhì rén",
    "explanation": "发开始行动；制控制，制服。原指丢动手的牌主动地位，可以控制对方◇也泛指争取主动，先动手来制服对方。"
  },
  {
    "word": "先见之明",
    "pinyin": "xiān jiàn zhī míng",
    "explanation": "明·指眼力。事先看清问题的能力。指对事物发展的预见性。"
  },
  {
    "word": "相得益彰",
    "pinyin": "xiāng dé yì zhāng",
    "explanation": "相行互相配合、映衬；益更加；彰显著。指两个人或两件事物互相配合，双方的能力和作用更能显示出来。"
  },
  {
    "word": "相辅相成",
    "pinyin": "xiāng fǔ xiāng chéng",
    "explanation": "辅辅助。指两件事物互相配合，互相辅助，缺一不可。"
  },
  {
    "word": "相提并论",
    "pinyin": "xiāng tí bìng lùn",
    "explanation": "相提相对照；并齐。把不同的人或不同的事放在一起谈论或看待。"
  },
  {
    "word": "想方设法",
    "pinyin": "xiǎng fāng shè fǎ",
    "explanation": "想种种办法。"
  },
  {
    "word": "销声匿迹",
    "pinyin": "xiāo shēng nì jì",
    "explanation": "销通消”，消失；匿隐藏；迹踪迹。指隐藏起来，不公开露面。"
  },
  {
    "word": "小心谨慎",
    "pinyin": "xiǎo xīn jǐn shèn",
    "explanation": "形容言行慎重，不敢疏忽。"
  },
  {
    "word": "笑逐颜开",
    "pinyin": "xiào zhú yán kāi",
    "explanation": "逐追随；颜脸面，面容；开舒展开来。笑得使面容舒展开来。形容满脸笑容，十分高兴的样子。"
  },
  {
    "word": "心安理得",
    "pinyin": "xīn ān lǐ dé",
    "explanation": "得适合。自以为做的事情合乎道理，心里很坦然。"
  },
  {
    "word": "心不在焉",
    "pinyin": "xīn bù zài yān",
    "explanation": "心思不在这里。指思想不集中。"
  },
  {
    "word": "心驰神往",
    "pinyin": "xīn chí shén wǎng",
    "explanation": "驰奔驰。心神奔向所向往的事物。形容一心向往。"
  },
  {
    "word": "心甘情愿",
    "pinyin": "xīn gān qíng yuàn",
    "explanation": "心里完全愿意，没有一点勉强。多指自愿做出某种牺牲。"
  },
  {
    "word": "心旷神怡",
    "pinyin": "xīn kuàng shén yí",
    "explanation": "旷开阔；怡愉快。心境开阔，精神愉快。"
  },
  {
    "word": "心力交瘁",
    "pinyin": "xīn lì jiāo cuì",
    "explanation": "交一齐，同时；瘁疲劳。精神和体力都极度劳累。"
  },
  {
    "word": "心直口快",
    "pinyin": "xīn zhí kǒu kuài",
    "explanation": "性情直爽，有话就说。"
  },
  {
    "word": "心中有数",
    "pinyin": "xīn zhōng yǒu shù",
    "explanation": "对情况和问题有基本的了解，处理事情有一定把握。"
  },
  {
    "word": "信口开河",
    "pinyin": "xìn kǒu kāi hé",
    "explanation": "比喻随口乱说一气。"
  },
  {
    "word": "兴致勃勃",
    "pinyin": "xìng zhì bó bó",
    "explanation": "兴致兴趣；勃勃旺盛的样子。形容兴头很足。"
  },
  {
    "word": "胸有成竹",
    "pinyin": "xiōng yǒu chéng zhú",
    "explanation": "原指画竹子要在心里有一幅竹子的形象◇比喻在做事之前已经拿定主意。"
  },
  {
    "word": "栩栩如生",
    "pinyin": "xǔ xǔ rú shēng",
    "explanation": "栩栩活泼生动的样子。指艺术形象非常逼真，如同活的一样。"
  },
  {
    "word": "悬崖勒马",
    "pinyin": "xuán yá lè mǎ",
    "explanation": "悬崖高而陡的山崖；勒马收住缰绳，使马停步。在高高的山崖边上勒住马。比喻到了危险的边缘及时清醒回头。"
  },
  {
    "word": "雪上加霜",
    "pinyin": "xuě shàng jiā shuāng",
    "explanation": "比喻接连遭受灾难，损害愈加严重。"
  },
  {
    "word": "寻根究底",
    "pinyin": "xún gēn jiū dǐ",
    "explanation": "追求根底。一般指追问一件事的原由。"
  },
  {
    "word": "循序渐进",
    "pinyin": "xún xù jiàn jìn",
    "explanation": "指学习工作等按照一定的步骤逐渐深入或提高。"
  },
  {
    "word": "言不由衷",
    "pinyin": "yán bù yóu zhōng",
    "explanation": "由从；衷内心。话不是打心眼里说出来的，即说的不是真心话。指心口不一致。"
  },
  {
    "word": "言传身教",
    "pinyin": "yán chuán shēn jiào",
    "explanation": "言传用言语讲解、传授；身教以行动示范。既用言语来教导，又用行动来示范。指行动起模范作用。"
  },
  {
    "word": "言而有信",
    "pinyin": "yán ér yǒu xìn",
    "explanation": "说话靠得住，有信用。"
  },
  {
    "word": "言过其实",
    "pinyin": "yán guò qí shí",
    "explanation": "实实际。原指言语浮夸，超过实际才能◇也指话说得过分，超过了实际情况。"
  },
  {
    "word": "言简意赅",
    "pinyin": "yán jiǎn yì gāi",
    "explanation": "赅完备。话不多，但意思都有了。形容说话写文章简明扼要。"
  },
  {
    "word": "言行一致",
    "pinyin": "yán xíng yī zhì",
    "explanation": "说的和做的完全一个样。"
  },
  {
    "word": "掩耳盗铃",
    "pinyin": "yǎn ěr dào líng",
    "explanation": "掩遮蔽，遮盖；盗偷。偷铃铛怕别人听见而捂住自己的耳朵。比喻自己欺骗自己，明明掩盖不住的事情偏要想法子掩盖。"
  },
  {
    "word": "眼花缭乱",
    "pinyin": "yǎn huā liáo luàn",
    "explanation": "缭乱纷乱。看着复杂纷繁的东西而感到迷乱。也比喻事物复杂，无法辨清。"
  },
  {
    "word": "扬眉吐气",
    "pinyin": "yáng méi tǔ qì",
    "explanation": "扬起眉头，吐出怨气。形容摆脱了长期受压状态后高兴痛快的样子。"
  },
  {
    "word": "一败涂地",
    "pinyin": "yī bài tú dì",
    "explanation": "形容失败到了不可收拾的地步。"
  },
  {
    "word": "一笔勾销",
    "pinyin": "yī bǐ gōu xiāo",
    "explanation": "把账一笔抹掉。比喻把一切全部取消。"
  },
  {
    "word": "一成不变",
    "pinyin": "yī chéng bù biàn",
    "explanation": "成制定，形成。一经形成，不再改变。"
  },
  {
    "word": "一蹴而就",
    "pinyin": "yī cù ér jiù",
    "explanation": "蹴踏；就成功。踏一步就成功。比喻事情轻而易举，一下子就成功。"
  },
  {
    "word": "一刀两断",
    "pinyin": "yī dāo liǎng duàn",
    "explanation": "一刀斩为两段。比喻坚决断绝关系。"
  },
  {
    "word": "一干二净",
    "pinyin": "yī gān èr jìng",
    "explanation": "形容十分彻底，一点儿也不剩。"
  },
  {
    "word": "一呼百应",
    "pinyin": "yī hū bǎi yìng",
    "explanation": "一个人呼喊，马上有很多人响应。"
  },
  {
    "word": "一技之长",
    "pinyin": "yī jì zhī cháng",
    "explanation": "技技能，本领；长擅长、长处。指有某种技能或特长。"
  },
  {
    "word": "一见钟情",
    "pinyin": "yī jiàn zhōng qíng",
    "explanation": "钟集中；钟情爱情专注。旧指男女之间一见面就产生爱情。也指对事物一见就产生了感情。"
  },
  {
    "word": "一箭双雕",
    "pinyin": "yī jiàn shuāng diāo",
    "explanation": "原指射箭技术高超，一箭射中两只雕◇比喻做一件事达到两个目的。"
  },
  {
    "word": "一举成名",
    "pinyin": "yī jǔ chéng míng",
    "explanation": "原指一旦中了科举就扬名天下◇指一下子就出了名。"
  },
  {
    "word": "一举一动",
    "pinyin": "yī jǔ yī dòng",
    "explanation": "指人的每一个动作。"
  },
  {
    "word": "一蹶不振",
    "pinyin": "yī jué bù zhèn",
    "explanation": "蹶栽跟头；振振作。一跌倒就再也爬不起来。比喻遭受一次挫折以后就再也振作不起来。"
  },
  {
    "word": "一览无余",
    "pinyin": "yī lǎi wú yú",
    "explanation": "览看；余剩余。一眼看去，所有的景物全看见了。形容建筑物的结构没有曲折变化，或诗文内容平淡，没有回味。"
  },
  {
    "word": "一落千丈",
    "pinyin": "yī luò qiān zhàng",
    "explanation": "原指琴声陡然降落◇用来形容声誉、地位或经济状况急剧下降。"
  },
  {
    "word": "一鸣惊人",
    "pinyin": "yī míng jīng rén",
    "explanation": "鸣鸟叫。一叫就使人震惊。比喻平时没有突出的表现，一下子做出惊人的成绩。"
  },
  {
    "word": "一贫如洗",
    "pinyin": "yī pín rú xǐ",
    "explanation": "穷得象用水洗过似的，什么都没有。形容十分贫穷。"
  },
  {
    "word": "一气呵成",
    "pinyin": "yī qì hē chéng",
    "explanation": "一口气做成。形容文章结构紧凑，文气连贯。也比喻做一件事安排紧凑，迅速不间断地完成。"
  },
  {
    "word": "一清二楚",
    "pinyin": "yī qīng èr chǔ",
    "explanation": "十分清楚、明白。"
  },
  {
    "word": "一丘之貉",
    "pinyin": "yī qiū zhī hè",
    "explanation": "丘土山；貉一种形似狐狸的野兽。一个土山里的貉。比喻彼此同是丑类，没有什么差别。"
  },
  {
    "word": "一视同仁",
    "pinyin": "yī shì tóng rén",
    "explanation": "原指圣人对百姓一样看待，同施仁爱◇多表示对人同样看待，不分厚薄。"
  },
  {
    "word": "一塌糊涂",
    "pinyin": "yī tā hú tú",
    "explanation": "形容混乱或败坏到了不可收拾的程度。"
  },
  {
    "word": "一无是处",
    "pinyin": "yī wú shì chù",
    "explanation": "是对，正确。没有一点儿对的或好的地方。"
  },
  {
    "word": "一无所获",
    "pinyin": "yī wú suǒ huò",
    "explanation": "一无全无。什么东西都没有获得。"
  },
  {
    "word": "一无所有",
    "pinyin": "yī wú suǒ yǒu",
    "explanation": "什么也没有。指钱财，也指成绩、知识。"
  },
  {
    "word": "一无所知",
    "pinyin": "yī wú suǒ zhī",
    "explanation": "什么也不知道。"
  },
  {
    "word": "一相情愿",
    "pinyin": "yī xiāng qíng yuàn",
    "explanation": "一相也作一厢”，一方面。指只是单方面的愿望，没有考虑对方是否同意，或客观条件是否具备。"
  },
  {
    "word": "一泻千里",
    "pinyin": "yī xiè qiān lǐ",
    "explanation": "泻水往下直注。形容江河奔流直下，流得又快又远。也比喻文笔或乐曲气势奔放。也形容价格猛跌不止。"
  },
  {
    "word": "一言难尽",
    "pinyin": "yī yán nán jìn",
    "explanation": "形容事情曲折复杂，不是一句话能说清楚的（用在不好的事）。"
  },
  {
    "word": "一针见血",
    "pinyin": "yī zhēn jiàn xiě",
    "explanation": "比喻说话直截了当，切中要害。"
  },
  {
    "word": "一知半解",
    "pinyin": "yī zhī bàn jiě",
    "explanation": "知道得不全面，理解得也不透彻。"
  },
  {
    "word": "按兵不动",
    "pinyin": "àn bīng bù dòng",
    "explanation": "按止住。使军队暂不行动。现也比喻暂不开展工作。"
  },
  {
    "word": "暗渡陈仓",
    "pinyin": "àn dù chén cāng",
    "explanation": "渡越过；陈仓古县名，在今陕西省宝鸡市东。比喻用造假象的手段来达到某种目的。也隐喻男女私通。"
  },
  {
    "word": "暗箭伤人",
    "pinyin": "àn jiàn shāng rén",
    "explanation": "放冷箭伤害人。比喻暗地里用某种手段伤害人。"
  },
  {
    "word": "暗无天日",
    "pinyin": "àn wú tiān rì",
    "explanation": "昏暗得看不到天上的日光。形容在反动势力统治下社会的黑暗。"
  },
  {
    "word": "昂首阔步",
    "pinyin": "áng shǒu kuò bù",
    "explanation": "昂仰，高抬。抬起头迈开大步向前。形容精神抖擞，意气风发。"
  },
  {
    "word": "八面威风",
    "pinyin": "bā miàn wēi fēng",
    "explanation": "威风令人敬畏的气势。各个方面都很威风。形容神气足，声势盛。"
  },
  {
    "word": "八面受敌",
    "pinyin": "bā miàn shòu dí",
    "explanation": "①谓功力深厚，能应付各种情况。②砚名。"
  },
  {
    "word": "八仙过海",
    "pinyin": "bā xiān guò hǎi",
    "explanation": "相传八仙过海时不用舟船，各有一套法术。民间因有八仙过海，各显神通”的谚语◇以比喻各自拿出本领或办法，互相竞赛。"
  },
  {
    "word": "白日做梦",
    "pinyin": "bái rì zuò mèng",
    "explanation": "大白天做梦。比喻根本不能实现的梦想。"
  },
  {
    "word": "白手起家",
    "pinyin": "bái shǒu qǐ jiā",
    "explanation": "白手空手；起家创建家业。形容在没有基础和条件很差的情况下自力更生，艰苦创业。"
  },
  {
    "word": "百年大计",
    "pinyin": "bǎi nián dà jì",
    "explanation": "大计长远的重要的计划。指关系到长远利益的计划或措施。"
  },
  {
    "word": "百思不解",
    "pinyin": "bǎi sī bù jiě",
    "explanation": "百多次；解理解。百般思索也无法理解。"
  },
  {
    "word": "百依百从",
    "pinyin": "bǎi yī bǎi cóng",
    "explanation": "百比喻很多；依顺从；从跟从。什么都依从。形容一味顺从。"
  },
  {
    "word": "百战百胜",
    "pinyin": "bǎi zhàn bǎi shèng",
    "explanation": "每战必胜。形容所向无敌。"
  },
  {
    "word": "半途而废",
    "pinyin": "bàn tú ér fèi",
    "explanation": "废停止。指做事不能坚持到底，中途停顿，有始无终。"
  },
  {
    "word": "半斤八两",
    "pinyin": "bàn jīn bā liǎng",
    "explanation": "八两即半斤。一个半斤，一个八两。比喻彼此一样，不相上下。"
  },
  {
    "word": "半推半就",
    "pinyin": "bàn tuī bàn jiù",
    "explanation": "推抵拒，推托；就靠拢，迎上去。一面推辞，一面靠拢上去。形容装腔作势假意推辞的样子。"
  },
  {
    "word": "包藏祸心",
    "pinyin": "bāo cáng huò xīn",
    "explanation": "包藏隐藏，包含；祸心害人之心。心里怀着害人的恶意。"
  },
  {
    "word": "饱经风霜",
    "pinyin": "bǎo jīng fēng shuāng",
    "explanation": "饱充分；经经历；风霜比喻艰难困苦。形容经历过长期的艰难困苦的生活和斗争。"
  },
  {
    "word": "抱薪救火",
    "pinyin": "bào xīn jiù huǒ",
    "explanation": "薪柴草。抱着柴草去救火。比喻用错误的方法去消除灾祸，结果使灾祸反而扩大。"
  },
  {
    "word": "背水一战",
    "pinyin": "bèi shuǐ yī zhàn",
    "explanation": "背水背向水，表示没有退路。比喻与敌人决一死战。"
  },
  {
    "word": "背信弃义",
    "pinyin": "bèi xìn qì yì",
    "explanation": "背违背；信信用；弃扔掉；义道义。违背诺言，不讲道义。"
  },
  {
    "word": "本性难移",
    "pinyin": "běn xìng nán yí",
    "explanation": "移改变。本质难于改变。"
  },
  {
    "word": "本来面目",
    "pinyin": "běn lái miàn mù",
    "explanation": "原为佛家语，指人的本性◇多比喻事物原来的模样。"
  },
  {
    "word": "比翼双飞",
    "pinyin": "bǐ yì shuāng fēi",
    "explanation": "比翼翅膀挨着翅膀。双飞成双的并飞。比喻夫妻情投意合，在事业上并肩前进。"
  },
  {
    "word": "必争之地",
    "pinyin": "bì zhēng zhī dì",
    "explanation": "敌对双方非争夺不可的战略要地。"
  },
  {
    "word": "变本加厉",
    "pinyin": "biàn běn jiā lì",
    "explanation": "厉猛烈。指比原来更加发展。现指情况变得比本来更加严重。"
  },
  {
    "word": "变化莫测",
    "pinyin": "biàn huà mò cè",
    "explanation": "测估测。变化很多，不能预料。"
  },
  {
    "word": "别开生面",
    "pinyin": "bié kāi shēng miàn",
    "explanation": "生面新的面目。原意是凌烟阁里的功臣画像本已褪色，经曹将军重画之后才显得有生气。比喻另外创出一种新的形式或局面。"
  },
  {
    "word": "别有用心",
    "pinyin": "bié yǒu yòng xīn",
    "explanation": "用心居心，打算。心中另有算计。指言论或行动另有不可告人的企图。"
  },
  {
    "word": "兵不厌诈",
    "pinyin": "bīng bù yàn zhà",
    "explanation": "厌嫌恶；诈欺骗。作战时尽可能地用假象迷惑敌人以取得胜利。"
  },
  {
    "word": "兵贵神速",
    "pinyin": "bīng guì shén sù",
    "explanation": "神速特别迅速。用兵贵在行动特别迅速。"
  },
  {
    "word": "兵荒马乱",
    "pinyin": "bīng huāng mǎ luàn",
    "explanation": "荒、乱指社会秩序不安定。形容战争期间社会混乱不安的景象。"
  },
  {
    "word": "兵临城下",
    "pinyin": "bīng lín chéng xià",
    "explanation": "敌军已来到自己的城墙下面。比喻情势十分危急。"
  },
  {
    "word": "不欢而散",
    "pinyin": "bù huān ér sàn",
    "explanation": "散离开，分手≤不愉快地分手。"
  },
  {
    "word": "不见经传",
    "pinyin": "bù jiàn jīng zhuàn",
    "explanation": "经传指被古人尊崇为典范的著作。经传上没有记载◇常指人没有名声或论述没有根据。"
  },
  {
    "word": "不拘一格",
    "pinyin": "bù jū yī gé",
    "explanation": "拘限制；格规格，方式。不局限于一种规格或一个格局。"
  },
  {
    "word": "不堪入目",
    "pinyin": "bù kān rù mù",
    "explanation": "指形象丑恶，使人看不下去。"
  },
  {
    "word": "不堪一击",
    "pinyin": "bù kān yī jī",
    "explanation": "不堪经不起。形容力量薄弱，经不起一击。也形容论点不严密，经不起反驳。"
  },
  {
    "word": "不劳而成",
    "pinyin": "bù láo ér chéng",
    "explanation": "不须劳苦就能有成就。"
  },
  {
    "word": "不谋而合",
    "pinyin": "bù móu ér hé",
    "explanation": "谋商量；合相符。事先没有商量过，意见或行动却完全一致。"
  },
  {
    "word": "不求甚解",
    "pinyin": "bù qiú shèn jiě",
    "explanation": "甚很，极。只求知道个大概，不求彻底了解。常指学习或研究不认真、不深入。"
  },
  {
    "word": "不容置疑",
    "pinyin": "bù róng zhì yí",
    "explanation": "不允许有什么怀疑。表示论证严密，无可怀疑。"
  },
  {
    "word": "不识时务",
    "pinyin": "bù shí shí wù",
    "explanation": "时务当前的形势和潮流。指不认识当前重要的事态和时代的潮流。现也指待人接物不知趣。"
  },
  {
    "word": "不相为谋",
    "pinyin": "bù xiāng wéi móu",
    "explanation": "谋商量。相互之间没法商量。指彼此观点不同，不宜共同谋划事情。"
  },
  {
    "word": "不以为然",
    "pinyin": "bù yǐ wéi rán",
    "explanation": "然是，对。不认为是对的。表示不同意或否定。"
  },
  {
    "word": "不由分说",
    "pinyin": "bù yóu fēn shuō",
    "explanation": "由听从，顺便；分说辩白，解说。不容人分辩解释。"
  },
  {
    "word": "不约而同",
    "pinyin": "bù yuē ér tóng",
    "explanation": "约相约。事先没有约定而相互一致。"
  },
  {
    "word": "不择手段",
    "pinyin": "bù zé shǒu duàn",
    "explanation": "择选择。指为了达到目的，什么手段都使得出来。"
  },
  {
    "word": "不折不扣",
    "pinyin": "bù zhé bù kòu",
    "explanation": "折、扣出售商品时，按定价减去的成数。没有折扣，表示完全、十足的意思。"
  },
  {
    "word": "不知轻重",
    "pinyin": "bù zhī qīng zhòng",
    "explanation": "不懂得事情要紧不要紧。"
  },
  {
    "word": "不知去向",
    "pinyin": "bù zhī qù xiàng",
    "explanation": "向方向。不知道哪里去了。"
  },
  {
    "word": "不知所终",
    "pinyin": "bù zhī suǒ zhōng",
    "explanation": "终最后，结局。不知道结局或下落。"
  },
  {
    "word": "步履维艰",
    "pinyin": "bù lǚ wéi jiān",
    "explanation": "指行走困难行动不方便。"
  },
  {
    "word": "才疏学浅",
    "pinyin": "cái shū xué qiǎn",
    "explanation": "疏浅薄。才学不高，学识不深（多用作自谦的话）。"
  },
  {
    "word": "参差不齐",
    "pinyin": "cēn cī bù qí",
    "explanation": "参差长短、高低不齐。形容水平不一或很不整齐。"
  },
  {
    "word": "藏龙卧虎",
    "pinyin": "cáng lóng wò hǔ",
    "explanation": "指隐藏着未被发现的人才，也指隐藏不露的人才。"
  },
  {
    "word": "草木皆兵",
    "pinyin": "cǎo mù jiē bīng",
    "explanation": "把山上的草木都当做敌兵。形容人在惊慌时疑神疑鬼。"
  },
  {
    "word": "层峦叠嶂",
    "pinyin": "céng luán dié zhàng",
    "explanation": "层峦山连着山；迭障许多高险的象屏障一样的山。形容山峰多而险峻。"
  },
  {
    "word": "长话短说",
    "pinyin": "cháng huà duǎn shuō",
    "explanation": "要说的话很多，一时不能说清，只用扼要的几句话表明主要意思。"
  },
  {
    "word": "长驱直入",
    "pinyin": "cháng qū zhí rù",
    "explanation": "长驱不停顿地策马快跑；直入一直往前。指长距离不停顿的快速行进。形容进军迅猛，不可阻挡。"
  },
  {
    "word": "长篇大论",
    "pinyin": "cháng piān dà lùn",
    "explanation": "滔滔不绝的言论。多指内容烦琐、词句重复的长篇发言或文章。"
  },
  {
    "word": "畅所欲言",
    "pinyin": "chàng suǒ yù yán",
    "explanation": "畅尽情，痛快。畅快地把要说的话都说出来。"
  },
  {
    "word": "车水马龙",
    "pinyin": "chē shuǐ mǎ lóng",
    "explanation": "车象流水，马象游龙。形容来往车马很多，连续不断的热闹情景。"
  },
  {
    "word": "沉鱼落雁",
    "pinyin": "chén yú luò yàn",
    "explanation": "鱼见之沉入水底，雁见之降落沙洲。形容女子容貌美丽。"
  },
  {
    "word": "成群结队",
    "pinyin": "chéng qún jié duì",
    "explanation": "成成为，变成。一群群人集合在一起。"
  },
  {
    "word": "乘风破浪",
    "pinyin": "chéng fēng pò làng",
    "explanation": "船只乘着风势破浪前进。比喻排除困难，奋勇前进。"
  },
  {
    "word": "乘人之危",
    "pinyin": "chéng rén zhī wēi",
    "explanation": "乘人家危难的时候去威胁损害。"
  },
  {
    "word": "持之以恒",
    "pinyin": "chí zhī yǐ héng",
    "explanation": "持坚持；恒恒心。长久坚持下去。"
  },
  {
    "word": "赤手空拳",
    "pinyin": "chì shǒu kōng quán",
    "explanation": "赤手空手。两手空空。比喻没有任何依靠。"
  },
  {
    "word": "冲锋陷阵",
    "pinyin": "chōng fēng xiàn zhèn",
    "explanation": "陷攻破，深入。不顾一切，攻入敌人阵地。形容作战勇猛。"
  },
  {
    "word": "宠辱不惊",
    "pinyin": "chǒng rǔ bù jīng",
    "explanation": "宠宠爱。受宠受辱都不在乎。指不因个人得失而动心。"
  },
  {
    "word": "出尔反尔",
    "pinyin": "chū ěr fǎn ěr",
    "explanation": "尔你；反通返”，回。原意是你怎样做，就会得到怎样的后果。现指人的言行反复无常，前后自相矛盾。"
  },
  {
    "word": "出乎意料",
    "pinyin": "chū hū yì liào",
    "explanation": "指出人意料。"
  },
  {
    "word": "出类拔萃",
    "pinyin": "chū lèi bá cuì",
    "explanation": "拔超出；类同类；萃原为草丛生的样子，引伸为聚集。超出同类之上。多指人的品德才能。"
  },
  {
    "word": "出谋划策",
    "pinyin": "chū móu huà cè",
    "explanation": "谋计谋；划筹划。制定计谋策略。指为人出主意。"
  },
  {
    "word": "出其不意",
    "pinyin": "chū qí bù yì",
    "explanation": "其代词，对方；不意没有料到。趁对方没有意料到就采取行动。"
  },
  {
    "word": "出人头地",
    "pinyin": "chū rén tóu dì",
    "explanation": "指高人一等。形容德才超众或成就突出。"
  },
  {
    "word": "出神入化",
    "pinyin": "chū shén rù huà",
    "explanation": "神、化指神妙的境域。极其高超的境界。形容文学艺术达到极高的成就。"
  },
  {
    "word": "出言不逊",
    "pinyin": "chū yán bù xùn",
    "explanation": "逊谦让，有礼貌。说话粗暴无礼。"
  },
  {
    "word": "初出茅庐",
    "pinyin": "chū chū máo lú",
    "explanation": "茅庐草房。原比喻新露头脚。现比喻刚离开家庭或学校出来工作。缺乏经验。"
  },
  {
    "word": "触目惊心",
    "pinyin": "chù mù jīng xīn",
    "explanation": "看见某种严重情况，心里感到震惊。"
  },
  {
    "word": "川流不息",
    "pinyin": "chuān liú bù xī",
    "explanation": "川河流。形容行人、车马等象水流一样连续不断。"
  },
  {
    "word": "唇亡齿寒",
    "pinyin": "chún wáng chǐ hán",
    "explanation": "嘴唇没有了，牙齿就会感到寒冷。比喻利害密要相关。"
  },
  {
    "word": "从容不迫",
    "pinyin": "cóng róng bù pò",
    "explanation": "从容不慌不忙，很镇静；不迫不急促。不慌不忙，沉着镇定。"
  },
  {
    "word": "从天而降",
    "pinyin": "cóng tiān ér jiàng",
    "explanation": "降下落。比喻出于意外，突然出现。"
  },
  {
    "word": "粗枝大叶",
    "pinyin": "cū zhī dà yè",
    "explanation": "绘画，画树木粗枝大叶，不用工笔。比喻工作粗糙，不认真细致。"
  },
  {
    "word": "促膝谈心",
    "pinyin": "cù xī tán xīn",
    "explanation": "促靠近；促膝膝碰膝，坐得很近。形容亲密地谈心里话。"
  },
  {
    "word": "措手不及",
    "pinyin": "cuò shǒu bù jí",
    "explanation": "措手着手处理。来不及动手应付。指事出意外，一时无法对付。"
  },
  {
    "word": "大刀阔斧",
    "pinyin": "dà dāo kuò fǔ",
    "explanation": "原指使用阔大的刀斧砍杀敌人◇比喻办事果断而有魄力。"
  },
  {
    "word": "大名鼎鼎",
    "pinyin": "dà míng dǐng dǐng",
    "explanation": "鼎鼎盛大的样子。形容名气很大。"
  },
  {
    "word": "大器晚成",
    "pinyin": "dà qì wǎn chéng",
    "explanation": "大器比喻大才。指能担当重任的人物要经过长期的锻炼，所以成就较晚。也用做对长期不得志的人的安慰话。"
  },
  {
    "word": "大势所趋",
    "pinyin": "dà shì suǒ qū",
    "explanation": "大势指整个局势。整个局势发展的趋向。"
  },
  {
    "word": "大言不惭",
    "pinyin": "dà yán bù cán",
    "explanation": "说大话，不感到难为情。"
  },
  {
    "word": "大摇大摆",
    "pinyin": "dà yáo dà bǎi",
    "explanation": "走路时身子摇亿摆。形容自以为了不起的傲慢神态。"
  },
  {
    "word": "呆若木鸡",
    "pinyin": "dāi ruò mù jī",
    "explanation": "呆傻，发愣的样子。呆得象木头鸡一样。形容因恐惧或惊异而发愣的样子。"
  },
  {
    "word": "胆大包天",
    "pinyin": "dǎn dà bāo tiān",
    "explanation": "包包容。形容胆子极大。"
  },
  {
    "word": "胆战心惊",
    "pinyin": "dǎn zhàn xīn jīng",
    "explanation": "战通颤”，发抖。形容十分害怕。"
  },
  {
    "word": "当机立断",
    "pinyin": "dāng jī lì duàn",
    "explanation": "当机抓住时机。在紧要时刻立即做出决断。"
  },
  {
    "word": "当仁不让",
    "pinyin": "dāng rén bù ràng",
    "explanation": "原指以仁为任，无所谦让◇指遇到应该做的事就积极主动去做，不推让。"
  },
  {
    "word": "得寸进尺",
    "pinyin": "dé cùn jìn chǐ",
    "explanation": "得了一寸，还想再进一尺。比喻贪心不足，有了小的，又要大的。"
  },
  {
    "word": "得心应手",
    "pinyin": "dé xīn yìng shǒu",
    "explanation": "得得到，想到；应反应，配合。心里怎么想，手就能怎么做。比喻技艺纯熟或做事情非常顺利。"
  },
  {
    "word": "灯红酒绿",
    "pinyin": "dēng hóng jiǔ lǜ",
    "explanation": "灯光酒色，红绿相映，令人目眩神迷。形容奢侈糜烂的生活。"
  },
  {
    "word": "登峰造极",
    "pinyin": "dēng fēng zào jí",
    "explanation": "登上；峰山顶；造到达；极最高点。比喻学问、技能等达到最高的境界或成就。"
  },
  {
    "word": "等量齐观",
    "pinyin": "děng liàng qí guān",
    "explanation": "等同等；量衡量，估量；齐一齐，同样。指对有差别的事物同等看待。"
  },
  {
    "word": "滴水不漏",
    "pinyin": "dī shuǐ bù lòu",
    "explanation": "一滴水也不外漏。形容说话、办事非常细致、周密，无懈可击。也形容钱财全部抓在手里，轻易不肯出手。"
  },
  {
    "word": "颠三倒四",
    "pinyin": "diān sān dǎo sì",
    "explanation": "三、四表示杂乱。形容说话做事错杂紊乱。"
  },
  {
    "word": "点石成金",
    "pinyin": "diǎn shí chéng jīn",
    "explanation": "比喻修改文章时稍稍改动原来的文字，就使它变得很出色。"
  },
  {
    "word": "雕虫小技",
    "pinyin": "diāo chóng xiǎo jì",
    "explanation": "雕雕刻；虫指鸟虫书，古代汉字的一种字体。比喻小技或微不足道的技能。"
  },
  {
    "word": "顶天立地",
    "pinyin": "dǐng tiān lì dì",
    "explanation": "头顶云天，脚踏大地。形容形象高大，气慨豪迈。"
  },
  {
    "word": "东奔西走",
    "pinyin": "dōng bēn xī zǒu",
    "explanation": "到处奔波。多指为生活所迫或为某一目的四处奔走活动。"
  },
  {
    "word": "东拼西凑",
    "pinyin": "dōng pīn xī còu",
    "explanation": "比喻零乱地加以拼凑。"
  },
  {
    "word": "东山再起",
    "pinyin": "dōng shān zài qǐ",
    "explanation": "指再度出任要职。也比喻失势之后又重新得势。"
  },
  {
    "word": "东逃西窜",
    "pinyin": "dōng táo xī cuàn",
    "explanation": "窜逃走、乱跑。逃到东，又窜到西。到处逃窜。"
  },
  {
    "word": "独当一面",
    "pinyin": "dú dāng yī miàn",
    "explanation": "单独负责一个方面的工作。"
  },
  {
    "word": "独具匠心",
    "pinyin": "dú jù jiàng xīn",
    "explanation": "匠心巧妙的心思。具有独到的灵巧的心思。指在技巧和艺术方面的创造性。"
  },
  {
    "word": "独树一帜",
    "pinyin": "dú shù yī zhì",
    "explanation": "树立；帜旗帜。单独树起一面旗帜。比喻独特新奇，自成一家。"
  },
  {
    "word": "独一无二",
    "pinyin": "dú yī wú èr",
    "explanation": "没有相同的或没有可以相比的。"
  },
  {
    "word": "断章取义",
    "pinyin": "duàn zhāng qǔ yì",
    "explanation": "断截断；章音乐一曲为一章。指不顾全篇文章或谈话的内容，孤立地取其中的一段或一句的意思。指引用与原意不符。"
  },
  {
    "word": "对答如流",
    "pinyin": "duì dá rú liú",
    "explanation": "对答回答。回答问话象流水一样快。形容口才好，反应快。"
  },
  {
    "word": "多此一举",
    "pinyin": "duō cǐ yī jǔ",
    "explanation": "举行动。指多余的，没有必要的举动。"
  },
  {
    "word": "多多益善",
    "pinyin": "duō duō yì shàn",
    "explanation": "益更加。越多越好。"
  },
  {
    "word": "多管闲事",
    "pinyin": "duō guǎn xián shì",
    "explanation": "没有必要而插手管别人的事。"
  },
  {
    "word": "多愁善感",
    "pinyin": "duō chóu shàn gǎn",
    "explanation": "善容易。经常发愁和伤感。形容人思想空虚，感情脆弱。"
  },
  {
    "word": "耳目一新",
    "pinyin": "ěr mù yī xīn",
    "explanation": "耳目指见闻。听到的、看到的跟以前完全不同，使人感到新鲜。"
  },
  {
    "word": "发人深省",
    "pinyin": "fā rén shēn xǐng",
    "explanation": "发启发；省醒悟。启发人深刻思考，有所醒悟。"
  },
  {
    "word": "翻天覆地",
    "pinyin": "fān tiān fù dì",
    "explanation": "覆翻过来。形容变化巨大而彻底。也指闹得很凶。"
  },
  {
    "word": "反败为胜",
    "pinyin": "fǎn bài wéi shèng",
    "explanation": "扭转败局，变为胜利。"
  },
  {
    "word": "反复无常",
    "pinyin": "fǎn fù wú cháng",
    "explanation": "无常变化不定。形容常常变化，一会儿是这样，一会儿又是那样，变动不定。"
  },
  {
    "word": "方兴未艾",
    "pinyin": "fāng xīng wèi ài",
    "explanation": "方正在；兴兴起；艾停止。事物正在发展，尚未达到止境。"
  },
  {
    "word": "放虎归山",
    "pinyin": "fàng hǔ guī shān",
    "explanation": "把老虎放回山去。比喻把坏人放回老巢，留下祸根。"
  },
  {
    "word": "放任自流",
    "pinyin": "fàng rèn zì liú",
    "explanation": "听凭自然的发展，不加领导或过问。"
  },
  {
    "word": "飞黄腾达",
    "pinyin": "fēi huáng téng dá",
    "explanation": "飞黄传说中神马名；腾达上升，引伸为发迹，宦途得意。形容骏马奔腾飞驰。比喻骤然得志，官职升得很快。"
  },
  {
    "word": "废寝忘食",
    "pinyin": "fèi qǐn wàng shí",
    "explanation": "废停止。顾不得睡觉，忘记了吃饭。形容专心努力。"
  },
  {
    "word": "分秒必争",
    "pinyin": "fēn miǎo bì zhēng",
    "explanation": "一分一秒也一定要争取。形容抓紧时间。"
  },
  {
    "word": "纷至沓来",
    "pinyin": "fēn zhì tà lái",
    "explanation": "纷众多，杂乱；沓多，重复。形容接连不断的到来。"
  },
  {
    "word": "奋不顾身",
    "pinyin": "fèn bù gù shēn",
    "explanation": "奋勇向前，不考虑个人安危。"
  },
  {
    "word": "风平浪静",
    "pinyin": "fēng píng làng jìng",
    "explanation": "指没有风浪。比喻平静无事。"
  },
  {
    "word": "风起云涌",
    "pinyin": "fēng qǐ yún yǒng",
    "explanation": "大风刮起，乌云涌现。比喻新事物相继兴起，声势很盛。"
  },
  {
    "word": "风声鹤唳",
    "pinyin": "fēng shēng hè lì",
    "explanation": "唳鹤叫声。形容惊慌失措，或自相惊忧。"
  },
  {
    "word": "风调雨顺",
    "pinyin": "fēng tiáo yǔ shùn",
    "explanation": "调调和；顺和协。风雨及时适宜。形容风雨适合农时。"
  },
  {
    "word": "风土人情",
    "pinyin": "fēng tú rén qíng",
    "explanation": "风土山川风俗、气候等的总称；人情人的性情、习惯。一个地方特有的自然环境和风俗、礼节、习惯的总称。"
  },
  {
    "word": "风雨交加",
    "pinyin": "fēng yǔ jiāo jiā",
    "explanation": "又是刮风，又是下雨。比喻几种灾难同时袭来。"
  },
  {
    "word": "逢凶化吉",
    "pinyin": "féng xiōng huà jí",
    "explanation": "逢遭遇；凶不幸；吉吉利、吉祥。遇到凶险转化为吉祥、顺利。这是带有迷信的说法。"
  },
  {
    "word": "锋芒毕露",
    "pinyin": "fēng máng bì lù",
    "explanation": "毕露完全显露。锐气和才华全都显露出来。多指人好表现自己。"
  },
  {
    "word": "蜂拥而至",
    "pinyin": "fēng yōng ér zhì",
    "explanation": "像一窝蜂似地一拥而来。形容很多人乱哄哄地朝一个地方聚拢。"
  },
  {
    "word": "浮光掠影",
    "pinyin": "fú guāng lüè yǐng",
    "explanation": "水面的光和掠过的影子，一晃就消逝。比喻观察不细致，学习不深入，印象不深刻。"
  },
  {
    "word": "釜底抽薪",
    "pinyin": "fǔ dǐ chōu xīn",
    "explanation": "釜古代的一种锅；薪柴。把柴火从锅底抽掉。比喻从根本上解决问题。"
  },
  {
    "word": "改头换面",
    "pinyin": "gǎi tóu huàn miàn",
    "explanation": "原指人的容貌发生了改变。现多比喻只改外表和形式，内容实质不变。"
  },
  {
    "word": "盖世无双",
    "pinyin": "gài shì wú shuāng",
    "explanation": "盖压倒，超过。才能或武艺当代第一，没有人能比得上。"
  },
  {
    "word": "干净利落",
    "pinyin": "gān jìng lì luò",
    "explanation": "利落灵活敏捷，也指整齐，有条理。形容没有多余的东西。令人爽心悦目。也形容动作熟练、敏捷准确。"
  },
  {
    "word": "刚正不阿",
    "pinyin": "gāng zhèng bù ē",
    "explanation": "阿迎合，偏袒。刚强正直，不逢迎，无偏私。"
  },
  {
    "word": "高高在上",
    "pinyin": "gāo gāo zài shàng",
    "explanation": "原指地位高，现在形容领导者脱离实际，脱离群众。"
  },
  {
    "word": "高谈阔论",
    "pinyin": "gāo tán kuò lùn",
    "explanation": "高高深；阔广阔。多指不着边际地大发议论。"
  },
  {
    "word": "高瞻远瞩",
    "pinyin": "gāo zhān yuǎn zhǔ",
    "explanation": "瞻视，望；瞩注视。站得高，看得远。比喻眼光远大。"
  },
  {
    "word": "各行其是",
    "pinyin": "gè xíng qí shì",
    "explanation": "行做，办；是对的。按照各自认为对的去做。比喻各搞一套。"
  },
  {
    "word": "各自为政",
    "pinyin": "gè zì wéi zhèng",
    "explanation": "为政管理政事，泛指行事。各自按自己的主张办事，不互相配合。比喻不考虑全局，各搞一套。"
  },
  {
    "word": "根深蒂固",
    "pinyin": "gēn shēn dì gù",
    "explanation": "比喻基础深厚，不容易动摇。"
  },
  {
    "word": "更上一层楼",
    "pinyin": "gèng shàng yī céng lóu",
    "explanation": "原意是要想看得更远，就要登得更高◇比喻使已取得的成绩再提高一步。"
  },
  {
    "word": "功亏一篑",
    "pinyin": "gōng kuī yī kuì",
    "explanation": "亏欠缺；篑盛土的筐子。堆九仞高的山，只缺一筐土而不能完成。比喻作事情只差最后一点没能完成。"
  },
  {
    "word": "功成名就",
    "pinyin": "gōng chéng míng jiù",
    "explanation": "功功业。就达到。功绩取得了，名声也有了。"
  },
  {
    "word": "孤掌难鸣",
    "pinyin": "gū zhǎng nán míng",
    "explanation": "一个巴掌拍不响。比喻力量孤单，难以成事。"
  },
  {
    "word": "古今中外",
    "pinyin": "gǔ jīn zhōng wài",
    "explanation": "指从古代到现代，从国内到国外。泛指时间久远，空间广阔。"
  },
  {
    "word": "顾此失彼",
    "pinyin": "gù cǐ shī bǐ",
    "explanation": "顾了这个，丢了那个。形容忙乱或慌张的情景。"
  },
  {
    "word": "顾名思义",
    "pinyin": "gù míng sī yì",
    "explanation": "顾看；义意义，含义。从名称想到所包含的意义。"
  },
  {
    "word": "固执己见",
    "pinyin": "gù zhí jǐ jiàn",
    "explanation": "顽固地坚持自己的意见，不肯改变。"
  },
  {
    "word": "刮目相看",
    "pinyin": "guā mù xiāng kàn",
    "explanation": "指别人已有进步，不能再用老眼光去看他。"
  },
  {
    "word": "怪诞不经",
    "pinyin": "guài dàn bù jīng",
    "explanation": "怪诞离奇古怪；不经不合常理。指言语奇怪荒唐，不合常理。"
  },
  {
    "word": "光彩夺目",
    "pinyin": "guāng cǎi duó mù",
    "explanation": "夺目耀眼。形容鲜艳耀眼。也用来形容某些艺术作品和艺术形象的极高成就。"
  },
  {
    "word": "光明磊落",
    "pinyin": "guāng míng lěi luò",
    "explanation": "磊落心地光明坦白。胸怀坦白，正大光明。"
  },
  {
    "word": "广开言路",
    "pinyin": "guǎng kāi yán lù",
    "explanation": "广扩大；言路进言的道路。指尽量给下面创造发表意见的条件。"
  },
  {
    "word": "归根结底",
    "pinyin": "guī gēn jié dǐ",
    "explanation": "归结到根本上。同归根结蒂”。"
  },
  {
    "word": "鬼鬼祟祟",
    "pinyin": "guǐ guǐ suì suì",
    "explanation": "祟古人想象中的鬼怪或鬼怪出而祸人。指行动偷偷摸摸，不光明正大。"
  },
  {
    "word": "滚瓜烂熟",
    "pinyin": "gǔn guā làn shú",
    "explanation": "象从瓜蔓上掉下来的瓜那样熟。形容读书或背书流利纯熟。"
  },
  {
    "word": "过河拆桥",
    "pinyin": "guò hé chāi qiáo",
    "explanation": "自己过了河，便把桥拆掉。比喻达到目的后，就把帮助过自己的人一脚踢开。"
  },
  {
    "word": "过目不忘",
    "pinyin": "guò mù bù wàng",
    "explanation": "看过就不忘记。形容记忆力非常强。"
  },
  {
    "word": "海阔天空",
    "pinyin": "hǎi kuò tiān kōng",
    "explanation": "象大海一样辽阔，象天空一样无边无际。形容大自然的广阔。比喻言谈议论等漫无边际，没有中心。"
  },
  {
    "word": "含辛茹苦",
    "pinyin": "hán xīn rú kǔ",
    "explanation": "辛辣；茹吃。形容忍受辛苦或吃尽辛苦。"
  },
  {
    "word": "汗流浃背",
    "pinyin": "hàn liú jiā bèi",
    "explanation": "浃湿透」流得满背都是。形容非常恐惧或非肠怕。现也形容出汗很多，背上的衣服都湿透了。"
  },
  {
    "word": "好高骛远",
    "pinyin": "hào gāo wù yuǎn",
    "explanation": "好喜欢；骛追求。比喻不切实际地追求过高过远的目标。"
  },
  {
    "word": "好景不长",
    "pinyin": "hǎo jǐng bù cháng",
    "explanation": "景境况，光景；长长久。美好的光景不能永远存在。"
  },
  {
    "word": "好事多磨",
    "pinyin": "hǎo shì duō mó",
    "explanation": "磨阻碍，困难∶事情在实现、成功前，常常会遇到许多波折。"
  },
  {
    "word": "好逸恶劳",
    "pinyin": "hào yì wù láo",
    "explanation": "逸安逸；恶讨厌、憎恨。贪图安逸，厌恶劳动。"
  },
  {
    "word": "浩浩荡荡",
    "pinyin": "hào hào dàng dàng",
    "explanation": "原形容水势广大的样子◇形容事物的广阔壮大，或前进的人流声势浩大。"
  },
  {
    "word": "何乐不为",
    "pinyin": "hé lè bù wéi",
    "explanation": "乐乐意；为做。有什么不乐于去做的呢？表示愿意去做。"
  },
  {
    "word": "和蔼可亲",
    "pinyin": "hé ǎi kě qīn",
    "explanation": "和蔼和善。态度温和，容易接近。"
  },
  {
    "word": "和气生财",
    "pinyin": "hé qì shēng cái",
    "explanation": "指待人和善能招财进宝。"
  },
  {
    "word": "黑白分明",
    "pinyin": "hēi bái fēn míng",
    "explanation": "黑色与白色对比鲜明。比喻事非界限很清楚。也形容字迹、画面清楚。"
  },
  {
    "word": "横冲直撞",
    "pinyin": "héng chōng zhí zhuàng",
    "explanation": "乱冲乱撞，蛮横无理。"
  },
  {
    "word": "哄堂大笑",
    "pinyin": "hōng táng dà xiào",
    "explanation": "形容全屋子的人同时大笑。"
  },
  {
    "word": "后顾之忧",
    "pinyin": "hòu gù zhī yōu",
    "explanation": "顾回头看。来自后方的忧患。指在前进过程中，担心后方发生问题。"
  },
  {
    "word": "后来居上",
    "pinyin": "hòu lái jū shàng",
    "explanation": "后来的超过先前的。有以称赞后起之秀超过前辈。"
  },
  {
    "word": "后生可畏",
    "pinyin": "hòu shēng kě wèi",
    "explanation": "后生年轻人，后辈；畏敬畏。年轻人是可敬畏的。形容青年人能超过前辈。"
  },
  {
    "word": "呼风唤雨",
    "pinyin": "hū fēng huàn yǔ",
    "explanation": "旧指神仙道士的法力。现比喻人具有支配自然的伟大力量。也可形容反动势力猖獗。"
  },
  {
    "word": "胡思乱想",
    "pinyin": "hú sī luàn xiǎng",
    "explanation": "指没有根据，不切实际的瞎想。"
  },
  {
    "word": "虎头蛇尾",
    "pinyin": "hǔ tóu shé wěi",
    "explanation": "头大如虎，尾细如蛇。比喻开始时声势很大，到后来劲头很小，有始无终。"
  },
  {
    "word": "花言巧语",
    "pinyin": "huā yán qiǎo yǔ",
    "explanation": "原指铺张修饰、内容空泛的言语或文辞◇多指用来骗人的虚伪动听的话。"
  },
  {
    "word": "花枝招展",
    "pinyin": "huā zhī zhāo zhǎn",
    "explanation": "招展迎风摆动的样子。形容打扮得十分艳丽。"
  },
  {
    "word": "化险为夷",
    "pinyin": "huà xiǎn wéi yí",
    "explanation": "险险阻；夷平坦。化危险为平安。比喻转危为安。"
  },
  {
    "word": "画地为牢",
    "pinyin": "huà dì wéi láo",
    "explanation": "在地上画一个圈当做监狱。比喻只许在指定的范围内活动。"
  },
  {
    "word": "欢呼雀跃",
    "pinyin": "huān hū qué yué",
    "explanation": "高兴得象麻雀一样跳跃。形容非常欢乐。"
  },
  {
    "word": "欢聚一堂",
    "pinyin": "huān jù yī táng",
    "explanation": "欢乐地聚集在一起。"
  },
  {
    "word": "荒谬绝伦",
    "pinyin": "huāng miù jué lún",
    "explanation": "绝伦超过同类。没有比这更荒唐更不合情理的了。"
  },
  {
    "word": "荒无人烟",
    "pinyin": "huāng wú rén yān",
    "explanation": "人烟指住户、居民，因有炊烟的地方就有人居住。形容地方偏僻荒凉，见不到人家。"
  },
  {
    "word": "慌手慌脚",
    "pinyin": "huāng shǒu huāng jiǎo",
    "explanation": "形容动作忙乱。"
  },
  {
    "word": "恍然大悟",
    "pinyin": "huǎng rán dà wù",
    "explanation": "恍然猛然清醒的样子；悟心里明白。形容一下子明白过来。"
  },
  {
    "word": "挥金如土",
    "pinyin": "huī jīn rú tǔ",
    "explanation": "挥散。把钱财当成泥土一样挥霍。形容极端挥霍浪费。"
  },
  {
    "word": "挥汗如雨",
    "pinyin": "huī hàn rú yǔ",
    "explanation": "挥洒，泼。形容天热出汗多。"
  },
  {
    "word": "回味无穷",
    "pinyin": "huí wèi wú qióng",
    "explanation": "回味指吃过东西以后的余味。比喻回想某一事物，越想越觉得有意思。"
  },
  {
    "word": "回心转意",
    "pinyin": "huí xīn zhuǎn yì",
    "explanation": "心、意心思；回、转掉转。重新考虑，改变原来的想法和态度。"
  },
  {
    "word": "浑然一体",
    "pinyin": "hún rán yī tǐ",
    "explanation": "浑然混同在一起的样子。融合成一个整体，不可分割。也形容文章绘画，布置匀整，结构谨严。"
  },
  {
    "word": "混为一谈",
    "pinyin": "hùn wéi yī tán",
    "explanation": "把不同的事物混在一起，当作同样的事物谈论。"
  },
  {
    "word": "豁然开朗",
    "pinyin": "huò rán kāi lǎng",
    "explanation": "豁然形容开阔；开朗开阔明亮。从黑暗狭窄变得宽敞明亮。比喻突然领悟了一个道理。"
  },
  {
    "word": "祸不单行",
    "pinyin": "huò bù dān xíng",
    "explanation": "祸灾难。指不幸的事接二连三地发生。"
  },
  {
    "word": "饥不择食",
    "pinyin": "jī bù zé shí",
    "explanation": "择挑拣。不管什么都吃。比喻需要急迫，顾不得选择。"
  },
  {
    "word": "积少成多",
    "pinyin": "jī shǎo chéng duō",
    "explanation": "积累少量的东西，能成为巨大的数量。"
  },
  {
    "word": "急功近利",
    "pinyin": "jí gōng jìn lì",
    "explanation": "功成功；近眼前的。急于求成，贪图眼前的成效和利益。"
  },
  {
    "word": "急中生智",
    "pinyin": "jí zhōng shēng zhì",
    "explanation": "智智谋。紧急的时候，猛然想出办法。"
  },
  {
    "word": "集思广益",
    "pinyin": "jí sī guǎng yì",
    "explanation": "集集中；思思考，意见；广扩大。指集中群众的智慧，广泛吸收有益的意见。"
  },
  {
    "word": "寂然无声",
    "pinyin": "jì rán wú shēng",
    "explanation": "寂静没有声音。"
  },
  {
    "word": "家喻户晓",
    "pinyin": "jiā yù hù xiǎo",
    "explanation": "喻明白；晓知道。家家户户都知道。形容人所共知。"
  },
  {
    "word": "见多识广",
    "pinyin": "jiàn duō shí guǎng",
    "explanation": "识知道。见过的多，知道的广。形容阅历深，经验多。"
  },
  {
    "word": "见风使舵",
    "pinyin": "jiàn fēng shǐ duò",
    "explanation": "看风向转发动舵柄。比喻看势头或看别人的眼色行事。"
  },
  {
    "word": "见机行事",
    "pinyin": "jiàn jī xíng shì",
    "explanation": "看具体情况灵活办事。"
  },
  {
    "word": "见义勇为",
    "pinyin": "jiàn yì yǒng wéi",
    "explanation": "看到正义的事，就勇敢地去做。"
  },
  {
    "word": "渐入佳境",
    "pinyin": "jiàn rù jiā jìng",
    "explanation": "佳好；境境地。原指甘蔗下端比上端甜，从上到下，越吃越甜◇比喻境况逐渐好转或兴趣逐渐浓厚。"
  },
  {
    "word": "江郎才尽",
    "pinyin": "jiāng láng cái jìn",
    "explanation": "江郎指南朝江淹。原指江淹少有文名，晚年诗文无佳句。比喻才情减退。"
  },
  {
    "word": "将功补过",
    "pinyin": "jiāng gōng bǔ guò",
    "explanation": "将用。用功劳来补偿过错。"
  },
  {
    "word": "将心比心",
    "pinyin": "jiāng xīn bǐ xīn",
    "explanation": "设身处地地为别人着想。"
  },
  {
    "word": "焦头烂额",
    "pinyin": "jiāo tóu làn é",
    "explanation": "烧焦了头，灼伤了额。比喻非常狼狈窘迫。有时也形容忙得不知如何是好，带有夸张的意思。"
  },
  {
    "word": "矫揉造作",
    "pinyin": "jiǎo róu zào zuò",
    "explanation": "矫使弯的变成直的；揉使直的变成弯的。比喻故意做作，不自然。"
  },
  {
    "word": "接二连三",
    "pinyin": "jiē èr lián sān",
    "explanation": "一个接着一个，接连不断。"
  },
  {
    "word": "捷足先登",
    "pinyin": "jié zú xiān dēng",
    "explanation": "比喻行动快的人先达到目的或先得到所求的东西。"
  },
  {
    "word": "竭尽全力",
    "pinyin": "jié jìn quán lì",
    "explanation": "竭尽用尽。用尽全部力量。"
  },
  {
    "word": "谨言慎行",
    "pinyin": "jǐn yán shèn xíng",
    "explanation": "谨、慎小心，慎重。言语行动小心谨慎。"
  },
  {
    "word": "尽善尽美",
    "pinyin": "jìn shàn jìn měi",
    "explanation": "极其完善，极其美好。指完美到没有一点缺点。"
  },
  {
    "word": "尽心尽力",
    "pinyin": "jìn xīn jìn lì",
    "explanation": "指费尽心力。"
  },
  {
    "word": "精打细算",
    "pinyin": "jīng dǎ xì suàn",
    "explanation": "打规划。精密地计划，详细地计算。指在使用人力物力时计算得很精细。"
  },
  {
    "word": "精疲力尽",
    "pinyin": "jīng pí lì jìn",
    "explanation": "精神疲乏，气力用尽。形容精神和身体极度疲劳。"
  },
  {
    "word": "精益求精",
    "pinyin": "jīng yì qiú jīng",
    "explanation": "精完美，好；益更加∶了还求更好。"
  },
  {
    "word": "惊天动地",
    "pinyin": "jīng tiān dòng dì",
    "explanation": "惊惊动；动震撼。使天地惊动。形容某个事件的声势或意义极大。"
  },
  {
    "word": "一触即发",
    "pinyin": "yī chù jí fā",
    "explanation": "触碰；即就。原指把箭扣在弦上，拉开弓等着射出去。比喻事态发展到了十分紧张的阶段，稍一触动就立即会爆发。"
  },
  {
    "word": "一触即溃",
    "pinyin": "yī chù jí kuì",
    "explanation": "指军队士气涣散，跟敌人一接触就崩溃。"
  },
  {
    "word": "一针见血",
    "pinyin": "yī zhēn jiàn xiě",
    "explanation": "比喻说话直截了当，切中要害。"
  },
  {
    "word": "一蹴而就",
    "pinyin": "yī cù ér jiù",
    "explanation": "蹴踏；就成功。踏一步就成功。比喻事情轻而易举，一下子就成功。"
  },
  {
    "word": "一叶障目",
    "pinyin": "yī yè zhàng mù",
    "explanation": "眼睛被一片树叶挡住，指看不到事物的全貌。"
  },
  {
    "word": "一落千丈",
    "pinyin": "yī luò qiān zhàng",
    "explanation": "原指琴声陡然降落◇用来形容声誉、地位或经济状况急剧下降。"
  },
  {
    "word": "一劳永逸",
    "pinyin": "yī láo yǒng yì",
    "explanation": "逸安逸。辛苦一次，把事情办好，以后就可以不再费力了。"
  },
  {
    "word": "一波三折",
    "pinyin": "yī bō sān zhé",
    "explanation": "原指写字的笔法曲折多变。现比喻文章的结构起伏曲折。也比喻事情进行中意外的变化很多。"
  },
  {
    "word": "一成不易",
    "pinyin": "yī chéng bù yì",
    "explanation": "一经形成，不再改变。同一成不变”。"
  },
  {
    "word": "一拍即合",
    "pinyin": "yī pāi jí hé",
    "explanation": "拍乐曲的段落，也称打拍子。一打拍子就合于乐曲的节奏。比喻困情意相投或有利害关系，一下子就说到一起或结合在一起。"
  },
  {
    "word": "一意孤行",
    "pinyin": "yī yì gū xíng",
    "explanation": "指不接受别人的劝告，顽固地按照自己的主观想法去做。"
  },
  {
    "word": "一厢情愿",
    "pinyin": "yī xiāng qíng yuàn",
    "explanation": "指单方面的愿望或不考虑客观实际情况的主观意愿。同一相情愿”。"
  },
  {
    "word": "一针一线",
    "pinyin": "yī zhēn yī xiàn",
    "explanation": "比喻极微小的东西。"
  },
  {
    "word": "一反常态",
    "pinyin": "yī fǎn cháng tài",
    "explanation": "完全改变了平时的态度。"
  },
  {
    "word": "一视同仁",
    "pinyin": "yī shì tóng rén",
    "explanation": "原指圣人对百姓一样看待，同施仁爱◇多表示对人同样看待，不分厚薄。"
  },
  {
    "word": "一清二楚",
    "pinyin": "yī qīng èr chǔ",
    "explanation": "十分清楚、明白。"
  },
  {
    "word": "一气呵成",
    "pinyin": "yī qì hē chéng",
    "explanation": "一口气做成。形容文章结构紧凑，文气连贯。也比喻做一件事安排紧凑，迅速不间断地完成。"
  },
  {
    "word": "一败涂地",
    "pinyin": "yī bài tú dì",
    "explanation": "形容失败到了不可收拾的地步。"
  },
  {
    "word": "一览无余",
    "pinyin": "yī lǎi wú yú",
    "explanation": "览看；余剩余。一眼看去，所有的景物全看见了。形容建筑物的结构没有曲折变化，或诗文内容平淡，没有回味。"
  },
  {
    "word": "七情六欲",
    "pinyin": "qī qíng liù yù",
    "explanation": "泛指人的喜、怒、哀、乐和嗜欲等。"
  },
  {
    "word": "七零八碎",
    "pinyin": "qī líng bā suì",
    "explanation": "①形容残破不堪。②零星琐碎。③指零星的物品。"
  },
  {
    "word": "七窍生烟",
    "pinyin": "qī qiào shēng yān",
    "explanation": "七窍口和两眼、两耳、两鼻孔。气愤得好象耳目口鼻都要冒出火来。形容气愤到极点。"
  },
  {
    "word": "九死一生",
    "pinyin": "jiǔ sǐ yī shēng",
    "explanation": "九表示极多。形容经历很大危险而幸存。也形容处在生死关头，情况十分危急。"
  },
  {
    "word": "九霄云外",
    "pinyin": "jiǔ xiāo yún wài",
    "explanation": "九霄高空。在九重天的外面。比喻无限远的地方或远得无影无踪。"
  },
  {
    "word": "十万火急",
    "pinyin": "shí wàn huǒ jí",
    "explanation": "形容事情紧急到了极点（多用于公文、电报等）。"
  },
  {
    "word": "十恶不赦",
    "pinyin": "shí è bù shè",
    "explanation": "指罪恶极大，不可饶恕。"
  },
  {
    "word": "百无聊赖",
    "pinyin": "bǎi wú liáo lài",
    "explanation": "聊赖依赖。精神上无所寄托，感到什么都没意思。"
  },
  {
    "word": "百无一用",
    "pinyin": "bǎi wú yī yòng",
    "explanation": "百样之中无一有用的。形容毫无用处。"
  },
  {
    "word": "百折不回",
    "pinyin": "bǎi zhé bù huí",
    "explanation": "折挫折。比喻意志坚强，无论受到多少次挫折，毫不动摇退缩。"
  },
  {
    "word": "百感交集",
    "pinyin": "bǎi gǎn jiāo jí",
    "explanation": "感感想；交同时发生。各种感触交织在一起。形容感触很多，心情复杂。"
  },
  {
    "word": "百孔千疮",
    "pinyin": "bǎi kǒng qiān chuāng",
    "explanation": "比喻毛病很多，问题严重，已经到了难以收拾的地步。"
  },
  {
    "word": "千钧一发",
    "pinyin": "qiān jūn yī fà",
    "explanation": "比喻情况万分危急。"
  },
  {
    "word": "千载难逢",
    "pinyin": "qiān zǎi nán féng",
    "explanation": "一千年里也难碰到一次。形容机会极其难得。"
  },
  {
    "word": "千头万绪",
    "pinyin": "qiān tóu wàn xù",
    "explanation": "绪丝头。比喻事情的开端，头绪非常多。也形容事情复杂纷乱。"
  },
  {
    "word": "千疮百孔",
    "pinyin": "qiān chuāng bǎi kǒng",
    "explanation": "形容漏洞、弊病很多，或破坏的程度严重。"
  },
  {
    "word": "千奇百怪",
    "pinyin": "qiān qí bǎi guài",
    "explanation": "形容各种各样奇怪的事物。"
  },
  {
    "word": "万众一心",
    "pinyin": "wàn zhòng yī xīn",
    "explanation": "千万人一条心。形容团结一致。"
  },
  {
    "word": "万念俱灰",
    "pinyin": "wàn niàn jù huī",
    "explanation": "所有的想法和打算都破灭了。形容极端灰心失望的心情。"
  },
  {
    "word": "万籁俱寂",
    "pinyin": "wàn lài jù jì",
    "explanation": "籁从孔穴中发出的声音；万籁自然界中万物发出的各种声响；寂静。形容周围环境非常安静，一点儿声响都没有。"
  },
  {
    "word": "万象更新",
    "pinyin": "wàn xiàng gēng xīn",
    "explanation": "万象宇宙间一切景象；更变更。事物或景象改换了样子，出现了一番新气象。"
  },
  {
    "word": "万劫不复",
    "pinyin": "wàn jié bù fù",
    "explanation": "佛教称世界从生成到毁灭的一个过程为一劫，万劫就是万世的意思。指永远不能恢复。"
  },
  {
    "word": "大势已去",
    "pinyin": "dà shì yǐ qù",
    "explanation": "大势事情发展的趋势。有利的形势已经丧失，前途已经没有希望。"
  },
  {
    "word": "大义灭亲",
    "pinyin": "dà yì miè qīn",
    "explanation": "大义正义，正道；亲亲属。为了维护正义，对犯罪的亲属不循私情，使受到应得的惩罚。"
  },
  {
    "word": "大相径庭",
    "pinyin": "dà xiāng jìng tíng",
    "explanation": "径小路；庭院子；径庭悬殊，偏激。比喻相差很远，大不相同。"
  },
  {
    "word": "大言不惭",
    "pinyin": "dà yán bù cán",
    "explanation": "说大话，不感到难为情。"
  },
  {
    "word": "大失所望",
    "pinyin": "dà shī suǒ wàng",
    "explanation": "表示原来的希望完全落空。"
  },
  {
    "word": "小题大作",
    "pinyin": "xiǎo tí dà zuò",
    "explanation": "拿小题目做大文章。比喻把小事情当做大事情来处理。"
  },
  {
    "word": "小心谨慎",
    "pinyin": "xiǎo xīn jǐn shèn",
    "explanation": "形容言行慎重，不敢疏忽。"
  },
  {
    "word": "小肚鸡肠",
    "pinyin": "xiǎo dù jī cháng",
    "explanation": "比喻器量狭小，只考虑小事，不照顾大局。"
  },
  {
    "word": "口诛笔伐",
    "pinyin": "kǒu zhū bǐ fá",
    "explanation": "诛痛斥，责罚；伐声讨，攻打。从口头和书面上对坏人坏事进行揭露和声讨。"
  },
  {
    "word": "口口相传",
    "pinyin": "kǒu kǒu xiāng chuán",
    "explanation": "不著文字，口头相传。"
  },
  {
    "word": "天壤之别",
    "pinyin": "tiān rǎng zhī bié",
    "explanation": "壤地。天和地，一极在上，一级在下，比喻差别极大。"
  },
  {
    "word": "天翻地覆",
    "pinyin": "tiān fān dì fù",
    "explanation": "覆翻过来。形容变化巨大。也形容闹得很凶。"
  },
  {
    "word": "天经地义",
    "pinyin": "tiān jīng dì yì",
    "explanation": "经规范，原则；义正理。天地间历久不变的常道。指绝对正确，不能改变的道理。也指理所当然的事。"
  },
  {
    "word": "天衣无缝",
    "pinyin": "tiān yī wú fèng",
    "explanation": "神话传说，仙女的衣服没有衣缝。比喻事物周密完善，找不出什么毛病。"
  },
  {
    "word": "天高地厚",
    "pinyin": "tiān gāo dì hòu",
    "explanation": "原形容天地的广大，后形容恩德极深厚。也比喻事情的艰巨、严重，关系的重大。"
  },
  {
    "word": "手无寸铁",
    "pinyin": "shǒu wú cùn tiě",
    "explanation": "寸形容细微短小；铁指武器。手里没有任何武器。"
  },
  {
    "word": "手足无措",
    "pinyin": "shǒu zú wú cuò",
    "explanation": "措安放。手脚不知放到哪儿好。形容举动慌张，或无法应付。"
  },
  {
    "word": "手到病除",
    "pinyin": "shǒu dào bìng chú",
    "explanation": "刚动手治疗，病就除去了。形容医术高明。也比喻工作做得很好，解决问题迅速。"
  },
  {
    "word": "水落石出",
    "pinyin": "shuǐ luò shí chū",
    "explanation": "水落下去，水底的石头就露出来。比喻事情的真相完全显露出来。"
  },
  {
    "word": "水乳交融",
    "pinyin": "shuǐ rǔ jiāo róng",
    "explanation": "交融融合在一起。象水和乳汁融合在一起。比喻感情很融洽或结合十分紧密。"
  },
  {
    "word": "火冒三丈",
    "pinyin": "huǒ mào sān zhàng",
    "explanation": "冒往上升。形容愤怒到极点。"
  },
  {
    "word": "火中取栗",
    "pinyin": "huǒ zhōng qǔ lì",
    "explanation": "偷取炉中烤熟的栗子。比喻受人利用，冒险出力却一无所得。"
  },
  {
    "word": "心猿意马",
    "pinyin": "xīn yuán yì mǎ",
    "explanation": "心意好象猴子跳、马奔跑一样控制不住。形容心里东想西想，安静不下来。"
  },
  {
    "word": "心急如焚",
    "pinyin": "xīn jí rú fén",
    "explanation": "心里急得象着了火一样。形容非常着急。"
  },
  {
    "word": "心领神会",
    "pinyin": "xīn lǐng shén huì",
    "explanation": "领、会领悟，理解。指对方没有明说，心里已经领会。"
  },
  {
    "word": "心灰意冷",
    "pinyin": "xīn huī yì lěng",
    "explanation": "灰心失望，意志消沉。"
  },
  {
    "word": "心照不宣",
    "pinyin": "xīn zhào bù xuān",
    "explanation": "照知道；宣公开说出。彼此心里明白，而不公开说出来。"
  },
  {
    "word": "日暮途穷",
    "pinyin": "rì mù tú qióng",
    "explanation": "暮傍晚；途路。天已晚了，路已走到了尽头。比喻处境十分困难，到了末日。也形容穷困到极点。"
  },
  {
    "word": "日理万机",
    "pinyin": "rì lǐ wàn jī",
    "explanation": "理处理，办理；万机种种事务。形容政务繁忙，工作辛苦。"
  },
  {
    "word": "日久见人心",
    "pinyin": "rì jiǔ jiàn rén xīn",
    "explanation": "日子长了，就可以看出一个人的为人怎样。"
  },
  {
    "word": "风雨飘摇",
    "pinyin": "fēng yǔ piāo yáo",
    "explanation": "飘摇飘荡。在风雨中飘荡不定。比喻局势动荡不安，很不稳定。"
  },
  {
    "word": "风吹草动",
    "pinyin": "fēng chuī cǎo dòng",
    "explanation": "风稍一吹，草就摇晃。比喻微小的变动。"
  },
  {
    "word": "风云变幻",
    "pinyin": "fēng yún bià huàn",
    "explanation": "象风云那样变化不定。比喻时局变化迅速，动向难以预料。"
  },
  {
    "word": "风驰电掣",
    "pinyin": "fēng chí diàn chè",
    "explanation": "驰奔跑；掣闪过。形容非常迅速，象风吹电闪一样。"
  },
  {
    "word": "雨后春笋",
    "pinyin": "yǔ hòu chūn sǔn",
    "explanation": "指春天下雨后，竹笋一下子就长出来很多。比喻事物迅速大量地涌现出来。"
  },
  {
    "word": "雨打风吹",
    "pinyin": "yǔ dǎ fēng chuī",
    "explanation": "原指花木遭受风雨摧残。比喻恶势力对弱小者的迫害。也比喻严峻的考验。"
  },
  {
    "word": "东拼西凑",
    "pinyin": "dōng pīn xī còu",
    "explanation": "比喻零乱地加以拼凑。"
  },
  {
    "word": "东窗事发",
    "pinyin": "dōng chuāng shì fā",
    "explanation": "比喻阴谋已败露。"
  },
  {
    "word": "东山再起",
    "pinyin": "dōng shān zài qǐ",
    "explanation": "指再度出任要职。也比喻失势之后又重新得势。"
  },
  {
    "word": "东拉西扯",
    "pinyin": "dōng lā xī chě",
    "explanation": "一会儿说东，一会儿说西。指说话条理斋乱，没有中心。"
  },
  {
    "word": "左右逢源",
    "pinyin": "zuǒ yòu féng yuán",
    "explanation": "逢遇到；源水源。到处遇到充足的水源。原指赏识广博，应付裕如◇也比喻做事得心应手，非常顺利。"
  },
  {
    "word": "左顾右盼",
    "pinyin": "zuǒ gù yòu pàn",
    "explanation": "顾、盼看。向左右两边看。形容人骄傲得意的神情。"
  },
  {
    "word": "前功尽弃",
    "pinyin": "qián gōng jìn qì",
    "explanation": "功功劳；尽完全；弃丢失。以前的功劳全部丢失。也指以前的努力全部白费。"
  },
  {
    "word": "前车之鉴",
    "pinyin": "qián chē zhī jiàn",
    "explanation": "鉴镜子，为教训。前面车子翻倒的教训。比喻先前的失败，可以做为以后的教训。"
  },
  {
    "word": "前赴后继",
    "pinyin": "qián fù hòu jì",
    "explanation": "前面的冲上去了，后面的紧跟上来。形容不断投入战斗，奋勇冲杀向前。"
  },
  {
    "word": "后来居上",
    "pinyin": "hòu lái jū shàng",
    "explanation": "后来的超过先前的。有以称赞后起之秀超过前辈。"
  },
  {
    "word": "来龙去脉",
    "pinyin": "lái lóng qù mài",
    "explanation": "本指山脉的走势和去向。现比喻一件事的前因后果。"
  },
  {
    "word": "去伪存真",
    "pinyin": "qù wěi cún zhēn",
    "explanation": "除掉虚假的，留下真实的。"
  },
  {
    "word": "学富五车",
    "pinyin": "xué fù wǔ chē",
    "explanation": "五车指五车书。形容读书多，学识丰富。"
  },
  {
    "word": "学无止境",
    "pinyin": "xué wú zhǐ jìng",
    "explanation": "指学业上是没有尽头的，应奋进不息。"
  },
  {
    "word": "自暴自弃",
    "pinyin": "zì bào zì qì",
    "explanation": "暴糟蹋、损害；弃鄙弃。自己瞧不起自己，甘于落后或堕落。"
  },
  {
    "word": "自得其乐",
    "pinyin": "zì dé qí lè",
    "explanation": "自己能从中得到乐趣。"
  },
  {
    "word": "自鸣得意",
    "pinyin": "zì míng dé yì",
    "explanation": "鸣表示，以为。自以为了不起，表示很得意。"
  },
  {
    "word": "自食其力",
    "pinyin": "zì shí qí lì",
    "explanation": "依靠自己的劳动所得来生活。"
  },
  {
    "word": "各执一词",
    "pinyin": "gè zhí yī cí",
    "explanation": "执坚持。各人坚持各人的说法。形容意见不一致。"
  },
  {
    "word": "各行其是",
    "pinyin": "gè xíng qí shì",
    "explanation": "行做，办；是对的。按照各自认为对的去做。比喻各搞一套。"
  },
  {
    "word": "同流合污",
    "pinyin": "tóng liú hé wū",
    "explanation": "流流俗；污肮脏。指跟坏人一起干坏事。"
  },
  {
    "word": "同舟共济",
    "pinyin": "tóng zhōu gòng jì",
    "explanation": "舟船；济渡，过洒。坐一条船，共同渡河。比喻团结互助，同心协力，战胜困难。也比喻利害相同。"
  },
  {
    "word": "有目共睹",
    "pinyin": "yǒu mù gòng dǔ",
    "explanation": "睹看见。指非常明显，谁都看得见。"
  },
  {
    "word": "有条不紊",
    "pinyin": "yǒu tiáo bù wěn",
    "explanation": "紊乱。形容有条有理，一点不乱。"
  },
  {
    "word": "有口无心",
    "pinyin": "yǒu kǒu wú xīn",
    "explanation": "嘴上说了，心里可没那样想。指不是有心说的。"
  },
  {
    "word": "无可厚非",
    "pinyin": "wú kě hòu fēi",
    "explanation": "厚深重；非非议，否定。不能过分责备。指说话做事虽有缺点，但还有可取之处，应予谅解。"
  },
  {
    "word": "无动于衷",
    "pinyin": "wú dòng yú zhōng",
    "explanation": "衷内心。心里一点儿也没有触动。指对应该关心、注意的事情毫不关心，置之不理。"
  },
  {
    "word": "无关紧要",
    "pinyin": "wú guān jǐn yào",
    "explanation": "紧要急切的，重要的。不重要，不会影响大局。"
  },
  {
    "word": "无所适从",
    "pinyin": "wú suǒ shì cóng",
    "explanation": "适归向；从跟从。不知听从哪一个好。指不知怎么办才好。"
  },
  {
    "word": "画地为牢",
    "pinyin": "huà dì wéi láo",
    "explanation": "在地上画一个圈当做监狱。比喻只许在指定的范围内活动。"
  },
  {
    "word": "画虎类犬",
    "pinyin": "huà hǔ lèi quǎn",
    "explanation": "类象。画老虎不成，却象狗。比喻模仿不到家，反而不伦不类。"
  },
  {
    "word": "井水不犯河水",
    "pinyin": "jǐng shuǐ bù fàn hé shuǐ",
    "explanation": "比喻各管各的，互不相犯。"
  },
  {
    "word": "三番五次",
    "pinyin": "sān fān wǔ cì",
    "explanation": "番遍数。一再，多次。"
  },
  {
    "word": "三头六臂",
    "pinyin": "sān tóu liù bì",
    "explanation": "三个脑袋，六条胳臂。原为佛家语，指佛的法相◇比喻神奇的本领。"
  },
  {
    "word": "两面三刀",
    "pinyin": "liǎng miàn sān dāo",
    "explanation": "比喻居心不良，当面一套，背后一套。"
  },
  {
    "word": "不以为然",
    "pinyin": "bù yǐ wéi rán",
    "explanation": "然是，对。不认为是对的。表示不同意或否定。"
  },
  {
    "word": "不堪一击",
    "pinyin": "bù kān yī jī",
    "explanation": "不堪经不起。形容力量薄弱，经不起一击。也形容论点不严密，经不起反驳。"
  },
  {
    "word": "不寒而栗",
    "pinyin": "bù hán ér lì",
    "explanation": "栗畏惧，发抖。不冷而发抖。形容非常恐惧。"
  },
  {
    "word": "不知所措",
    "pinyin": "bù zhī suǒ cuò",
    "explanation": "措安置，处理。不知道怎么办才好。形容处境为难或心神慌乱。"
  },
  {
    "word": "不择手段",
    "pinyin": "bù zé shǒu duàn",
    "explanation": "择选择。指为了达到目的，什么手段都使得出来。"
  },
  {
    "word": "不堪回首",
    "pinyin": "bù kān huí shǒu",
    "explanation": "堪可以忍受；回首回顾，回忆。指对过去的事情想起来就会感到痛苦，因而不忍去回忆。"
  },
  {
    "word": "不合时宜",
    "pinyin": "bù hé shí yí",
    "explanation": "时宜当时的需要和潮流。不适合时代形势的需要。也指不合世俗习尚。"
  },
  {
    "word": "不言而喻",
    "pinyin": "bù yán ér yù",
    "explanation": "喻了解，明白。不用说话就能明白。形容道理很明显。"
  },
  {
    "word": "专横跋扈",
    "pinyin": "zhuān hèng bá hù",
    "explanation": "跋扈霸道，不讲理。专断蛮横，任意妄为，蛮不讲理。"
  },
  {
    "word": "兴师动众",
    "pinyin": "xīng shī dòng zhòng",
    "explanation": "兴发动；众大队人马。旧指大规模出兵。现多指动用很多人力做某件事。"
  },
  {
    "word": "兴致索然",
    "pinyin": "xìng zhì suǒ rán",
    "explanation": "一点儿兴趣都没有。"
  },
  {
    "word": "津津乐道",
    "pinyin": "jīn jīn lè dào",
    "explanation": "津津兴趣浓厚的样子；乐道喜欢谈讲≤有兴趣地说个不停。"
  },
  {
    "word": "彬彬有礼",
    "pinyin": "bīn bīn yǒu lǐ",
    "explanation": "彬彬原意为文质兼备的样子，后形容文雅。形容文雅有礼貌的样子。"
  },
  {
    "word": "依然故我",
    "pinyin": "yī rán gù wǒ",
    "explanation": "形容自己一切跟从前一样，没有变得更好。"
  },
  {
    "word": "念兹在兹",
    "pinyin": "niàn zī zài zī",
    "explanation": "念思念；兹此，这个。泛指念念不忘某一件事情。"
  },
  {
    "word": "楚楚可怜",
    "pinyin": "chǔ chǔ kě lián",
    "explanation": "楚楚植物丛生的样子，也形容痛苦的神情。本指幼松纤弱可爱，后形容女子娇弱的样子。"
  },
  {
    "word": "栩栩如生",
    "pinyin": "xǔ xǔ rú shēng",
    "explanation": "栩栩活泼生动的样子。指艺术形象非常逼真，如同活的一样。"
  },
  {
    "word": "欣喜若狂",
    "pinyin": "xīn xǐ ruò kuáng",
    "explanation": "欣喜快乐；若好象；狂失去控制。形容高兴到了极点。"
  },
  {
    "word": "洋洋洒洒",
    "pinyin": "yáng yáng sǎ sǎ",
    "explanation": "洋洋盛大、众多的样子；洒洒明白、流畅的样子。形容文章或谈话丰富明快，连续不断。"
  },
  {
    "word": "沾沾自喜",
    "pinyin": "zhān zhān zì xǐ",
    "explanation": "形容自以为不错而得意的样子。"
  },
  {
    "word": "滔滔不绝",
    "pinyin": "tāo tāo bù jué",
    "explanation": "滔滔形容流水不断。象流水那样毫不间断。指话很多，说起来没个完。"
  },
  {
    "word": "赫赫有名",
    "pinyin": "hè hè yǒu míng",
    "explanation": "赫赫显著盛大的样子。声名非常显赫。"
  },
  {
    "word": "落井下石",
    "pinyin": "luò jǐng xià shí",
    "explanation": "看见人要掉进陷井里，不伸手救他，反而推他下去，又扔下石头。比喻乘人有危难时加以陷害。"
  },
  {
    "word": "头破血流",
    "pinyin": "tóu pò xuè liú",
    "explanation": "头打破了，血流满面。多用来形容惨败。"
  },
  {
    "word": "井然有序",
    "pinyin": "jǐng rán yǒu xù",
    "explanation": "井然整齐不乱的样子。序次序。整整齐齐，次序分明，条理清楚。"
  },
  {
    "word": "狐假虎威",
    "pinyin": "hú jiǎ hǔ wēi",
    "explanation": "假借↑狸假借老虎的威势。比喻依仗别人的势力欺压人。"
  },
  {
    "word": "守口如瓶",
    "pinyin": "shǒu kǒu rú píng",
    "explanation": "守口紧闭着嘴不讲话。闭口不谈，象瓶口塞紧了一般。形容说话谨慎，严守秘密。"
  },
  {
    "word": "亡命之徒",
    "pinyin": "wáng mìng zhī tú",
    "explanation": "指逃亡的人。也指冒险犯法，不顾性命的人。"
  },
  {
    "word": "刻骨铭心",
    "pinyin": "kè gǔ míng xīn",
    "explanation": "铭刻在心灵深处。形容记忆深刻，永远不忘。"
  },
  {
    "word": "叶落归根",
    "pinyin": "yè luò huī gēn",
    "explanation": "树叶从树根生发出来，凋落后最终还是回到树根。比喻事物总有一定的归宿。多指作客他乡的人最终要回到本乡。"
  },
  {
    "word": "愚不可及",
    "pinyin": "yú bù kě jí",
    "explanation": "愚傻，笨，及比得上。愚蠢得别人比不上。形容极其愚笨。"
  },
  {
    "word": "掩人耳目",
    "pinyin": "yǎn rén ěr mù",
    "explanation": "遮掩别人的耳朵和眼睛。比喻用假象迷惑人，欺骗人。"
  },
  {
    "word": "拔刀相助",
    "pinyin": "bá dāo xiāng zhù",
    "explanation": "旧小说中多指打抱不平。"
  },
  {
    "word": "对症下药",
    "pinyin": "duì zhèng xià yào",
    "explanation": "针对病症用药。比喻针对事物的问题所在，采取有效的措施。"
  },
  {
    "word": "惊心动魄",
    "pinyin": "jīng xīng dòng pò",
    "explanation": "使人神魂震惊。原指文辞优美，意境深远，使人感受极深，震动极大◇常形容使人十分惊骇紧张到极点。"
  },
  {
    "word": "画龙点睛",
    "pinyin": "huà lóng diǎn jīng",
    "explanation": "原形容梁代画家张僧繇作画的神妙◇多比喻写文章或讲话时，在关键处用几句话点明实质，使内容生动有力。"
  },
  {
    "word": "南腔北调",
    "pinyin": "nán qiāng běi diào",
    "explanation": "原指戏曲的南北腔调。现形容说话口音不纯，搀杂着方言。"
  },
  {
    "word": "滥竽充数",
    "pinyin": "làn yú chōng shù",
    "explanation": "滥失实的，假的。不会吹竽的人混在吹竽的队伍里充数。比喻无本领的冒充有本领，次货冒充好货。"
  },
  {
    "word": "自相矛盾",
    "pinyin": "zì xiāng máo dùn",
    "explanation": "矛进攻敌人的刺击武器；盾保护自己的盾牌。比喻自己说话做事前后抵触。"
  },
  {
    "word": "东施效颦",
    "pinyin": "dōng shī xiào pín",
    "explanation": "效仿效；颦皱眉头。比喻胡乱模仿，效果极坏。"
  },
  {
    "word": "塞翁失马",
    "pinyin": "sài wēng shī mǎ",
    "explanation": "塞边界险要之处；翁老头。比喻一时虽然受到损失，也许反而因此能得到好处。也指坏事在一定条件下可变为好事。"
  }
];
export default data;

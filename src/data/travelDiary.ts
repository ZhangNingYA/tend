import diarySource from '../我和猪猪的旅行日记_2026年7月至10月.md?raw';
import kunmingSource from '../我和猪猪的旅行日记_2026年11月.md?raw';

export interface DiaryBlock {
  kind: 'paragraph' | 'subheading' | 'quote';
  text: string;
}

export interface DiaryDay {
  date: string;
  title: string;
  blocks: DiaryBlock[];
}

export interface MemoryPhoto {
  name: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  source?: string;
  author?: string;
  license?: string;
  licenseUrl?: string;
  creditLabel?: string;
  rights?: string;
}

const kunmingUserPhoto = (name: string, alt: string, caption: string, width: number, height: number): MemoryPhoto => ({
  name, alt, caption, width, height,
});

export const memoryPhotos: Record<string, MemoryPhoto> = {
  gaoyou: {
    name: 'gaoyou-street', alt: '高邮南门大街的老街与屋檐',
    caption: '高邮 · 街巷里的慢时光', width: 960, height: 1290,
    source: 'https://commons.wikimedia.org/wiki/File:南门大街_高邮.jpg',
    author: 'Huanokinhejo', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  posthouse: {
    name: 'gaoyou-posthouse', alt: '高邮盂城驿的鼓楼与古建筑',
    caption: '盂城驿 · 再看看牵手走过的地方', width: 1280, height: 852,
    source: 'https://commons.wikimedia.org/wiki/File:盂城驿鼓楼.jpg',
    author: '三猎', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  kungFuSoccer: {
    name: 'kung-fu-soccer-still', alt: '《功夫女足》影片剧照，身穿白色运动服的队员坐在话筒前，右下角保留片名',
    caption: '《功夫女足》 · 还记得一起看电影的那个雨天', width: 1280, height: 853,
    source: 'https://www.1905.com/newgallery/hdpic/1762800.shtml#p7',
    author: '1905电影网', creditLabel: '电影剧照，非影院实拍', rights: '版权归片方及相关权利人',
  },
  xuzhou: {
    name: 'xuzhou-lake', alt: '徐州云龙湖的湖水、山色与岸边景致',
    caption: '云龙湖 · 还记得那天的晚风吗', width: 1280, height: 960,
    source: 'https://commons.wikimedia.org/wiki/File:Yunlong_Lake_20191002.jpg',
    author: 'Sprt98', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  xuzhouStation: {
    name: 'xuzhou-station', alt: '徐州站站房与站前广场，楼顶写着徐州二字',
    caption: '徐州站 · 又在一座城市见到你', width: 1280, height: 960,
    source: 'https://commons.wikimedia.org/wiki/File:徐州火车站站房20230501_01.jpg',
    author: '西安兵马俑', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  yunlongMountain: {
    name: 'yunlong-mountain', alt: '徐州云龙山入口的石牌坊与登山台阶',
    caption: '云龙山 · 第一次一起爬的那座山', width: 1280, height: 960,
    source: 'https://commons.wikimedia.org/wiki/File:云龙山出入口.jpg',
    author: 'Sprt98', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  yunlongOverlook: {
    name: 'yunlong-overlook', alt: '站在徐州云龙山上远眺云龙湖与周围山色',
    caption: '云龙山远眺 · 山下就是云龙湖', width: 1280, height: 960,
    source: 'https://commons.wikimedia.org/wiki/File:从云龙山俯视云龙湖.jpg',
    author: 'Sprt98', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  hanCulture: {
    name: 'han-culture', alt: '徐州汉文化景区内刘氏宗祠的屋檐与开阔庭院',
    caption: '汉文化景区 · 刘氏宗祠', width: 1280, height: 960,
    source: 'https://commons.wikimedia.org/wiki/File:徐州汉文化景区刘氏宗祠_2.jpg',
    author: 'H2v5o68z', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  hanWarriors: {
    name: 'han-warriors', alt: '徐州汉兵马俑博物馆二号坑内的汉代陶俑',
    caption: '汉文化景区 · 汉兵马俑', width: 1280, height: 853,
    source: 'https://commons.wikimedia.org/wiki/File:Han_Terracotta_Warriors,_Pit_2,_Han_Tomb_of_Liu_Wu,_King_of_Chu_(10082994123).jpg',
    author: 'Gary Todd', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  hongmen: {
    name: 'taishan-hongmen-recent', alt: '蓝天下泰山红门的红墙门洞、飞云阁和沿登山路前行的游客',
    caption: '红门 · 从这里开始，一步一步往上走', width: 1280, height: 1707,
    source: 'https://you.ctrip.com/travels/taian746/4165544.html',
    author: '行走山水之间 / 携程', creditLabel: '地点回望 · 2025年4月登山游记配图', rights: '版权归原摄影者',
  },
  zhongtianmen: {
    name: 'taishan-zhongtianmen-recent', alt: '泰山中天门完整石坊，背后是青山、亭阁与蓝天白云',
    caption: '中天门 · 登山路上的地点回望', width: 1080, height: 1440,
    source: 'https://dzrb.dzng.com/general/1/DZHN781939XXRKSPIRRP',
    author: '许若晨 / 大众新闻', rights: '版权归原摄影者',
  },
  nantianmen: {
    name: 'taishan-nantianmen-recent', alt: '蓝天白云下的泰山南天门，红墙黄瓦、石阶和沿途树木清晰可见',
    caption: '南天门 · 以前觉得很远，后来真的到了', width: 1280, height: 1706,
    source: 'https://you.ctrip.com/travels/taian746/4165544.html',
    author: '行走山水之间 / 携程', creditLabel: '地点回望 · 2025年4月登山游记配图', rights: '版权归原摄影者',
  },
  yuhuangding: {
    name: 'taishan-yuhuangding-recent', alt: '蓝天下泰山玉皇顶的红墙入口，门额上的敕修玉皇顶字样清晰可见',
    caption: '玉皇顶 · 终于牵着手，一起登顶', width: 1280, height: 960,
    source: 'https://m.ctrip.com/webapp/you/comment/detail/5142/11/822220883.html',
    author: '峰中幻想 / 携程', creditLabel: '地点回望 · 发布于2026.09.11', rights: '版权归原摄影者',
  },
  taian: {
    name: 'taishan-back', alt: '穿着绿色外套，站在泰山上看远处的猪猪',
    caption: '这一次，跟着厉害猪一起往上走。', width: 1200, height: 1600,
  },
  selfie: {
    name: 'taishan-us', alt: '登山时靠在一起的我们',
    caption: '好不容易见面，当然要靠近一点。', width: 1600, height: 1200,
  },
  skyStreet: {
    name: 'taishan-street', alt: '泰山天街上的人群和远处的山色',
    caption: '人好多，但我们一直在一起。', width: 1600, height: 1200,
  },
  mountains: {
    name: 'taishan-view', alt: '从泰山望出去的层叠山峦',
    caption: '以前觉得很远的地方，我们真的一起到了。', width: 1600, height: 1200,
  },
  kunmingDianchi: kunmingUserPhoto('kunming-user-04', '滇池上空飞过的海鸥，远处是山和开阔的湖面', '海埂大坝 · 远处的山和水', 1800, 1350),
  kunmingDounan: kunmingUserPhoto('kunming-user-13', '昆明花市里一排排明亮的摊位和鲜花', '斗南 · 你带我看的昆明夜晚', 1800, 1350),
  kunmingBlueSky: kunmingUserPhoto('kunming-user-01', '蓝天下的昆明街景和建筑', '昆明 · 午后的蓝天', 1350, 1800),
  kunmingToyOne: kunmingUserPhoto('kunming-user-02', '手里拿着海底捞的小玩具', '海底捞 · 一人一个小玩具', 1350, 1800),
  kunmingToyTwo: kunmingUserPhoto('kunming-user-03', '手里拿着另一个海底捞的小玩具', '海底捞 · 像小朋友一样开心', 1350, 1800),
  kunmingSeagullWide: kunmingUserPhoto('kunming-user-05', '滇池上成群飞过的海鸥和远山', '海埂大坝 · 海鸥和远山', 1800, 1350),
  kunmingSeagullWideTwo: kunmingUserPhoto('kunming-user-06', '湖面上飞过的海鸥和远处的山', '海埂公园 · 又多看了一会儿', 1800, 1350),
  kunmingSeagullFlight: kunmingUserPhoto('kunming-user-07', '一只海鸥掠过湖面', '海埂公园 · 飞过湖面的海鸥', 1800, 1350),
  kunmingSeagullWideThree: kunmingUserPhoto('kunming-user-08', '海鸥和水面连成一片', '海埂公园 · 风一直吹着', 1800, 1350),
  kunmingSeagullVertical: kunmingUserPhoto('kunming-user-09', '湖面和天空中的海鸥', '海埂公园 · 风从湖面吹过来', 1350, 1800),
  kunmingSeagullPair: kunmingUserPhoto('kunming-user-10', '两只海鸥在湖面上飞过', '海埂公园 · 一起看了很久', 1350, 1800),
  kunmingSeagullWater: kunmingUserPhoto('kunming-user-11', '远处的海鸥和开阔的湖面', '海埂公园 · 湖面很开阔', 1800, 1350),
  kunmingNight: kunmingUserPhoto('kunming-user-12', '夜晚亮起灯光的建筑', '1903 · 天黑以后还在逛', 1440, 1800),
  kunmingNightLights: kunmingUserPhoto('kunming-user-38', '夜色里亮起灯光的景区建筑', '夜里 · 灯一盏一盏亮起来', 1800, 1350),
  kunmingFlowerAisle: kunmingUserPhoto('kunming-user-14', '斗南花市里摆满鲜花的通道', '斗南 · 花市里的灯', 1800, 1350),
  kunmingFlowerClose: kunmingUserPhoto('kunming-user-15', '花市里一束束颜色鲜亮的花', '斗南 · 走近一点看花', 1350, 1800),
  kunmingFlowerWide: kunmingUserPhoto('kunming-user-16', '从高处看到的斗南花市', '斗南 · 人群和花都亮着', 1800, 1350),
  kunmingFlowerStall: kunmingUserPhoto('kunming-user-17', '斗南花市里热闹的摊位', '斗南 · 逛到很晚', 1800, 1350),
  kunmingDinner: kunmingUserPhoto('kunming-user-18', '桌上摆着一起吃的晚饭', '那天晚上 · 辣一点也没关系', 1800, 1350),
  kunmingHomeMeal: kunmingUserPhoto('kunming-user-21', '一份在住处吃的饭菜', '一起吃饭 · 普通的一顿也记得', 1350, 1800),
  kunmingArrival: kunmingUserPhoto('kunming-user-23', '刚到达昆明时看到的室内车站通道和灯光', '刚到昆明 · 先把这一程收好', 1013, 1800),
  kunmingChocolate: kunmingUserPhoto('kunming-user-24', '高铁上带着的一盒巧克力', '高铁上 · 给你的巧克力', 1164, 1800),
  kunmingHaidilaoOne: kunmingUserPhoto('kunming-user-25', '海底捞桌上摆着一起点的菜', '海底捞 · 点了很多喜欢的东西', 1800, 1350),
  kunmingHaidilaoTwo: kunmingUserPhoto('kunming-user-26', '从上方拍下的海底捞餐桌', '海底捞 · 一起吃完再慢慢走', 1350, 1800),
  kunmingToyExtra: kunmingUserPhoto('kunming-user-27', '手里拿着颜色鲜亮的小玩具', '那天 · 手里都有一个小东西', 1350, 1800),
  kunmingNoodles: kunmingUserPhoto('kunming-user-31', '早上去海埂大坝前摆在桌上的两碗米线', '去海埂大坝前 · 早上吃的米线', 1350, 1800),
  kunmingSeagullHand: kunmingUserPhoto('kunming-user-32', '手边飞过的海鸥和湖面', '海埂公园 · 伸手就能碰到风', 1206, 1607),
  kunmingPark: kunmingUserPhoto('kunming-user-33', '公园里可以坐下休息的地方', '海埂公园 · 走累了就坐一会儿', 1350, 1800),
  kunmingSeagullPark: kunmingUserPhoto('kunming-user-34', '湖边和海鸥一起出现的风景', '海埂公园 · 沿着湖边慢慢走', 1350, 1800),
  kunmingSeagullLake: kunmingUserPhoto('kunming-user-35', '成群海鸥飞过湖面', '海埂公园 · 到处都是海鸥', 1800, 1350),
  kunmingSeagullPerson: kunmingUserPhoto('kunming-user-36', '湖边有人和海鸥一起停留', '海埂公园 · 留下一个下午', 1350, 1800),
  kunmingSunset: kunmingUserPhoto('kunming-user-37', '傍晚的天空和远处的剪影', '傍晚 · 风慢慢凉下来', 1800, 1013),
  kunmingSunsetWide: kunmingUserPhoto('kunming-user-29', '蓝天下的树影和街边风景', '傍晚 · 路上也有好看的天', 1800, 1350),
  kunmingSunsetVertical: kunmingUserPhoto('kunming-user-30', '山和天空交界处的晚霞', '傍晚 · 天色慢慢变软', 1350, 1800),
  kunming1903: kunmingUserPhoto('kunming-user-39', '夜晚亮起灯的街区招牌', '1903 · 走到夜色里', 1800, 1350),
  kunmingClouds: kunmingUserPhoto('kunming-user-41', '云层和阳光交错的天空', '路上 · 抬头看见的云', 1350, 1800),
  kunmingRoadSky: kunmingUserPhoto('kunming-user-28', '蓝天下的街道和建筑', '路上 · 一起经过的街景', 1350, 1800),
  kunmingRoad: kunmingUserPhoto('kunming-user-42', '城市道路和路边的树影', '路上 · 慢慢往前走', 1800, 1350),
  kunmingXiaolongbao: kunmingUserPhoto('kunming-user-40', '1903 商场晚上吃的小笼包', '1903 · 晚上吃的小笼包', 1800, 1350),
  kunmingDryPot: kunmingUserPhoto('kunming-user-43', '最后两天在楼下吃的干锅', '最后的上午 · 下楼吃了干锅', 1350, 1800),
  kunmingRecipeOne: kunmingUserPhoto('kunming-user-19', '手机里记录的一道菜谱画面', '一起做饭 · 看着菜谱慢慢做', 1350, 1800),
  kunmingRecipeTwo: kunmingUserPhoto('kunming-user-20', '手机里记录的另一道菜谱画面', '一起做饭 · 下一道也试试看', 1350, 1800),
  kunmingFruit: kunmingUserPhoto('kunming-user-44', '盒子里装着切好的水果', '水果 · 留给你的那一份', 1350, 1800),
  kunmingMealTwo: kunmingUserPhoto('kunming-user-45', '住处里的几份饭菜', '一起吃饭 · 最普通也最喜欢', 1350, 1800),
  kunmingParkTicket: kunmingUserPhoto('kunming-user-46', '手里拿着七彩云南欢乐世界的门票', '七彩云南欢乐世界 · 那天的门票', 1350, 1800),
  kunmingShowOne: kunmingUserPhoto('kunming-user-47', '舞台上亮着蓝紫色灯光的演出', '七彩云南欢乐世界 · 看了一场演出', 1350, 1800),
  kunmingShowTwo: kunmingUserPhoto('kunming-user-48', '舞台上的多人演出', '七彩云南欢乐世界 · 灯亮起来', 1800, 1350),
  kunmingParkBuilding: kunmingUserPhoto('kunming-user-49', '户外景区里有屋檐和树木的建筑', '七彩云南欢乐世界 · 走到天黑', 1800, 1350),
  kunmingMealThree: kunmingUserPhoto('kunming-user-50', '桌上摆着几道家常菜', '回去以后 · 再一起吃一顿', 1350, 1800),
  kunmingRoom: kunmingUserPhoto('kunming-user-51', '昆明民宿客厅、沙发和窗边的明亮室内', '民宿里的第一晚 · 阳光照进客厅', 1206, 935),
  kunmingSnacks: kunmingUserPhoto('kunming-user-52', '放在一起的零食和小点心', '带来的小东西', 1800, 1013),
  kunmingBedding: kunmingUserPhoto('kunming-user-53', '房间里的床铺和小玩偶', '房间里 · 和你一起待着', 1800, 1013),
};

export const tripMeta = [
  {
    id: 'gaoyou', slug: 'gaoyou-trip', number: '01', city: '高邮', english: 'GAOYOU',
    title: '晚一点，\n也没关系。', date: '2026.07.18 — 07.20', month: 'JUL', day: '18',
    place: '江苏 · 高邮 / 淮安', duration: '三天两晚', theme: '雨天、乌龙茶，还有黏人猪',
    intro: '每次见面都盼了很久。好不容易见面，就想一直黏在一起，结果每次都发现时间不够用了。',
    quote: '其实也没做什么特别的事情，就是两个人手牵着手走走看看，但现在想起来，还是觉得很甜。',
    photo: memoryPhotos.gaoyou,
    dayNotes: ['终于接到我的女朋友', '雨天也有好喝的乌龙茶', '再多陪我一会儿'],
  },
  {
    id: 'xuzhou', slug: 'xuzhou-trip', number: '02', city: '徐州', english: 'XUZHOU',
    title: '云龙湖边\n的晚风。', date: '2026.08.22 — 08.24', month: 'AUG', day: '22',
    place: '江苏 · 徐州', duration: '三天两晚', theme: '第一次住民宿，第一次一起爬云龙山',
    intro: '一起骑电动车、逛云龙湖、吹晚风、听歌。还有我傻乎乎背去的一大瓶椰汁，和两个人一开始居然都不会撑太阳伞的小插曲。',
    quote: '也不知道为什么，明明每天都待在一起，还是总觉得时间不够用。',
    photo: memoryPhotos.xuzhou,
    dayNotes: ['把行李放下，把日子放慢', '休息休息！等会儿等会儿！', '怎么这么快又要分别了'],
  },
  {
    id: 'taian', slug: 'taian-trip', number: '03', city: '泰安', english: 'TAI’AN',
    title: '牵着手，\n一起到山顶。', date: '2026.10.03 — 10.06', month: 'OCT', day: '03',
    place: '山东 · 泰安 / 泰山', duration: '四天三晚', theme: '从红门到玉皇顶，一步一步',
    intro: '南天门曾经看起来那么遥远，但我们还是一步一步走到了。希望以后的生活也是这样。',
    quote: '也许以后，我们还会遇到许多看起来遥不可及的事情，但只要两个人一起努力，也都能够慢慢抵达。',
    photo: memoryPhotos.taian,
    dayNotes: ['有一只精心准备的贴心猪', '这次，臭猪居然爬得比我快', '哪里都不去，就这样照顾你', '还有好多话，舍不得说完'],
  },
  {
    id: 'kunming', slug: 'kunming-trip', number: '04', city: '昆明', english: 'KUNMING',
    title: '和你在昆明，\n七天还不够。', date: '2026.11.15 — 11.21', month: 'NOV', day: '15',
    place: '云南 · 昆明', duration: '七天六晚', theme: '海鸥、斗南和舍不得分别的七天',
    intro: '',
    quote: '这七天过得太快了。我们一起做了很多普通的小事，却还是觉得时间不够。',
    photo: memoryPhotos.kunmingDianchi,
    dayNotes: ['终于又见到你', '一起去看滇池的晚风', '海鸥会记住我们的手', '晚上再去斗南看花', '第一次一起做饭', '一起把游乐园玩到天黑', '舍不得分别的一天'],
  },
] as const;

export type TripId = typeof tripMeta[number]['id'];

function makeBlock(text: string): DiaryBlock {
  const bold = text.match(/^\*\*(.+)\*\*$/s)?.[1];
  return {
    kind: bold?.includes('｜') ? 'subheading' : bold && bold.length > 24 ? 'quote' : 'paragraph',
    text,
  };
}

// The supplied manuscript is the single source of truth: no hand-copied excerpts.
function parseManuscript(source: string) {
  const entries: DiaryDay[][] = [[], [], []];
  const afterword: DiaryBlock[] = [];
  const sections = source.replace(/\r\n/g, '\n').split(/\n(?=# )/);
  const introduction = sections[0].split(/\n\s*\n/).map((p) => p.trim())
    .filter((p) => p && !p.startsWith('#') && !p.startsWith('**') && p !== '---').map(makeBlock);
  let tripIndex = 0;
  for (const section of sections) {
    if (/^# 第[一二三]篇/.test(section)) {
      const daySections = section.split(/\n(?=## )/).slice(1);
      entries[tripIndex] = daySections.map((day) => {
        const [heading, ...body] = day.trim().split('\n');
        const [date, ...title] = heading.replace(/^## /, '').split('｜');
        return {
          date, title: title.join('｜'),
          blocks: body.join('\n').split(/\n\s*\n/).map((p) => p.trim())
            .filter((p) => p && p !== '---').map(makeBlock),
        };
      });
      tripIndex++;
    } else if (section.startsWith('# 写在三次旅行之后')) {
      afterword.push(...section.split('\n').slice(1).join('\n').split(/\n\s*\n/)
        .map((p) => p.trim()).filter(Boolean).map(makeBlock));
    }
  }
  if (entries.map((days) => days.length).join(',') !== '3,3,4' || !afterword.length) {
    throw new Error('旅行原稿的章节结构已改变，请检查三篇日记与旅行后记。');
  }
  return { entries, afterword, introduction };
}

function parseTripManuscript(source: string) {
  return source.replace(/\r\n/g, '\n').split(/\n(?=## )/).slice(1).map((section) => {
    const [heading, ...body] = section.trim().split('\n');
    const [date, ...title] = heading.replace(/^## /, '').split('｜');
    return {
      date,
      title: title.join('｜'),
      blocks: body.join('\n').split(/\n\s*\n/).map((paragraph) => paragraph.trim())
        .filter((paragraph) => paragraph && paragraph !== '---').map(makeBlock),
    };
  });
}

const manuscript = parseManuscript(diarySource);
const kunmingDays = parseTripManuscript(kunmingSource);
if (kunmingDays.length !== 7) throw new Error('昆明旅行原稿的章节结构已改变，请检查七天日记。');
export const trips = tripMeta.map((meta, index) => ({ ...meta, days: index < manuscript.entries.length ? manuscript.entries[index] : kunmingDays }));
export const travelAfterword = manuscript.afterword;
export const travelIntroduction = manuscript.introduction;

// This manuscript uses paragraphs and bold spans only. Escape HTML before formatting.
export function diaryInline(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

export const anniversaryLetter = [
  '猪猪，一周年快乐呀。',
  '回头看这一年，有很多事情都让我觉得，能和你在一起，真的很幸运。',
  '这一年，让我记得最深的一件事，是那次明明你自己也很生气，却还是主动来哄我，舍不得看我难过。想到这些，我就觉得自己被你好好地喜欢着。你的情绪和委屈，我也想更认真地放在心上。以后我想更早一点走向你，主动抱抱你、哄哄你，让你也能安心地依赖我。',
  '猪猪，其实你也把我照顾得特别好。你主动给我涂药的时候，那些细心照顾我的小动作，我都记得。被你这样惦记着、心疼着，我也觉得很安心。每次要分开，你总是不听我的，还是要送我。怎么这么黏人呀，猪猪。可我又知道，你就是舍不得，想再多陪我一会儿。我也一样，每次分别，都还想和你多待一会儿。',
  '我也好喜欢那些只有我们知道的小事。一颗一颗喂我的猪猪吃坚果，两个人凑在一起吃同一碗面。明明都是很普通的东西，和你一起吃，就觉得格外好吃。',
  '还有你把脑袋埋在我肚子上的时候，我就只想再多抱你一会儿。怎么会有一只猪，明明已经抱在怀里了，还是让我觉得怎么都抱不够呀。总想再靠近一点，再抱久一点，最好时间也跟着慢下来，让我们不用那么快就说再见。',
  '和你一起旅行，我记住了风景，也记住了我们一起面对事情的样子。遇到困难，你总愿意耐心地和我一起解决。因为有你陪着，我也更愿意稳下来，和你一起想办法，一件一件把事情做好。那些一起走过的路、一起处理的小麻烦，都让我越来越期待我们的以后。',
  '第二年，我们继续往前走吧。',
  '继续去想去的地方，见更多的风景，也认真过好每一次见面。一起克服眼前的困难，照顾好身体，做好各自正在努力的事情。你累的时候，我多照顾你一点；我遇到困难的时候，也好好和你说。我们慢慢学会更懂彼此，把喜欢放进每天做得到的小事里。',
  '我想和你一起变得更好，走得更远。以后回头看，希望我们会发现，曾经觉得很难的事情，已经被我们牵着手走过去了，而身边还是熟悉的那个人。',
  '谢谢你这一年的喜欢、耐心和舍不得。',
  '第二年，也继续牵着我吧，猪猪。我也会好好牵着你。',
];

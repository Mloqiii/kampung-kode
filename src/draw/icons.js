// Small pixel icons for buttons and bars, 12 by 12.
import { P, grid } from './sprites.js';
const pal = { K: P.ink, W: P.white, R: P.red, r: P.redD, Y: P.yellow, y: P.yellowD, G: P.leaf, g: P.greenD, B: P.blue, b: P.sky, w: P.woodL, d: P.woodD, S: P.greyL, s: P.grey, O: P.orange, V: '#8d55c7', p: P.pink };
export const icons = {
  home: ['.....RR.....', '....RRRR....', '...RRRRRR...', '..RRRRRRRR..', '.RRRRRRRRRR.', 'RRRRRRRRRRRR', '..wwwwwwww..', '..wYYwwddw..', '..wYYwwddw..', '..wwwwwddw..', '..wwwwwddw..', '............'],
  food: ['....S..S....', '...S..S.....', '....S..S....', '............', '..YWWWWWWR..', '.WWWWWWWWWW.', 'BBBBBBBBBBBB', '.BWBBWBBWBB.', '.BBBBBBBBBB.', '..BBBBBBBB..', '....BBBB....', '...BBBBBB...'],
  jobs: ['............', '.KKKKKKKKKK.', '.KbbbbbbbbK.', '.KbGGbbbbbK.', '.KbbbYYYbbK.', '.KbWWWbbbbK.', '.KbbbbbbbbK.', '.KKKKKKKKKK.', '............', 'SSSSSSSSSSSS', 'sSsSsSsSsSsS', 'ssssssssssss'],
  arcade: ['....RRR.....', '....RpR.....', '....RRR.....', '.....s......', '.....s......', '.....s......', '..KKKsKKKKK.', '.KVVVVVVVVVK', '.KVYVVVVGVVK', '.KVVVVVVVVVK', '.KKKKKKKKKKK', '............'],
  tower: ['...G....G...', '....G..G....', '...KKKKKK...', '..KRWKKWRK..', 'G.KKKKKKKK.G', '.GRRRKKRRRG.', '..RRRKKRRR..', 'GGRKRKKRKRGG', '..RRRKKRRR..', '.GRRKKKKRRG.', 'G..RRKKRR..G', '....RRRR....'],
  shop: ['....dddd....', '...d....d...', '...d....d...', '.YYYYYYYYYY.', '.YYYYYYYYYY.', '.YYYRYYRYYY.', '.YYYYYYYYYY.', '.YYRYYYYRYY.', '.YYYRRRRYYY.', '.YYYYYYYYYY.', '.yyyyyyyyyy.', '............'],
  bag: ['....dddd....', '...d....d...', '..wwwwwwww..', '.wwwwwwwwww.', '.wddddddddw.', '.wwwwYYwwww.', '.wwwwYYwwww.', '.wwwwwwwwww.', '.wwwwwwwwww.', '.wwwwwwwwww.', '..wwwwwwww..', '............'],
  map: ['............', 'WWW.....WWW.', 'WWGWWSSSWWWW', 'WGGWWSSSWRWW', 'WGGGWSRSWWRW', 'WWGWWSSRRWWW', 'WWWWWSSSWWWW', 'WbbWWSSSWGGW', 'WbbbWSbSWGGW', 'WWbbWbbSWWWW', '.WWW.SSS.WWW', '............'],
  coin: ['...yyyyyy...', '..yYYYYYYy..', '.yYYWYYYYYy.', 'yYYWYyyYYYYy', 'yYWYYyyYYYYy', 'yYYYYyyYYYYy', 'yYYYYyyYYYYy', 'yYYYYyyYYYYy', 'yYYYYyyYYYYy', '.yYYYYYYYYy.', '..yYYYYYYy..', '...yyyyyy...'],
  ticket: ['............', '............', 'BBBBBBBBBBBB', 'BbbbbbWbbbbB', '.BbYbbbbbbB.', '..bYYbWbbb..', '..YYYYbbbb..', '.BbYYbWbbbB.', 'BbbbbbbbbbbB', 'BBBBBBBBBBBB', '............', '............'],
  bolt: ['......YYY...', '.....YYY....', '....YYY.....', '...YYY......', '..YYYYYYY...', '..YYYYYYY...', '.....YYY....', '....YYY.....', '...YYY......', '..YYY.......', '..YY........', '..Y.........'],
  star: ['.....YY.....', '.....YY.....', '....YYYY....', 'YYYYYYYYYYYY', '.YYYYYYYYYY.', '..YYYYYYYY..', '...YYYYYY...', '..YYYYYYYY..', '..YYYyyYYY..', '.YYy....yYY.', '.Yy......yY.', '............'],
  flame: ['.....R......', '....RR......', '....RRR..R..', '...RROR.RR..', '..RROORRRR..', '..ROOOORRR..', '.RROOYOORR..', '.ROOYYOOOR..', '.ROYYYYOOR..', '.RROYWYOR...', '..RROYORR...', '...RRRR.....'],
  sun: ['.....YY.....', '.Y...YY...Y.', '..Y......Y..', '....YYYY....', '...YYYYYY...', 'YY.YYYYYY.YY', 'YY.YYYYYY.YY', '...YYYYYY...', '....YYYY....', '..Y......Y..', '.Y...YY...Y.', '.....YY.....'],
  cup: ['.YYYYYYYYYY.', 'YYWYYYYYYyYY', 'Y.YWYYYYyy.Y', 'Y.YWYYYYyy.Y', '.YYYYYYYyyY.', '...YYYYyy...', '....YYyy....', '.....yy.....', '.....yy.....', '....yyyy....', '..dddddddd..', '..dddddddd..'],
  gear: ['....sSSs....', '.ss.SSSS.ss.', '.sSSSSSSSSs.', '..SSSSSSSS..', 'sSSSKKKKSSSs', 'SSSSK..KSSSS', 'SSSSK..KSSSS', 'sSSSKKKKSSSs', '..SSSSSSSS..', '.sSSSSSSSSs.', '.ss.SSSS.ss.', '....sSSs....'],
  data: ['............', '..........G.', '.........GG.', '........G.G.', '..K....G....', '..K.G.G.BB..', '..K.GG..BB..', '..K.YY..BB..', '..K.YY..BB..', '..KKKKKKKK..', '............', '............'],
  bus: ['............', '.RRRRRRRRRR.', '.RbbRbbRbbR.', '.RbbRbbRbbR.', '.RbbRbbRbbR.', '.RRRRRRRRRR.', '.RYYYYYYYYR.', '.RRRRRRRRRR.', '..KK....KK..', '..KK....KK..', '............', '............'],
  menu: ['............', '............', '.KKKKKKKKKK.', '.KKKKKKKKKK.', '............', '.KKKKKKKKKK.', '.KKKKKKKKKK.', '............', '.KKKKKKKKKK.', '.KKKKKKKKKK.', '............', '............'],
  full: ['............', '.KKKK..KKKK.', '.KK......KK.', '.K.K....K.K.', '.K........K.', '............', '............', '.K........K.', '.K.K....K.K.', '.KK......KK.', '.KKKK..KKKK.', '............'],
  case: ['...KKKK.....', '..KbbbbK....', '.KbWWbbbK...', '.KbWbbbbK...', '.KbbbbbbK...', '.KbbbbbbK...', '..KbbbbK....', '...KKKKdd...', '.......ddd..', '........ddd.', '.........dd.', '............'],
  biz: ['............', '.RWRWRWRWRW.', '.RWRWRWRWRW.', '.R.W.R.W.R..', '.wwwwwwwwww.', '.wYYYwwdddw.', '.wYYYwwdddw.', '.wYYYwwdddw.', '.wwwwwwdddw.', '.wwwwwwdddw.', '.dddddddddd.', '............'],
};
export const icon = (c, name) => grid(c, icons[name], pal, 0, 0);

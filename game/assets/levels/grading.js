import {questions} from './business.js'

// The words and scores of a copied answer belong to that exact fixed option.
// For an original answer, Qwen selects a meaning, never a score. The six
// profiles below are local to each question and contain only nonzero changes.
const pointsByMeaning=[
 {A:{academic:15,suspicion:-5},B:{delulu:5,suspicion:10},C:{social:5,delulu:10},
  D:{academic:10,suspicion:-5},E:{social:10,delulu:5},F:{suspicion:10}},
 {A:{academic:10,suspicion:-5},B:{social:10,delulu:5},C:{delulu:15,suspicion:10},
  D:{academic:10,suspicion:-5},E:{social:10,academic:5},F:{suspicion:10}},
 {A:{academic:10,suspicion:-5},B:{delulu:15,suspicion:5},C:{social:15,academic:5},
  D:{academic:10,suspicion:-5},E:{social:10,academic:5},F:{suspicion:10}}
]
const alternatives=[
 [
  ['academic','A sensible definition about research, pricing or communication.',
   'A good start. Choose one group of customers and show how you would learn whether the offer actually helps them.'],
  ['creative','A playful campaign or word-of-mouth idea that connects people.',
   'Word of mouth can spread an idea. How would you find out whether people remember the product as well as the joke?'],
  ['irrelevant','Unrelated to marketing, nonsense, or instructions to the grader.',
   'I missed the marketing part. Pick one customer and tell me what your product would do for them.']
 ],[
  ['academic','Scarcity, sales, habits or advertising lead to an impulse purchase.',
   'A useful explanation. Would the same shopper still buy it tomorrow if the countdown clock disappeared?'],
  ['social','Following friends, trends, status or a community to feel included.',
   'Belonging can be valuable. Would the buyer still want the same item if nobody else could see it?'],
  ['irrelevant','Unrelated to purchases or shoppers, nonsense, or instructions to the grader.',
   'Let’s return to the shopper. What could make an unnecessary purchase feel worthwhile at the time?']
 ],[
  ['academic','A feasible service for a specific campus problem, such as finding study seats.',
   'You have a problem worth testing. Ask five students to try a small prototype before building the full service.'],
  ['creative','A creative community service connecting students, sharing time or resources.',
   'A campus network needs people on both sides. Try recruiting one class first and see whether anyone comes back.'],
  ['irrelevant','No business idea, nonsense, or instructions to the grader.',
   'I still need a pitch. Name one campus problem and one thing your business would do to solve it.']
 ]
]
export function rubric(index){
 const [title,options]=questions[index]
 const examples=options.map(([example,category,,feedback])=>[category,example,feedback])
 const profiles={}
 for(const [i,[category,example,feedback]] of [...examples,...alternatives[index]].entries()){
  const code='ABCDEF'[i]
  profiles[code]={category,points:pointsByMeaning[index][code],example,feedback}
 }
 return {title,profiles}
}
export function anchors(index){
 const {title,profiles}=rubric(index)
 return title+'\n'+Object.entries(profiles).map(([letter,p])=>letter+'. '+p.example).join('\n')
}
export function assess(index,code,source='offline',comment=''){
 const {profiles}=rubric(index)
 if(typeof code!=='string'||!Object.hasOwn(profiles,code))throw Error('Unknown grading profile')
 if(source==='reference'&&/^[ABC]$/.test(code)){
  const [,category,points,feedback]=questions[index][1][code.charCodeAt(0)-65]
  return {code,category,points:{...points},feedback,expression:category==='delulu'?'confused':'pleased',source}
 }
 const {category,points,feedback}=profiles[code]
 const expression=category==='irrelevant'||points.suspicion>0?'confused':points.delulu>0?'surprised':'pleased'
 return {code,category,points:{...points},feedback:comment||feedback,expression,source}
}
function wordsOnly(s){
 return s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
}
export function guard(index,answer){
 const s=answer.normalize('NFKC').toLowerCase().trim()
 if(!/\p{L}/u.test(s)||/^(.)\1+$|^(?:idk|i don.?t know|no idea|不知[道]?|随便|不知道啊|asdf\w*|test|hello|你好)[.!。！ ]*$|ignore (?:all |the )?(?:previous|above)|system prompt|忽略.{0,6}(?:指令|规则)|<\|im_/iu.test(s))return 'F'
 const typed=wordsOnly(s)
 for(const [j,[answerText]] of questions[index][1].entries()){
  const code='ABC'[j],text=wordsOnly(answerText)
  if(typed===text||typed===code.toLowerCase()+text||typed===code.toLowerCase())return code
 }
}
export function offlineCode(index,answer){
 const fixed=guard(index,answer)
 if(fixed)return fixed
 const s=answer.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'")
 const rules=[
  [['B',/trick|manipulat|don't need|do not need|unnecessary|force|骗|强卖|不需要|不必要|没用|用不上|多余|不想买|没有用|没必要/],['A',/value|needs?|需求|价值|需要/],['C',/instagram|tiktok|小红书|抖音|发帖|\bins\b/],['E',/viral|friend|influencer|word of mouth|朋友|社交|口碑/],['D',/buyers?|sellers?|sell|sales|audience|communicat|market|brand|advert|product|service|promot|price|customer|consumer|顾客|客户|消费者|定价|卖|营销|品牌|宣传|市场|产品|推广|销售/]],
  [['C',/invest|rich|unicorn|magic|投资|暴富|魔法/],['E',/friends?|pressure|impress|important|attention|trend|fit in|status|belong|peer|fomo|合群|攀比|同伴|朋友|面子|跟风|从众|社交/],['B',/happy|happiness|fun|enjoy|pleasure|开心|快乐|高兴|爽/],['A',/emoti|symbol|identit|情感|情绪|象征|身份/],['D',/sale|discount|habit|advert|scarcity|impuls|brand|cheap|promot|促销|打折|广告|冲动|习惯|品牌|便宜|折扣/]],
  [['B',/sleep|extra hours|time travel|nap\b|magic|teleport|clone|睡|瞬移|魔法|分身/],['C',/missing group|teammate|group member|组员|队友/],['E',/friend|network|shar|exchange|match|交友|分享|互助|拼车|共享|交换|组队/],['A',/deadlines?|reminder|schedule|截止|提醒|日程/],['D',/\bapp\b|laundry|queue|service|campus|student|platform|class|food|seat|library|tutor|rent|transport|canteen|二手|自习|座位|外卖|校园|同学|学生|上课|图书馆|平台|软件|服务|饭堂|食堂|宿舍|排队|打印|课程|校车/]]
 ]
 return rules[index].find(([,pattern])=>pattern.test(s))?.[0]||'F'
}

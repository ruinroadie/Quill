/* ================= social/demo.js : demo data for the Social Hub preview =================
   Nothing here comes from the server yet: people, posts, vulcans, trades and badges are made up so the hub can be
   tried out. "You" are mila.ink. Once the server knows cards, books, trades and ranks, hub.js reads them from there. */
const DEMO=(()=>{
/* little line drawings (box 100 × 125) instead of real pictures */
const ART={
girl:'M38 40c2-14 24-16 28-3 4 11 0 24-8 30-7 4-15 3-19-4s-5-15-1-23zM38 40c-10 3-18 16-16 32M64 38c10 0 18 10 20 24M28 32c16-10 42-15 66-5M22 46c20-14 46-16 70-4M36 80c-5 15-7 30-5 45M68 80c5 15 6 32 5 45',
storm:'M15 50c0-15 25-20 30-8 8-14 35-8 32 8 10 2 10 16-2 16H22c-10 0-12-14-7-16zM50 70l-8 18h12l-8 20M30 72l-4 8M72 72l-4 8',
tree:'M50 115V60M50 60c-20-5-30-25-15-40 5-10 25-10 30 0 15 15 5 35-15 40M30 75l20-10 20 10M42 115h16',
wave:'M10 80c15-15 25-15 40 0s25 15 40 0M10 95c15-15 25-15 40 0s25 15 40 0M60 30a12 12 0 100 .1',
kite:'M60 20l20 25-20 30-20-30zM60 75c-5 15 5 25-5 40M55 90l-8 3M58 102l-8 3',
bird:'M20 60c10-10 20-10 30 0 10-10 20-10 30 0M35 85c6-6 12-6 18 0 6-6 12-6 18 0M55 35c4-4 8-4 12 0 4-4 8-4 12 0',
mill:'M50 120V60M50 60l-25-25M50 60l25-25M50 60l-25 25M50 60l25 25M40 120h20',
moth:'M50 35v55M50 45c-20-20-40-10-35 10 4 15 25 10 35-5M50 45c20-20 40-10 35 10-4 15-25 10-35-5M50 65c-15 5-25 20-15 30 8 6 15-10 15-20M50 65c15 5 25 20 15 30-8 6-15-10-15-20M46 35l-8-10M54 35l8-10',
lantern:'M40 30h20M45 30v-8h10v8M35 40c0-5 30-5 30 0v45c0 5-30 5-30 0zM35 40h30M35 85h30M50 50c-6 8-6 16 0 22 6-6 6-14 0-22',
monster:'M25 100c-5-40 5-70 25-70s30 30 25 70M25 100l8-8 8 8 9-8 9 8 8-8 8 8M40 55a5 5 0 100 .1M60 55a5 5 0 100 .1M42 72c5 4 11 4 16 0M32 34l-6-12M68 34l6-12',
bus:'M15 50h70v40H15zM15 70h70M25 58h12M44 58h12M63 58h12M28 95a6 6 0 100 .1M72 95a6 6 0 100 .1M20 50c0-10 60-10 60 0',
roofs:'M5 110V70l15-15 15 15v40M35 110V60l20-20 20 20v50M75 110V75l10-10 10 10v35M20 85h6M52 75h6M52 92h6M82 85h6',
cat:'M30 100c-5-25 5-45 20-45s25 20 20 45zM35 58l-5-15 12 8M65 58l5-15-12 8M42 70h0M58 70h0M50 78v3M70 100c15 0 20-10 15-20',
fox:'M20 40l15 10 15-5 15 5 15-10-5 25c-5 15-15 25-25 30-10-5-20-15-25-30zM40 65h0M60 65h0M47 80h6',
face:'M30 30a25 30 0 1050 0 25 30 0 10-50 0M42 28h0M66 28h0M46 50c8 5 15 5 22 0M55 60v50M30 120c5-20 15-30 25-30s20 10 25 30',
forest:'M15 110l10-50 10 50M30 110l12-65 12 65M52 110l10-55 10 55M70 110l12-45 12 45M20 40c5-8 12-8 15 0M60 30c5-8 12-8 15 0'};
const U={'mila.ink':{c:'#7bd88f',bio:'Ink lines, wind and weather. Speedpaint every evening at 8.\nTrading for Rares and up – gifts always welcome.',rank:[8,2,78],peak:'Lava III · Season 1'},
'ben_draws':{c:'#6aa9ff',rank:[7,3,41]},'ava':{c:'#ff9ec7',rank:[6,1,12]},'jonas':{c:'#f2d27a',rank:[5,2,63]},'sam.k':{c:'#d38cff',rank:[7,1,90]},
'noor':{c:'#4dd0c8',rank:[9,1,22]},'kai':{c:'#ff8a3d',rank:[4,3,55]},'lio.sketch':{c:'#c9a27e',rank:[3,1,8]}};
/* ranks: 10 tiers with three steps each, and Caldera on top (no steps, only the best 100 of a season) */
const RANKS=[['Ash','#a3a3a3'],['Pumice','#d8cfbf'],['Basalt','#7d8a99'],['Obsidian','#9b7bd4'],['Cinder','#c47a4a'],['Ember','#e8873f'],['Flame','#ff9f3d'],['Magma','#e8574d'],['Lava','#ff3b2f'],['Eruption','#ffc65c'],['Caldera','#fff1c9']];
/* rarity of a card or book */
/* card rarity: where a card starts, and every trade (to someone new) lifts it one step – Lava is the top */
const TIER={common:['Common','#b4b4b8'],uncommon:['Uncommon','#6fd29c'],rare:['Rare','#8fb6ff'],ultra:['Ultra rare','#d7b4ff'],lava:['Lava','#ff8a5a']},TORD=['common','uncommon','rare','ultra','lava'];
/* the feed: pictures, books, match results – each with comments */
const POSTS=[
{id:1,by:'mila.ink',v:'speedpaint',ago:'2 h',kind:'card',t:'Wind girl',art:'girl',tier:'rare',meta:'Speedpaint winner · 5:00 · 1,842 strokes',votes:1240,cap:'Won Friday match #48, the theme was “wind”. Trading only for another Rare.',
 com:[['ben_draws','the hair lines are unreal. offering my Rain studies book?'],['mila.ink','@ben_draws send it over, I will have a look tonight'],['noor','that last stroke across the face 🔥']],trade:true},
{id:2,by:'jonas',v:'foldink',ago:'5 h',kind:'card',t:'Three-headed postman',art:'monster',tier:'rare',meta:'Foldink · 3 artists',votes:412,cap:'Head by me, body by Ava, legs by Ben. Who wants it?',com:[['ava','I want it for my Monsters book!'],['mila.ink','the legs are the best part, sorry jonas']]},
{id:3,by:'mila.ink',v:'speedpaint',ago:'1 d',kind:'book',t:'Inktober 2026',art:'lantern',tier:'ultra',meta:'Special book · 31 / 31 · bound',votes:5100,cap:'Done! 31 days, 31 briefings, ink only. Day 20 “Lantern” is the cover.',com:[['kai','respect. I gave up on day 9'],['sam.k','how long did the lantern take?'],['mila.ink','@sam.k about 40 minutes, the glow is three layers of marker']]},
{id:4,by:'noor',v:'gesture-drawing',ago:'1 d',kind:'card',t:'Thirty-second fox',art:'fox',tier:'common',meta:'0:30 · 96 strokes',votes:288,cap:'30-second gestures, 20 of them, this one survived.',com:[['mila.ink','so much life for 96 strokes. would trade an Uncommon for it']]},
{id:5,by:'ben_draws',v:'trading-floor',ago:'2 d',kind:'book',t:'Rain studies',art:'storm',tier:'uncommon',meta:'Sketchbook · 12 / 12 · bound',votes:156,cap:'Up for trade as a whole – looking for Rare cards.',com:[['mila.ink','offer sent 👀']]},
{id:6,by:'mila.ink',v:'ink-monsters',ago:'3 d',kind:'card',t:'Tooth fairy (off duty)',art:'monster',tier:'common',meta:'20:14 · 2,203 strokes',votes:640,cap:'For the monster of the week in v/ink-monsters.',com:[['ava','she looks so tired, I love her']]},
{id:7,by:'mila.ink',v:'speedpaint',ago:'1 w',kind:'match',t:'Friday match #47 – “night bus”',art:'bus',tier:'rare',meta:'2nd of 7 · +31 RP',votes:420,cap:'Second place. noor’s bus was better, I admit it.',com:[['noor','🙏 rematch on friday']]},
{id:8,by:'mila.ink',v:'speedpaint',ago:'2 w',kind:'book',t:'Wind & weather',art:'kite',tier:'uncommon',meta:'Sketchbook · 12 / 12 · bound',votes:2400,cap:'My first bound book. The kite is the cover.',com:[['ben_draws','page 4 is mine now 😌'],['mila.ink','@ben_draws and you better keep it']]},
{id:9,by:'mila.ink',v:'critique',ago:'3 w',kind:'card',t:'Old oak',art:'tree',tier:'common',meta:'12:40 · 980 strokes',votes:310,cap:'Be honest: are the roots too stiff?',com:[['lio.sketch','a bit – let them overlap more'],['mila.ink','@lio.sketch fixed it in the next one, thanks!']]},
{id:10,by:'mila.ink',v:'speedpaint',ago:'1 mo',kind:'card',t:'Paper moth',art:'moth',tier:'common',meta:'Gift from ava',votes:190,cap:'ava gifted me this one – it lives in my Night bus book now.',com:[['ava','💛']]}];
/* vulcans (forums) */
const VULC={
speedpaint:{c:'#b9524c',n:24108,on:312,by:'mila.ink',mods:['mila.ink','ben_draws'],about:'Speedpaints, timers, tips. Every Friday 20:00 a vulcan match – the winner gets a Rare card.',rules:['Only your own work, with timelapse.','Critique the art, not the artist.','Trade offers go to v/trading-floor.']},
foldink:{c:'#7a4fd1',n:8120,on:64,by:'jonas',mods:['jonas'],about:'Folded paper, three artists, one creature.',rules:['Post the whole creature, credit everyone.']},
'gesture-drawing':{c:'#2f7d5b',n:15230,on:120,by:'noor',mods:['noor'],about:'30 seconds, 1 minute, 2 minutes. Speed over polish.',rules:['Say how long it took.']},
'trading-floor':{c:'#b98a2a',n:6400,on:88,by:'sam.k',mods:['sam.k','ben_draws'],about:'Wishlists, offers, fair-trade checks.',rules:['No trades outside the app.','Show both sides of the offer.']},
critique:{c:'#3d6fd1',n:11040,on:97,by:'lio.sketch',mods:['lio.sketch'],about:'Honest, kind feedback.',rules:['Say one good thing first.']},
'ink-monsters':{c:'#4dd0c8',n:860,on:12,by:'ava',mods:['ava','mila.ink'],about:'One ink monster a week.',rules:['Ink only.']}};
const FL={Tip:'#8fb8ff','Match result':'#f2d27a',Critique:'#7bd88f',Question:'#d6d6d6',Challenge:'#ff8a6a',Trade:'#c9a8ff'};
const THREADS=[
{id:1,v:'speedpaint',f:'Match result',by:'mila.ink',ago:'3 h',votes:1400,t:'Friday match #48 – “wind” – all 7 paintings side by side',art:'girl',body:'Seven of us, five minutes, theme “wind”. Here are all paintings in the order we handed them in.',
 com:[['ben_draws','mine is the one with the umbrella. I lost to an umbrella.'],['noor','the votes were so close this time'],['mila.ink','@noor next week is yours, I can feel it']]},
{id:2,v:'speedpaint',f:'Tip',by:'ben_draws',ago:'6 h',votes:902,t:'How I block in a face in under 60 seconds (timelapse inside)',art:'face',body:'Oval, eye line, nose line – then only shadows. Timelapse in the post.',com:[['mila.ink','the shadow-first trick changed my speedpaints, thank you'],['kai','what brush size do you start with?']]},
{id:3,v:'speedpaint',f:'Challenge',by:'mila.ink',ago:'1 d',votes:640,t:'Weekly challenge: “a dancing forest” – entries thread',art:'forest',body:'Post one entry each. Voting starts Sunday 18:00, the top 3 get an Ultra rare card.',com:[['ava','entry! (the trees are doing the tango)'],['lio.sketch','entry – it is more of a slow dance']]},
{id:4,v:'critique',f:'Critique',by:'ava',ago:'1 d',votes:214,t:'Be honest: my first 5-minute speedpaint, what should I fix first?',art:'tree',body:'First time against the clock. I ran out of time on the background.',com:[['mila.ink','start with the big dark shapes, details last – your linework is already lovely'],['lio.sketch','+1, and leave the paper white where the light is']]},
{id:5,v:'speedpaint',f:'Question',by:'jonas',ago:'2 d',votes:96,t:'Does a torn-out page still count for the sketchbook badge?',art:'',body:'I tore out page 7 of my book. Does it still count as full when the rest is done?',com:[['mila.ink','yes – a finished book counts, torn pages included. It just stays at 11 pages.']]},
{id:6,v:'trading-floor',f:'Trade',by:'sam.k',ago:'2 d',votes:77,t:'Looking for weather cards – I offer my Rare “Lantern”',art:'storm',body:'Weather themes only, Uncommon or better.',com:[['mila.ink','I have “Thunder” (Lava) – too much for your Foil? 😄'],['sam.k','haha a bit, yes']]},
{id:7,v:'ink-monsters',f:'Challenge',by:'ava',ago:'3 d',votes:120,t:'Monster of the week: something that lives in your fridge',art:'monster',body:'Ink only, any size.',com:[['mila.ink','posted mine – the tooth fairy who lost her job']]}];
/* mila.ink in numbers; `hide` = what she does not show to others */
const ME={name:'mila.ink',followers:4210,following:318,joined:'March 2026',
stats:[['artworks','Artworks',148],['books','Sketchbooks',6],['trades','Trades',31],['gifts','Gifts',9],['matches','Matches',212],['winrate','Win rate','38 %'],['followers','Followers','4.2k']],
hide:['winrate'],xp:[1420,2000],
/* badges, most important first: specials, rank peak, challenge wins, then the five pillars by level */
badges:[
{t:'Inktober 2026',k:'special',d:'31 of 31 briefings finished',icon:'drop',w:100},
{t:'Season 1 · Lava III',k:'rank',d:'Highest rank of season 1',icon:'peak',w:95},
{t:'Challenge winner ×3',k:'gold',d:'Top 3 in three weekly challenges',icon:'star',w:80},
{t:'Founder of v/speedpaint',k:'gold',d:'A vulcan with 24k artists',icon:'volcano',w:78},
{t:'Skill · Gold',k:'gold',d:'81 match wins',icon:'peak',w:70},
{t:'Matches · Gold',k:'gold',d:'212 matches played',icon:'clock',w:68},
{t:'Artworks · Silver',k:'silver',d:'148 signed cards',icon:'pen',w:50},
{t:'Sketchbooks · Silver',k:'silver',d:'4 bound books',icon:'book',w:48},
{t:'Trades · Bronze',k:'bronze',d:'31 fair trades',icon:'swap',w:30},
{t:'First gift',k:'bronze',d:'Gave a card away',icon:'gift',w:20}],
/* what only she sees: where she is on the way to the next step */
progress:[
['Rank','Magma II → Magma III',78,100,'RP'],['Next blank book','XP',1420,2000,'XP'],
['Artworks · Gold','signed cards',148,200,''],['Sketchbooks · Gold','bound books',4,10,''],['Trades · Silver','fair trades',31,100,''],
['[Partner] × EPIL','collab book, open 2 more weeks',5,12,'pages'],['Night bus','sketchbook, 1 page torn out',9,11,'pages']],
books:[
{t:'Inktober 2026',tier:'ultra',art:'lantern',pages:31,of:31,state:'bound',special:true},
{t:'Wind & weather',tier:'uncommon',art:'kite',pages:12,of:12,state:'bound'},
{t:'Night bus',tier:'uncommon',art:'bus',pages:9,of:11,state:'open',torn:1},
{t:'[Partner] × EPIL',tier:'common',art:'roofs',pages:5,of:12,state:'open',special:true},
{t:'Paper moths',tier:'uncommon',art:'moth',pages:12,of:12,state:'bound'},
{t:'Monsters',tier:'rare',art:'monster',pages:12,of:12,state:'bound'},
{t:'Blank – name me',tier:'common',art:'',pages:0,of:12,state:'blank'}],
trades:[
{dir:'in',who:'ben_draws',give:[['Wind girl','rare','girl']],get:[['Rain studies','uncommon','storm',true]],ago:'1 h',state:'new'},
{dir:'in',who:'ava',give:[],get:[['Paper moth II','common','moth']],ago:'5 h',state:'gift'},
{dir:'out',who:'noor',give:[['Old oak','common','tree']],get:[['Thirty-second fox','common','fox']],ago:'1 d',state:'waiting'},
{dir:'done',who:'ben_draws',give:[['Swallows','common','bird']],get:[['Kite study','rare','kite']],ago:'2 w',state:'done'}]};
/* the Stage: curated every week – own and collected works; votes lift a card one step (at most one step per season this way) */
const STAGE={week:51,need:2000,by:'v/ink-monsters',items:[
{t:'Night bus',art:'bus',tier:'uncommon',by:'mila.ink',owner:'ben_draws',kind:'book',votes:1240,line:[['Painted','mila.ink','Oct 2026 · marked finished → Uncommon'],['Collected','ben_draws','traded for “Rain studies” · keeps the book'],['On stage','now','curated by v/ink-monsters']]},
{t:'Cat on a roof',art:'cat',tier:'common',by:'mila.ink',owner:'mila.ink',kind:'card',votes:412},
{t:'Rain studies',art:'storm',tier:'rare',by:'ben_draws',owner:'mila.ink',kind:'book',votes:1980},
{t:'Paper moths',art:'moth',tier:'uncommon',by:'noor',owner:'noor',kind:'book',votes:760},
{t:'Dancing forest',art:'forest',tier:'ultra',by:'ava',owner:'kai',kind:'card',votes:1360}]};
const LIVE=[['SPEED','Speedpaint · 4 playing','#ff8a6a'],['FREE','Free roaming · open','#7bd88f'],['FOLD','Foldink · 2 of 4','#d38cff'],['SWEEP','Sweepcomic · 3 of 8','#8fb8ff']];
/* workspaces: what collectors and Lava Duel players see on the right */
const WISH=[{t:'Dancing forest',by:'ava',tier:'ultra',art:'forest',trade:true},{t:'Paper moth III',by:'noor',tier:'uncommon',art:'moth',trade:true},{t:'Kite in the rain',by:'sam.k',tier:'rare',art:'kite',trade:false},{t:'Fox at dusk',by:'kai',tier:'rare',art:'fox',trade:true}];
const COLL={common:42,uncommon:12,rare:6,ultra:2,lava:0};
const DUEL={season:1,w:12,l:7,me:412,
decks:[{n:'Wind & weather',k:'Sketchbook deck · bound',f:['#ff7a45','#c9d6e2'],wr:58},{n:'Kristallgarten',k:'Mappe · 40 cards',f:['#7cc6ff','#7fd68c'],wr:51},{n:'Night bus',k:'Sketchbook · still drawing',f:['#a596b5'],wr:null}],
news:[['Event','Weekend cup – Saturday 18:00, best of 3. The top 8 get a Lava card back.','#ff8a5a'],['Balance','Lavaspucker now costs 5 ink instead of 4 – for every copy.','#8fb6ff'],['Meta','Kristall & Blüte is the most played pair this week (34 %).','#7fd68c']],
top:[['noor',2410],['sam.k',2380],['ben_draws',2290],['jonas',2104],['kai',1990]]};
return{ART,U,RANKS,TIER,TORD,STAGE,POSTS,VULC,FL,THREADS,ME,LIVE,WISH,COLL,DUEL};})();

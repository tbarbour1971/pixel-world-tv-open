(function(root){
'use strict';
var names={saint:'Catholic saint / feast',joke:'Joke of the day',history:'This day in history',word:'Word of the day',spark:'Small thing to try'};
var own=function(obj,key){return Object.prototype.hasOwnProperty.call(obj,key);};
// December 2026 appears at the start of the USCCB 2027 liturgical calendar.
var advent=['Advent weekday',''];
var december2026={
 3:['St. Francis Xavier','M'],4:['St. John Damascene','O'],6:['Second Sunday of Advent',''],
 7:['St. Ambrose','M'],8:['Immaculate Conception','S'],9:['St. Juan Diego Cuauhtlatoatzin','O'],
 10:['Our Lady of Loreto','O'],11:['St. Damasus I','O'],12:['Our Lady of Guadalupe','F'],
 13:['Third Sunday of Advent',''],14:['St. John of the Cross','M'],
 20:['Fourth Sunday of Advent',''],21:['St. Peter Canisius','O'],23:['St. John of Kanty','O'],
 25:['Christmas · Nativity of the Lord','S'],26:['St. Stephen, first martyr','F'],
 27:['The Holy Family','F'],28:['The Holy Innocents','F'],29:['St. Thomas Becket','O'],
 30:['Christmas octave · Day six',''],31:['St. Sylvester I','O']
};
var rank={S:'Solemnity',F:'Feast',M:'Memorial',O:'Optional memorial'};
var jokes=[
 ['My weather app said “feels like 12.”','So I asked it to feel like July.'],
 ['I got my dog a watch.','Now he has proof dinner was late.'],
 ['My luggage has trust issues.','Every time I say “we’re going somewhere,” it gets dragged into it.'],
 ['I bought a silent alarm clock.','We’ve agreed not to wake each other.'],
 ['My houseplants started a group chat.','Mostly complaints about management and watering.'],
 ['I taught my robot vacuum to fetch.','It brought back everything except the dog.'],
 ['I told my bookshelf to take a break.','It said it couldn’t put anything down.'],
 ['The moon signed up for a cooking class.','It wanted to learn how to make crescents.'],
 ['My calendar asked for a day off.','I told it to pencil itself in.'],
 ['My toaster started a podcast.','Every episode features a heated debate.'],
 ['I bought a desk with a secret compartment.','So far the desk hasn’t told me where it is.'],
 ['My socks stopped arguing.','They decided to give each other some drawer space.'],
 ['I told my smart speaker I needed quiet.','It asked which playlist that was.'],
 ['I labeled a box “miscellaneous.”','Now it thinks it runs the whole garage.']
];
var words=[
 ['Apricity','The warmth of the sun on a cold day.'],['Gloaming','The fading light just before nightfall.'],
 ['Susurrus','A soft sound like leaves whispering in the wind.'],['Petrichor','The earthy scent that rises when rain hits dry ground.'],
 ['Lacuna','A gap where something is missing.'],['Palimpsest','Something rewritten that still shows traces of what came before.'],
 ['Lilt','A light, rising and falling rhythm in a voice or tune.'],['Brumal','Wintry, or relating to winter.'],
 ['Tessellate','To fit shapes together in a pattern without gaps.'],['Quiddity','What makes a thing itself rather than something else.'],
 ['Fernweh','A longing to go somewhere far from home.'],['Crepuscular','Active at twilight, around dawn or dusk.'],
 ['Lagniappe','An unexpected extra given along with something else.'],['Effervescent','Bubbly, whether it’s a drink or someone’s personality.']
];
var sparks=[
 ['A better question','Ask someone what made them laugh this week.'],
 ['One-line postcard','Send somebody a sentence about a memory you share.'],
 ['The surprise shelf','Open a book you already own to a random page. Read it aloud.'],
 ['A small field trip','Step outside and find the farthest sound you can hear.'],
 ['The two-minute museum','Pick an ordinary object and invent a museum label for it.'],
 ['The credits roll','Name one person who made your day easier and tell them how.'],
 ['One photo, no filter','Photograph the light in your room right now.']
];
// Dates, event labels and original summaries. Source links are in docs/daily-tiles.md.
var history={
 '12-07':['1972 · Apollo 17 launches','It was the last crewed Apollo mission to land on the Moon.'],
 '12-08':['1987 · The INF Treaty is signed','The U.S. and Soviet Union agreed to eliminate an entire class of missiles.'],
 '12-09':['1948 · UN adopts Genocide Convention','The first UN human rights treaty grew out of the atrocities of World War II.'],
 '12-10':['1948 · Human rights declaration adopted','The United Nations adopted the Universal Declaration of Human Rights in Paris.'],
 '12-11':['1919 · Alabama honors a crop pest','Enterprise built a monument to the boll weevil after the insect forced farmers to diversify.'],
 '12-12':['1787 · Pennsylvania ratifies the Constitution','Delegates voted in Philadelphia at the building now called Independence Hall.'],
 '12-13':['1769 · Dartmouth gets its charter','The charter established the ninth college in Britain’s American colonies.'],
 '12-14':['1972 · Apollo 17 lifts off from the Moon','The lunar module left the surface to rendezvous with the command module.'],
 '12-15':['1791 · Bill of Rights ratified','The states approved the first ten amendments to the U.S. Constitution.'],
 '12-16':['1773 · Boston Tea Party','Protesters dumped 342 chests of tea into Boston Harbor.'],
 '12-17':['1903 · First powered Wright flight','Orville stayed aloft for 12 seconds at Kitty Hawk.'],
 '12-18':['1787 · New Jersey ratifies the Constitution','It became the third state to approve it, after Delaware and Pennsylvania.'],
 '12-19':['1903 · Williamsburg Bridge opens','The new East River crossing eased traffic on the Brooklyn Bridge.'],
 '12-20':['1790 · Pawtucket cotton mill starts up','Samuel Slater’s mill spun cotton with water power from the Blackstone River.'],
 '12-21':['1968 · Apollo 8 lifts off','Three astronauts became the first humans to leave Earth orbit.'],
 '12-22':['1862 · Baseball’s Connie Mack is born','The Massachusetts native went on to a career spanning play, management and ownership.'],
 '12-23':['1913 · Federal Reserve Act signed','President Wilson signed the law establishing the U.S. central bank system.'],
 '12-24':['1968 · Apollo 8 orbits the Moon','The crew’s view from lunar orbit gave us the famous Earthrise photograph.'],
 '12-25':['2021 · Webb Telescope launches','An Ariane 5 rocket carried the observatory into space from French Guiana.'],
 '12-26':['2004 · Indian Ocean tsunami','An undersea earthquake near Sumatra sent waves across the Indian Ocean.'],
 '12-27':['1932 · Radio City Music Hall opens','The Art Deco theater at Rockefeller Center later became home to the Rockettes.'],
 '12-28':['1973 · Endangered Species Act enacted','The law created federal protections for threatened and endangered species.'],
 '12-29':['1845 · Texas joins the United States','President James K. Polk signed the resolution admitting Texas as a state.'],
 '12-30':['1853 · Gadsden treaty signed','The purchase added land now in southern Arizona and New Mexico.'],
 '12-31':['1879 · Edison lights up Menlo Park','A carbon-filament bulb lit the New Year’s Eve demonstration in New Jersey.'],
 '01-01':['1892 · Ellis Island opens','Annie Moore, an Irish teenager, was the first immigrant processed there.'],
 '01-02':['1959 · Luna 1 launches','The Soviet probe flew past the Moon and continued into orbit around the Sun.'],
 '01-03':['1959 · Alaska becomes the 49th state','Eisenhower issued the statehood proclamation six months after Congress passed the act.'],
 '01-04':['2004 · Spirit reaches Mars','The rover landed in Gusev Crater on January 4 UTC, still January 3 in California.'],
 '01-05':['1972 · U.S. approves space shuttle','President Nixon announced that NASA would build the reusable spacecraft.'],
 '01-06':['1912 · New Mexico becomes a state','New Mexico became the 47th state, a few weeks before Arizona.'],
 '01-07':['1610 · Galileo turns his telescope to Jupiter','Three points of light caught his eye. He later realized they were moons.']
};
function pad(n){return n<10?'0'+n:String(n);}
function dateKey(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function card(title,body,meta){return {title:title,body:body,meta:meta};}
function get(id,d){
 var y=d.getFullYear(),m=d.getMonth(),day=d.getDate(),row,cycle;
 if(id==='saint'){
  if(y===2026&&m===11)row=own(december2026,day)?december2026[day]:advent;
  else if(y===2027)row=root.pixelUscc2027[m+1][day];
  if(row)return card(row[0],row[1]?rank[row[1]]:'Today in the U.S. liturgical calendar','USCCB · U.S. Roman Catholic calendar');
  return card('Calendar not bundled for today','Select another feed or consult the USCCB calendar.','U.S. Catholic calendar · December 2026 through December 2027');
 }
 if(id==='history'){
  row=history[pad(m+1)+'-'+pad(day)];
  return row?card(row[0],row[1],'From the Pixel World history collection'):card('No story for this date yet','Our history collection is still growing.','This day in history');
 }
 cycle=id==='joke'?jokes:id==='word'?words:id==='spark'?sparks:null;
 if(!cycle)return null;
 // Calendar days, not local elapsed milliseconds: DST cannot duplicate or skip a selection.
 var n=Math.floor(Date.UTC(y,m,day)/86400000), pick=cycle[((n%cycle.length)+cycle.length)%cycle.length];
 return card(pick[0],pick[1],id==='joke'?'A clean laugh · rotating collection':id==='word'?'Vocabulary · rotating collection':'A small thought for today');
}
root.pixelDailyTiles={names:names,isDaily:function(id){return own(names,id);},dateKey:dateKey,get:get};
})(typeof window==='undefined'?globalThis:window);

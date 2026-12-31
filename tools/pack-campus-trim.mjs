// Run node tools/pack-campus-trim.mjs from the project root with Chrome installed.
// All motifs are drawn here. The simulator only loads the packed PNG.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const width=1024, height=1792;
const slots=[];
const step=(n,paint)=>Array.from({length:n},(_,i)=>paint(i)).join('');
const disk=(x,y,r,fill,stroke='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
const turn=(a,g,x=128,y=128)=>'<g transform="rotate('+a+' '+x+' '+y+')">'+g+'</g>';
const path=(d,c,s='none',w=0)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const text=(t,x,y,size,col,font='Georgia',spacing=1,weight='bold')=>'<text x="'+x+'" y="'+y+'" font-weight="'+weight+'" text-anchor="middle" fill="'+col+'" letter-spacing="'+spacing+'" font-family="'+font+'" font-size="'+size+'">'+t+'</text>';
const brown='#653c32',terra='#b76c52',sun='#e0ad76',parchment='#f4d8a2',cream='#ffeed2',red='#9e3c37',dark='#30292e';
const rosette=disk(128,128,115,brown)+disk(128,124,110,sun)+disk(128,125,98,terra,brown,4)+step(32,i=>turn(11.25*i,rect(125,19,5,14,'#f0cc96')))+disk(128,128,86,parchment,brown,4)+disk(128,128,79,brown)+step(8,i=>turn(45*i,path('M128 123 Q91 80 128 55 Q165 80 128 123',sun,terra,3)+path('M128 110 Q110 82 128 67 Q146 84 128 110',terra)))+disk(128,128,23,brown)+disk(128,125,17,sun)+disk(128,123,8,parchment);
slots[0]=path('M5 245 Q15 89 128 8 Q241 89 251 245Z',brown)+path('M12 245 Q21 95 128 20 Q235 95 244 245Z',parchment)+step(2,i=>'<g transform="translate('+(i*256)+' 0) scale('+(i?-1:1)+' 1)">'+path('M12 242 Q27 102 128 24 M35 242 Q48 116 128 63','none',terra,12)+path('M25 226 L54 218M42 160L69 164M64 107L87 117M94 66L110 82','none',brown,6)+'</g>')+'<g transform="translate(60,93)scale(.53)">'+rosette+'</g>';
slots[1]=rosette;
slots[2]=path('M5 250 L5 191 Q11 78 128 5 Q245 78 251 191 L251 250 L234 250 Q219 141 169 102 Q107 125 85 102 Q34 142 22 250 Z',parchment,terra,6)+'<g transform="translate(71,52)scale(.44)">'+rosette+'</g>'+step(2,i=>disk(70+i*116,127,6,brown));
slots[3]=path('M8 247 Q15 103 128 9 Q241 103 248 247 Z','none',dark,8)+step(7,i=>{const a=1.2*(i-3)/3,x=128+Math.sin(a)*(i%6===0?108:122),y=249-Math.cos(a)*(i===3?230:171);return path('M128 248L'+x+' '+y,'none',dark,4)})+path('M27 239 Q33 119 128 41 Q223 119 229 239 M22 211Q128 97 234 211 M6 245H250','none',dark,6)+disk(128,226,17,'none',dark,5);
slots[4]=rect(6,6,244,244,brown)+rect(12,12,232,232,sun)+rect(18,18,220,220,parchment)+step(4,i=>turn(i*90,path('M24 29 H231 V46 H208V38H197V55H224 M42 52 H169V40H79V59H98V47','none','#b08562',4)))+path('M77 76L179 76L161 94L164 123Q166 147 138 165L145 182H166V192H90V182H111L118 165Q90 146 92 123L95 94Z',terra,brown,4)+path('M107 81H150L144 126H112Z',sun)+path('M83 106 Q57 77 68 110 Q75 130 95 131 M173 106 Q199 77 188 110 Q181 130 161 131','none',brown,5)+step(5,i=>rect(99+i*13,111,5,33,brown));
slots[5]=path('M12 240 A116 210 0 0 1 244 240','none','#773b31',19)+step(27,i=>{const a=(i+0.53)*Math.PI/27;return path('M'+(128-110*Math.cos(a))+' '+(240-202*Math.sin(a))+' L'+(128-124*Math.cos(a))+' '+(240-218*Math.sin(a)),'none',i%5?'#c58766':'#ddaa82',2.2)})+path('M22 240 A106 193 0 0 1 234 240','none','#492e25',5);
slots[6]=step(8,i=>rect(5,5+i*6,246,2,'#9dabb2'))+path('M5 10V249H251V5','none','#151e24',5)+rect(96,34,64,3,cream)+rect(166,34,37,3,cream)+rect(5,75,246,4,'#22323b');
slots[7]=step(12,i=>{let x=7+61*(i%4), y=11+80*Math.floor(i/4);return rect(x,y,57,4,'#243e45')+rect(x,y,4,77,'#162d37')+(i%3===2||i===1?step(i%4+5,j=>rect(x+3,y+5+j*5,54,3,'#909fa1')):'')+(i%4===1?rect(x+13,y+57,30,2,'#d5e2e2'):'')});
const label=(t,size,fg=cream)=>text(t,257,83,size,'#412b25','Georgia',1.2)+text(t,256,80,size,fg,'Georgia',1.2);
slots[8]=rect(5,9,502,110,'#d6b98e')+rect(9,15,494,98,'#efd4a7')+rect(10,21,492,2,brown)+rect(10,105,492,2,brown)+step(2,i=>'<g transform="translate('+(i*417+15)+' 25)scale(.306)">'+rosette+'</g>')+text('WALKER GYMNASIUM',256,75,25,brown,'Georgia',1,'bold');
slots[9]=label('Wesley J. Howe Center',37);
slots[10]=rect(3,2,506,124,'#ded5bb')+rect(9,8,494,112,'#625e54')+rect(12,11,488,106,'#f7eed8')+text('S.S.  STEVENS',256,52,38,'#342622','Georgia',2)+text('STEVENS INSTITUTE OF TECHNOLOGY',256,86,16,'#5b4638','Arial',1.8)+rect(131,98,250,2,'#8a675b');
slots[11]=label('S.C. WILLIAMS LIBRARY',35);
slots[12]=rect(4,7,504,114,'#624d3e')+rect(8,11,496,106,'#f7f2dc')+text('DEBAUN AUDITORIUM',256,83,36,'#48392d','Georgia',0.5,'normal');
slots[13]=label('BURCHARD BUILDING',37,'#312422');
slots[14]=text('STEVENS',256,94,89,'#ae2432','Georgia',4.5);
slots[15]=step(12,i=>'<g transform="translate('+(i*42+4)+' 42)scale(.16)">'+rosette+'</g>')+rect(4,38,504,4,brown)+rect(4,87,504,4,brown);
// The last half-sheet holds the longer stone inscription, the two door signs,
// an original typographic wayfinder, foliage cutouts, and rail infill.
const place=(x,y,g)=>'<g transform="translate('+x+' '+y+')">'+g+'</g>';
const lab=text('CARNEGIE LABORATORY OF ENGINEERING',512,49,43,'#554d42','Georgia',2,'normal');
const entry=name=>text('GATEWAY',256,48,38,cream,'Georgia',7,'normal')+
  rect(154,62,204,1,'#b19773')+text(name,256,100,26,cream,'Georgia',1.8,'normal');
const roundel=disk(128,128,124,'#817766')+disk(128,127,120,'#efe8d6')+
  disk(128,127,107,'#fff8e5','#665d56',3)+disk(128,127,95,'none','#938368',2)+
  step(2,i=>turn(i*180,rect(73,91,110,2,'#83755d')+disk(128,71,6,'#934941'))) +
  text('STEVENS',128,139,35,'#5b4339','Georgia',1.1);
let seed = 95483;
const rand = () => (seed = (48271 * seed) % 2147483647) / 2147483647;
function spray(broad, palette) {
  // Branches taper outwards. Scatter overlapping clusters in three values
  // with the brightest tips towards the top and ragged transparent edges.
  let g = '';
  for (let i=0; i<33; i++) {
    const a = i * 2.39996, r = 94 * Math.sqrt(i/33);
    const x = 128 + r*Math.cos(a), y = 128 + r*Math.sin(a);
    if (i>12 && broad) g += path('M128 171 Q'+x+' 156 '+x+' '+y,'none','#493f2e',2);
    for (let j=0; j<60; j++) {
      const t = rand()*6.283, d = 32 * Math.sqrt(rand()), u=x+Math.cos(t)*d, v=y+Math.sin(t)*d;
      if (Math.min(u,v,256-u,256-v) < 10) continue;
      const tone = Math.max(0, Math.min(5, Math.floor(2 + rand()*2 + (y-v)*.069 + (128-v)*.013)));
      const size = (broad?5.8:4.2)+rand()*2.9;
      g += '<ellipse cx="'+u+'" cy="'+v+'" rx="'+size+'" ry="'+(size*.47)+'" fill="'+palette[tone]+'" transform="rotate('+(t*57+rand()*52)+' '+u+' '+v+')"/>';
    }
  }
  return g;
}
const boxwood=spray(false,['#202a16','#304326','#455728','#606f31','#7e8d40','#9aab56']);
const crown=spray(true,['#2e381c','#465627','#5e7130','#7b8937','#929c43','#b4b954']);
const grass = step(112,i=>{
  const dx = (rand()-.5)*222, h = (129+rand()*114)*(1-0.005*Math.abs(dx));
  const x=128+dx*.23;
  return path('M'+x+' 251 Q'+(x+dx*.38)+' '+(248-h*1.35)+' '+(128+dx)+' '+(251-h*.89)+
    ' Q'+(x+dx*.32)+' '+(248-h*1.24)+' '+(x+5)+' 251', ['#5e692a','#a29748','#969445','#cdb675'][i%4]);
});
const fence=step(29,i=>rect(8+i*17.7,3,2.8,58,'#272a28'));
// Door sign and the two lines cut into the stone at DeBaun.
const title = text('EDWIN A. STEVENS HALL',256,29,31,'#51372e','Georgia',1.25,'normal')+
  text('Charles V. Schaefer, Jr. School of Engineering',256,56,21,'#49362d','Georgia',0.1,'normal');
const extras=place(0,1024,lab)+place(0,1088,entry('GIANFORTE FAMILY HALL'))+place(512,1088,entry('SOUTH HALL'))+
  place(0,1216,roundel)+place(256,1216,boxwood)+place(512,1216,crown)+place(768,1216,grass)+place(0,1472,fence)+place(512,1472,title);
// Draw several layers of leaves, then the stalks and heads. The transparent
// gaps between stems let the mulch show through from the footpath.
function flowers(palette) {
  const greens = ['#364529', '#57652b', '#667737', '#899444', '#98aa53'];
  const blade = path('M0 0 Q-18 -27 0 -56 Q20 -36 0 0', 'currentColor') +
    path('M0 0 Q2 -24 0 -44', 'none', '#a5ad5f', 1.6);
  const leaves = (height, count) => step(count, i => {
    const x = 63 + rand() * 130, y = height - rand() * 48;
    const angle = (x - 128) * .56 + rand() * 70 - 35;
    const tint = greens[(i + Math.floor(rand() * 4)) % greens.length];
    return place(x, y, turn(angle, '<g color="' + tint + '">' + blade + '</g>', 0, 0));
  });
  const heads = step(23, i => {
    const x = 25 + rand() * 206;
    const y = 24 + 4.7 * i + 0.0025 * (x - 132) ** 2 + rand() * 18;
    const stem = path('M' + x + ' ' + y + ' Q' + (x + rand() * 54 - 27) + ' 147 ' +
      (98 + 0.49 * (x - 72)) + ' 229', 'none', greens[i % 4], 3);
    const petals = step(6, j => turn(60 * j,
      path('M0 0 C-19 -15 -2 -23 5 -15 Q10 -8 0 0', palette[(i + (j % 3 === 0 ? 1 : 0)) % palette.length]), 0, 0));
    const shape = petals + disk(0, 0, 5.1, '#744024') + disk(0, -1, 3.4, '#ffcb4d');
    const size = 0.52 + rand() * 0.55;
    return stem + place(x, y, '<g transform="rotate(' + (rand() * 60) + ') scale(' + size + ' ' +
      size * (0.64 + rand() * 0.36) + ')">' + shape + '</g>');
  });
  return leaves(213, 52) + heads + leaves(246, 43);
}

const colours = ['#7f3524', '#a1321d', '#c44c21', '#db6b32', '#ed8143', '#e6a546'];
const maple = step(21, i => {
  const a = i * 2.4, r = 99 * Math.sqrt(i / 21);
  const x = 126 + Math.sin(a) * r, y = 118 + Math.cos(a) * r;
  const twig = path('M128 244 Q121 ' + (y + 41) + ' ' + x + ' ' + y, 'none', '#684934', 2.1);
  return twig + step(38, j => {
    const dx = (rand() - 0.5) * 57, dy = (rand() - 0.5) * 56;
    const u = x + dx, v = y + dy;
    if (Math.min(u, v, 256 - u, 256 - v) < 17) return '';
    const tint = colours[Math.max(0, Math.min(5, Math.floor(2.6 - dy * .081 + rand() * 3 - v * .009)))];
    const leaf = path('M0 7 L-9 -1 L-4 -2 L-7 -8 L-2 -6 L0 -13 L4 -6 L8 -7 L6 -2 L10 -3 L6 4 Z', tint);
    return place(u, v, turn(117 * j + i, leaf, 0, 0));
  });
});

const planting = place(0, 1536, flowers(['#513869','#684799','#8260b9','#a28ad1','#ceb5ef'])) +
  place(256, 1536, flowers(['#ffd3cc','#c83b65','#ac3759','#e3879f','#fff1e8'])) +
  place(512, 1536, flowers(['#fff5db','#e9d4ae','#e3b96c','#fff3cd','#ffc65e'])) +
  place(768, 1536, maple);
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'">'+slots.map((s,i)=>'<g transform="translate('+(i<8?256*(i%4):512*(i%2))+' '+(i<8?256*Math.floor(i/4):512+128*Math.floor((i-8)/2))+')">'+s+'</g>').join('')+extras+planting+'</svg>';
const browser=await chromium.launch({channel:'chrome'});
try{
 // Keep the original viewport so Chrome rasterizes the architecture at
 // the same tile boundaries. Capture the planting row below it as well.
 const page=await browser.newPage({viewport:{width,height:1536}});
 await page.setContent('<!doctype html><style>html,body,svg{margin:0;background:transparent;display:block}</style>'+svg);
 await page.screenshot({path:'public/hoboken/stevens-trim.png',omitBackground:true,fullPage:true});
 console.log('Local atlas',fs.statSync('public/hoboken/stevens-trim.png').size);
}finally{await browser.close()}

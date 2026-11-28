/* Build an image-level palette index from the archive's verified stills.
   This is a sampled visual descriptor, not a film-wide colour analysis.
   Usage: node tools/build-lab-atlas.cjs [path/to/sharp] */
const fs = require('node:fs');
const path = require('node:path');
const sharp = require(process.argv[2] || 'sharp');
const screening = require('../1-Site/screening-data.js');
const catalog = require('../1-Site/content/catalog.json');
const repo = path.resolve(__dirname, '..');
const site = path.join(repo, '1-Site');
const models = catalog.editions.map(edition => ({
  edition, data: require(path.join(site, edition.content)), media: catalog.media
}));
const archive = screening.makeArchive(models);

const linear = v => {
  v /= 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
function oklab(r,g,b) {
  r=linear(r);g=linear(g);b=linear(b);
  const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
  const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
  const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
}
const squared = (a,b) => (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
const hex = rgb => '#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
function source(frame) {
  const local = path.join(site, frame.path);
  if(fs.existsSync(local))return local;
  if(/^assets\/films\/[^/]+$/u.test(frame.path)){
    const fallback=path.join(repo,'2-Artwork','films',path.basename(frame.path));
    if(fs.existsSync(fallback))return fallback;
  }
  throw new Error('Missing verified frame: '+frame.path);
}
async function sample(frame) {
  const {data,info}=await sharp(source(frame)).rotate().resize(64,64,{fit:'inside',withoutEnlargement:true}).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true});
  // Reduce the number of points before clustering; weights preserve pixel area.
  const histogram=new Map();
  for(let offset=0;offset<data.length;offset+=info.channels){
    const rgb=[data[offset],data[offset+1],data[offset+2]];
    const key=rgb.map(v=>v>>4).join('/');
    const cell=histogram.get(key)||{sum:[0,0,0],count:0};
    rgb.forEach((v,i)=>cell.sum[i]+=v);cell.count++;histogram.set(key,cell);
  }
  const points=[...histogram.values()].map(({sum,count})=>{
    const rgb=sum.map(v=>v/count);return {rgb,lab:oklab(...rgb),count};
  }).sort((a,b)=>b.count-a.count);
  let centers=[points[0].lab];
  while(centers.length<Math.min(5,points.length)){
    const next=points.reduce((best,point)=>{
      const score=Math.min(...centers.map(c=>squared(c,point.lab)))*Math.sqrt(point.count);
      return score>best.score?{point,score}:best;
    },{score:-1});
    if(next.score<1e-10)break;
    centers.push(next.point.lab);
  }
  let clusters;
  for(let step=0;step<8;step++){
    clusters=centers.map(()=>({rgb:[0,0,0],lab:[0,0,0],count:0}));
    for(const point of points){
      let index=0,distance=Infinity;
      centers.forEach((center,i)=>{const d=squared(center,point.lab);if(d<distance){index=i;distance=d;}});
      const bucket=clusters[index];bucket.count+=point.count;
      point.rgb.forEach((value,i)=>bucket.rgb[i]+=value*point.count);
      point.lab.forEach((value,i)=>bucket.lab[i]+=value*point.count);
    }
    centers=clusters.map((bucket,i)=>bucket.count?bucket.lab.map(v=>v/bucket.count):centers[i]);
  }
  const pixels=info.width*info.height;
  return clusters.filter(c=>c.count).sort((a,b)=>b.count-a.count).map(c=>({
    color:hex(c.rgb.map(v=>v/c.count)),
    weight:+(c.count/pixels).toFixed(5),
    lab:c.lab.map(v=>+(v/c.count).toFixed(5))
  }));
}
(async()=>{
  const frames=archive.filmList.flatMap(film=>film.frames.map((frame,index)=>({film,frame,index})));
  const output={schema:1,method:'Five weighted OKLab clusters sampled from each archive still at up to 64 × 64 pixels.',frames:{}};
  // Decode a few images at once, not the entire archive into memory.
  for(let offset=0;offset<frames.length;offset+=8){
    await Promise.all(frames.slice(offset,offset+8).map(async ({film,frame,index})=>{
      output.frames[frame.path]={film:film.key,index,palette:await sample(frame)};
    }));
  }
  output.frames=Object.fromEntries(Object.entries(output.frames).sort(([a],[b])=>a.localeCompare(b)));
  const value=JSON.stringify(output);
  fs.writeFileSync(path.join(site,'content','lab-atlas.json'),value+'\n');
  console.log(`Indexed ${Object.keys(output.frames).length} verified stills (${Math.round(Buffer.byteLength(value)/1024)} KiB before compression).`);
})().catch(error=>{console.error(error);process.exitCode=1;});

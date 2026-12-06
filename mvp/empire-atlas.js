/* MERIDIAN 200-state atlas. Original procedural worldbuilding; Voronoi cells clipped to approved continent coastlines. */
(() => {
  const atlas=window.MeridianAtlas;
  if(!atlas)return;
  const W=4096,H=2048;
  const land=[{"id":"continent_nw","points":[[311,587],[312,523],[354,476],[382,432],[422,398],[455,346],[516,338],[573,309],[636,304],[702,274],[774,287],[844,297],[911,321],[956,283],[1014,296],[1071,309],[1116,347],[1175,375],[1202,433],[1235,481],[1254,536],[1296,588],[1300,640],[1350,670],[1405,715],[1450,770],[1490,820],[1550,850],[1600,900],[1630,950],[1620,980],[1575,1000],[1510,990],[1450,965],[1405,930],[1360,895],[1320,855],[1260,825],[1215,875],[1180,920],[1145,940],[1116,947],[1088,995],[1048,1033],[1035,1099],[979,1136],[932,1165],[876,1170],[815,1164],[774,1118],[745,1158],[705,1187],[645,1195],[602,1153],[566,1190],[516,1204],[465,1175],[448,1118],[415,1070],[396,1016],[354,963],[420,950],[500,930],[565,895],[590,850],[565,810],[510,790],[450,800],[395,830],[350,870],[332,839],[328,776],[290,731],[294,673],[295,628]]},{"id":"continent_ne","points":[[1949,934],[1908,896],[1870,850],[1825,805],[1795,760],[1810,720],[1880,715],[1944,671],[1996,637],[2026,590],[2074,559],[2110,511],[2167,497],[2219,459],[2277,434],[2331,388],[2375,410],[2420,470],[2480,515],[2550,530],[2610,510],[2660,465],[2705,420],[2744,390],[2744,365],[2808,356],[2879,357],[2933,403],[2994,424],[3042,465],[3102,489],[3136,543],[3180,586],[3214,637],[3260,682],[3261,746],[3257,804],[3230,856],[3271,894],[3277,950],[3306,985],[3323,1028],[3309,1076],[3261,1090],[3203,1086],[3152,1059],[3105,1092],[3040,1110],[2985,1078],[2925,1064],[2870,1090],[2825,1140],[2750,1150],[2690,1112],[2635,1070],[2575,1100],[2525,1160],[2450,1172],[2389,1156],[2339,1121],[2281,1107],[2246,1059],[2202,1025],[2167,981],[2143,1031],[2089,1043],[2050,1021],[2027,981],[1978,974]]},{"id":"continent_sw","points":[[366,1300],[400,1270],[450,1275],[503,1289],[553,1315],[612,1343],[635,1399],[670,1444],[678,1498],[691,1543],[657,1596],[640,1643],[641,1685],[671,1734],[648,1760],[653,1801],[632,1834],[675,1862],[684,1908],[721,1936],[747,1972],[732,2014],[682,2022],[632,2030],[579,2017],[521,2008],[480,1967],[434,1932],[400,1888],[344,1855],[335,1799],[320,1751],[340,1695],[329,1644],[298,1587],[253,1532],[240,1478],[227,1423],[263,1384],[270,1348],[300,1325],[324,1295]]},{"id":"continent_se","points":[[2779,1298],[2854,1280],[2922,1241],[2999,1259],[3075,1266],[3144,1301],[3218,1316],[3268,1373],[3325,1413],[3371,1466],[3442,1491],[3475,1559],[3518,1603],[3537,1663],[3526,1722],[3475,1756],[3428,1799],[3371,1828],[3310,1886],[3226,1890],[3157,1920],[3082,1921],[3003,1923],[2937,1880],[2871,1851],[2813,1807],[2742,1782],[2709,1714],[2675,1750],[2640,1820],[2600,1900],[2560,1930],[2540,1890],[2540,1830],[2560,1760],[2530,1700],[2505,1665],[2555,1635],[2630,1565],[2700,1535],[2760,1505],[2810,1470],[2840,1440],[2820,1405]]}];
  const namesA=["آر","بِر","دار","اِل","فار","گال","هار","ایر","مار","نور","سار","وِر","زِر","تار","کار","لِم","راد","شال","تِر","وال","اُر","مِه","نار","وَند","کِر"];
  const namesB=["وان","میر","دال","شین","کار","رون","تار","لِس","مار","وِن","دیر","گان","راد","سار","نِث","هار","مِر","سول","یون","زار","آل","وَر","دین","تِر","شان"];
  const climates=[
    {climate:"فرا‌سرد و قطبی",biome:"توندرا و یخزار",resources:["سنگ‌آهن","خز","کهربا"]},
    {climate:"سرد قاره‌ای",biome:"تایگا و دریاچه‌های یخچالی",resources:["چوب","آهن","ماهی"]},
    {climate:"معتدل مرطوب",biome:"جنگل پهن‌برگ و رودخانه",resources:["چوب","غله","آب شیرین"]},
    {climate:"معتدل نیمه‌خشک",biome:"استپ و مراتع",resources:["اسب","غله","مس"]},
    {climate:"خشک گرم",biome:"بیابان و واحه",resources:["نمک","مس","سنگ قیمتی"]},
    {climate:"مدیترانه‌ای",biome:"بوته‌زار و جنگل همیشه‌سبز",resources:["زیتون","انگور","سنگ"]},
    {climate:"گرم موسمی",biome:"جنگل موسمی و تالاب",resources:["ادویه","برنج","رنگ‌دانه"]},
    {climate:"استوایی پرباران",biome:"جنگل بارانی و دلتای رود",resources:["چوب سخت","رزین","میوه"]},
    {climate:"کوهستانی",biome:"مراتع مرتفع و جنگل کوهپایه",resources:["آهن","سنگ","گیاه دارویی"]},
    {climate:"ساوانای فصلی",biome:"علفزار گرم و درختزار",resources:["دام","چرم","غله"]}
  ];
  const tongues=["آرونی","وِرانی","سارِتی","کالِمی","ناروشی","تارِکی","اِلماری","هارِدی","مِروانی","زِرانی"];
  const governments=["شورای شهرها","پادشاهی موروثی","اتحاد طایفه‌ها","سالاری بازرگانان","فرمانروایی معبد","جمهوری بندری","خان‌نشین","دوک‌نشین"];
  const traits=["دریانورد","سواره‌نظام","کمانداران","مهندسان دژ","بازرگان","دیده‌بان","کشاورز پیشرو","معدن‌کار"];
  const continents=land.map(p=>({id:p.id,points:p.points}));
  const inside=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a[1]>p.y)!==(b[1]>p.y))&&(p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0]))c=!c;}return c;};
  const clip=(poly,nx,ny,c)=>{const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=a[0]*nx+a[1]*ny-c,db=b[0]*nx+b[1]*ny-c,ina=da<=1e-7,inb=db<=1e-7;if(ina)out.push(a);if(ina!==inb){const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return out;};
  const cellFor=(seed,seeds,coast)=>{let p=coast;for(const q of seeds){if(q===seed)continue;const nx=q.x-seed.x,ny=q.y-seed.y,c=((q.x*q.x+q.y*q.y)-(seed.x*seed.x+seed.y*seed.y))/2;p=clip(p,nx,ny,c);if(p.length<3)break;}return p;};
  const centroid=p=>{let x=0,y=0;for(const v of p){x+=v[0];y+=v[1];}return{x:x/p.length,y:y/p.length};};
  const rngFor=n=>{let s=(n*2654435761)>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};};
  const generated=[];
  const usedNames=new Set(atlas.countries.map(c=>c.name));
  for(let ci=0;ci<continents.length;ci++){
    const coast=continents[ci].points,existing=atlas.countries.filter(c=>c.continent===continents[ci].id);
    const seeds=existing.map(c=>({id:c.id,name:c.name,x:c.center.x,y:c.center.y,founder:c}));
    const minX=Math.min(...coast.map(p=>p[0])),maxX=Math.max(...coast.map(p=>p[0])),minY=Math.min(...coast.map(p=>p[1])),maxY=Math.max(...coast.map(p=>p[1]));
    const rand=rngFor(ci+427),target=50;
    let attempts=0,serial=0;
    while(seeds.length<target&&attempts<250000){
      attempts++;const p={x:minX+rand()*(maxX-minX),y:minY+rand()*(maxY-minY)};
      if(!inside(p,coast)||seeds.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<42))continue;
      serial++;const a=namesA[(serial*7+ci*3)%namesA.length],b=namesB[(serial*11+ci*5)%namesB.length];
      let name=a+b,guard=0;while(usedNames.has(name)&&guard++<20)name+=namesB[(serial+guard*3)%namesB.length];
      usedNames.add(name);
      seeds.push({id:"realm_"+String(ci+1)+String(seeds.length+1).padStart(2,"0"),name,x:p.x,y:p.y});
    }
    for(let i=0;i<seeds.length;i++){
      const s=seeds[i],cell=cellFor(s,seeds,coast);if(cell.length<3)continue;
      const lat=Math.abs(atlas.latitudeAt(s.y)),elev=(Math.sin(s.x*.011)+Math.cos(s.y*.017)+Math.sin((s.x+s.y)*.006))/3;
      let climateIndex=lat>68?0:lat>52?1:lat>35?(elev>.38?8:2):lat>22?(elev>.55?8:lat>28?5:3):lat>12?(elev>.4?8:6):lat>5?7:9;
      if(elev<-.45&&lat<35)climateIndex=4;
      const profile=climates[climateIndex],founder=s.founder;
      const cx=centroid(cell),second={x:s.x+(cx.x-s.x)*.22,y:s.y+(cx.y-s.y)*.22};
      if(!inside(second,cell)) {second.x=s.x;second.y=s.y;}
      const citySuffix=namesB[(i*3+ci)%namesB.length],cityPrefix=namesA[(i*5+ci)%namesA.length];
      const third={x:s.x+(cx.x-s.x)*.12,y:s.y+(cx.y-s.y)*.12};if(!inside(third,cell)){third.x=s.x;third.y=s.y;}
      const country={
        id:s.id,name:s.name,continent:continents[ci].id,center:{x:s.x,y:s.y},label:{x:s.x,y:s.y},
        biome:founder?.biome||profile.biome,climate:founder?.climate||profile.climate,
        ethnicity:"قوم "+s.name+"ی",ethnicities:["قوم "+s.name+"ی","قوم "+s.name+"کوهی","قوم "+s.name+"رود"],language:tongues[(i+ci*2)%tongues.length],
        government:governments[(i*3+ci)%governments.length],strategicTrait:traits[(i*5+ci)%traits.length],
        resources:profile.resources.slice(),capital:s.name+"‌دژ",
        cities:[
          {id:s.id+"_capital",name:s.name+"‌دژ",x:s.x,y:s.y,capital:true},
          {id:s.id+"_town",name:cityPrefix+citySuffix,x:second.x,y:second.y,capital:false},
          {id:s.id+"_harbor",name:namesA[(i*9+ci)%namesA.length]+namesB[(i*13+ci)%namesB.length],x:third.x,y:third.y,capital:false}
        ],
        populationBand:["۸ تا ۲۰ هزار","۲۰ تا ۶۰ هزار","۶۰ تا ۱۲۰ هزار"][(i+ci)%3],
        polygon:cell.map(v=>v[0].toFixed(1)+","+v[1].toFixed(1)).join(" ")
      };
      generated.push(country);
    }
  }
  const countries=generated;
  const allCities=countries.flatMap(c=>c.cities.map(city=>({...city,countryId:c.id,country:c.name,continent:c.continent,countryInfo:c})));
  const byId=new Map(countries.map(c=>[c.id,c]));
  // Country adjacency comes from shared Voronoi border edges, not nearest-centre guesses.
  const edgeOwners=new Map();
  for(const c of countries){
    const vertices=c.polygon.split(" ").map(pair=>pair.split(",").map(Number));
    for(let i=0;i<vertices.length;i++){
      const a=vertices[i],b=vertices[(i+1)%vertices.length];
      const ak=a[0].toFixed(1)+","+a[1].toFixed(1),bk=b[0].toFixed(1)+","+b[1].toFixed(1);
      const key=ak<bk?ak+"|"+bk:bk+"|"+ak;
      if(!edgeOwners.has(key))edgeOwners.set(key,[]);
      edgeOwners.get(key).push(c.id);
    }
    c.neighbors=[];
  }
  for(const owners of edgeOwners.values())if(owners.length===2){
    const [a,b]=owners;if(a!==b){byId.get(a).neighbors.push(b);byId.get(b).neighbors.push(a);}
  }
  for(const c of countries)c.neighbors=[...new Set(c.neighbors)].sort();
  // Three settlements are linked locally; each shared country border creates one
  // nearest settlement crossing, avoiding the old all-to-all cross-border shortcut.
  for(const c of countries)for(const city of c.cities){const record=allCities.find(item=>item.id===city.id);const links=c.cities.filter(other=>other.id!==city.id).map(other=>other.id);city.neighbors=links;record.neighbors=links;}
  const cityById=new Map(allCities.map(city=>[city.id,city]));
  for(const c of countries)for(const neighborId of c.neighbors){
    const neighbor=byId.get(neighborId);if(!neighbor||c.id>neighbor.id)continue;
    let best=null;
    for(const a of c.cities)for(const b of neighbor.cities){
      const distance=Math.hypot(a.x-b.x,a.y-b.y);
      if(!best||distance<best.distance)best={a,b,distance};
    }
    if(best){cityById.get(best.a.id).neighbors.push(best.b.id);cityById.get(best.b.id).neighbors.push(best.a.id);}
  }
  const nearestCity=(x,y)=>{let best=null,dmin=Infinity;for(const c of allCities){const d=Math.hypot(c.x-x,c.y-y);if(d<dmin){dmin=d;best=c;}}return dmin<160?best:null;};
  const borderLayer=document.getElementById("atlasBorders"),labelLayer=document.getElementById("atlasLabels"),cityLayer=document.getElementById("atlasCities");
  if(borderLayer&&labelLayer&&cityLayer){
    borderLayer.querySelectorAll(".country-cell,.country-border").forEach(n=>n.remove());
    labelLayer.innerHTML="";cityLayer.innerHTML="";
    for(const c of countries){
      const path=document.createElementNS("http://www.w3.org/2000/svg","path");
      path.setAttribute("d","M"+c.polygon.replace(/ /g," L")+" Z");path.setAttribute("class","country-cell");path.dataset.country=c.id;path.dataset.continent=c.continent;
      path.addEventListener("click",()=>window.MeridianAtlasSelect?.(c.center.x,c.center.y,c.cities[0]));
      borderLayer.appendChild(path);
      const label=document.createElementNS("http://www.w3.org/2000/svg","text");label.setAttribute("x",c.center.x);label.setAttribute("y",c.center.y);label.setAttribute("class","country-label");label.dataset.country=c.id;label.textContent=c.name;labelLayer.appendChild(label);
      const group=document.createElementNS("http://www.w3.org/2000/svg","g");group.setAttribute("data-country",c.id);
      for(const city of c.cities){const marker=document.createElementNS("http://www.w3.org/2000/svg","g");marker.setAttribute("class","atlas-city");marker.setAttribute("data-city",city.id);marker.innerHTML='<circle cx="'+city.x+'" cy="'+city.y+'" r="'+(city.capital?9:6)+'" class="city-dot '+(city.capital?"capital":"")+'"/><text x="'+(city.x+13)+'" y="'+(city.y-12)+'" class="city-label">'+city.name+'</text>';marker.addEventListener("click",e=>{e.stopPropagation();window.MeridianAtlasSelect?.(city.x,city.y,allCities.find(v=>v.id===city.id));});group.appendChild(marker);}
      cityLayer.appendChild(group);
    }
  }
  atlas.countries=countries;atlas.cities=allCities;atlas.nearestCity=nearestCity;
  const playerColor=id=>{
    let hash=2166136261;for(const ch of String(id)){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619);}
    const hue=(hash>>>0)%360;return "hsl("+hue+" 58% 52%)";
  };
  const politicalView=world=>{
    const countriesView=countries.map(c=>{
      const political=world?.countries?.[c.id];
      const citiesView=c.cities.map(city=>{
        const ownerId=world?.cities?.[city.id]?.ownerId||null;
        return {id:city.id,ownerId,color:ownerId?playerColor(ownerId):null};
      });
      const occupied=citiesView.filter(city=>city.ownerId).length;
      const controllerId=political?.controllerId||null;
      return {id:c.id,name:political?.displayName||c.name,originalName:c.name,controllerId,status:political?.status||"independent",occupiedCities:occupied,totalCities:citiesView.length,color:controllerId?playerColor(controllerId):null,cities:citiesView};
    });
    return {revision:world?.revision??0,countries:countriesView,players:Object.values(world?.players||{}).map(p=>({id:p.id,name:p.polityName,status:p.status,color:playerColor(p.id)}))};
  };
  const applyPoliticalState=world=>{
    const view=politicalView(world);
    const border=document.getElementById("atlasBorders"),labels=document.getElementById("atlasLabels"),cityLayer=document.getElementById("atlasCities");
    if(border&&labels&&cityLayer){
      const countryViews=new Map(view.countries.map(c=>[c.id,c]));
      border.querySelectorAll(".country-cell").forEach(path=>{
        const c=countryViews.get(path.dataset.country);if(!c)return;
        path.dataset.controller=c.controllerId||"";path.dataset.status=c.status;
        path.setAttribute("fill",c.color||"transparent");path.setAttribute("fill-opacity",c.controllerId?".24":c.occupiedCities?".10":".012");
        path.setAttribute("stroke",c.color||"#e9dfc2");path.setAttribute("stroke-width",c.controllerId?"7":"4");
      });
      labels.querySelectorAll(".country-label").forEach(label=>{
        const c=countryViews.get(label.dataset.country);if(!c)return;
        label.textContent=c.name;label.setAttribute("fill",c.color||"#fff0c8");
      });
      cityLayer.querySelectorAll(".atlas-city").forEach(marker=>{
        const ownerId=world?.cities?.[marker.dataset.city]?.ownerId||null;
        marker.dataset.owner=ownerId||"";
        marker.classList.toggle("city-owned",!!ownerId);
        marker.setAttribute("opacity",ownerId?"1":".82");
        const dot=marker.querySelector(".city-dot");
        if(dot){dot.setAttribute("fill",ownerId?playerColor(ownerId):"#f4dfaa");dot.setAttribute("stroke",ownerId?"#fff1c8":"#5c4934");}
      });
    }
    window.MeridianEmpire.lastPoliticalView=view;
    document.documentElement?.classList.toggle("politics-active",!!world);
    return view;
  };
  window.MeridianEmpire={countries,cities:allCities,continents,nearestCity,version:"200-states-v1",neighbors:id=>byId.get(id)?.neighbors||[],country:id=>byId.get(id)||null,politicalView,applyPoliticalState};
  const style=document.createElement("style");style.textContent='.country-cell{fill:#fff;fill-opacity:.012;stroke:#e9dfc2;stroke-width:4;stroke-dasharray:13 13;stroke-linejoin:round;opacity:.72;cursor:pointer;transition:fill-opacity .22s ease,stroke .22s ease,stroke-width .22s ease}.country-cell:hover{fill:#e9d8ad;fill-opacity:.16;stroke-opacity:1}.country-label{font:700 22px Tahoma,Arial,sans-serif;letter-spacing:1px;text-anchor:middle;fill:#fff0c8;paint-order:stroke;stroke:#1b342c;stroke-width:7px;stroke-linejoin:round;opacity:0;pointer-events:none;transition:fill .22s ease}.atlas-national .country-label{opacity:.82}.atlas-city-close .city-label{opacity:.9}.atlas-national .atlas-city{opacity:.6}.atlas-city .city-dot{transition:fill .2s ease,stroke .2s ease}.politics-active .country-cell{stroke-dasharray:0}.atlas-city.city-owned .city-label{font-weight:800}';document.head.appendChild(style);
  const frame=document.getElementById("mapFrame"),world=document.getElementById("mapWorld");
  if(frame&&world){const sync=()=>{const scale=world.getBoundingClientRect().width/Math.max(window.innerWidth,window.innerHeight*2);document.documentElement.classList.toggle("atlas-national",scale>=1.22);document.documentElement.classList.toggle("atlas-city-close",scale>=2.15);};new ResizeObserver(sync).observe(frame);new MutationObserver(sync).observe(world,{attributes:true,attributeFilter:["style"]});window.addEventListener("resize",sync,{passive:true});sync();}
  document.dispatchEvent(new CustomEvent("meridian:atlas-ready",{detail:{countryCount:countries.length,cityCount:allCities.length}}));
})();

/* MERIDIAN world atlas: fictional geography on an equirectangular 4096×2048 plane. */
(() => {
  const W = 4096, H = 2048;
  const countries = [
    {id:"vaelor",name:"وائلور",continent:"continent_nw",biome:"کوهستان سرد و جنگل سوزنی‌برگ",climate:"اقلیم سردِ مرتفع",label:{x:520,y:390},center:{x:590,y:500},cities:[{id:"vaelor_capital",name:"اِلدِن",x:520,y:430,capital:true},{id:"vaelor_harbor",name:"بندر مه",x:680,y:570}]},
    {id:"orsai",name:"اورسای",continent:"continent_nw",biome:"جنگل پهن‌برگ و دره‌های رودخانه‌ای",climate:"اقلیم معتدل مرطوب",label:{x:880,y:640},center:{x:900,y:760},cities:[{id:"orsai_capital",name:"مِروِن",x:850,y:690,capital:true},{id:"orsai_city",name:"آبادی سپیدرود",x:1050,y:800}]},
    {id:"kharad",name:"خاراد",continent:"continent_nw",biome:"استپ، بوته‌زار و دشت‌های بادخیز",climate:"اقلیم نیمه‌خشک",label:{x:820,y:1060},center:{x:880,y:1020},cities:[{id:"kharad_capital",name:"کارِش",x:800,y:1040,capital:true},{id:"kharad_city",name:"سنگاب",x:1000,y:1090}]},
    {id:"edras",name:"اِدراس",continent:"continent_ne",biome:"تایگا، دریاچه‌های سرد و ارتفاعات",climate:"اقلیم سرد قاره‌ای",label:{x:2180,y:520},center:{x:2240,y:620},cities:[{id:"edras_capital",name:"وِستار",x:2150,y:570,capital:true},{id:"edras_city",name:"دژ سپیده",x:2350,y:620}]},
    {id:"merovar",name:"مِرووار",continent:"continent_ne",biome:"جنگل معتدل و دشت‌های رودخانه‌ای",climate:"اقلیم معتدل",label:{x:2600,y:730},center:{x:2650,y:800},cities:[{id:"merovar_capital",name:"آرکِت",x:2600,y:770,capital:true},{id:"merovar_city",name:"پلستان",x:2800,y:850}]},
    {id:"sahrin",name:"ساهرین",continent:"continent_ne",biome:"دشت گرم، تالاب و جنگل موسمی",climate:"اقلیم گرم موسمی",label:{x:3020,y:1000},center:{x:3050,y:990},cities:[{id:"sahrin_capital",name:"ساهارا",x:3000,y:980,capital:true},{id:"sahrin_city",name:"بندر نیلوفر",x:3150,y:1020}]},
    {id:"talar",name:"تالار",continent:"continent_sw",biome:"کوهستان بادگیر و جنگل‌های سرد جنوبی",climate:"اقلیم کوهستانی سرد",label:{x:390,y:1430},center:{x:430,y:1480},cities:[{id:"talar_capital",name:"تارِن",x:400,y:1450,capital:true},{id:"talar_city",name:"دژ باد",x:500,y:1500}]},
    {id:"namar",name:"نامار",continent:"continent_sw",biome:"فلات خشک، دره‌های سنگی و بوته‌زار",climate:"اقلیم خشک و نیمه‌خشک",label:{x:490,y:1690},center:{x:500,y:1710},cities:[{id:"namar_capital",name:"نامِر",x:480,y:1700,capital:true},{id:"namar_city",name:"چشمه‌زار",x:550,y:1750}]},
    {id:"veyra",name:"وِیرا",continent:"continent_sw",biome:"ساحل معتدل، جنگل بارانی و خورها",climate:"اقلیم اقیانوسی جنوبی",label:{x:520,y:1900},center:{x:540,y:1890},cities:[{id:"veyra_capital",name:"وِیران",x:500,y:1900,capital:true},{id:"veyra_city",name:"بندر صدف",x:650,y:1950}]},
    {id:"iskala",name:"ایسکالا",continent:"continent_se",biome:"جنگل گرمسیری و ارتفاعات مه‌آلود",climate:"اقلیم گرمسیری مرطوب",label:{x:2940,y:1370},center:{x:3000,y:1410},cities:[{id:"iskala_capital",name:"ایسکال",x:2900,y:1350,capital:true},{id:"iskala_city",name:"باغ آذر",x:3100,y:1400}]},
    {id:"arveth",name:"آروِث",continent:"continent_se",biome:"جنگل بارانی، رودهای پهن و دشت سیلابی",climate:"اقلیم استوایی پرباران",label:{x:3060,y:1600},center:{x:3100,y:1620},cities:[{id:"arveth_capital",name:"آروان",x:3000,y:1600,capital:true},{id:"arveth_city",name:"رودبندر",x:3200,y:1650}]},
    {id:"solkar",name:"سولکار",continent:"continent_se",biome:"ساوانا، دلتای گرم و جنگل‌های فصلی",climate:"اقلیم گرم با فصل خشک و بارانی",label:{x:3150,y:1810},center:{x:3200,y:1800},cities:[{id:"solkar_capital",name:"سول‌کِر",x:3100,y:1800,capital:true},{id:"solkar_city",name:"دژ خورشید",x:3300,y:1820}]}
  ];
  const relief = [
    {kind:"ridge",d:"M390 430 Q520 350 660 410 T930 470 T1180 430"},{kind:"ridge",d:"M2030 650 Q2180 560 2330 620 T2580 590 T2810 520"},{kind:"ridge",d:"M280 1510 Q390 1430 520 1490 T650 1510"},{kind:"ridge",d:"M2750 1420 Q2910 1350 3070 1410 T3340 1480"},
    {kind:"contour",d:"M430 560 Q560 500 700 560 T960 590"},{kind:"contour",d:"M500 850 Q680 790 850 850 T1110 880"},{kind:"contour",d:"M2160 800 Q2350 740 2520 810 T2840 830"},{kind:"contour",d:"M2860 1760 Q3050 1690 3250 1760 T3420 1800"},
    {kind:"river",d:"M950 390 C900 520 990 610 920 720 S820 900 860 1080"},{kind:"river",d:"M2440 480 C2510 600 2450 720 2570 820 S2740 930 2940 1030"},{kind:"river",d:"M450 1580 C500 1650 470 1740 540 1810 S590 1900 610 1980"},{kind:"river",d:"M3180 1420 C3100 1510 3160 1590 3090 1690 S3160 1800 3260 1870"}
  ];
  const borders = [
    {continent:"continent_nw",d:"M700 320 C730 450 760 590 730 720 C710 850 690 960 720 1100"},
    {continent:"continent_nw",d:"M1080 300 C1050 450 1090 590 1110 730 C1130 850 1100 980 1040 1120"},
    {continent:"continent_ne",d:"M2200 500 C2250 610 2260 760 2300 900"},
    {continent:"continent_ne",d:"M2780 390 C2770 560 2810 720 2870 900"},
    {continent:"continent_sw",d:"M280 1510 C400 1530 540 1550 680 1570"},
    {continent:"continent_sw",d:"M320 1730 C440 1750 560 1780 690 1810"},
    {continent:"continent_se",d:"M2810 1490 C3000 1460 3200 1490 3430 1550"},
    {continent:"continent_se",d:"M2670 1690 C2900 1650 3150 1680 3430 1740"}
  ];
  const mod = (n,m) => ((n % m) + m) % m;
  const longitudeAt = x => (x / W) * 360 - 180;
  const latitudeAt = y => 90 - (y / H) * 180;
  // Apparent solar time: longitude sets the local mean-time offset; the equation
  // of time accounts for Earth's orbital eccentricity and axial tilt.
  const equationOfTime = dayOfYear => {
    const gamma = 2 * Math.PI / 365 * (Math.max(1, Math.min(365, dayOfYear)) - 1);
    return 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
      - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  };
  const solarTime = (x, utcMinutes) => {
    const longitude = longitudeAt(x);
    const total = utcMinutes + longitude * 4;
    return {longitude, day:Math.floor(total / 1440) + 1,hour:Math.floor(mod(total,1440) / 60),minute:Math.floor(mod(total,60))};
  };
  const apparentSolarTime = (x, utcMinutes, dayOfYear = 80) => {
    const mean = solarTime(x, utcMinutes);
    const total = utcMinutes + mean.longitude * 4 + equationOfTime(dayOfYear);
    const normalized = mod(total, 1440);
    return {longitude:mean.longitude,day:Math.floor(total / 1440) + 1,hour:Math.floor(normalized / 60),minute:Math.floor(normalized % 60),equationOfTimeMinutes:equationOfTime(dayOfYear)};
  };
  // Latitude affects daylight and climate, not longitude-based clock offsets.
  const seasonalDaylight = (y, dayOfYear = 80) => {
    const latitude = latitudeAt(y) * Math.PI / 180;
    const declination = 0.4091 * Math.sin(2 * Math.PI / 365 * (dayOfYear - 80));
    const cosineHourAngle = -Math.tan(latitude) * Math.tan(declination);
    if (cosineHourAngle <= -1) return {latitude:latitudeAt(y),hours:24,polarDay:true,polarNight:false};
    if (cosineHourAngle >= 1) return {latitude:latitudeAt(y),hours:0,polarDay:false,polarNight:true};
    return {latitude:latitudeAt(y),hours:24 * Math.acos(cosineHourAngle) / Math.PI,polarDay:false,polarNight:false};
  };
  const allCities = countries.flatMap(c => c.cities.map(city => ({...city,countryId:c.id,country:c.name,continent:c.continent})));
  const nearestCity = (x,y) => {
    let best=null,dist=Infinity;
    for(const city of allCities){const d=Math.hypot(city.x-x,city.y-y);if(d<dist){best=city;dist=d;}}
    return dist<=420?best:null;
  };
  const api = {width:W,height:H,equatorY:H/2,primeMeridianX:W/2,countries,borders,relief,cities:allCities,longitudeAt,latitudeAt,equationOfTime,solarTime,apparentSolarTime,seasonalDaylight,nearestCity};
  window.MeridianAtlas = api;

  const svgNS = "http://www.w3.org/2000/svg";
  const make = (tag,attrs,text) => {const el=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs||{}))el.setAttribute(k,String(v));if(text!==undefined)el.textContent=text;return el;};
  const borderLayer=document.getElementById("atlasBorders"),labelLayer=document.getElementById("atlasLabels"),cityLayer=document.getElementById("atlasCities"),reliefLayer=document.getElementById("atlasRelief");
  if(borderLayer&&labelLayer&&cityLayer){
    if(reliefLayer)for(const feature of relief)reliefLayer.appendChild(make("path",{d:feature.d,class:"relief-"+feature.kind}));
    for(const b of borders)borderLayer.appendChild(make("path",{d:b.d,class:"country-border","data-continent":b.continent}));
    for(const c of countries){
      labelLayer.appendChild(make("text",{x:c.label.x,y:c.label.y,class:"country-label"},c.name));
      const group=make("g",{"data-country":c.id,class:"country-cities"});
      for(const city of c.cities){
        const marker=make("g",{class:"atlas-city","data-city":city.id,tabindex:"0",role:"button","aria-label":city.name+"، "+c.name});
        marker.appendChild(make("circle",{cx:city.x,cy:city.y,r:city.capital?15:10,class:city.capital?"city-dot capital":"city-dot"}));
        marker.appendChild(make("circle",{cx:city.x,cy:city.y,r:city.capital?28:22,class:"city-halo"}));
        marker.appendChild(make("text",{x:city.x+22,y:city.y-18,class:"city-label"},city.name));
        marker.addEventListener("click",()=>selectLocation(city.x,city.y,city));
        marker.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();selectLocation(city.x,city.y,city);}});
        group.appendChild(marker);
      }
      cityLayer.appendChild(group);
    }
    const meridians=make("g",{class:"atlas-meridians"});
    for(const x of [0,1024,2048,3072,4096])meridians.appendChild(make("path",{d:"M"+x+" 0V2048"}));
    borderLayer.appendChild(meridians);
  }

  const clock=document.getElementById("worldClock");
  let selected={x:850,y:690,city:allCities.find(c=>c.id==="orsai_capital")};
  const persian=n=>String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  const clockText=(day,hour,minute)=>"روز "+persian(day)+" · "+persian(String(hour).padStart(2,"0"))+":"+persian(String(minute).padStart(2,"0"));
  const gameMinutes=()=>{
    const label=document.getElementById("roundLabel")?.textContent||"دور ۱";
    const digits=label.replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d));
    const round=Number((digits.match(/\d+/)||["1"])[0]);
    return 720 + Math.max(0,round-1)*360; // one strategic watch = six in-world hours
  };
  const renderClock=()=>{
    if(!clock)return;
    const utc=gameMinutes(),solar=apparentSolarTime(selected.x,utc,80+Math.max(0,Math.floor(utc/1440))%365),city=selected.city;
    const country=city?(countries.find(c=>c.id===city.countryId)||city.countryInfo):null;
    const location=city?city.name+" · "+city.country:"آب‌های آزاد";
    clock.innerHTML='<span class="clock-era">سال ۴۲۷ عصر بادبان‌ها</span><strong>UTC '+clockText(Math.floor(utc/1440)+1,Math.floor(mod(utc,1440)/60),mod(utc,60))+'</strong><span>زمان محلی خورشیدی · '+location+'</span><b>'+clockText(solar.day,solar.hour,solar.minute)+'</b><small>طول جغرافیایی '+(solar.longitude<0?"غربی ":"شرقی ")+persian(Math.abs(solar.longitude).toFixed(1))+'°</small>'+(country?'<small>'+country.climate+' · '+country.biome+'</small>':'');
  };
  function selectLocation(x,y,city){
    selected={x,y,city:city||window.MeridianEmpire?.nearestCity(x,y)||nearestCity(x,y)};
    renderClock();
  }
  window.MeridianAtlasSelect=selectLocation;
  renderClock();
  const roundLabel=document.getElementById("roundLabel");
  if(roundLabel&&typeof MutationObserver!=="undefined")new MutationObserver(renderClock).observe(roundLabel,{childList:true,subtree:true,characterData:true});

  const frame=document.getElementById("mapFrame"),world=document.getElementById("mapWorld");
  if(frame&&world){
    const starts=new Map();
    frame.addEventListener("pointerdown",e=>starts.set(e.pointerId,{x:e.clientX,y:e.clientY}),{passive:true});
    frame.addEventListener("pointerup",e=>{
      const start=starts.get(e.pointerId);starts.delete(e.pointerId);
      if(!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>8)return;
      if(e.target.closest?.("[data-site],[data-city]"))return;
      const r=world.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const x=Math.max(0,Math.min(W,(e.clientX-r.left)/r.width*W));
      const y=Math.max(0,Math.min(H,(e.clientY-r.top)/r.height*H));
      selectLocation(x,y,window.MeridianEmpire?.nearestCity(x,y)||nearestCity(x,y));
    },{passive:true});
    frame.addEventListener("pointercancel",e=>starts.delete(e.pointerId),{passive:true});
    const syncScale=()=>{
      const base=Math.max(window.innerWidth,window.innerHeight*2);
      const scale=world.getBoundingClientRect().width/base;
      document.documentElement.classList.toggle("atlas-detail",scale>=1.12);
      document.documentElement.classList.toggle("atlas-close",scale>=1.65);
    };
    new ResizeObserver(syncScale).observe(frame);
    new MutationObserver(syncScale).observe(world,{attributes:true,attributeFilter:["style"]});
    window.addEventListener("resize",syncScale,{passive:true});
    syncScale();
  }
})();

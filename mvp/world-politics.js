/* Authoritative domain rules prototype for Telegram + Mini App multiplayer. No client-side trust implied. */
(() => {
  const clone=value=>JSON.parse(JSON.stringify(value));
  const ok=(condition,message)=>{if(!condition)throw new Error(message);};
  const activePlayer=(state,id)=>state.players[id]?.status==="active";
  const ownedCities=(state,id)=>Object.values(state.cities).filter(c=>c.ownerId===id);
  const recomputeCountry=(state,countryId)=>{
    const country=state.countries[countryId];if(!country)return;
    const capital=state.cities[country.capitalCityId];
    const owners=country.cityIds.map(id=>state.cities[id]?.ownerId).filter(Boolean);
    country.controllerId=capital?.ownerId||null;
    country.sovereignPlayerId=country.controllerId;
    country.displayName=country.controllerId?state.players[country.controllerId]?.polityName||country.name:country.name;
    country.status=country.controllerId?"controlled":owners.length?"contested":"independent";
  };
  function createWorld(atlas){
    const countries={},cities={};
    for(const c of atlas.countries){
      const ids=c.cities.map(x=>x.id);
      countries[c.id]={id:c.id,name:c.name,displayName:c.name,continent:c.continent,cityIds:ids,capitalCityId:ids.find(id=>c.cities.find(x=>x.id===id)?.capital)||ids[0],neighborCountryIds:[...(c.neighbors||[])],controllerId:null,sovereignPlayerId:null,status:"independent"};
      for(const city of c.cities)cities[city.id]={id:city.id,name:city.name,countryId:c.id,ownerId:null,capital:!!city.capital,neighbors:[]};
    }
    for(const c of atlas.countries){
      for(const city of c.cities){
        cities[city.id].neighbors=[...(city.neighbors||[])];
      }
    }
    return {version:1,players:{},countries,cities,alliances:[],wars:[],treaties:[],statements:[],events:[],revision:0};
  }
  function join(state,{playerId,displayName,polityName,continent,countryId,cityId,ethnicity}){
    ok(!state.players[playerId],"این شناسه قبلاً ثبت شده است");
    const country=state.countries[countryId],city=state.cities[cityId];
    ok(country&&city&&city.countryId===countryId,"کشور یا شهر انتخاب‌شده معتبر نیست");
    ok(country.continent===continent,"شهر انتخابی در قاره‌ی انتخاب‌شده نیست");
    ok(!city.ownerId,"این شهر قبلاً انتخاب شده است");
    ok(ethnicity&&String(ethnicity).trim().length>1,"قومیت باید مشخص شود");
    ok(!country.ethnicities||country.ethnicities.includes(ethnicity),"قومیت انتخاب‌شده برای این کشور معتبر نیست");
    const next=clone(state);
    next.players[playerId]={id:playerId,displayName,polityName:polityName||country.name,status:"active",homeCountryId:countryId,capitalCityId:cityId,ethnicity,joinedAtRevision:state.revision+1};
    next.cities[cityId].ownerId=playerId;
    if(!next.countries[countryId].sovereignPlayerId)next.countries[countryId].capitalCityId=cityId;
    recomputeCountry(next,countryId);
    next.revision++;next.events.push({type:"player_joined",playerId,countryId,cityId,revision:next.revision});
    return next;
  }
  function proposeTreaty(state,{fromId,toId,kind="non_aggression",name,terms=[]}){
    ok(activePlayer(state,fromId)&&activePlayer(state,toId)&&fromId!==toId,"طرف‌های پیمان باید بازیکنان فعال و متفاوت باشند");
    ok(["alliance","non_aggression","ceasefire","city_transfer","surrender","trade","passage"].includes(kind),"نوع پیمان پشتیبانی نمی‌شود");
    if(kind==="city_transfer")ok(terms.some(id=>state.cities[id]),"پیمان واگذاری باید شناسه‌ی شهر داشته باشد");
    const next=clone(state),id="treaty_"+(next.revision+1)+"_"+fromId+"_"+toId;
    next.treaties.push({id,kind,fromId,toId,name:name||kind,terms:[...terms],status:"pending",signatures:[fromId],createdRevision:next.revision+1});
    next.revision++;return {state:next,treatyId:id};
  }
  function createAlliance(state,args){return proposeTreaty(state,{...args,kind:"alliance"});}
  function acceptTreaty(state,{treatyId,playerId}){
    const next=clone(state),t=next.treaties.find(x=>x.id===treatyId);
    ok(t&&t.status==="pending","پیمان در انتظار امضا وجود ندارد");
    ok([t.fromId,t.toId].includes(playerId)&&playerId!==t.fromId,"این بازیکن طرف امضاکننده‌ی پیمان نیست");
    if(!t.signatures.includes(playerId))t.signatures.push(playerId);
    if(t.signatures.includes(t.fromId)&&t.signatures.includes(t.toId)){
      t.status="active";
      if(t.kind==="alliance")next.alliances.push({id:t.id,name:t.name,members:[t.fromId,t.toId],status:"active",terms:t.terms});
      if(t.kind==="city_transfer"||t.kind==="surrender"){
        const transferIds=t.kind==="surrender"?ownedCities(next,t.fromId).map(c=>c.id):t.terms.filter(id=>next.cities[id]);
        ok(transferIds.length>0,"هیچ شهر قابل واگذاری در پیمان وجود ندارد");
        for(const cityId of transferIds){
          ok(next.cities[cityId].ownerId===t.fromId,"مالکیت شهر با مفاد پیمان مطابقت ندارد");
          next.cities[cityId].ownerId=t.toId;recomputeCountry(next,next.cities[cityId].countryId);
        }
        if(ownedCities(next,t.fromId).length===0){next.players[t.fromId].status="eliminated";next.players[t.fromId].eliminatedBy=t.toId;next.players[t.fromId].eliminatedRevision=next.revision+1;}
      }
    }
    next.revision++;return next;
  }
  function declareWar(state,{fromId,toId,casus="اعلام جنگ"}){
    ok(activePlayer(state,fromId)&&activePlayer(state,toId)&&fromId!==toId,"طرف‌های جنگ معتبر نیستند");
    const protectedByPact=state.treaties.some(t=>t.status==="active"&&[t.fromId,t.toId].includes(fromId)&&[t.fromId,t.toId].includes(toId)&&["alliance","non_aggression","ceasefire"].includes(t.kind));
    ok(!protectedByPact,"پیمان فعال مانع اعلان جنگ مستقیم است؛ ابتدا باید پیمان باطل یا فسخ شود");
    const next=clone(state);
    next.wars.push({id:"war_"+(next.revision+1),attackerId:fromId,defenderId:toId,casus,status:"active",startedRevision:next.revision+1});
    next.revision++;return next;
  }
  function conquerCity(state,{attackerId,cityId}){
    ok(activePlayer(state,attackerId),"مهاجم فعال نیست");
    const target=state.cities[cityId];ok(target,"شهر هدف وجود ندارد");
    ok(target.ownerId!==attackerId,"شهر از قبل متعلق به مهاجم است");
    const attackerCities=ownedCities(state,attackerId);
    ok(attackerCities.some(c=>c.neighbors.includes(cityId)),"شهر هدف با قلمروهای شما همسایه نیست");
    if(target.ownerId){
      const atWar=state.wars.some(w=>w.status==="active"&&((w.attackerId===attackerId&&w.defenderId===target.ownerId)||(w.attackerId===target.ownerId&&w.defenderId===attackerId)));
      ok(atWar,"برای تصرف شهر متعلق به بازیکن دیگر باید جنگ فعال یا توافق واگذاری داشته باشید");
    }
    const next=clone(state),defenderId=next.cities[cityId].ownerId;
    next.cities[cityId].ownerId=attackerId;
    recomputeCountry(next,next.cities[cityId].countryId);
    let eliminated=false;
    if(defenderId&&ownedCities(next,defenderId).length===0){
      next.players[defenderId].status="eliminated";
      next.players[defenderId].eliminatedBy=attackerId;
      next.players[defenderId].eliminatedRevision=next.revision+1;
      next.alliances=next.alliances.map(a=>a.members.includes(defenderId)?{...a,status:"dissolved"}:a);
      eliminated=true;
    }
    next.revision++;next.events.push({type:"city_conquered",cityId,attackerId,defenderId,eliminated,revision:next.revision});
    return {state:next,eliminated,defenderId};
  }
  function createStatement(state,{authorId,signatories,title,body,kind="declaration"}){
    ok(activePlayer(state,authorId),"نویسنده باید بازیکن فعال باشد");
    ok(Array.isArray(signatories)&&signatories.includes(authorId),"نویسنده باید یکی از امضاکنندگان باشد");
    ok(signatories.every(id=>activePlayer(state,id)),"همه امضاکنندگان باید بازیکنان فعال باشند");
    const next=clone(state),id="doc_"+(next.revision+1);
    next.statements.push({id,authorId,signatories:[...new Set(signatories)],signatures:[authorId],title,body,kind,status:signatories.length===1?"published":"awaiting_signatures",createdRevision:next.revision+1});
    next.revision++;return {state:next,documentId:id};
  }
  function signStatement(state,{documentId,playerId}){
    const next=clone(state),doc=next.statements.find(d=>d.id===documentId);
    ok(doc&&doc.status!=="revoked","سند معتبر نیست");
    ok(doc.signatories.includes(playerId),"این بازیکن در فهرست امضاکنندگان نیست");
    if(!doc.signatures.includes(playerId))doc.signatures.push(playerId);
    if(doc.signatories.every(id=>doc.signatures.includes(id)))doc.status="ratified";
    next.revision++;return next;
  }
  window.MeridianPolitics={createWorld,join,proposeTreaty,createAlliance,acceptTreaty,declareWar,conquerCity,createStatement,signStatement,ownedCities};
})();

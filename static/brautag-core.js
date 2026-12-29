/* Brew day calculations. Litres, kg, °C and mass percent unless specified. */
const BrewMath = (() => {
  const sg = p => 1 + p / (258.6 - 0.87955*p);
  const plato = d => 258.6*(d-1)/(1+0.87955*(d-1));
  const density = t => 1 - (t+288.9414)*(t-3.9863)**2/(508929.2*(t+68.12963));
  // Mass in kg, heat in kJ. SG at 20 °C, volume expansion approximated by water.
  // ASHRAE Handbook, Beverages, table 1: relative wort heat capacity
  // declines by 0.007 per °P through 20 °P. Above that the model extrapolates.
  // NIST: melting at 1 atm. UW: mean specific heat of ice, kJ/(kg K).
  function cooling({mode,volume,measured,goal,hot,target,iceTemp}){
    const valid=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
    if(!['water','ice','chill'].includes(mode)||!valid(volume,0.01,10000)||!valid(measured,0.01,40))return null;
    if(mode!=='chill'){
      if(!valid(goal,0.01,40))return null;
      if(goal>measured)return {reason:'stronger'};
    }
    const water=mode==='water';
    if(!water&&(!valid(hot,0,100)||!valid(iceTemp,-50,0)))return null;
    if(mode==='chill'&&!valid(target,0.1,100))return null;
    const mass=volume*sg(measured)*density(water?20:hot);
    let add,temperature;
    if(water)add=mass*(measured/goal-1);
    else{
      const cp=4.1868, fusion=333.535-2.1*iceTemp;
      const heat=mass*cp*(1-0.007*measured);
      add=mode==='chill'?heat*Math.max(0,hot-target)/(fusion+cp*target):mass*(measured/goal-1);
      const energy=heat*hot-add*fusion;
      if(energy< -1e-8)return {reason:'frozen'};
      temperature=Math.max(0,energy)/(heat+cp*add);
    }
    const total=mass+add, plato=mass*measured/total;
    return {amount:water?add/density(20):add,temperature,plato,volume20:total/(sg(plato)*density(20))};
  }
  // Braukaiser / MMuM. Pressure in bar gauge, 1.013 bar ambient.
  const solubility=t=>10*Math.exp(-10.73797+2617.25/(273.15+t));
  const co2=(t,bar)=>(bar+1.013)*solubility(t);
  const pressure=(t,grams)=>grams/solubility(t)-1.013;
  const realExtract=(og,fg)=>0.1808*og+0.8192*fg;
  const strike=(target,grain,malt,water)=>target+0.41*grain*(target-malt)/water;
  function hydrometerFactor(c){
    const t=c*1.8+32;
    return 1.00130346-0.000134722124*t+0.00000204052596*t*t-0.00000000232820948*t**3;
  }
  const ions = ['ca','mg','na','cl','so4','hco3'];
  const ra = p => p.hco3*2.8/61.02 - (p.ca/40.08 + p.mg/48.62)/(0.1783*3.5) + (p.adjustment || 0);
  // brau!magazin, Von der Wasseranalyse zum Brauwasser, sections 2.1 (Na) and 2.2.
  // https://braumagazin.de/article/von-der-wasseranalyse-zum-brauwasser/
  // Ranges: residual alkalinity °dH, Ca, Mg, sulfate and chloride mg/L.
  const targets = {
    'Helles Lager':[-3,0,30,50,0,20,0,50,50,100],
    'Bohemian Pils':[-2,0,0,30,0,20,0,50,0,50],
    'German Pils':[-5,0,50,75,0,20,50,150,50,100],
    'Dortmunder Export':[0,2,75,100,0,20,100,200,50,100],
    'Märzen / Festbier':[0,5,50,75,0,25,0,100,50,150],
    'Dunkel / Schwarzbier':[3,6,50,75,0,25,0,50,50,150],
    'Maibock / Heller Bock':[5,10,50,75,0,20,0,100,50,150],
    'Dunkler Bock':[10,10,50,100,0,25,0,100,50,100],
    'Pale Ale / Ordinary Bitter':[-5,0,50,100,0,25,100,200,50,100],
    'Mild Ale / Best Bitter / Scotch Ale':[0,5,50,150,0,25,100,200,50,100],
    'Irish Dry Stout / Porter':[2,7,50,75,15,35,50,150,50,100],
    'Weizenbier / Weizenbock':[5,10,50,100,0,20,0,50,50,100],
    'Wit / Cream Ale / Kölsch':[-3,0,50,100,0,25,0,50,0,100],
    'American Pale Ale / IPA':[-3,0,50,150,0,20,100,400,0,100],
    'Altbier / ESB / English IPA':[0,5,50,150,0,25,100,300,50,100],
    'Sweet / Oatmeal Stout':[5,10,50,75,15,35,50,150,50,150],
    'Belgian Ale / Tripel':[0,0,50,100,0,20,50,100,50,100],
    'Brown Ale / Strong Scotch Ale / Barleywine':[0,5,50,100,0,20,50,100,50,150],
    'Russian Imperial Stout':[8,15,50,75,0,25,50,150,50,150]
  };
  const metrics = ['ra','ca','mg','so4','cl','na'];
  const sodiumLimit = 50;
  // CRC Handbook 84th ed., Concentrative Properties of Aqueous Solutions,
  // density in g/mL at 20 °C, interpolated by mass %. 88% lactic: FCC
  // specification 1.19–1.21 (midpoint). Mineral acid limits as in MMuM.
  const products={
    chloride:{pct:33,points:[[5,1.0401],[10,1.0835],[16,1.1386],[20,1.1775],[24,1.218],[28,1.26],[30,1.2816],[32,1.3036],[34,1.326],[36,1.3488],[38,1.372],[40,1.3957]]},
    lactic:{pct:80,mass:90.08,points:[[5,1.0086],[10,1.0199],[20,1.0439],[32,1.0728],[40,1.0915],[52,1.1201],[60,1.1392],[68,1.1579],[76,1.176],[80,1.1848],[88,1.20]]},
    hydrochloric:{pct:9,mass:36.46,points:[[5,1.0228],[9,1.0426],[10,1.0476],[14,1.0676],[15,1.07265]]},
    sulfuric:{pct:10,mass:98.08,points:[[2,1.0116],[5,1.0318],[8,1.0522],[10,1.0661]]},
    // JICA, Phosphoric Acid (20 °C), p. 71. Brewferm SDS §9 for 75 wt%.
    phosphoric:{pct:10,mass:97.995,points:[
      [5,1.0254],[10,1.0531],[14,1.0765],[18,1.1009],[20,1.1135],
      [26,1.1529],[35,1.216],[40,1.254],[45,1.293],[50,1.335],
      [60,1.426],[70,1.526],[75,1.580],[80,1.633],[85,1.689]
    ]}
  };
  function solutionDensity(key,pct){
    if(!Number.isFinite(pct)||pct<0.5||!Object.hasOwn(products,key))return null;
    let x=0,y=0.9982;
    for(const [a,b] of products[key].points){
      if(pct<=a)return y+(b-y)*(pct-x)/(a-x);
      x=a;y=b;
    }
    return null;
  }
  // Formal mEq per mL at endpoint pH, ideal dilute equilibrium (25 °C).
  // Ka: AACC KaDataOnline, UCSD ion exchange buffer table (lactate).
  function acidStrength(key,pct,ph){
    const rho=solutionDensity(key,pct);
    if(!rho||!products[key].mass||!Number.isFinite(ph)||ph<4||ph>7)return null;
    const h=10**(-ph), a=h/0.0069, b=6.2e-8/h;
    const charge={lactic:1/(1+10**(3.86-ph)),hydrochloric:1,
      sulfuric:1+1/(1+h/0.01),phosphoric:(1+2*b)/(a+1+b)}[key];
    return {mmol:10*rho*pct/products[key].mass,charge,meq:10*rho*pct*charge/products[key].mass};
  }
  function calciumDose(grams,form,pct){
    if(!Number.isFinite(grams)||grams<0)return null;
    if(form==='hydrate')return grams;
    if(form==='anhydrous')return grams*110.98/147.01;
    const rho=solutionDensity('chloride',pct);
    return form==='solution'&&rho?grams*110.98/147.01*100/pct/rho:null;
  }
  // mmol per g of specified hydrate, mg/mmol of released ions. Chalk is
  // applicable ONLY dissolved with CO2: CaCO3 + CO2 + H2O -> Ca + 2 HCO3.
  const salts={
    gypsum:[172.17,{ca:40.08,so4:96.06}], chloride:[147.01,{ca:40.08,cl:70.90}],
    salt:[58.44,{na:22.99,cl:35.45}], soda:[84.01,{na:22.99,hco3:61.02}],
    mgcl:[203.30,{mg:24.31,cl:70.90}], epsom:[246.47,{mg:24.31,so4:96.06}],
    chalk:[100.09,{ca:40.08,hco3:122.04}]
  };
  function treatment(key,pct,ph){
    const delta=Object.fromEntries(ions.map(k=>[k,0]));
    if(Object.hasOwn(salts,key)){
      const [mass,parts]=salts[key];
      for(const [k,n] of Object.entries(parts))delta[k]=1000*n/mass;
    }else{
      const acid=acidStrength(key,pct,ph);
      if(!acid)return null;
      delta.hco3=-61.02*acid.meq;
      if(key==='hydrochloric')delta.cl=35.45*acid.mmol;
      if(key==='sulfuric')delta.so4=96.06*acid.mmol;
    }
    delta.ra=ra(delta);
    return delta;
  }
  // brau!magazin §2.1: brewing liquor ranges, not taste thresholds in beer.
  function flavourEffects(water){
    // Use the two decimals shown in the chart, including at range boundaries.
    const [na,cl,so4,mg]=['na','cl','so4','mg'].map(k=>Math.round(water[k]*100)/100);
    return {
      salty:cl>=300,
      chlorideBody:cl>=50&&cl<=100,
      sodiumBody:na>0&&na<=100&&cl<300,
      bitterness:so4>=200&&so4<=250,
      highSulfate:so4>250,
      highMagnesium:mg>20
    };
  }
  function analyse(p){
    const c=p.ca/20.04+p.mg/12.155+p.na/22.99;
    const a=p.cl/35.45+p.so4/48.03+p.hco3/61.02;
    return {cations:c,anions:a,hardness:(p.ca/20.04+p.mg/12.155)*2.8,alkalinity:p.hco3*50/61.02,
      balance:c+a?100*(c-a)/(c+a):null,ratio:p.cl?p.so4/p.cl:null,
      // Relative position only, no sensory score. See Bru’n Water §4.4.
      sulfateShare:p.cl>=25&&p.cl<=100&&p.so4>=0&&p.so4<=250?p.so4/(p.so4+p.cl):null};
  }
  // MMuM, equations 2–6. Acid malt is modelled by its acid content only.
  function gristModel(grist,grain,litres){
    if(!grist?.length||!(grain>0&&litres>0))return null;
    let mass=0,base=0,h=0,acidMg=0,total=0;
    for(const malt of grist){
      if(!Number.isFinite(malt.kg)||malt.kg<=0)return null;
      total+=malt.kg;
      if(malt.late)continue;
      mass+=malt.kg;
      if(malt.type==='acid'){
        const pct=malt.acidPct??2;
        if(!Number.isFinite(pct)||pct<1||pct>3)return null;
        acidMg+=malt.kg*pct*10000;
        continue;
      }
      let ph=malt.ph;
      if(ph==null){
        if(malt.type==='roast')ph=4.65;
        else if(malt.ebc>0&&['base','cara'].includes(malt.type)){
          ph=malt.type==='cara'?6.069-0.289*Math.log(malt.ebc):
            Math.max(4.65,6.156-0.255*Math.log(malt.ebc));
        }
      }
      if(!(ph>=3&&ph<=7))return null;
      base+=malt.kg;h+=malt.kg*10**(-ph);
    }
    if(!base||Math.abs(total-grain)>0.001)return null;
    const slope=0.013*(litres/mass+1)/2.8;
    return {mass,slope,intercept:-Math.log10(h/base)-slope*acidMg*2.8/(90.08*litres)};
  }
  function mashPH(grist,grain,litres,residual){
    const model=gristModel(grist,grain,litres);
    if(!model||!Number.isFinite(residual))return null;
    const prediction=model.intercept+model.slope*residual;
    return prediction>0&&prediction<14?prediction:null;
  }
  const minerals=['gypsum','chloride','salt','mgcl','epsom'];
  function mineralTiming(plan,key){
    return plan.kettleSalts?.includes(key)?'kettle':plan.timing||'split';
  }
  // Doses per litre of total liquor for neutral salts. Acid and alkali per mash litre.
  function splitDose(plan,key,litres,sparge){
    const dose=plan.doses[key]||0;
    if(minerals.includes(key)){
      const total=dose*(litres+sparge);
      if(mineralTiming(plan,key)==='kettle')return [0,0,total];
      if(mineralTiming(plan,key)==='mash')return [total,0,0];
      return [dose*litres,dose*sparge,0];
    }
    return [dose*litres,0,0];
  }
  function acidBalance(grist,additions,volume){
    const mg={lactic:0,hydrochloric:0,sulfuric:0,phosphoric:0};
    for(const m of grist||[])if(m.type==='acid'){
      if(!(m.kg>0&&(m.acidPct??2)>=1&&(m.acidPct??2)<=3))return null;
      mg.lactic+=10000*m.kg*(m.acidPct??2)*89.072/90.08;
    }
    for(const a of additions){
      if(!(a.dose>0))continue;
      const acid=acidStrength(a.acid,a.percent,5.4);
      if(!acid)return null;
      mg[a.acid]+=acid.mmol*a.dose*({lactic:89.072,hydrochloric:35.45,sulfuric:96.06,phosphoric:94.97})[a.acid];
    }
    return {mg,lactic:volume>0?mg.lactic*90.08/89.072/volume:null};
  }
  function waterAdditions(plan){
    const rows=plan?.additions||[],mash=plan?.mashDose;
    if(!(mash?.ml>0))return rows;
    // The stored total includes the mash suggestion. A separate sparge
    // concentration precedes the combined mash-water/mash row.
    const index=rows.findLastIndex(a=>a.acid===mash.acid);
    return rows.map((a,i)=>i===index?{...a,dose:Math.max(0,a.dose-mash.ml)}:a);
  }
  function batchAcidBalance(grist,log,litres){
    return acidBalance(grist,[...waterAdditions(log.plan),...(log.readings||[])],litres);
  }
  function treatmentPreview(grist,log,litres,proposal){
    return batchAcidBalance(grist,{...log,plan:proposal},litres);
  }
  // The pending dose is never inserted into the confirmed readings here.
  function acidPreview(grist,log,litres,{pending,proposal}={}){
    const plan=acidBalance(grist,waterAdditions(log.plan),litres);
    const history=acidBalance([],log.readings||[],litres);
    const next=acidBalance([],pending?[pending]:[],litres);
    const current=batchAcidBalance(grist,log,litres);
    const preview=proposal?treatmentPreview(grist,log,litres,proposal):current;
    if(!plan||!history||!next||!current||!preview)return null;
    const result={};
    for(const key of Object.keys(current.mg)){
      const value=a=>key==='lactic'&&litres>0?a.lactic:a.mg[key]/(litres>0?litres:1);
      result[key]={plan:value(plan),history:value(history),next:value(next),
        current:value(current),total:value(preview)+value(next)};
    }
    return result;
  }
  // Charge per mole of dissolved inorganic carbon at about 25 °C.
  function carbonateCharge(ph){
    const b=10**(ph-10.33);
    return (1+2*b)/(10**(6.35-ph)+1+b);
  }
  function spargePlan(plan,key,pct,start,target,limit){
    const doses={},after={...plan.blend};
    for(const k of minerals){
      if(mineralTiming(plan,k)!=='split')continue;
      if(!plan.doses[k])continue;
      doses[k]=plan.doses[k];
      const delta=treatment(k);
      for(const m of ions)after[m]+=doses[k]*delta[m];
    }
    if(key!=='none'){
      const input=after.hco3/61.02;
      const endpoint=Number.isFinite(start)?target:5.6;
      const strength=acidStrength(key,pct,endpoint);
      if(!strength||!(limit>=0)||!(target>=5&&target<=6.5))return null;
      let residual=limit/50;
      if(Number.isFinite(start)){
        // HCO3 equivalent of alkalinity. Closed carbonate system at 25 °C,
        // USGS 6.6.5.B with ideal activities. Concentrations in mEq/L.
        const waterTerm=ph=>1000*(10**(ph-14)-10**(-ph));
        const carbon=(input-waterTerm(start))/carbonateCharge(start);
        if(!Number.isFinite(carbon)||carbon<0)return null;
        residual=carbon*carbonateCharge(target)+waterTerm(target);
      }
      const dose=Math.max(0,input-residual)/strength.meq;
      const d=treatment(key,pct,endpoint);
      doses[key]=dose;
      for(const k of ions)after[k]+=dose*d[k];
    }
    after.ra=ra(after);
    return {after,doses};
  }
  function matchesBrewfather(ref,raw){
    const id=raw?._id??raw?.id;
    return ['recipes','batches'].includes(ref.kind)&&!!ref.id&&id!=null&&String(id)===ref.id;
  }
  function maltRow(name,kg,ebc,ph=null){
    name=String(name||'');
    const color=name.match(/\b(\d+(?:[.,]\d+)?)\s*EBC\b/i);
    const type=/sauermalz|acidulated|acid malt/i.test(name)?'acid':
      /cara|karamell|crystal/i.test(name)?'cara':
      /röstmalz|roasted barley|black malt/i.test(name)?'roast':
      /pils[en]|münchner|wiener|munich|vienna|pale ale malt|weizenmalz/i.test(name)?'base':'';
    return {name,kg,ebc:ebc??(color?Number(color[1].replace(',','.')):null),ph,type};
  }
  // Bru'n Water 1.25, Water Adjustment B84:H99. Ca, Mg, Na, SO4, Cl, HCO3 (mg/L).
  const waterPoints={
    'Pale Ale Profile':[140,18,25,300,55,110],
    'Mild Ale Profile':[50,0,20,40,65,45],
    'American Lager':[13,6,8,37,13,20],
    'Yellow Full':[50,5,5,55,70,0],
    'Yellow Balanced':[50,7,5,75,60,0],
    'Yellow Dry':[50,10,5,105,45,0],
    'Amber Full':[50,5,15,55,65,35],
    'Amber Balanced':[50,10,15,75,63,40],
    'Amber Dry':[50,15,15,110,50,45],
    'Brown Full':[50,5,27,50,60,85],
    'Brown Balanced':[50,10,27,70,55,90],
    'Brown Dry':[50,15,27,99,45,95],
    'Black Full':[50,5,33,35,45,140],
    'Black Balanced':[50,10,33,57,44,142],
    'Black Dry':[50,15,33,84,39,145],
    'PseudoBohPils':[20,0,8,15,35,0]
  };
  const haze='Hazy IPA · WeldWerks';
  const pointKey=name=>'bw:'+name;
  const customKey=name=>'custom:'+name;
  function recipeWater(batch){
    const raw=batch.recipe;
    const target=(raw?.recipe||raw)?.water?.target;
    if(!target)return null;
    const point=['calcium','magnesium','sodium','sulfate','chloride','bicarbonate'].map(k=>target[k]);
    if(!point.every(x=>Number.isFinite(x)&&x>=0))return null;
    return {name:'Brewfather · '+(target.name||batch.name),point};
  }
  function waterProfile(key,catalog=[],recipe=null){
    if(Object.hasOwn(targets,key))return {name:key,ranges:[...targets[key],0,sodiumLimit]};
    if(key===haze)return {name:haze,ranges:[null,null,null,null,null,null,75,100,150,175,null,null]};
    const point=key==='recipe'?recipe?.point:typeof key==='string'&&key.startsWith('bw:')?waterPoints[key.slice(3)]:null;
    if(Array.isArray(point)){
      const [ca,mg,na,so4,cl,hco3]=point;
      return {name:key==='recipe'?recipe.name:key.slice(3),ranges:[null,null,...[ca,mg,so4,cl,na,hco3].flatMap(x=>[x,x])]};
    }
    return catalog.find(p=>customKey(p.name)===key);
  }
  function waterChoice(batch,links,catalog){
    const name=batch.sourceStyle||batch.style||'';
    const link=links?.find(row=>row.style===name);
    if(link&&waterProfile(link.key,catalog))return link.key;
    if(recipeWater(batch))return 'recipe';
    if(name==='IPA')return '';
    return styleKey(name);
  }
  function styleKey(name){
    if(Object.hasOwn(targets,name))return name;
    const alias={'Hazy IPA':haze,'NEIPA':haze,'New England IPA':haze,
      'American Lager':'Helles Lager','Deutsches Pils':'German Pils','Böhmisches Pilsener':'Bohemian Pils',
      'Doppelbock':'Maibock / Heller Bock','Extra Stout':'Sweet / Oatmeal Stout',
      'Dunkles Lager':'Dunkel / Schwarzbier','Munich Dunkel':'Dunkel / Schwarzbier',
      'Munich Helles':'Helles Lager','Münchner Helles':'Helles Lager','German Pilsner':'German Pils',
      'American IPA':'American Pale Ale / IPA','American Pale Ale':'American Pale Ale / IPA'};
    if(Object.hasOwn(alias,name))return alias[name];
    return Object.keys(targets).find(k=>k.split(' / ').includes(name))||'';
  }
  function mmum(raw){
    const val=x=>Number(String(x??'').trim().replace(',','.'));
    const pos=x=>val(x)>0&&Number.isFinite(val(x))?val(x):null;
    const grist=(raw.Malze||[]).map(m=>{
      const unit=String(m.Einheit||'').trim().toLowerCase();
      return maltRow(m.Name,pos(val(m.Menge)*({g:0.001,kg:1})[unit]),pos(m.EBC));
    });
    const style=raw.Sorte||'';
    return {name:raw.Name||'',style:styleKey(style),sourceStyle:style,
      grist,grain:grist.length&&grist.every(m=>m.kg)?grist.reduce((x,m)=>x+m.kg,0):null,
      liquor:pos(raw.Hauptguss),sparge:String(raw.Nachguss??'').trim()==='0'?0:pos(raw.Nachguss),
      og:pos(raw.Stammwuerze),knockout:pos(raw.Ausschlagwuerze),pitch:null,pre:null,
      yeast:raw.Hefe||'',hops:(raw.Hopfenkochen||[]).map(h=>({name:h.Sorte,g:pos(h.Menge),alpha:pos(h.Alpha)}))};
  }
  function recipeBatch(raw){
    if(raw.Rezeptquelle!=null&&raw.Maischform!=null)return mmum(raw);
    const s=raw.Sud,r=raw.recipe||raw;
    const number=(x,zero=false)=>Number.isFinite(x)&&(zero?x>=0:x>0)?x:null;
    const grist=s?(raw.Malzschuettung||[]).map(m=>maltRow(m.Name,number(m.erg_Menge),number(m.Farbe),number(m.pH))):
      (r.fermentables||[]).filter(m=>/^(grain|adjunct)$/i.test(m.type))
        .map(m=>{
          const srm=number(m.color);
          const ebc=number(m.ebc)??(srm==null?null:Number((srm*1.97).toFixed(1)));
          const row=maltRow(m.name,number(m.amount),ebc);
          if(typeof m.supplier==='string'&&m.supplier.trim()){
            row.supplier=m.supplier.trim();
            row.importedName=row.name;
          }
          return row;
        });
    const hops=(s?raw.Hopfengaben:r.hops)?.map(h=>({name:s?h.Name:h.name,
      g:number(s?h.erg_Menge:h.amount),alpha:number(s?h.Alpha:h.alpha)}))||[];
    const gravity=[raw.measuredOg,r.og].find(x=>x>1&&x<1.2);
    const style=r.style?.name||'';
    const hot=number(r.equipment?.postBoilKettleVol);
    return {name:s?.Sudname||r.name||raw.name||'',grist,hops,style:styleKey(style),
      sourceStyle:style,grain:number(s?.erg_S_Gesamt)??(grist.length&&grist.every(m=>m.kg)?grist.reduce((a,m)=>a+m.kg,0):null),
      liquor:number(s?s.erg_WHauptguss:r.mashWaterAmount??r.water?.mashWaterAmount),
      sparge:number(s?s.erg_WNachguss:r.spargeWaterAmount??r.water?.spargeWaterAmount,true),
      pre:number(s?.WuerzemengeKochbeginn),
      knockout:s?number(s.WuerzemengeKochende):hot==null?null:hot*0.96,
      pitch:s?number(s.WuerzemengeAnstellen):number(raw.measuredBatchSize)??(r.equipment?.batchSizeTarget==='fermenter'?number(r.batchSize):null),
      og:s?number(s.SWAnstellen)??number(s.SW):gravity?+plato(gravity).toFixed(2):null,
      yeast:(s?raw.Hefegaben:r.yeasts)?.map(y=>s?y.Name:[y.productId,y.name].filter(Boolean).join(' ')).filter(Boolean).join(', ')||''};
  }
  function restoreMaltColors(batch){
    // Older Brewfather imports saved empty EBC fields alongside the original recipe.
    const raw=batch?.recipe,source=raw?.recipe||raw;
    if(!Array.isArray(source?.fermentables)||!Array.isArray(batch.original?.grist)||!Array.isArray(batch.grist))return;
    const fresh=recipeBatch(raw).grist;
    if(fresh.length!==batch.original.grist.length||fresh.length!==batch.grist.length)return;
    fresh.forEach(({name,kg,ebc,supplier},i)=>{
      const original=batch.original.grist[i],current=batch.grist[i];
      if(supplier&&original?.name===name&&current?.name===name&&original.kg===kg&&current.kg===kg){
        for(const row of [original,current])Object.assign(row,{supplier,importedName:name});
      }
      if(!ebc||original?.ebc!=null||original?.name!==name||original.kg!==kg)return;
      if(current?.name===name&&current.kg===kg&&current.ebc==null)current.ebc=ebc;
      original.ebc=ebc;
    });
  }
  function batchChanged(previous,next){
    if(!previous.name||previous.localId!==next.localId)return true;
    if(previous.ref||next.ref)return previous.ref?.kind!==next.ref?.kind||
      String(previous.ref?.id)!==String(next.ref?.id)||
      !!(previous.origin?.id&&next.origin?.id&&previous.origin.id!==next.origin.id);
    return false;
  }
  function refreshBatch(old,fresh){
    const next={...fresh};
    if(!old.original)return next;
    for(const k of Object.keys(fresh)){
      if(k!=='grist'&&k!=='grain'&&JSON.stringify(old[k])!==JSON.stringify(old.original[k]))next[k]=old[k];
    }
    const before=old.original.grist||[],edited=old.grist||[];
    const sameName=(a,b)=>a.name===b.name&&a.supplier===b.supplier;
    if(JSON.stringify(edited)!==JSON.stringify(before)){
      // Preserve a manually composed grain bill as a unit.
      const manual=edited.length!==before.length||edited.some((row,i)=>!sameName(row,before[i])||
        row.kg!==before[i].kg||before.filter(m=>sameName(m,row)).length!==1||
        (JSON.stringify(row)!==JSON.stringify(before[i])&&fresh.grist.filter(m=>sameName(m,row)).length!==1));
      next.grist=manual?edited:fresh.grist.map(row=>{
        const i=before.findIndex(m=>sameName(m,row));
        if(i<0)return row;
        const merged={...row};
        for(const key of Object.keys(edited[i]))if(edited[i][key]!==before[i][key])merged[key]=edited[i][key];
        return merged;
      });
      if(manual)next.grain=old.grain;
    }else if(old.grain!==old.original.grain&&JSON.stringify(fresh.grist)===JSON.stringify(before)){
      next.grain=old.grain;
    }
    return next;
  }
  // Brewer's Friend, White model for 9 °P beer starters without aeration bonuses.
  // Choose the smallest volume reaching the target, subject to the batch's
  // available starter volume. Carry the estimated final count forward once.
  function beerStarter(start,target,limit){
    const steps=[];
    for(let i=0;i<3&&start>0&&start<target;i++){
      const end=litres=>{
        const rate=start/litres;
        if(rate>=200)return start;
        return start*Math.min(6,1+12.54793776*rate**(-0.4594858324)-0.9994994906);
      };
      let low=start/200,high=Math.min(limit??Infinity,start/5);
      if(high<=low)break;
      if(end(high)>=target){
        for(let j=0;j<48;j++){
          const mid=(low+high)/2;
          if(end(mid)<target)low=mid;else high=mid;
        }
      }
      // Round up to whole mL and recalculate with the displayed volume.
      const litres=Math.min(limit??Infinity,Math.ceil(high*1000)/1000);
      const cells=end(litres);
      if(cells<=start)break;
      steps.push({litres,cells,start,dme:litres*36/45*453.59237/3.785411784});
      start=cells;
    }
    return steps;
  }
  function yeastDemand(v,today=new Date()){
    const {pitch,og,family,kind}=v;
    const positive=n=>Number.isFinite(n)&&n>0;
    if(!positive(pitch)||!positive(og)||og>40||!['ale','lager'].includes(family))return null;
    const rate=(og>=15?1:0.75)*(family==='lager'?2:1);
    const cells=pitch*og*rate;
    const out={cells,rate};
    const crop=kind==='crop';
    const stock=crop?v.slurry:v.count;
    if(stock!=null&&(!Number.isFinite(stock)||stock<0||(!crop&&!Number.isInteger(stock))))return null;
    let perUnit;
    if(kind==='dry'){
      if(!positive(v.size)||!positive(v.perGram))return null;
      out.grams=cells/v.perGram;
      perUnit=v.size*v.perGram;
    }else if(kind==='liquid'){
      if(!positive(v.perPack))return null;
      let days=0;
      if(v.date){
        const made=Date.parse(v.date+'T00:00:00Z');
        const now=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
        if(!Number.isFinite(made)||made>now||new Date(made).toISOString().slice(0,10)!==v.date)return null;
        days=(now-made)/86400000;
      }
      out.viability=Math.max(0,1-days*0.007);
      perUnit=v.perPack*out.viability;
    }else if(crop){
      if(!positive(v.viable))return null;
      perUnit=v.viable/1000;
      out.ml=cells/perUnit;
    }else return null;
    if(v.limit!=null&&!positive(v.limit))return null;
    if(!perUnit)return {...out,available:0,steps:[]};
    if(!crop)out.packs=Math.ceil(cells/perUnit-1e-10);
    out.steps=[];
    if(stock!=null){
      out.available=stock*perUnit;
      out.missing=Math.max(0,(crop?out.ml:out.packs)-stock);
      if(kind!=='dry'&&out.available>0&&out.available<cells)
        out.steps=beerStarter(out.available,cells,v.limit);
    }
    return out;
  }
  const maltBuffer=35; // mEq/(kg · pH), Braukaiser (23)
  // Riffe & Spencer, Table V. Magnitudes, mean for repeated product measurements.
  const buffers=new Map([
    ['briess 2-row',(57.2+46.2)/2],['rahr pils',42.4],
    ['weyermann pneumatic pils',47.2],['weyermann floor malted pils',34.4],
    ['rahr pale ale',49.7],['crisp maris otter',49.5],['muntons maris otter',51.4],
    ['weyermann vienna',51.8],['weyermann wiener malz',51.8],
    ['briess goldpils vienna',57.6],['briess ashburne mild',59.2],
    ['weyermann munich i',(45.6+52.3)/2],['weyermann münchner malz i',(45.6+52.3)/2],
    ['weyermann munich ii',56.7],['weyermann münchner malz ii',56.7],
    ['franco belges munich light',60.7],['briess munich 10l',(52.1+54.9)/2],
    ['briess aromatic',(49.5+45.5)/2],['dingemans aromatic',64.7],
    ['briess victory',36.8],['crisp amber',35.5],['briess carabrown',31.4],
    ['weyermann melanoidin',(56.3+68.9)/2],['gambrinus honey',95.4],
    ['briess special roast',99.1],['briess extra special',58.8]
  ]);
  function mashCapacity(grist,grain){
    const fallback=maltBuffer*grain;
    if(!Array.isArray(grist)||!(grain>0))return fallback;
    let total=0,mass=0,capacity=0,complete=true;
    for(const malt of grist){
      if(!Number.isFinite(malt?.kg)||malt.kg<=0)return fallback;
      total+=malt.kg;
      if(malt.late)continue;
      mass+=malt.kg;
      const clean=s=>String(s||'').trim().toLowerCase().replaceAll('®','').replace(/\s+/g,' ');
      const supplier=malt.importedName===malt.name?clean(malt.supplier):'';
      const name=clean(malt.name).replace(/ malt$/,'');
      const key=supplier&&!name.startsWith(supplier+' ')?supplier+' '+name:name;
      const value=buffers.get(key);
      if(!value||['acid','roast','cara'].includes(malt.type))complete=false;
      else capacity+=malt.kg*value;
    }
    if(!mass||Math.abs(total-grain)>0.001)return fallback;
    return complete?capacity:maltBuffer*mass;
  }
  function water(p,style,allow,percent={},options={}){
    const extra=options.second;
    if(extra&&(!ions.every(k=>Number.isFinite(extra[k])&&extra[k]>=0)||
       !Number.isFinite(options.share)||options.share<0||options.share>100))return null;
    if(!p||!ions.every(k=>Number.isFinite(p[k])&&p[k]>=0)||
       !Number.isFinite(p.adjustment??0))return null;
    const profile=waterProfile(style,[],options.recipeWater);
    const ranges=options.ranges??profile?.ranges;
    if(!Array.isArray(ranges)||(options.ranges&&ranges.length!==12)||
      ranges.some((x,i)=>!(x===null&&!options.ranges)&&(!Number.isFinite(x)||(i%2&&x<ranges[i-1]))))return null;
    const {liquor=1,sparge=0,timing='split',grist,grain}=options;
    const target=options.target??phTarget('mash',style);
    if(!(liquor>0&&sparge>=0&&target>=5.1&&target<=5.6)||!['split','mash','kettle'].includes(timing))return null;
    const model=gristModel(grist,grain,liquor);
    const capacity=model?mashCapacity(grist,grain):null;
    const fraction=liquor/(liquor+sparge);
    const kettleSalts=options.kettleSalts??[];
    if(!Array.isArray(kettleSalts)||kettleSalts.some(k=>!minerals.includes(k)))return null;
    const schedule={timing,kettleSalts};
    const factors={split:1,mash:1/fraction,kettle:0};
    const mashFraction=k=>factors[mineralTiming(schedule,k)];
    const scales=[2,25,10,50,50,50];
    const axes=metrics.slice();
    const bounds=ranges.slice();
    if(ranges.length===14){
      axes.push('hco3');
      // Same weight as RA, converted from °dH to mg/L HCO3.
      scales.push(scales[0]*61.02/2.8);
    }
    const acids=Object.keys(products).filter(k=>products[k].mass&&allow[k]);
    // With available acid, solve the pH separately. Do not trade extra salts
    // against a pH error or treat the edges of the warning band as targets.
    const solveAcid=model&&acids.length>0;
    if(model&&!solveAcid){
      axes.push('ph');bounds.push(target-0.1,target+0.1);scales.push(0.1);
    }
    const wish=options.preference;
    const taste=wish?.key==='taste';
    if(wish){
      const index=axes.indexOf(wish.key);
      if(!Number.isFinite(wish.value)||(taste?wish.value<0||wish.value>1:
          index<0||wish.key==='ph'||(wish.key!=='ra'&&wish.value<0)))return null;
    }
    // Use the automatic proposal as a starting point, never as a constraint.
    const base=wish?water(p,style,allow,percent,{...options,preference:null}):null;
    if(wish&&!base)return null;
    const fields=[...ions,'ra',...(model?['ph']:[])];
    const rawPH=model?model.intercept+model.slope*ra(p):null;
    const keys=Object.keys(salts).filter(k=>allow[k]);
    const deltas={};
    for(const k of [...keys,...acids]){
      const d=treatment(k,percent[k]??products[k]?.pct,target);
      if(!d)return null;
      // RA and bicarbonate refer to mash water. Other ions use all brewing liquor.
      if(minerals.includes(k)){d.ra*=mashFraction(k);d.hco3*=mashFraction(k);}
      else for(const m of ions)if(m!=='hco3')d[m]*=fraction;
      if(model)d.ph=model.slope*d.ra;
      deltas[k]=d;
    }
    // Reuse only the affected axes in the inner bisection loop.
    const derivatives={};
    for(const [k,d] of Object.entries(deltas)){
      derivatives[k]=axes.flatMap((m,i)=>d[m]?[{m,i,weight:d[m]/scales[i]**2}]:[]);
    }
    const distance=(x,i)=>bounds[2*i]==null?0:x<bounds[2*i]?x-bounds[2*i]:Math.max(0,x-bounds[2*i+1]);
    function doseLimit(k,blend){
      if(!products[k]?.mass)return minerals.includes(k)&&mineralTiming(schedule,k)==='mash'?fraction:1;
      return blend.hco3/(-deltas[k].hco3);
    }
    function finishMash(after,doses,acid,blend){
      if(!acid||!model||after.ph<=target+1e-10)return null;
      const d=deltas[acid];
      // Titrate remaining bicarbonate first. Only the excess acts directly
      // on grist buffering. Keep mash equivalents out of water RA and HCO3.
      const waterDose=Math.max(0,Math.min(doseLimit(acid,blend)-doses[acid],
        (target-after.ph)/d.ph));
      // A manual RA request sets the water composition. Neutralize the
      // remaining bicarbonate in the mash instead of moving that slider.
      const defer=wish?.key==='ra';
      if(!defer)doses[acid]+=waterDose;
      for(const m of defer?['ph','cl','so4']:fields)after[m]+=waterDose*d[m];
      after.hco3=Math.max(0,after.hco3);
      const deferred=defer?waterDose*liquor:0;
      if(after.ph<=target+1e-10)return deferred>1e-9?{acid,ml:deferred}:null;
      const meqPerMl=-d.hco3/61.02;
      const ml=(after.ph-target)*capacity/meqPerMl;
      after.ph-=ml*meqPerMl/capacity;
      for(const m of ['cl','so4'])after[m]+=ml/liquor*d[m];
      return {acid,ml:ml+deferred};
    }
    function adjust(after,doses,active,order,blend){
      const apply=(k,value)=>{
        for(const m of fields)after[m]+=(value-doses[k])*deltas[k][m];
        doses[k]=value;
      };
      for(const k of active)apply(k,Math.min(base.doses[k],doseLimit(k,blend)));
      // In either direction, exhaust the current reagent before trying the
      // next one. Revisit the ratio after establishing its display interval.
      for(let pass=0;pass<(taste?2:1);pass++){
        for(const k of order){
          const d=deltas[k],old=doses[k];
          if(!taste){
            if(!d[wish.key])continue;
            const requested=old+(wish.value-after[wish.key])/d[wish.key];
            apply(k,Math.max(0,Math.min(doseLimit(k,blend),requested)));
            continue;
          }
          if(!d.so4&&!d.cl)continue;
          let lo=0,hi=doseLimit(k,blend);
          if(d.cl){
            lo=Math.max(lo,old+(25-after.cl)/d.cl);
            hi=Math.min(hi,old+(100-after.cl)/d.cl);
          }
          if(d.so4)hi=Math.min(hi,old+(250-after.so4)/d.so4);
          const slope=d.so4*(1-wish.value)-d.cl*wish.value;
          const residual=after.so4*(1-wish.value)-after.cl*wish.value;
          const requested=slope?old-residual/slope:residual?hi:old;
          apply(k,Math.max(0,Math.min(hi,Math.max(lo,requested))));
        }
      }
    }
    let best,bestGap=Infinity;
    // Search RO in 5% steps. Never mix acids or add alkali to counter acid.
    // For each branch minimize squared, normalized range violations along
    // individual dose axes. Try both orders to reduce order dependence.
    for(let i=0;i<=(!extra&&allow.ro?20:0);i++){
      const ro=extra?options.share/100:i/20, f=1-ro;
      const blend=Object.fromEntries([...ions,'adjustment'].map(k=>[k,(p[k]??0)*f+(extra?.[k]??0)*ro]));
      blend.ra=ra(blend);
      const initial={...blend};
      if(model)initial.ph=model.intercept+model.slope*blend.ra;
      const minPH=model?Math.min(target-0.1,extra?initial.ph:rawPH):0;
      const maxPH=model?Math.max(target+0.1,extra?initial.ph:rawPH):14;
      const sp=options.spargeAcid;
      if(sparge&&sp&&sp!=='none'){
        const s=spargePlan({blend,doses:{}},sp,options.spargePct??percent[sp],options.inlet,options.endpoint??5.6,options.limit??25);
        if(!s)return null;
        for(const m of ['so4','cl'])initial[m]+=(s.after[m]-blend[m])*(1-fraction);
      }
      // A manual change keeps the selected acid instead of dropping the
      // mash addition or choosing a different acid to match a slider.
      const chosen=base?.mashDose?.acid??acids.find(k=>base?.doses[k]>0);
      for(const acid of wish&&solveAcid&&chosen?[chosen]:[null,...acids]){
        const active=acid?[...keys.filter(k=>k!=='chalk'&&k!=='soda'),acid]:keys.slice();
        const orders=[active];
        if(active.length>1){
          orders.push(active.slice().reverse());
          // Also try one salt at a time, optionally followed by one acid.
          for(const k of active)if(k!==acid)orders.push(acid?[k,acid]:[k]);
        }
        for(const order of orders){
          const after={...initial};
          const doses=Object.fromEntries(Object.keys(deltas).map(k=>[k,0]));
          if(wish)adjust(after,doses,active,order,blend);
          else for(let pass=0;pass<40;pass++){
            let change=0;
            for(const k of order){
              const d=deltas[k], old=doses[k];
              let hi=doseLimit(k,blend);
              if(d.na&&ranges[11]!=null)hi=Math.min(hi,Math.max(0,old+(ranges[11]-after.na)/d.na));
              if(d.ph){
                const edge=solveAcid&&d.ph<0?Math.min(initial.ph,target):d.ph<0?minPH:maxPH;
                hi=Math.min(hi,Math.max(0,old+(edge-after.ph)/d.ph));
              }
              // Derivative is monotone. Select the smallest minimizing dose.
              const slope=x=>{
                let sum=0;
                for(const {m,i,weight} of derivatives[k])
                  sum+=weight*distance(after[m]+(x-old)*d[m],i);
                return sum;
              };
              let lo=0;
              if(slope(0)<-1e-10){
                for(let n=0;n<36;n++){
                  const mid=(lo+hi)/2;
                  if(slope(mid)<0)lo=mid;else hi=mid;
                }
              }
              const next=lo<1e-9?0:lo;
              for(const m of fields)after[m]+=(next-old)*d[m];
              doses[k]=next;
              change=Math.max(change,Math.abs(next-old));
            }
            if(change<1e-9)break;
          }
          const mashDose=finishMash(after,doses,acid,blend);
          if(!wish&&model&&(after.ph<minPH-1e-8||after.ph>maxPH+1e-8))continue;
          const actual=taste?analyse(after).sulfateShare:wish?after[wish.key]:null;
          const gap=wish?(actual==null?2:Math.abs(actual-wish.value)):
            solveAcid?Math.abs(after.ph-target):0;
          // Prefer the closest attainable setting. Break ties by preserving
          // the other calculated values, then by the cost of the additions.
          const error=axes.reduce((sum,k,j)=>{
            const delta=wish?after[k]-base.after[k]:distance(after[k],j);
            return sum+(delta/scales[j])**2;
          },0);
          const cost=ro+(mashDose?1:0)+Object.values(doses).reduce((sum,n)=>sum+(n?1+Math.min(n,1)*0.1:0),0);
          if(!best||gap<bestGap-1e-9||(Math.abs(gap-bestGap)<=1e-9&&
              (error<best.error-1e-12||(Math.abs(error-best.error)<=1e-12&&cost<best.cost)))){
            bestGap=gap;
            best={error,cost,after,ranges,ro,doses,mashDose,blend,...schedule,target};
          }
        }
      }
    }
    return best;
  }
  function earl(v) {
    const m1=v.grain*v.percent/100, m2=v.grain-m1;
    const w1=v.liquor*v.split/100, w2=v.liquor-w1;
    const first=strike(v.beta,m1,v.malt,w1);
    const hot=w1-v.loss+0.41*m1;
    const second=v.beta+(0.41*m2*(v.beta-v.malt)-hot*(v.hot-v.beta))/w2;
    return {m1,m2,w1,w2,strike:first,second,ratio:w1/m1};
  }
  const mashVolume=(liquor,grain)=>liquor+0.67*grain;
  function phTarget(phase,style){
    if(phase!=='late'&&/Stout|Porter/.test(style))return 5.5;
    return phase==='late'?5.2:5.4;
  }
  function firstDose(v){
    if(!(v.initial>v.target))return 0;
    // Historical readings without a stored buffer retain the original estimate.
    // 32 is a knockout wort approximation (Kolbach, Narziß), also used at boil start.
    const capacity=v.phase==='mash'?
      (Number.isFinite(v.mashBuffer)&&v.mashBuffer>0?v.mashBuffer:maltBuffer*v.grain):32*v.grain;
    const acid=acidStrength(v.acid,v.percent??products[v.acid]?.pct,v.target);
    if(!acid)return null;
    const dose=capacity*Math.min(0.1,(v.initial-v.target)/2)/acid.meq;
    return Number.isFinite(dose)&&dose>0?Math.floor(dose*100)/100:null;
  }
  function nextDose(v,prev){
    const model=firstDose(v);
    if(!prev?.dose||prev.phase!==v.phase||prev.volume!==v.volume||
       prev.grain!==v.grain||prev.style!==v.style)return model;
    prev.final=v.initial;
    const drop=prev.initial-v.initial;
    if(drop<0.019999)return model;
    prev.capacity=prev.dose/drop;
    if(prev.acid!==v.acid||prev.percent!==v.percent||!model)return model;
    const measured=prev.capacity*Math.min(0.1,(v.initial-v.target)/2);
    return Math.min(model,Math.floor(measured*100+1e-9)/100);
  }
  function recalculate(rows){
    let prev;
    for(const row of rows){
      delete row.final;
      delete row.capacity;
      row.suggested=nextDose(row,prev);
      prev=row;
    }
  }
  function boilMinutes(raw,plan){
    const recipe=raw?.recipe??raw;
    const valid=n=>typeof n==='number'||typeof n==='string'?Number(n):NaN;
    for(const n of [plan?.misc?.Kochdauer,recipe?.Sud?.Kochdauer,recipe?.Kochzeit_Wuerze,
      recipe?.boilTime,recipe?.equipment?.boilTime,recipe?.misc?.[0]?.Kochdauer]){
      const minutes=valid(n);
      if(Number.isFinite(minutes)&&minutes>0)return minutes;
    }
    return null;
  }
  function wortReadings(v,batch,minutes){
    // Older readings without a temperature already represent litres at 20 °C.
    function at20(litres,temp=20){
      if(!Number.isFinite(litres)||litres<=0||!Number.isFinite(temp)||temp<0||temp>100)return;
      return temp===20?litres:litres*density(temp)/density(20);
    }
    const pre=at20(v.preL,v.preC),post=at20(v.postL,v.postC);
    const rho20=0.9982071; // kg/L, MEBAK B-590.07.902
    const extract=pre&&v.preP?pre*rho20*sg(v.preP)*v.preP/100:null;
    const out={pre,post};
    if(post&&v.postP>0&&batch.grain>0)out.yield=post*rho20*sg(v.postP)*v.postP/batch.grain;
    if(extract&&batch.knockout>0){
      const target=extract*100/(batch.knockout*rho20);
      if(target<=40*sg(40)){
        let lo=0,hi=40;
        for(let i=0;i<32;i++){
          const mid=(lo+hi)/2;
          if(mid*sg(mid)<target)lo=mid;else hi=mid;
        }
        out.forecast=(lo+hi)/2;
      }
    }
    if(pre&&post&&minutes>0&&pre>=post)out.rate=(pre-post)*60/minutes;
    return out;
  }
  return {recipeWater,waterProfile,waterChoice,waterPoints,pointKey,customKey,haze,styleKey,sg,plato,density,boilMinutes,wortReadings,cooling,co2,pressure,realExtract,strike,hydrometerFactor,ions,ra,metrics,targets,sodiumLimit,products,solutionDensity,acidStrength,treatment,calciumDose,water,analyse,flavourEffects,mashPH,gristModel,minerals,splitDose,acidBalance,batchAcidBalance,treatmentPreview,acidPreview,spargePlan,matchesBrewfather,recipeBatch,restoreMaltColors,batchChanged,refreshBatch,yeastDemand,earl,mashVolume,mashCapacity,phTarget,firstDose,nextDose,recalculate};
})();
if(typeof module!=='undefined') module.exports=BrewMath;


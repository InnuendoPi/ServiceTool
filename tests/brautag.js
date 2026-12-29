const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const B = require('../static/brautag-core.js');
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-6, a+' != '+b);

for(const p of [0,5,12,25,40])near(B.plato(B.sg(p)),p);
const readings=B.wortReadings({preL:50,preP:12,postL:45},{grain:10,knockout:50},75);
near(readings.forecast,12);
assert.equal(readings.yield,undefined);
assert.equal(readings.delta,undefined);
near(B.wortReadings({postL:45,postC:75,postP:13},{grain:10}).yield,60.02380452);
near(readings.rate,4);
const warm=B.wortReadings({preL:50,preC:50,preP:12,postL:45,postC:75},{grain:10,knockout:50},60);
near(warm.pre,49.490585525);
near(warm.post,43.943807997);
near(warm.rate,5.546777529);
assert.equal(warm.yield,undefined);
assert.ok(warm.forecast<readings.forecast);
assert.equal(B.wortReadings({preL:50,preC:20},{}).pre,50);
assert.equal(B.wortReadings({postL:45,postC:101},{}).post,undefined);
assert.equal(B.wortReadings({preL:50,preC:null},{}).pre,undefined);
assert.equal(B.wortReadings({postC:75},{}).post,undefined);
assert.equal(B.wortReadings({preL:20,postL:22},{},60).rate,undefined);
assert.equal(B.wortReadings({preL:20,postL:15,minutes:60},{}).rate,undefined);
assert.equal(B.wortReadings({},{}).forecast,undefined);
assert.equal(B.boilMinutes({recipe:{boilTime:70}},{misc:{Kochdauer:75}}),75);
assert.equal(B.boilMinutes({recipe:{boilTime:70}},{misc:{Kochdauer:0}}),70);
assert.equal(B.boilMinutes({equipment:{boilTime:50}}),50);
assert.equal(B.boilMinutes({Sud:{Kochdauer:'90'}}),90);
assert.equal(B.boilMinutes({Kochzeit_Wuerze:65}),65);
assert.equal(B.boilMinutes({boilTime:-1}),null);
assert.equal(B.boilMinutes(),null);
// ASHRAE Beverages table 1, 14 °P. Independent mass and energy balances.
const kettle={mode:'chill',volume:25,measured:14,hot:91,target:77,iceTemp:-18};
const cool=options=>B.cooling({...kettle,...options});
const plan=cool({});
const wortKg=25*1.057*0.9646;
const released=wortKg*0.902*4.1868*(91-77);
const absorbed=plan.amount*(333.535+18*2.1+77*4.1868);
assert.ok(Math.abs(released-absorbed)<2);
near(plan.temperature,77);
near(plan.plato,13.00856798);
near(cool({volume:50}).amount,2*plan.amount);
assert.ok(cool({hot:100}).amount>plan.amount);
assert.ok(cool({iceTemp:0}).amount>plan.amount);
for(const hot of [77,76,0]){
  const result=cool({hot});
  near(result.amount,0);
  near(result.temperature,hot);
  near(result.plato,14);
}
const water=B.cooling({mode:'water',volume:25,measured:14,goal:12});
assert.ok(Math.abs(water.amount-25*1.057/6)<0.002);
near(water.plato,12);
const ice=cool({mode:'ice',goal:12,target:undefined});
assert.ok(Math.abs(ice.amount-wortKg/6)<0.003);
near(ice.plato,12);
assert.ok(Math.abs(wortKg*0.902*4.1868*(91-ice.temperature)-
  ice.amount*(333.535+18*2.1+ice.temperature*4.1868))<3);
assert.ok(Math.abs(ice.volume20*1.048*0.9982-(wortKg+ice.amount))<0.03);
for(const mode of ['ice','water']){
  assert.equal(cool({mode,goal:15}).reason,'stronger');
  near(cool({mode,goal:14}).amount,0);
  assert.equal(cool({mode,goal:0}),null);
}
assert.equal(cool({mode:'ice',goal:2}).reason,'frozen');
for(const invalid of [{mode:'combined'},{volume:0},{hot:undefined},{hot:NaN},{iceTemp:2},{target:-1}])
  assert.equal(cool(invalid),null);

const mash={initial:5.7,target:5.4,volume:20};
near(B.mashVolume(20,5),23.35);
near(B.phTarget('mash','Irish Dry Stout / Porter'),5.5);
near(B.phTarget('late','German Pils'),5.2);
const batch={...mash,grain:5,phase:'mash',acid:'lactic'};
near(B.firstDose(batch),1.71);
{
  const malt=B.recipeBatch({fermentables:[
    {type:'Grain',supplier:'Weyermann',name:'Vienna Malt',amount:7.77,color:3},
    {type:'Grain',supplier:'Weyermann',name:'Munich I',amount:3.28,color:7}
  ]});
  const capacity=B.mashCapacity(malt.grist,11.05);
  near(capacity,563.042); // Riffe & Spencer, V. 7.77 × 51.8 + 3.28 × 48.95
  near(B.firstDose({...batch,grain:11.05,mashBuffer:capacity}),5.5);
  near(B.firstDose({...batch,phase:'late',mashBuffer:capacity}),1.56);
  near(B.mashCapacity(malt.grist,12),420);
  malt.grist[1].name='Munich II';
  near(B.mashCapacity(malt.grist,11.05),386.75);
  malt.grist[1].late=true;
  near(B.mashCapacity(malt.grist,11.05),402.486);
  near(B.mashCapacity([{kg:5,name:'Munich I'}],5),175);
  near(B.mashCapacity([{kg:5,name:'Weyermann Munich I'}],5),244.75);
}
const prior={...batch,dose:1};
near(B.nextDose({...batch,initial:5.5},prior),0.25);
near(prior.capacity,5);
near(prior.final,5.5);
const changed={...prior,phase:'boil',final:null};
near(B.nextDose(batch,changed),1.71);
assert.equal(changed.final,null);
near(B.nextDose(batch,{...batch,initial:5.71,dose:1}),1.71);
near(B.nextDose(batch,{...batch,acid:'phosphoric',initial:5.9,dose:0.1}),1.71);
near(B.firstDose({...batch,initial:5.3}),0);
// Kolbach: 0.32 Eq per 100 kg per 0.1 pH at knockout.
near(B.firstDose({...batch,phase:'boil'}),1.56);
near(B.phTarget('boil','Irish Dry Stout / Porter'),5.5);
near(B.phTarget('late','Irish Dry Stout / Porter'),5.2);
near(B.calciumDose(1,'hydrate'),1);
// CRC handbook (20 °C) and 33% interpolation, anhydrous equivalent.
near(B.solutionDensity('chloride',33),1.3148);
near(B.calciumDose(1,'solution',33)*1.3148*0.33,110.98/147.01);
assert.equal(B.calciumDose(1,'solution',41),null);
near(B.nextDose({...batch,percent:80},{...batch,percent:40,initial:5.9,dose:0.1}),1.71);
// brau!magazin, Von der Wasseranalyse zum Brauwasser, acid table:
// mL per 100 L per degree of residual alkalinity. Lactic differs by ~5%
// due to CRC density and partial dissociation at mash pH.
for(const [key,pct,ml,tolerance] of [['lactic',80,3.32,0.18],['hydrochloric',10,12.4,0.1],
    ['sulfuric',10,16.4,0.1],['phosphoric',10,33.2,0.6]]){
  const d=B.treatment(key,pct,5.4);
  assert.ok(Math.abs(-100/d.ra-ml)<tolerance,key);
  const dose=B.firstDose({...batch,acid:key,percent:pct});
  assert.ok(Math.abs(dose*(-d.ra)/2.8-17.5)<0.11);
  assert.ok(B.firstDose({...batch,acid:key,percent:pct/2})>dose*1.9);
  assert.equal(B.treatment(key,0,5.4),null);
  assert.equal(B.treatment(key,100,5.4),null);
}
assert.ok(Math.abs(B.treatment('hydrochloric',10,5.4).cl*0.124-13)<0.5);
assert.ok(Math.abs(B.treatment('sulfuric',10,5.4).so4*0.164-17)<0.5);
assert.ok(B.acidStrength('phosphoric',10,5.6).charge>B.acidStrength('phosphoric',10,5.1).charge);
const history=[{...batch,dose:1},{...batch,initial:5.5}];
B.recalculate(history);
near(history[1].suggested,0.25);
history[0].dose=0.8;
B.recalculate(history);
near(history[1].suggested,0.20);
history[1].initial=5.8;
B.recalculate(history);
assert.equal(history[0].capacity,undefined);
near(history[0].final,5.8);
const v={grain:5,liquor:20,percent:70,split:50,beta:62,malt:20,loss:0.5,hot:98};
const x=B.earl(v);
near(x.m1+x.m2,v.grain);
near(x.strike,62+0.41*3.5*(62-20)/10);
near(x.ratio,10/3.5);
near(x.w1+x.w2,v.liquor);
near((x.w1-v.loss+0.41*x.m1)*(v.hot-v.beta),x.w2*(v.beta-x.second)+0.41*x.m2*(v.beta-v.malt));
const p={ca:50,mg:5,na:10,so4:20,cl:20,hco3:120};
const style='Helles Lager';
assert.equal(Object.keys(B.targets).length,19);
{
  const unknown={sourceStyle:'Unknown',style:'Helles Lager'};
  assert.equal(B.waterChoice(unknown),'');
  assert.equal(B.waterChoice({sourceStyle:'Munich Helles'}),'Helles Lager');
  assert.equal(B.waterChoice({sourceStyle:'Hazy IPA'}),B.haze);
  const links=[{style:'Unknown',key:'custom:Test'}];
  const ranges=[-3,0,30,50,0,20,0,50,50,100,0,50];
  assert.equal(B.waterChoice(unknown,links,[{name:'Test',ranges}]),'custom:Test');
  assert.equal(B.waterChoice(unknown,links,[]),'');
  assert.equal(B.water(p,'Unknown',{}),null);
  assert.deepEqual(B.water(p,'custom:Test',{},{},{ranges}).ranges,ranges);
  assert.equal(B.water(p,B.haze,{}).ranges[0],null);
  near(B.water({...p,so4:90,cl:170},B.haze,{}).error,0);
  assert.equal(Object.keys(B.waterPoints).length,16);
  for(const [name,[ca,mg,na,so4,cl,hco3]] of Object.entries(B.waterPoints)){
    const src={ca,mg,na,so4,cl,hco3};
    const key=B.pointKey(name);
    near(B.water(src,key,{}).error,0);
    assert.ok(B.water({...src,hco3:hco3+20},key,{}).error>0);
    const plan=B.water(p,key,{chloride:true,lactic:true,gypsum:true});
    assert.ok(Number.isFinite(plan.error));
    assert.deepEqual(plan.ranges.slice(6),[so4,so4,cl,cl,na,na,hco3,hco3]);
  }
  const target={name:'Water',calcium:50,magnesium:10,sodium:2,chloride:45,sulfate:90,bicarbonate:0};
  const b={...unknown,recipe:{recipe:{water:{target}}}};
  assert.equal(B.waterChoice(b),'recipe');
  const recipeWater=B.recipeWater(b);
  assert.deepEqual(B.water(p,'recipe',{},{},{recipeWater}).ranges.slice(6),[90,90,45,45,2,2,0,0]);
  delete target.bicarbonate;
  assert.equal(B.recipeWater(b),null);
}
assert.deepEqual(B.targets['Dunkel / Schwarzbier'].slice(2,6),[50,75,0,25]);
assert.equal(B.targets['Maibock / Heller Bock'][9],150);
assert.equal(B.targets['Mild Ale / Best Bitter / Scotch Ale'][3],150);
assert.equal(B.targets['Brown Ale / Strong Scotch Ale / Barleywine'][7],100);
assert.deepEqual(B.targets['Russian Imperial Stout'],[8,15,50,75,0,25,50,150,50,150]);
assert.equal(B.sodiumLimit,50);
assert.ok(B.water({...p,na:51},'German Pils',{}).error> B.water(p,'German Pils',{}).error);
const soft={ca:28,mg:3,na:6,so4:12,cl:13,hco3:79.326};
// Independent elemental mass balance, CIAAW abridged atomic weights.
// MgCl2 has TWO chlorides, even in the hexahydrate.
const H=1.008,O=15.999,Cl=35.45,Ca=40.078,Na=22.99,Mg=24.305,C=12.011;
const H2O=2*H+O,SO4=32.06+4*O,HCO3=H+C+3*O;
const reference={
  gypsum:[Ca+SO4+2*H2O,{ca:Ca,so4:SO4}],
  chloride:[Ca+2*Cl+2*H2O,{ca:Ca,cl:2*Cl}],
  salt:[Na+Cl,{na:Na,cl:Cl}],soda:[Na+HCO3,{na:Na,hco3:HCO3}],
  mgcl:[Mg+2*Cl+6*H2O,{mg:Mg,cl:2*Cl}],
  epsom:[Mg+SO4+7*H2O,{mg:Mg,so4:SO4}],
  chalk:[Ca+C+3*O,{ca:Ca,hco3:2*HCO3}]
};
for(const [key,[mass,parts]] of Object.entries(reference)){
  const d=B.treatment(key);
  for(const ion of B.ions)assert.ok(Math.abs(d[ion]-1000*(parts[ion]||0)/mass)<0.12,key+' '+ion);
}
{
  const acid='phosphoric';
  near(B.solutionDensity(acid,20),1.1135);
  near(B.solutionDensity(acid,65),1.476);
  near(B.solutionDensity(acid,75),1.58);
  near(B.solutionDensity(acid,85),1.689);
  near(B.acidStrength(acid,75,5.4).mmol,1185/97.995);
  near(B.firstDose({...batch,acid,percent:75}),1.42);
  const plan=pct=>B.water(soft,style,{phosphoric:true},{phosphoric:pct},
    {liquor:20,sparge:10,spargeAcid:acid,spargePct:pct});
  const dilute=plan(10),strong=plan(75);
  assert.ok(strong.doses.phosphoric>0&&plan(85));
  near(strong.doses.phosphoric*1185,dilute.doses.phosphoric*105.31);
  near(strong.after.ra,dilute.after.ra);
  const rinse=pct=>B.spargePlan(strong,acid,pct,null,5.6,25);
  near(rinse(75).doses.phosphoric*1185,rinse(10).doses.phosphoric*105.31);
  for(const pct of [0.49,85.01,NaN]){
    assert.equal(plan(pct),null);
    assert.equal(rinse(pct),null);
    assert.equal(B.firstDose({...batch,acid,percent:pct}),null);
  }
}
{
  const available={chloride:true,lactic:true,salt:true,gypsum:true,epsom:true};
  const move=(key,value,allow=available)=>B.water(soft,style,allow,{},
    {liquor:20,sparge:10,preference:{key,value}});
  const chloride=move('cl',80);
  near(chloride.after.cl,80);
  near(chloride.after.na,soft.na+chloride.doses.salt*B.treatment('salt').na);
  near(move('ra',-2).after.ra,-2);
  near(move('mg',12).after.mg,12);
  near(move('mg',12,{chloride:true}).after.mg,soft.mg);
  for(const [key,value] of [['na',12],['ca',43],['so4',30],['taste',0],['taste',0.45],['taste',1]]){
    const proposal=move(key,value);
    for(const ion of B.ions){
      let expected=soft[ion];
      for(const [k,dose] of Object.entries(proposal.doses)){
        assert.ok(dose>=0);
        const delta=B.treatment(k,B.products[k]?.pct,proposal.target);
        expected+=delta[ion]*dose;
      }
      near(proposal.after[ion],expected);
    }
    const share=B.analyse(proposal.after).sulfateShare;
    if(key!=='taste')near(proposal.after[key],value);
    else{
      assert.ok(share!=null);
      if(value===0.45)near(share,value);
      if(value===0)near(proposal.after.cl,100);
      if(value===1)near(share,250/275);
    }
  }
  // The Helles Lager profile is the starting suggestion, not a manual limit.
  const source={ca:26.9,mg:2.7,na:5.4,so4:11.8,cl:12.1,hco3:79.3};
  const settings={liquor:45,sparge:20};
  const original=B.water(source,style,available,{},settings);
  const adjust=(key,value,allowed=available)=>B.water(source,style,allowed,{},
    {...settings,preference:{key,value}});
  for(const [key,value] of [['ra',1],['ca',85],['mg',28],['cl',120],['so4',150],['na',70]]){
    const changed=adjust(key,value);
    near(changed.after[key],value);
    assert.deepEqual(changed.ranges,original.ranges);
  }
  for(const share of [0.5,0.6,0.75]){
    const adjusted=adjust('taste',share);
    near(B.analyse(adjusted.after).sulfateShare,share);
    near(adjusted.after.so4/adjusted.after.cl,share/(1-share));
  }
  const limited=adjust('taste',0.75,{chloride:true,lactic:true});
  near(limited.after.so4,source.so4);
  assert.ok(limited.after.so4<limited.after.cl);
  assert.deepEqual(original,B.water(source,style,available,{},settings));
  for(const [key,value] of [['cl',NaN],['cl',-1],['unknown',1],['taste',1.1]])
    assert.equal(move(key,value),null);
}
const pils=B.water(soft,'German Pils',{gypsum:true,chloride:true,lactic:true});
near(pils.error,0);
near(pils.after.so4,soft.so4+1000*96.06/172.17*pils.doses.gypsum);
near(pils.after.cl,soft.cl+1000*70.9/147.01*pils.doses.chloride);
const wheat=B.water(soft,'Weizenbier / Weizenbock',{ro:true,gypsum:true,chloride:true,lactic:true});
assert.ok(wheat.error>0 && wheat.after.ra<5);
assert.equal(B.water({...p,mg:null},style,{}),null);
const salted=B.water(p,style,{salt:true});
near(salted.after.cl,50);
near(salted.after.na,10+30*Na/Cl);
near(B.water({...p,na:49},style,{salt:true}).after.na,50);
near(B.water({...p,na:51},style,{salt:true}).doses.salt,0);
const raw=B.water(p,style,{});
near(raw.after.ra,B.ra(p));
assert.ok(raw.error>0);
assert.deepEqual(raw.doses,{});
const w=B.water(p,style,{ro:true,gypsum:true,chloride:true,lactic:true});
near(w.error,0);
near(w.after.cl,p.cl*(1-w.ro)+1000*70.9/147.01*w.doses.chloride);
near(B.water({...p,hco3:0,ca:0,mg:0,adjustment:1},style,{lactic:true}).doses.lactic,0);
const acidKeys=['lactic','hydrochloric','sulfuric','phosphoric'];
const enabled=Object.fromEntries(['ro',...Object.keys(reference),...acidKeys].map(k=>[k,true]));
for(const name of Object.keys(B.targets)){
  const result=B.water(soft,name,enabled);
  const added=Object.entries(result.doses).filter(([,n])=>n>0);
  assert.ok(added.filter(([k])=>acidKeys.includes(k)).length<=1);
  assert.ok(result.after.hco3>=-1e-6&&result.after.na<=50.000001);
  near(result.after.ra,B.ra(result.after));
  assert.ok(result.error<=B.water(soft,name,{}).error+1e-8);
  for(const ion of B.ions){
    let concentration=soft[ion]*(1-result.ro);
    for(const [k,n] of added){
      if(reference[k])concentration+=1000*n*(reference[k][1][ion]||0)/reference[k][0];
      else{
        const acid=B.acidStrength(k,B.products[k].pct,B.phTarget('mash',name));
        if(ion==='hco3')concentration-=HCO3*acid.meq*n;
        if(ion==='cl'&&k==='hydrochloric')concentration+=Cl*acid.mmol*n;
        if(ion==='so4'&&k==='sulfuric')concentration+=SO4*acid.mmol*n;
      }
    }
    assert.ok(Math.abs(result.after[ion]-concentration)<0.15,name+' '+ion);
  }
}
const uiSource=fs.readFileSync('static/brautag.js','utf8');
const calculators=vm.runInNewContext(uiSource+';BrewDay.calculators',{BrewMath:B});
{
  const context={BrewMath:B};
  const {gaps,bind,basis,log,save,select}=vm.runInNewContext(uiSource.replace(
    '  return {show,calculators,entries,openPlan};',
    `  return {gaps:measurementGaps,bind:bindBasis,basis:calculationBasis,log:acidLog,
        save:saveAcid,select:value=>{workspace={value};states.clear();}};`
  )+';BrewDay',context);
  select({});
  const free=basis();
  const field={type:'number',validity:{valid:true},addEventListener(k,fn){this[k]=fn;}};
  bind(field,free,'grain');
  assert.equal(field.readOnly,false);
  field.value='5.25';field.valueAsNumber=5.25;field.input();
  assert.equal(basis().grain,5.25);
  save({readings:[{dose:1}]});
  assert.equal(log().readings[0].dose,1);
  select({batch:{name:'Real',grain:8,liquor:20,sparge:0}});
  assert.equal(log().readings,undefined);
  for(const key of ['grain','liquor','sparge','knockout','sourceStyle']){
    const locked={};
    bind(locked,basis(),key);
    assert.equal(locked.readOnly,true);
    assert.equal(locked.value,basis()[key]??'');
  }
  select({});
  assert.equal(basis().grain,undefined);
  assert.equal(log().readings,undefined);
  assert.equal(gaps({},'mash').dose.join(','),'liquor,grain');
  assert.equal(gaps({grain:5},'mash').dose.join(','),'liquor');
  for(const phase of ['boil','late']){
    assert.equal(gaps({liquor:20},phase).dose.join(','),'grain');
    assert.equal(gaps({grain:5},phase).dose.length,0);
    assert.ok(gaps({grain:5},phase).balance);
  }
  assert.equal(gaps({grain:5,liquor:20,knockout:18},'mash').balance,false);
}
for(const [name,fields,calculate] of calculators){
  const values=Object.fromEntries(fields.map(f=>[f.k,f.keys?.[0]??f.options?.[0]??f.value]));
  assert.ok(Object.values(calculate(values)).every(Number.isFinite), name);
}
const result=(i,values)=>Object.values(calculators[i][2](values));
function approx(actual,expected,tol){
  assert.ok(Math.abs(actual-expected)<=tol,actual+' outside '+expected+' ± '+tol);
}
// ASHRAE Beverages, table 1, and MMuM wort correction.
for(const [reading,sg] of [[8,1.0319],[12,1.0485],[16,1.0657]])
{
  const converted=result(0,{unit:'°Plato',reading,factor:1.04})[1];
  near(converted,1+reading/(258.6-reading*227.1/258.2)); // ABG p. 1
  approx(converted,sg,0.0003); // ASHRAE table differs from ABG by 0.00027 at 16 °P.
}
near(result(0,{unit:'°Brix',reading:12.48,factor:1.04})[0],12);
assert.throws(()=>result(0,{unit:'SG',reading:12,factor:1.04}));
near(result(1,{unit:'°C',reading:20})[1],68);
near(result(1,{unit:'K',reading:273.15})[1],32);
near(result(1,{unit:'°F',reading:212})[0],100);
// Published BrewForge hydrometer example. Terrill linear, both readings corrected.
approx(result(2,{unit:'SG',reading:1.05,temp:25,cal:20})[1],1.0512,0.00006);
near(result(2,{unit:'°Plato',reading:12,temp:20,cal:20})[0],12);
approx(result(3,{start:12,now:6,factor:1.04})[1],1.01027,0.00001);
assert.throws(()=>result(3,{start:12,now:14,factor:1.04}));
// MMuM Balling estimate vs. brau!magazin example 04 (full density method).
const alcohol=result(4,{og:12,fg:2.4});
approx(alcohol[0],5.07,0.04);
near(alcohol[1],80);near(alcohol[2],65.536);
// Water densities in kg/L at 10, 50 and 90 °C. Equal masses, unequal volumes.
const blend=result(5,{volume:20,cold:10,hot:90,target:50});
approx(blend[0]*0.9653,9.880,0.005);
approx(blend[1]*0.9997,9.880,0.005);
assert.throws(()=>result(5,{volume:20,cold:10,hot:40,target:50}));
near(result(6,{grain:5,liquor:20,malt:20,target:65})[0],69.6125);
// Palmer, How to Brew, infusion example 8 lb, 16 qt mash, 150 to 158 °F, boiling water.
approx(result(7,{grain:3.629,liquor:15.142,now:65.55556,target:70,hot:100})[0]/0.946353,2.7,0.12);
assert.throws(()=>result(7,{grain:5,liquor:20,now:66,target:70,hot:70}));
assert.deepEqual(result(8,{grain:5,pre:27,ratio:4,abs:1,dead:1}),[20,13,33]);
approx(result(9,{grain:5,volume:25,temp:20,og:12})[0],25*1.0485*0.9982*12/5,0.01);
const reduce=result(10,{volume:25,og:12,goal:14,rate:3});
approx(reduce[2]*1.057*14,25*1.0485*12,0.05);
near(reduce[0],20*(25-reduce[2]));
const dilute=result(10,{volume:25,og:14,goal:12});
near(dilute[0],water.amount);near(dilute[1],water.volume20);
near(result(11,{pre:25,post:22,time:60})[0],3);
near(result(11,{pre:25,post:22,time:60})[1],12);
approx(result(12,{volume:100,temp:100,target:20})[0],96,0.1);
near(result(13,{a:5,b:10,g:30})[0],15);
// Braukaiser / MMuM, pressure relative to 1.013 bar. Priming at 0.5 g/g.
const beer={volume:20,peak:20,carbon:5};
const sugar=result(14,{...beer,method:'sugar'});
approx(sugar[1],1.658,0.001);
approx(sugar[0],133.68,0.04);
const wort=result(14,{...beer,method:'wort',og:12,fg:3})[0];
approx((20+wort)*5,20*1.658+wort*10*1.0485*0.9982*(12-4.6272)*0.5,0.04);
assert.throws(()=>result(14,{...beer,method:'wort',og:12,fg:12}));
assert.throws(()=>result(14,{...beer,method:'sugar',carbon:1}));
approx(result(15,{beer:20,carbon:5})[0],2.042,0.002);
approx(result(16,{beer:10,bar:0})[0],2.2725,0.0001);
near(result(16,{beer:12,bar:result(15,{beer:12,carbon:5})[0]})[0],5);

// MMuM eq. 2–6. The printed example rounds differently (5.48).
{
  const malt=[{kg:5,type:'base',ebc:4},{kg:4,type:'base',ebc:22},
    {kg:0.9,type:'cara',ebc:25},{kg:0.1,type:'roast'}];
  const base=B.mashPH(malt,10,40,0);
  near(base,5.470993);
  near(B.mashPH(malt,10,40,5.6)-base,0.13);
  assert.equal(B.mashPH(malt,11,40,0),null);
  assert.equal(B.mashPH([{kg:5}],5,20,0),null);
  const src={ca:40.08,mg:0,na:0,cl:0,so4:0,hco3:122.04};
  const info=B.analyse(src);
  const taste=(so4,cl)=>B.analyse({...src,so4,cl});
  const effects=(na,cl,so4,mg)=>B.flavourEffects({na,cl,so4,mg});
  assert.deepEqual(effects(100,50,200,20),{salty:false,chlorideBody:true,sodiumBody:true,
    bitterness:true,highSulfate:false,highMagnesium:false});
  assert.deepEqual(effects(50,300,251,21),{salty:true,chlorideBody:false,sodiumBody:false,
    bitterness:false,highSulfate:true,highMagnesium:true});
  assert.equal(effects(101,299,250,10).salty,false);
  assert.equal(effects(101,100,250,10).bitterness,true);
  assert.equal(effects(0,49,199,0).chlorideBody,false);
  assert.equal(effects(5.4,49.999999,11.8,2.7).chlorideBody,true);
  assert.equal(effects(5.4,49.99,199.99,20.001).highMagnesium,false);
  near(taste(45,75).ratio,0.6);
  near(taste(45,75).sulfateShare,0.375);
  near(taste(25,25).sulfateShare,0.5);
  near(taste(250,100).sulfateShare,250/350);
  for(const sample of [taste(10,5),taste(50,101),taste(251,75),taste(0,0)])
    assert.equal(sample.sulfateShare,null);
  assert.equal(taste(25,0).ratio,null);
  near(info.balance,0);near(info.hardness,5.6);near(info.alkalinity,100);
  assert.equal(info.ratio,null);
  const style=Object.keys(B.targets)[0];
  const blend=B.water(src,style,{ro:true},{},{second:{...src,ca:20},share:25});
  near(blend.after.ca,35.06);near(blend.ro,0.25);
  assert.equal(B.water(src,style,{},{},{ranges:[1,0]}),null);
  const plain={blend:src,doses:{soda:0.3,chalk:0.5,lactic:0.3}};
  const sparge=B.spargePlan(plain,'lactic',80,null,5.6,25);
  near(B.analyse(sparge.after).alkalinity,25);
  // 2 mEq/L at pH 9.0, closed system, total inorganic carbon conserved.
  const water={blend:{...src,hco3:122.04},doses:{}};
  near(B.analyse(B.spargePlan(water,'lactic',80,9,5.6,25).after).alkalinity,14.2857829143);
  near(B.spargePlan(water,'lactic',80,5.6,5.6,25).doses.lactic,0);
  assert.deepEqual(Object.keys(sparge.doses),['lactic']);
  near(B.spargePlan(plain,'lactic',80,5.5,5.6,25).doses.lactic,0);
  assert.ok(B.spargePlan(plain,'lactic',80,7.8,5.6,25).doses.lactic>0);
  near(B.calciumDose(147.01,'anhydrous'),110.98);
}
{
  const a=B.recipeBatch({Sud:{Sudname:'A',Menge:20,SW:12,erg_WNachguss:0},
    Malzschuettung:[{Name:'Pils',erg_Menge:4,pH:5.7}],Hefegaben:[{Name:'US-05'}]});
  assert.equal(a.pitch,null);assert.equal(a.sparge,0);assert.equal(a.grain,4);
  assert.equal(a.yeast,'US-05');near(B.mashPH(a.grist,4,16,0),5.7);
  const b=B.recipeBatch({recipe:{og:B.sg(13),batchSize:23,fermentables:[{type:'Grain',amount:5}]}});
  near(b.og,13);assert.equal(b.pitch,null);near(b.grain,5);
  const ref={kind:'batches',id:'batch12'};
  assert.ok(B.matchesBrewfather(ref,{_id:'batch12',recipe:{_id:'recipe8'}}));
  assert.ok(!B.matchesBrewfather(ref,{_id:'other',recipe:{_id:'batch12'}}));
  assert.ok(!B.matchesBrewfather(ref,{recipe:{_id:'batch12'}}));
  assert.ok(!B.matchesBrewfather({kind:'recipes',id:'A'},{_id:'B'}));
  const batch=B.recipeBatch({_id:'batch12',name:'Sud',batchNo:12,recipe:{_id:'recipe8',name:'Irish Red'}});
  assert.equal(batch.name,'Irish Red');
  const recipe={batchSize:48.75,equipment:{postBoilKettleVol:48.75,fermenterVolume:45.8}};
  const maltRecipe={fermentables:[
    {type:'Grain',name:'Vienna Malt',amount:7.77,color:3},
    {type:'Grain',name:'Munich I',amount:3.28,color:7.614213,lovibond:6.2}
  ]};
  const malts=B.recipeBatch({recipe:maltRecipe}).grist;
  assert.deepEqual(malts.map(m=>m.ebc),[5.9,15]);
  assert.deepEqual(malts.map(m=>m.ph),[null,null]);
  assert.ok(Number.isFinite(B.mashPH(malts,11.05,48,0)));
  const legacy={recipe:maltRecipe,original:{grist:malts.map(m=>({...m,ebc:null}))}};
  legacy.grist=structuredClone(legacy.original.grist);
  legacy.grist[0].ph=5.63;
  legacy.grist[1].ebc=17;
  B.restoreMaltColors(legacy);
  assert.deepEqual(legacy.grist.map(m=>m.ebc),[5.9,17]);
  assert.equal(legacy.grist[0].ph,5.63);
  assert.deepEqual(legacy.original.grist.map(m=>m.ebc),[5.9,15]);
  legacy.grist[0].ebc=null;
  B.restoreMaltColors(legacy);
  assert.equal(legacy.grist[0].ebc,null);
  assert.deepEqual(B.recipeBatch({fermentables:[{type:'Grain',ebc:7,color:3},
    {type:'Grain',color:-1},{type:'Grain',color:null}]}).grist.map(m=>m.ebc),[7,null,null]);
  const imported=B.recipeBatch({recipe,measuredBatchSize:48,measuredBottlingSize:45});
  assert.equal(imported.knockout,46.8);
  assert.equal(imported.pitch,48);
  assert.equal(B.recipeBatch(recipe).knockout,46.8);
  assert.equal(B.recipeBatch({measuredBottlingSize:45,measuredBatchSize:48}).knockout,null);
  assert.equal(B.refreshBatch({original:{knockout:null},knockout:45},imported).knockout,45);
  assert.equal(B.refreshBatch({original:{knockout:null},knockout:null},imported).knockout,46.8);
  assert.equal(B.recipeBatch({name:'Custom',recipe:{}}).name,'Custom');
  assert.equal(B.recipeBatch({recipe:{equipment:{batchSizeTarget:'fermenter'},batchSize:48}}).knockout,null);
  assert.equal(B.recipeBatch({Sud:{WuerzemengeKochende:51,WuerzemengeAnstellen:48}}).knockout,51);
  assert.equal(B.recipeBatch({Rezeptquelle:'MMuM',Maischform:'infusion',Ausschlagwuerze:44}).knockout,44);
  assert.equal(B.batchChanged({name:'A'}, {name:'A',grist:[],hops:[],knockout:45}),false);
  assert.equal(B.batchChanged({...a,knockout:42},{...a,knockout:null}),false);
  assert.equal(B.batchChanged(a,{...a,grain:123}),false);
  assert.equal(B.batchChanged({name:'A',localId:'a'},{name:'B',localId:'a'}),false);
  assert.equal(B.batchChanged({name:'A',localId:'a'},{name:'A',localId:'b'}),true);
  const oldBill={grain:4,grist:[{name:'Vienna',kg:4}]};
  const freshBill={grain:6,grist:[{name:'Vienna',kg:6}]};
  const refreshed=B.refreshBatch({...oldBill,original:oldBill,grist:[{name:'Vienna',kg:4,ph:5.7}]},freshBill);
  assert.equal(refreshed.grain,6);
  assert.deepEqual(refreshed.grist,[{name:'Vienna',kg:6,ph:5.7}]);
  assert.equal(B.batchChanged(a,{...a,origin:{id:'mmum:a'},recipe:{Name:'A'},planId:'id',convert:true}),false);
  assert.equal(B.batchChanged(a,{...a,ref:{kind:'KBH2',id:123}}),true);
  const batchRef={kind:'batches',id:'bf'};
  assert.equal(B.batchChanged({name:'Test',ref:batchRef},{name:'Renamed',ref:batchRef}),false);
  assert.equal(B.batchChanged({name:'Test',ref:batchRef},{name:'Test',ref:batchRef,localId:'new'}),true);
  const localBill={...oldBill,original:oldBill,grain:5,grist:[{name:'Vienna',kg:5}]};
  const kept=B.refreshBatch(localBill,freshBill);
  assert.equal(kept.grain,5);assert.equal(kept.grist[0].kg,5);
  const change=B.refreshBatch({...a,original:a,pitch:19},b);
  assert.equal(change.pitch,19);assert.equal(change.og,13);
  const dry={pitch:24,og:12,family:'ale',kind:'dry',size:11.5,perGram:10,count:1};
  const q=B.yeastDemand(dry);
  near(q.grams,21.6);near(q.cells,216);near(q.packs,2);near(q.missing,1);near(q.available,115);
  assert.equal(q.steps.length,0);
  assert.equal(B.yeastDemand({...dry,perGram:0}),null);
  assert.equal(B.yeastDemand({...dry,count:0.5}),null);
  near(B.yeastDemand({...dry,og:15,family:'lager'}).rate,2);
  const liquid={pitch:56,og:12,family:'ale',kind:'liquid',perPack:100,count:1};
  const fresh=B.yeastDemand(liquid);
  near(fresh.cells,504);near(fresh.packs,6);near(fresh.missing,5);
  near(B.yeastDemand({...liquid,perPack:200}).packs,3);
  near(B.yeastDemand({...liquid,family:'lager'}).packs,11);
  const dated=date=>B.yeastDemand({...liquid,date},new Date(2026,9,1));
  near(dated('2026-09-01').available,79);
  near(dated('2026-09-01').packs,7);
  assert.equal(dated('2026-10-02'),null);
  assert.equal(dated('2026-02-31'),null);
  near(dated('2026-01-01').available,0);
  assert.equal(dated('2026-01-01').packs,undefined);
  assert.equal(dated('2026-01-01').steps.length,0);
  assert.equal(B.yeastDemand({...liquid,count:0}).steps.length,0);
  assert.equal(B.yeastDemand({...liquid,count:6}).steps.length,0);
  // Published White fit, Brewer's Friend table at 25 and 50 billion/L.
  const two=B.yeastDemand({...liquid,limit:4}).steps;
  assert.equal(two.length,2);
  approx(two[0].cells,286,0.1);near(two[1].start,two[0].cells);
  assert.ok(two[1].cells>=504&&two[1].litres<=4);
  const three=B.yeastDemand({...liquid,limit:2}).steps;
  assert.equal(three.length,3);approx(three[0].cells,208,0.1);
  approx(three[0].dme,191.72,0.01);assert.ok(three[2].cells<504);
  assert.equal(B.yeastDemand({...liquid,limit:0.5}).steps.length,0);
  assert.equal(B.yeastDemand({...liquid,limit:-1}),null);
  const crop={...dry,kind:'crop',viable:1000,slurry:150};
  near(B.yeastDemand(crop).ml,216);near(B.yeastDemand(crop).missing,66);
  assert.equal(B.yeastDemand({...crop,viable:null}),null);
  assert.equal(B.yeastDemand({...crop,slurry:216}).steps.length,0);
  assert.equal(B.yeastDemand({...crop,slurry:0}).steps.length,0);
}

// Recipe and water references. MMuM §6.2: 100 g acid malt at 2% in 10 L.
{
  const grist=[{kg:2.4,ph:5.7},{kg:0.1,type:'acid',acidPct:2}];
  const m=B.gristModel(grist,2.5,10);
  approx((5.7-m.intercept)/m.slope,6.2,0.03);
  near(B.acidBalance(grist,[],10).lactic,200);
  near(B.acidBalance(grist,[],5).lactic,400);
  near(B.acidBalance(grist,[],4).lactic,500);
  assert.equal(B.acidBalance(grist,[],NaN).lactic,null);
  near(B.acidBalance(grist,[{acid:'lactic',percent:80,dose:1}],10).lactic,294.784);
  const dose=ml=>({acid:'lactic',percent:80,dose:ml});
  const log={plan:{additions:[dose(4)]},readings:[dose(3),{initial:5.4}]};
  const recorded={plan:{additions:[dose(8.034)]},readings:[3.78,0.63,1.72,3.51].map(dose)};
  const proposal={additions:[dose(8.034),dose(6.29)]};
  const current=B.batchAcidBalance([],recorded,45).lactic;
  assert.equal(current.toFixed(1),'372.3');
  near(current,B.acidPreview([],recorded,45,{pending:dose(6.29)}).lactic.current);
  near(B.batchAcidBalance([],{plan:{additions:[]}},45).lactic,0);
  near(B.batchAcidBalance([],{},45).lactic,0);
  near(B.treatmentPreview([],{},45,proposal).lactic,14.324*947.84/45);
  const plan={additions:[dose(17.19)],mashDose:{acid:'lactic',ml:9.16}};
  const mash={...dose(5.5),phase:'mash'},batch={readings:[mash]};
  const mg=ml=>ml*947.84/48.75;
  const check=(confirmed,proposed)=>{
    near(B.batchAcidBalance([],batch,48.75).lactic,mg(confirmed));
    near(B.acidPreview([],batch,48.75).lactic.current,mg(confirmed));
    near(B.treatmentPreview([],batch,48.75,plan).lactic,mg(proposed));
  };
  near(B.treatmentPreview([],{},48.75,plan).lactic,mg(8.03));
  check(5.5,13.53);
  batch.plan=plan;
  check(13.53,13.53);
  check(13.53,13.53);
  mash.dose=2;
  check(10.03,10.03);
  mash.dose=0;
  check(8.03,8.03);
  batch.readings=[];
  check(8.03,8.03);
  batch.readings=[{...dose(1),phase:'late'}];
  check(9.03,9.03);
  near(B.treatmentPreview([],batch,48.75,{additions:[dose(2)]}).lactic,mg(3));
  assert.equal(plan.additions[0].dose,17.19);
  const mixed={additions:[{...dose(3),percent:50},dose(4)],mashDose:{acid:'lactic',ml:2}};
  near(B.batchAcidBalance([],{plan:mixed},45).lactic,
    B.acidBalance([],[mixed.additions[0],dose(2)],45).lactic);
  recorded.readings.splice(1,1);
  near(B.batchAcidBalance([],recorded,45).lactic,current-0.63*947.84/45);
  const preview=B.acidPreview([],log,45,{pending:dose(5)}).lactic;
  near(preview.plan,4*947.84/45);
  near(preview.history,3*947.84/45);
  near(preview.current,7*947.84/45);
  near(preview.total,12*947.84/45);
  assert.equal(log.readings.length,2);
  const phosphate={acid:'phosphoric',percent:75,dose:2.29};
  const mass=2.29*1.580*750*94.97/97.995;
  const mixedLog={plan:{additions:[dose(2),phosphate],mashDose:{acid:'phosphoric',ml:2.29}},readings:[]};
  const pending=B.acidPreview([],mixedLog,48.75,{pending:phosphate});
  near(pending.phosphoric.current,0);
  near(pending.phosphoric.total,mass/48.75);
  near(pending.lactic.total,2*947.84/48.75);
  mixedLog.readings.push(phosphate);
  near(B.acidPreview([],mixedLog,0).phosphoric.current,mass);
  const proposed=B.acidPreview([],mixedLog,48.75,{proposal:{additions:[
    {acid:'hydrochloric',percent:9,dose:1},{acid:'sulfuric',percent:10,dose:1}]}});
  near(proposed.phosphoric.total,pending.phosphoric.total);
  near(proposed.lactic.total,0);
  near(proposed.hydrochloric.total,1.0426*90*35.45/36.46/48.75);
  near(proposed.sulfuric.total,1.0661*100*96.06/98.08/48.75);
  mixedLog.readings.pop();
  near(B.acidPreview([],mixedLog,48.75).phosphoric.current,0);
  assert.equal(B.acidPreview([],{},45,{pending:{...phosphate,percent:200}}),null);
  near(B.acidPreview([],{},45,{pending:dose(3)}).lactic.total,preview.history);
  near(B.acidPreview(grist,log,45,{pending:{acid:'phosphoric',percent:75,dose:1}}).lactic.total,
    preview.current+2000/45);
  log.readings.push(dose(5));
  near(B.acidPreview([],log,45).lactic.current,preview.total);
  const anions=B.acidBalance([],['hydrochloric','sulfuric','phosphoric'].map(acid=>({acid,percent:B.products[acid].pct,dose:1})),0);
  assert.equal(anions.lactic,null);
  near(anions.mg.hydrochloric,1.0426*90*35.45/36.46);
  near(anions.mg.sulfuric,1.0661*100*96.06/98.08);
  near(anions.mg.phosphoric,1.0531*100*94.97/97.995);
  near(B.mashPH([{kg:4,ph:5.7},{kg:1,type:'roast',late:true}],5,16,5.6),5.83);
  assert.equal(B.gristModel([{kg:1,ph:5.6,late:true}],1,10),null);
  const recipe=B.recipeBatch({Rezeptquelle:'MMuM',Maischform:'infusion',Name:'K',Sorte:'Dunkles Lager',
    Hauptguss:'20,5',Nachguss:0,Malze:[{Name:'Pilsner 4 EBC',Menge:4,Einheit:'kg'},
      {Name:'Sauermalz',Menge:100,Einheit:'g'}]});
  near(recipe.grain,4.1);near(recipe.liquor,20.5);near(recipe.sparge,0);
  assert.equal(recipe.grist[1].type,'acid');near(recipe.grist[0].ebc,4);
  assert.equal(recipe.style,'Dunkel / Schwarzbier');
  const opt={liquor:20,sparge:10,grain:5,grist:[{kg:5,ph:5.8}]};
  for(const timing of ['mash','split','kettle']){
    const plan=B.water(soft,style,{chloride:true},{},{...opt,timing});
    const doses=B.splitDose(plan,'chloride',20,10);
    near(doses.reduce((a,b)=>a+b),plan.doses.chloride*30);
    near(plan.after.ca,soft.ca+1000*40.08/147.01*plan.doses.chloride);
    const mashCa=soft.ca+doses[0]*1000*40.08/(147.01*20);
    near(plan.after.ra,B.ra({...soft,ca:mashCa}));
    near(plan.after.ph,5.8+0.065*plan.after.ra/2.8);
    if(timing==='kettle'){near(doses[0],0);near(doses[1],0);}
    const low=B.water(soft,style,{chloride:true,lactic:true},{},{...opt,timing,grist:[{kg:5,ph:5}]});
    assert.ok(low.after.ph>=5+0.065*B.ra(soft)/2.8-1e-8);
  }
  for(const timing of ['split','mash']){
    const plan=B.water(soft,style,{chloride:true,gypsum:true},{},{...opt,timing,
      kettleSalts:['chloride'],ranges:[-50,50,0,200,0,20,100,200,80,120,0,50]});
    assert.ok(plan.doses.gypsum>0&&plan.doses.chloride>0);
    const [main,rinse,boil]=B.splitDose(plan,'chloride',20,10);
    near(main,0);near(rinse,0);near(boil,30*plan.doses.chloride);
    const gypsum=plan.doses.gypsum*(timing==='split'?1:1.5);
    near(plan.after.ra,B.ra({...soft,ca:soft.ca+gypsum*40080/172.17}));
    near(plan.after.ph,5.8+0.065*plan.after.ra/2.8);
    const rinsePlan=B.spargePlan(plan,'none');
    near(rinsePlan.after.cl,soft.cl);
    near(rinsePlan.doses.gypsum||0,timing==='split'?gypsum:0);
  }
  assert.equal(B.water(p,style,{}, {},{...opt,kettleSalts:['chalk']}),null);
  const separate=B.water(p,style,{}, {},{...opt,spargeAcid:'hydrochloric',spargePct:9});
  const rinseOnly=B.spargePlan(separate,'hydrochloric',9,null,5.6,25);
  near(separate.after.cl,(2*p.cl+rinseOnly.after.cl)/3);
  near(B.analyse(rinseOnly.after).alkalinity,25);
  const both=B.water(p,style,{hydrochloric:true},{hydrochloric:9},{...opt,spargeAcid:'hydrochloric',limit:25});
  const sp=B.spargePlan(both,'hydrochloric',9,null,5.6,25);
  near(both.after.cl,p.cl+(2*both.doses.hydrochloric+both.mashDose.ml/10+sp.doses.hydrochloric)/3*1.0426*90*35.45/36.46);
  const high=B.water(p,style,{lactic:true},{},opt);
  const low=B.water(p,style,{lactic:true},{},{...opt,grist:[{kg:5,ph:5}]});
  assert.ok(high.doses.lactic>low.doses.lactic);
}
{
  // Reproduce the Wiener Lager report. Munich I at 15 EBC is a fixture assumption.
  const source={ca:26.9,mg:2.7,na:5.4,so4:11.8,cl:12.1,hco3:79.3};
  const grist=[{kg:7.77,type:'base',ebc:5.9},{kg:3.28,type:'base',ebc:15}];
  const options={grist,grain:11.05,liquor:48,sparge:25,target:5.2,spargeAcid:'lactic'};
  const get=(patch={},water=source,allow={chloride:true,epsom:true,lactic:true})=>
    B.water(water,'Helles Lager',allow,{lactic:80},{...options,...patch});
  const plan=get();
  near(plan.after.ph,5.2);
  near(plan.after.hco3,0);
  near(plan.after.ra,B.ra(plan.after));
  near(plan.doses.epsom,0);
  assert.ok(plan.after.ca<=50&&plan.after.so4<=50);
  const strength=0.8*1184.8/90.08/(1+10**(3.86-5.2));
  near(plan.doses.lactic*48,48*79.3/61.02/strength);
  const pre=B.mashPH(grist,11.05,48,plan.after.ra);
  near(plan.mashDose.ml*strength,35*11.05*(pre-5.2));
  const identified=get({grist:grist.map((m,i)=>({...m,name:i?'Weyermann Munich I':'Weyermann Vienna'}))});
  near(identified.mashDose.ml*strength,563.042*(B.mashPH(grist,11.05,48,identified.after.ra)-5.2));
  const rinse=B.spargePlan(plan,'lactic',80,null,5.6,25);
  const total=plan.doses.lactic*48+plan.mashDose.ml+rinse.doses.lactic*25;
  approx(total,22.28,0.01);
  approx(B.acidBalance(grist,[{acid:'lactic',percent:80,dose:total}],45).lactic,469.3,0.1);
  for(const [key,value] of [['ra',-1],['cl',60]]){
    const changed=get({preference:{key,value}});
    near(changed.after[key],value);
    near(changed.after.ph,5.2);
    assert.ok(changed.mashDose.ml>0);
  }
  const zero=get({}, {...source,hco3:0});
  near(zero.doses.lactic,0);
  assert.ok(zero.mashDose.ml>0);
  near(zero.after.ph,5.2);
  const missing=get({grist:[]});
  assert.equal(missing.mashDose,null);
  assert.equal(missing.after.ph,undefined);
  assert.equal(get({},source,{}).mashDose,null);
  const low=get({grist:[{kg:11.05,ph:5}]});
  near(low.doses.lactic,0);
  assert.equal(low.mashDose,null);
  const small=get({target:5.6});
  near(small.after.ph,5.6);
  assert.equal(small.mashDose,null);
  for(const acid of ['hydrochloric','sulfuric','phosphoric']){
    const r=get({},source,{[acid]:true});
    near(r.after.ph,5.2);
    assert.equal(r.mashDose.acid,acid);
  }
}
console.log('Brew day: recipes, yeast, sparge, '+calculators.length+' conversions, cooling, dilution, treatments, water targets, pH and Earl verified');

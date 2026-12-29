/* Local calculators. No device requests. */
const BrewDay = (() => {
  const B=BrewMath, $=id=>document.getElementById(id);
  const el=(tag,text='',cls='')=>{const n=document.createElement(tag); n.textContent=text; n.className=cls; return n;};
  let lang,view,local=[],requestId=0;
  const states=new Map();
  const t=s=>s.split('|')[lang==='de'?0:1] ?? s.split('|')[0];
  const fmt=(n,d=2)=>Number(n).toLocaleString(lang,{maximumFractionDigits:d});
  const field=(k,label,value,min=0,max=10000,step='any')=>({k,label,value,min,max,step});
  const liters=field('volume','Volumen · l|Volume · L',20,0.01);
  const grain=field('grain','Schüttung · kg|Grain · kg',5,0.01);
  const malt=field('malt','Malz · °C|Grain · °C',20,0,45);
  const liquor=field('liquor','Hauptguss · l|Mash water · L',20,0.1);
  const temp=field('temp','Messtemperatur · °C|Measurement temperature · °C',20,0,100);
  const og=field('og','Stammwürze · °P|Original extract · °P',12,0.1,40);
  const fg=field('fg','Scheinbarer Restextrakt · °P|Apparent extract · °P',3,-3,40);
  const factor=field('factor','Würzekorrekturfaktor|Wort correction factor',1.04,0.9,1.2);
  const goal=field('goal','Zielstammwürze · °P|Target extract · °P',12,0.1,40);
  const target=field('target','Zieltemperatur · °C|Target temperature · °C',65,1,100);
  const beerTemp=field('beer','Biertemperatur · °C|Beer temperature · °C',20,0,35);
  const carbon=field('carbon','Ziel-CO₂ · g/l|Target CO₂ · g/L',5,1,9);
  function check(condition,message='Eingaben prüfen|Check inputs'){if(!condition)throw Error(t(message));}
  const calculators=[
    ['Dichte & Extrakt|Density & extract',[
      {k:'unit',label:'Einheit|Unit',options:['°Plato','SG','°Brix']},field('reading','Messwert bei 20 °C|Reading at 20 °C',12,0,50),factor],
      v=>{
        const p=v.unit==='SG'?B.plato(v.reading):v.unit==='°Brix'?v.reading/v.factor:v.reading;
        check(p>=0&&p<=40,'Messwert außerhalb 0–40 °P|Reading outside 0–40 °P');
        return {'°Plato':p,'SG':B.sg(p),'°Brix ≈':p*v.factor};
      }],
    ['Temperatur umrechnen|Convert temperature',[
      {k:'unit',label:'Einheit|Unit',options:['°C','°F','K']},field('reading','Messwert|Reading',20,-459.67,1000)],
      v=>{
        const c=v.unit==='°C'?v.reading:v.unit==='K'?v.reading-273.15:(v.reading-32)/1.8;
        check(c>=-273.15,'Unter dem absoluten Nullpunkt|Below absolute zero');
        return {'°C':c,'°F':1.8*c+32,'K':c+273.15};
      }],
    ['Spindelkorrektur|Hydrometer correction',[
      {k:'unit',label:'Spindelskala|Hydrometer scale',options:['°Plato','SG']},
      field('reading','Messwert|Reading',12,-5,40),field('temp','Probentemperatur · °C|Sample temperature · °C',25,0,40),
      field('cal','Kalibriert bei · °C|Calibrated at · °C',20,10,25)],
      v=>{
        const raw=v.unit==='SG'?v.reading:B.sg(v.reading);
        check(raw>=0.96&&raw<=1.18,'Spindelskala und Messwert prüfen|Check scale and reading');
        const d=raw*B.hydrometerFactor(v.temp)/B.hydrometerFactor(v.cal);
        return {'°Plato ≈':B.plato(d),'SG ≈':d};
      }],
    ['Refraktometer · Gärende|Refractometer · final gravity',[
      field('start','Vor Gärung · °Brix|Before fermentation · °Brix',13,1,35),
      field('now','Nach Gärung · °Brix|After fermentation · °Brix',7,0,35),factor],
      v=>{
        check(v.start>v.now,'Endwert muss unter dem Startwert liegen|Final reading must be below initial reading');
        const d=1-0.00085683*v.start/v.factor+0.0034941*v.now/v.factor;
        return {'Scheinbarer Restextrakt · °P ≈|Apparent extract · °P ≈':B.plato(d),'SG ≈':d};
      }],
    ['Alkohol & Vergärung|Alcohol & attenuation',[og,fg],v=>{
      check(v.og>=v.fg,'Restextrakt über Stammwürze|Final extract above original extract');
      const real=B.realExtract(v.og,v.fg);
      return {'Alkohol · % vol ≈|Alcohol · % vol ≈':(v.og-real)/(2.0665-0.010665*v.og)/0.795,
        'Scheinbarer Vergärungsgrad · %|Apparent attenuation · %':100*(1-v.fg/v.og),
        'Tatsächlicher Vergärungsgrad · % ≈|Real attenuation · % ≈':100*(1-real/v.og)};
    }],
    ['Wasser mischen|Blend water',[{...liters,label:'Zielmenge · l|Target volume · L'},
      field('cold','Kaltwasser · °C|Cold water · °C',15,0,99),field('hot','Heißwasser · °C|Hot water · °C',95,1,100),target],
      v=>{
        check(v.cold<=v.target&&v.hot>=v.target&&v.hot>v.cold,'Ziel zwischen Kalt- und Heißwasser wählen|Choose a target between cold and hot');
        const mass=v.volume*B.density(v.target),hot=mass*(v.target-v.cold)/(v.hot-v.cold);
        return {'Heißwasser · l ≈|Hot water · L ≈':hot/B.density(v.hot),'Kaltwasser · l ≈|Cold water · L ≈':(mass-hot)/B.density(v.cold)};
      }],
    ['Einmaischtemperatur|Strike temperature',[grain,liquor,malt,target],v=>{
      const c=B.strike(v.target,v.grain,v.malt,v.liquor);
      check(c>=0&&c<=100,'Einmaischtemperatur nicht erreichbar|Strike temperature out of range');
      return {'Hauptguss · °C ≈|Strike water · °C ≈':c};
    }],
    ['Zubrühen|Infusion',[grain,{...liquor,label:'Wasser in der Maische · l|Water in mash · L'},
      field('now','Maische · °C|Mash · °C',62,0,99),target,field('hot','Zubrühwasser · °C|Infusion water · °C',98,1,100)],
      v=>{
        check(v.hot>v.target&&v.target>v.now,'Ziel muss zwischen Maische und Zubrühwasser liegen|Target must lie between mash and infusion temperatures');
        return {'Zubrühwasser · l ≈|Infusion water · L ≈':(v.liquor+0.41*v.grain)*(v.target-v.now)/(v.hot-v.target)};
      }],
    ['Haupt- & Nachguss|Mash & sparge water',[grain,field('pre','Pfannevollwürze · l|Pre-boil wort · L',27,0.1),
      field('ratio','Hauptguss · l/kg|Mash ratio · L/kg',4,1,10),field('abs','Treberverlust · l/kg|Absorption · L/kg',1,0,3),
      field('dead','Totraum · l|Dead space · L',0)],
      v=>{
        const total=v.pre+v.grain*v.abs+v.dead;
        check(total>=v.grain*v.ratio,'Hauptguss größer als Gesamtbedarf|Mash water exceeds total requirement');
        return {'Hauptguss · l|Mash · L':v.grain*v.ratio,'Nachguss · l|Sparge · L':total-v.grain*v.ratio,'Gesamt · l|Total · L':total};
      }],
    ['Sudhausausbeute|Brewhouse yield',[grain,{...liters,label:'Ausschlagwürze · l|Knockout wort · L'},temp,og],v=>{
      const pct=B.wortReadings({postL:v.volume,postC:v.temp,postP:v.og},v).yield;
      check(pct<=100,'Ausbeute über 100 %|Yield above 100%');
      return {'Sudhausausbeute · % ≈|Brewhouse yield · % ≈':pct};
    }],
    ['Stammwürze anpassen|Adjust extract',[{...liters,label:'Würze bei 20 °C · l|Wort at 20 °C · L'},
      {...og,label:'Messwert · °P|Measured extract · °P'},goal,field('rate','Verdampfungsrate · l/h|Evaporation rate · L/h',3,0.01)],
      v=>{
        const end=v.volume*B.sg(v.og)*v.og/(v.goal*B.sg(v.goal));
        if(v.goal<=v.og){
          const mix=B.cooling({mode:'water',volume:v.volume,measured:v.og,goal:v.goal});
          return {'Wasserzugabe · l|Water addition · L':mix.amount,'Zielvolumen · l|Final volume · L':mix.volume20};
        }
        check(v.rate>0);
        return {'Weiterkochen · min ≈|Continue boiling · min ≈':60*(v.volume-end)/v.rate,
          'Volumenverlust · l|Volume loss · L':v.volume-end,'Zielvolumen bei 20 °C · l|Final volume at 20 °C · L':end};
      }],
    ['Verdampfungsrate|Evaporation rate',[field('pre','Vor Kochen · l (20 °C)|Before boil · L (20 °C)',25,0.1),
      field('post','Nach Kochen · l (20 °C)|After boil · L (20 °C)',22,0.1),field('time','Kochzeit · min|Boil time · min',60,1)],
      v=>{
        check(v.pre>=v.post,'Endvolumen über Anfangsvolumen|Final volume above initial volume');
        return {'Verdampfung · l/h|Evaporation · L/h':60*(v.pre-v.post)/v.time,'Anteil am Startvolumen · %/h|Initial volume lost · %/h':6000*(1-v.post/v.pre)/v.time};
      }],
    ['Volumen umrechnen|Convert volume',[{...liters,label:'Messvolumen · l|Measured volume · L'},temp,{...target,value:20,min:0}],
      v=>({'Zielvolumen · l ≈|Target volume · L ≈':v.volume*B.density(v.temp)/B.density(v.target)})],
    ['Bitterhopfen anpassen|Adjust bittering hops',[field('g','Rezeptmenge · g|Recipe amount · g',20,0.01),
      field('a','Rezept · % α|Recipe · % α',5,0.1,40),field('b','Vorhandener Hopfen · % α|Available hops · % α',6,0.1,40)],
      v=>({'Bitterhopfen · g|Bittering hops · g':v.g*v.a/v.b})],
    ['Karbonisierung · ausgegoren|Priming · fully fermented',[
      {k:'method',label:'Zugabe|Addition',keys:['sugar','wort'],options:['Haushaltszucker|Table sugar','Speise|Unfermented wort'].map(t)},
      {...liters,label:'Jungbier · l|Beer · L'},carbon,
      field('peak','Höchste Temperatur seit Gärende · °C|Peak since fermentation · °C',20,0,35),
      {...og,label:'Stammwürze der Speise · °P|Priming wort · °P'},fg],
      v=>{
        const left=B.co2(v.peak,0),delta=v.carbon-left;
        check(delta>=0,'Rest-CO₂ über Zielwert|Residual CO₂ exceeds target');
        const residual={'Rest-CO₂ drucklos · g/l ≈|Residual CO₂ unpressurized · g/L ≈':left};
        if(v.method==='sugar')return {'Haushaltszucker · g ≈|Table sugar · g ≈':v.volume*delta/0.5,...residual};
        const yieldCO2=10*B.density(20)*B.sg(v.og)*(v.og-B.realExtract(v.og,v.fg))*0.5;
        check(yieldCO2>v.carbon,'Ziel mit dieser Speise nicht erreichbar|Target unreachable with this wort');
        return {'Speise · l ≈|Unfermented wort · L ≈':v.volume*delta/(yieldCO2-v.carbon),...residual};
      }],
    ['Spundungsdruck|Equilibrium pressure',[beerTemp,carbon],v=>{
      const pressure=B.pressure(v.beer,v.carbon);
      check(pressure>=0,'Ziel unter CO₂-Gleichgewicht|Target below CO₂ equilibrium');
      return {'Überdruck · bar ≈|Gauge pressure · bar ≈':pressure};
    }],
    ['CO₂-Gehalt|CO₂ content',[beerTemp,field('bar','Überdruck · bar|Gauge pressure · bar',1,0,6)],
      v=>({'CO₂ · g/l ≈':B.co2(v.beer,v.bar)})]
  ];
  const extraActions={
    calculate:['calculator','primary'],apply:['checkmark','success'],add:['plus','primary'],
    reset:['undo','ghost'],settings:['equalizer','info'],preferred:['star-full','info'],
    help:['question','ghost'],next:['arrow-right2','ghost'],discard:['cross','danger']
  };
  function decorate(btn,action,label,withText=false){
    const [icon,tone]=extraActions[action]||[EX_ICONS[action],appActionTone(action)];
    btn.className=tone;
    setAppActionIcon(btn,icon,label,withText);
    return btn;
  }
  function button(label,fn,action='',withText=false){
    const b=el('button',t(label),'ghost'); b.type='button'; b.onclick=fn; return action?decorate(b,action,b.textContent,withText):b;
  }
  const displayNumber=(key,n)=>['grain','kg'].includes(key)?Number(n.toFixed(3)):
    ['liquor','sparge','pitch','pre','knockout','og','ebc','alpha','g','ph'].includes(key)?Number(n.toFixed(2)):n;
  function input(parent,f,value){
    const l=el('label',t(f.label)), n=el(f.options?'select':'input');
    n.name=f.k;
    if(f.options) for(const [i,opt] of f.options.entries()){
      const o=el('option',f.keys?opt:t(opt)); o.value=f.keys?.[i]??opt; n.append(o);
    }
    else if(f.text){n.type='text';n.maxLength=80;}
    else Object.assign(n,{type:'number',step:f.step,min:f.min,max:f.max});
    if(value!=null)n.value=n.type==='number'&&Number.isFinite(value)?displayNumber(f.k,value):value;
    n.required=true; l.append(n); parent.append(l); return n;
  }
  function table(parent,headers,rows){
    const table=el('table'), wrap=el('div','','bd-scroll');
    for(const [i,values] of [headers,...rows].entries()){
      const row=el('tr');
      for(const value of values)row.append(el(i?'td':'th',String(value)));
      table.append(row);
    }
    wrap.append(table);parent.append(wrap);
    return table;
  }
  function run(fields,fn){
    const data={};
    for(const [key,n] of Object.entries(fields)){
      if(n.disabled)continue;
      if(!n.checkValidity()){n.reportValidity();return;}
      data[key]=n.type==='number'?n.valueAsNumber:n.value;
    }
    return fn(data);
  }
  function form(root,items,submit,fn,key=view){
    const box=el('form','','bd-form'), grid=el('div','','bd-grid'), fields={};
    const values=states.get(key)||defaults(key); states.set(key,values);
    for(const f of items)fields[f.k]=input(grid,f,values[f.k]??f.value);
    const result=el('section','','bd-result'), actions=el('div','','actions');
    const go=button(submit,null,'calculate',true); go.type='submit';actions.append(go);
    result.setAttribute('aria-live','polite');
    const sud=!active().name&&typeof pd!=='undefined' && pd.draft.source?.original?.Sud;
    if(sud){
      const imported={grain:sud.erg_S_Gesamt,liquor:sud.erg_WHauptguss,sparge:sud.erg_WNachguss,og:sud.SW,goal:sud.SW};
      const found=Object.entries(imported).filter(([k,n])=>fields[k]&&Number.isFinite(n)&&(n>0||k==='sparge'&&n===0));
      if(found.length)actions.append(button(t('Übernehmen|Use')+' · KBH2 '+(sud.Sudname||''),()=>{
        for(const [k,n] of found){
          values[k]=fields[k].value=String(n);
          if(key==='water')fields[k].dispatchEvent(new Event('input',{bubbles:true}));
        }
        result.replaceChildren();
      },'apply',true));
    }
    box.append(grid,actions); root.append(box,result);
    box.oninput=e=>{values[e.target.name]=e.target.value;result.replaceChildren();};
    box.onsubmit=e=>{
      e.preventDefault();result.replaceChildren();
      try{run(fields,v=>fn(v,result));}
      catch(err){result.replaceChildren(el('p',err.message,'bd-error'));}
    };
    return {box,grid,fields,result,actions};
  }
  function results(parent,data){
    for(const [label,value] of Object.entries(data)){
      check(Number.isFinite(value));
      const row=el('div','','bd-row');
      row.append(el('span',t(label)),el('strong',fmt(value,label.includes('SG')?4:2)));parent.append(row);
    }
  }
  const calculate='Berechnen|Calculate';
  const ids=['extract','temperature','hydrometer','refractometer','alcohol','blend','strike','infusion','liquor','efficiency','gravity','evaporation','volume','hops','priming','pressure','carbon'];
  const entries=calculators.map(([name],i)=>['brew-'+ids[i],...name.split('|'),'brewday']);
  function cooling(root){
    root.classList.add('bd-cooling');
    const modes=['water','ice','chill'];
    const f=form(root,[
      {k:'mode',label:'Funktion|Function',keys:modes,options:[
        'Verdünnen mit Wasser|Dilute with water','Verdünnen mit Eis|Dilute with ice',
        'Nachisomerisierung begrenzen|Limit post-boil isomerization'].map(t)},
      field('coldVolume','Würze bei 20 °C · l|Wort at 20 °C · L','',0.01),
      field('volume','Aktuelles Würzevolumen · l|Current wort volume · L','',0.01),
      field('measured','Stammwürze · Messwert °P|Measured extract · °P','',0.01,40),
      field('goal','Zielstammwürze · °P|Target extract · °P','',0.01,40),
      field('hot','Aktuelle Würzetemperatur · °C|Current wort temperature · °C','',0,100),
      field('iceTemp','Eistemperatur · °C|Ice temperature · °C',-18,-50,0),
      field('target','Zieltemperatur · °C|Target temperature · °C',77,0.1,100)
    ],calculate,(v,out)=>{
      const water=v.mode==='water';
      if(water)v.volume=v.coldVolume;
      const plan=B.cooling(v);
      check(plan);
      check(plan.reason!=='stronger','Zielstammwürze über dem Messwert|Target extract above measured value');
      check(plan.reason!=='frozen','Eis schmilzt nicht vollständig|Ice will not fully melt');
      out.append(el('h3',t(water?'Wasserzugabe|Water addition':'Eiszugabe|Ice addition')+' · '+
        fmt(plan.amount,3)+(water?' l':' kg')));
      const data={};
      if(!water)data['Endtemperatur · °C|Final temperature · °C']=plan.temperature;
      data['Stammwürze · °P|Extract · °P']=plan.plato;
      data['Volumen bei 20 °C · l|Volume at 20 °C · L']=plan.volume20;
      results(out,data);
    },'brew-cooling');
    const sync=()=>{
      const mode=f.fields.mode.value;
      for(const [key,n] of Object.entries(f.fields)){
        const hide=key==='goal'?mode==='chill':key==='target'?mode!=='chill':
          key==='coldVolume'?mode!=='water':mode==='water'&&['volume','hot','iceTemp'].includes(key);
        n.parentElement.hidden=n.disabled=hide;
      }
      for(const button of f.actions.querySelectorAll('button[type=button]'))button.hidden=mode==='chill';
      f.result.replaceChildren();
    };
    f.fields.mode.onchange=sync;
    sync();
    const sources=el('details','','bd-wide');
    sources.append(el('summary',t('Quellen|Sources')));
    for(const [name,href] of [
      ['ASHRAE · '+t('Würze, Tabelle 1|Wort, Table 1'),'https://handbook.ashrae.org/Handbooks/R26/IP/r26_ch39/r26_ch39_ip.aspx'],
      ['NIST · '+t('Schmelzwärme|Heat of fusion'),'https://nvlpubs.nist.gov/nistpubs/jres/081/1/v81.n01.a02.pdf#page=4'],
      ['UCLA · '+t('Wärmebilanz|Energy balance'),'https://dbauer.physics.ucla.edu/5b/02-specific-heat-and-phase-changes/'],
      ['University of Washington · '+t('Eis|Ice'),'https://courses.washington.edu/ess431/LECTURES/LECTURE_2016/Lect_02_Physical_properties_2016.pdf#page=24'],
      ['Oak Ridge National Laboratory · '+t('Wasserdichte|Water density'),'https://industrialresources.ornl.gov/measur/suite/docs/group__water__density__formula'],
      ['American Brewers Guild · °Plato','https://www.abgbrew.com/abg_pdf/Brewhouse_Calculation.pdf#page=1']
    ])sources.append(Object.assign(el('a',name),{href,target:'_blank',rel:'noopener noreferrer'}));
    root.append(sources);
    return f;
  }
  const references={
    bw55:['Bru’n Water · 5.5','https://www.brunwater.com/articles/brun-water-5-5-enhancements'],
    api:["Brewfather API","https://docs.brewfather.app/api"],
    kbh:["Kleiner Brauhelfer 2","https://github.com/kleiner-brauhelfer/kleiner-brauhelfer-2"],
    mmph:["MMuM · Maische-pH","https://www.maischemalzundmehr.de/index.php?inhaltmitte=exp_maischph"],
    usgs:["USGS · Alkalinity","https://water.usgs.gov/water-resources/memos/memo.php?id=2098"],
    brun:["Bru’n Water · Water Knowledge","https://www.brunwater.com/water-knowledge"],
    yeast0:['Brewer’s Friend · Yeast Pitch Rate and Starter Calculator','https://www.brewersfriend.com/yeast-pitch-rate-and-starter-calculator/'],
    extract:['American Brewers Guild · Brewhouse Calculations, S. 1','https://www.abgbrew.com/abg_pdf/Brewhouse_Calculation.pdf#page=1'],
    density:['Oak Ridge National Laboratory · Water density','https://industrialresources.ornl.gov/measur/suite/docs/group__water__density__formula'],
    heat:['UCLA · Specific heat and phase changes','https://dbauer.physics.ucla.edu/5b/02-specific-heat-and-phase-changes/'],
    mash:['American Homebrewers Association · Batch Sparging','https://www.homebrewersassociation.org/wp-content/uploads/How-To-Batch-Sparge.pdf#page=4'],
    metric:["Brewer’s Friend · Strike Water","https://www.brewersfriend.com/mash/"],
    strike:['American Brewers Guild · Strike Water','https://www.abgbrew.com/abg_pdf/Brewhouse_Calculation.pdf#page=6'],
    yield:['Braukaiser · Understanding Efficiency','https://braukaiser.com/wiki/index.php/Efficiency'],
    boil:['brau!magazin · Berechnungen in der Brauerei','https://braumagazin.de/article/berechnungen-in-der-brauerei/'],
    earl:['Earl Scheid · Earl_Kochmaischverfahren.xls'],
    temp:['NIST · SI Units – Temperature','https://www.nist.gov/pml/owm/si-units-temperature'],
    hydro:['BrewForge · Hydrometer Temperature Correction','https://docs.brewforge.sh/docs/calculators/hydrometer-temperature-correction'],
    brix:['MMuM · Refraktometer, Gl. 2 (Terrill)','https://www.maischemalzundmehr.de/index.php?inhaltmitte=toolsrefraktorechner'],
    alcohol:['MMuM · Spindelrechner, Gl. 1–5','https://www.maischemalzundmehr.de/index.php?inhaltmitte=toolsspindelrechner'],
    table:['ASHRAE · Beverages, Table 1','https://handbook.ashrae.org/Handbooks/R26/IP/r26_ch39/r26_ch39_ip.aspx'],
    abv:['brau!magazin · Einfache Berechnung des Alkoholgehalts','https://braumagazin.de/article/einfache-berechnung-abv/'],
    hops:['Brew Your Own · Hop Pairing & Substitution','https://byo.com/articles/hop-pairing-and-substitution/'],
    prime:['Braukaiser · Kräusening','https://www.braukaiser.com/wiki/index.php/Kraeusening'],
    co2:['Braukaiser · Carbonation Tables','https://braukaiser.com/wiki/index.php/Carbonation_Tables'],
    gas:['MMuM · Speiserechner','https://www.maischemalzundmehr.de/index.php?inhaltmitte=toolsspeiserechner'],
    profiles:['brau!magazin · Von der Wasseranalyse zum Brauwasser (§ 2.1–2.2)','https://braumagazin.de/article/von-der-wasseranalyse-zum-brauwasser/']
  };
  const citations={
    extract:['extract','brix','table'],temperature:['temp'],hydrometer:['hydro','extract'],
    refractometer:['brix','extract'],alcohol:['alcohol','abv'],blend:['heat','density'],
    strike:['metric','strike'],infusion:['metric','strike'],liquor:['mash','yield','boil'],
    efficiency:['boil','extract','density'],gravity:['extract','boil'],evaporation:['boil'],
    volume:['density'],hops:['hops'],priming:['prime','gas','alcohol','extract'],
    pressure:['co2','gas'],carbon:['co2','gas'],earl:['earl'],
    batch:['kbh','api','extract'],yeast:['yeast0'],
    water:['profiles','brun','bw55','mmph','usgs']
  };
  function sourceFooter(root,id){
    const footer=el('details','','bd-wide');
    footer.append(el('summary',t('Quellen|Sources')));
    for(const key of citations[id]){
      const [name,href]=references[key];
      if(!href){footer.append(el('span',name));continue;}
      footer.append(Object.assign(el('a',name),{href,target:'_blank',rel:'noopener noreferrer'}));
    }
    root.append(footer);
    return footer;
  }
  function tools(root){
    const calc=ids.findIndex(id=>'brew-'+id===view);
    const [,items,compute]=calculators[calc];
    const id=ids[calc];
    const f=form(root,items,calculate,(v,out)=>{
      const data=compute(v);
      if(v.unit)delete data[v.unit==='°Brix'?'°Brix ≈':v.unit];
      results(out,data);
    },'c'+calc);
    const {fields,box,actions}=f;
    if(id==='hops'&&active().hops?.length){
      const h=input(f.grid,{k:'hop',label:'Hopfengabe|Hop addition',options:['–',...active().hops.map(m=>m.name||'–')],keys:['',...active().hops.map((_,i)=>String(i))]});
      h.required=false;h.onchange=()=>{
        const row=active().hops[h.value];
        if(row)for(const [k,n] of [['g',row.g],['a',row.alpha]]){fields[k].value=n??'';fields[k].dispatchEvent(new Event('input',{bubbles:true}));}
      };
    }
    const visible=(n,show)=>{n.parentElement.hidden=n.disabled=!show;};
    const sync=()=>{
      if(id==='priming'){
        const wort=fields.method.value==='wort';
        visible(fields.og,wort);visible(fields.fg,wort);
        for(const b of actions.querySelectorAll('button[type=button]'))b.hidden=!wort;
      }
      if(id==='gravity')visible(fields.rate,fields.goal.valueAsNumber>fields.og.valueAsNumber);
      if(id==='extract'||id==='hydrometer'){
        const sg=fields.unit.value==='SG';
        fields.reading.min=sg?(id==='extract'?1:0.96):(id==='extract'?0:-5);
        fields.reading.max=sg?1.19:fields.unit.value==='°Brix'?50:40;
      }
    };
    if(fields.unit){
      let previous=fields.unit.value;
      fields.unit.addEventListener('input',()=>{
        const x=fields.reading.valueAsNumber,u=fields.unit.value;
        const factor=fields.factor?.valueAsNumber??1;
        let y;
        if(id==='temperature'){
          const c=previous==='°F'?(x-32)/1.8:previous==='K'?x-273.15:x;
          y=u==='°F'?c*1.8+32:u==='K'?c+273.15:c;
        }else{
          const p=previous==='SG'?B.plato(x):previous==='°Brix'?x/factor:x;
          y=u==='SG'?B.sg(p):u==='°Brix'?p*factor:p;
        }
        fields.reading.value=Number.isFinite(y)?+y.toFixed(6):'';
        states.get('c'+calc).reading=fields.reading.value;
        previous=u;
      });
    }
    box.addEventListener('input',sync);
    actions.addEventListener('click',sync);
    sync();
    sourceFooter(root,id);
  }
  // The unbound calculators share only in-memory data. Batch switches clear states.
  function calculationBasis(){
    if(active().name)return active();
    if(!states.has('freeBasis'))states.set('freeBasis',{});
    return states.get('freeBasis');
  }
  const acidLog=()=>active().name?workspace.value.acid||{}:states.get('freeAcid')||{};
  function bindBasis(n,b,key,optional=false){
    n.readOnly=!!b.name;
    n.required=!n.readOnly&&!optional;
    n.placeholder='–';
    const value=b[key]??(key==='sourceStyle'?b.style:'');
    n.value=Number.isFinite(value)?displayNumber(key,value):value??'';
    if(n.readOnly)return;
    n.addEventListener('input',()=>{
      const next=n.type==='number'?(n.validity.valid&&n.value!==''?n.valueAsNumber:null):n.value.trim();
      b[key]=next;
    });
  }
  function beerStyle(parent,key,value,locked=false){
    const names=[...new Set([...Object.keys(B.targets),'Hazy IPA'])];
    if(value&&!names.includes(value))names.unshift(value);
    const select=input(parent,{k:key,label:'Bierstil|Beer style',keys:['',...names],options:['–',...names]},value);
    select.required=false;
    select.autocomplete='off';
    select.disabled=locked;
    if(locked)return select;
    const label='Eigener Bierstil|Custom beer style';
    const custom=new Option(t(label)+'…','');
    select.append(custom);
    const text=input(parent,txt('customStyle',label),'');
    text.autocomplete='off';
    text.required=false;
    text.parentElement.hidden=text.disabled=true;
    select.addEventListener('input',()=>{
      text.parentElement.hidden=text.disabled=!custom.selected;
    });
    select.addEventListener('change',()=>{if(custom.selected)text.focus();});
    for(const type of ['input','change'])text.addEventListener(type,event=>{
      event.stopPropagation();
      if(!custom.selected)return;
      custom.value=text.value.trim();
      select.dispatchEvent(new Event(type,{bubbles:true}));
    });
    return select;
  }
  let pendingAcid;
  async function saveAcid(log){
    if(!active().name){states.set('freeAcid',log);return;}
    if(pendingAcid)throw new Error(t('Speichervorgang läuft|Save in progress'));
    pendingAcid=savePart({acid:log});
    try{await pendingAcid;}finally{pendingAcid=null;}
  }
  const tasteThreshold=400;
  function acidTotals(panel,rows,sensory){
    const totals=el('div','','bd-acid-totals');
    for(const [name,value,cls] of rows){
      const item=el('span',t(name));
      if(cls)item.prepend(el('i','',cls));
      item.append(el('strong',fmt(value,1),sensory&&cls&&value>=tasteThreshold?'bd-outside':''));
      totals.append(item);
    }
    panel.append(totals);
  }
  function acidScale(panel,current,total,sensory,unit){
    const peak=Math.max(current,total??0);
    const step=10**Math.floor(Math.log10(peak));
    const limit=sensory?420:Math.ceil(peak/step)*step;
    const position=amount=>Math.min(100,100*amount/limit)+'%';
    const scale=el('div','',sensory?'bd-threshold':'bd-threshold bd-neutral');
    if(sensory){
      scale.style.setProperty('--threshold',position(tasteThreshold));
      scale.style.setProperty('--transition',position(20));
    }
    scale.setAttribute('aria-hidden','true');
    const mark=(amount,cls)=>{
      const point=el('i','',cls);
      point.style.left=position(amount);
      scale.append(point);
    };
    mark(current,'bd-present');
    if(total!=null&&total!==current)mark(total,'bd-proposed');
    const ticks=el('div','','bd-row');
    ticks.append(el('small','0'),el('small',sensory?t('Geschmacksschwelle|Taste threshold')+' ≈ '+tasteThreshold+' '+unit:fmt(limit,3)+' '+unit));
    panel.append(scale,ticks);
  }
  const phases={mash:'Maischen|Mashing',boil:'Würzekochen – Kochbeginn|Start of boil',late:'Würzesäuerung vor Kochende|Wort acidification before flameout'};
  const acidNames={lactic:'Milchsäure|Lactic acid',hydrochloric:'Salzsäure|Hydrochloric acid',
    sulfuric:'Schwefelsäure|Sulfuric acid',phosphoric:'Phosphorsäure|Phosphoric acid'};
  function acidCharts(panel,entries,litres,resetActions){
    const ions={lactic:'Lactat|Lactate',phosphoric:'Phosphat (als PO₄)|Phosphate (as PO₄)',
      hydrochloric:'Chlorid|Chloride',sulfuric:'Sulfat|Sulfate'};
    const keys=Object.keys(entries||{}).filter(k=>entries[k].current>0||entries[k].total>0);
    const unit=litres>0?t('mg/l|mg/L'):'mg';
    const title=t('Geschmackliche Auswirkungen|Flavour impact');
    if(!resetActions&&keys.length>1)panel.append(el('strong',title));
    for(const [i,key] of keys.entries()){
      const a=entries[key],sensory=key==='lactic'&&litres>0;
      const label=[t(acidNames[key]),...sensory?[]:[t(ions[key])],unit].join(' · ');
      const group=el('div','','bd-acid-chart');
      const heading=el('div','','bd-ph-heading');
      if(resetActions){
        heading.append(el('h3',label));
        if(!i)heading.append(resetActions);
      }else heading.append(el('strong',keys.length===1?title+' · '+label:label));
      group.append(heading);
      const compare=Math.abs(a.current-a.total)>1e-7;
      const rows=resetActions?[['Aufbereitung|Treatment',a.plan],['pH-Korrekturen|pH corrections',a.history]]:[];
      rows.push(['Bisher|Current',a.current,'bd-present']);
      if(compare){
        if(resetActions)rows.push(['Zugabe|Addition',a.next]);
        rows.push([resetActions?'Nach Zugabe|After addition':'Vorschau|Preview',a.total,'bd-proposed']);
      }
      acidTotals(group,rows,sensory);
      acidScale(group,a.current,compare?a.total:null,sensory,unit);
      panel.append(group);
    }
    return keys.length;
  }
  const acidLabel=r=>t(acidNames[r.acid])+' '+fmt(r.percent,3)+' %';
  const concentrations=new Map();
  function strengthField(key,name){
    const product=B.products[key];
    return field(name,'Gew.-%|wt%',concentrations.get(key)??product.pct,0.5,product.points.at(-1)[0],0.01);
  }
  function chemistrySources(panel){
    for(const [label,href] of [
      ['CRC Handbook · '+t('Dichten bei 20 °C|Densities at 20 °C'),'https://fap.if.usp.br/~jhsevero/Fisica_Experimental_C_Semestral_2022/crc.pdf#page=1253'],
      ['Brewferm · '+t('Phosphorsäure 75 %|Phosphoric acid 75%'),'https://www.bier-brauen.at/mediafiles/Manuals/Phosphorsaeure_SDB.pdf'],
      ['JICA · Phosphoric Acid (20 °C)','https://openjicareport.jica.go.jp/pdf/11608890_02.pdf#page=71'],
      ['FCC · '+t('Milchsäure 88 %|Lactic acid 88%'),'https://ingredi.com/content/pdfs/10955-04-F55PTA_Lactic-Acid-88-FCC_Specification.pdf'],
      ['CRC · pKa','https://diverdi.colostate.edu/all_courses/CRC%20reference%20data/dissociation%20constants%20of%20inorganic%20acids%20and%20bases.pdf#page=2'],
      ['UCSD · pKa','https://josephgroup.ucsd.edu/Protocols/AKTA/Ion%20Exchange.pdf#page=163'],
      ['MaischeMalzundMehr · '+t('Wasserrechner|Water treatment'),'https://www.maischemalzundmehr.de/index.php?inhaltmitte=toolswasserrechner']
    ])panel.append(Object.assign(el('a',label),{href,target:'_blank',rel:'noopener noreferrer'}));
  }
  const clock=stamp=>new Date(stamp).toLocaleTimeString(lang,{hour12:false});
  function phChart(readings){
    const node=(name,attrs,text='')=>{
      const n=document.createElementNS('http://www.w3.org/2000/svg',name);
      for(const [key,val] of Object.entries(attrs))n.setAttribute(key,val);
      n.textContent=text;return n;
    };
    const width=Math.max(480,readings.length*78);
    const chart=node('svg',{height:164,role:'img','aria-label':t('pH-Verlauf|pH history'),width});
    const numbers=readings.flatMap(r=>[r.initial,r.target]);
    const low=Math.min(...numbers)-0.05,high=Math.max(...numbers)+0.05;
    const y=n=>118-96*(n-low)/(high-low);
    const start=readings[0].at,end=readings.at(-1).added||readings.at(-1).at;
    const pos=time=>13+79*(end===start?0:(time-start)/(end-start));
    const pct=n=>n+'%';
    const x=i=>pos(readings[i].at);
    for(let i=0;i<4;i++){
      const v=low+(high-low)*i/3;
      chart.append(node('line',{x1:'9%',x2:'98%',y1:y(v),y2:y(v),stroke:'var(--line)'}),
        node('text',{x:3,y:y(v)+4},fmt(v)));
    }
    let label=-100,doseLabel=-100;
    readings.forEach((r,i)=>{
      const prev=readings[i-1],px=x(i),py=y(r.initial);
      const left=prev?(x(i-1)+px)/2:9,right=i===readings.length-1?98:(px+x(i+1))/2;
      chart.append(node('line',{x1:pct(left),x2:pct(right),y1:y(r.target),y2:y(r.target),stroke:'var(--muted)','stroke-dasharray':'5 4'}));
      if(prev&&prev.phase===r.phase)chart.append(node('line',{x1:pct(x(i-1)),x2:pct(px),y1:y(prev.initial),y2:py,stroke:'var(--primary)','stroke-width':1.5}));
      const dot=node('circle',{cx:pct(px),cy:py,r:3,fill:'var(--primary)'});
      dot.append(node('title',{},clock(r.at)+' · '+t(phases[r.phase])+' · pH '+fmt(r.initial)));
      chart.append(dot);
      if(r.dose){
        const at=pos(r.added??r.at);
        const marker=node('line',{x1:pct(at),x2:pct(at),y1:119,y2:124,stroke:'var(--text)','stroke-width':2});
        marker.append(node('title',{},(r.added?clock(r.added)+' · ':'')+acidLabel(r)+' · '+fmt(r.dose,3)+' ml'));
        chart.append(marker);
        if((at-doseLabel)*width>6800){
          chart.append(node('text',{x:pct(at),y:138,'text-anchor':'middle'},fmt(r.dose,3)+' ml'));
          doseLabel=at;
        }
      }
      if((px-label)*width>6800){
        chart.append(node('text',{x:pct(px),y:157,'text-anchor':'middle'},clock(r.at)),
          node('text',{x:pct(px),y:py-8,'text-anchor':'middle'},fmt(r.initial)));
        label=px;
      }
    });
    return chart;
  }
  function phHistory(panel,readings,onEdit){
    panel.replaceChildren();
    if(!readings.length)return;
    const totals=new Map();
    const rows=readings.map(r=>{
      if(r.dose)totals.set(acidLabel(r),(totals.get(acidLabel(r))||0)+r.dose);
      return [clock(r.at),t(phases[r.phase]),fmt(r.initial),fmt(r.target),r.dose?acidLabel(r):'–',
        r.dose&&r.added?clock(r.added):'–',r.dose?fmt(r.dose,3):'–',r.final!=null?fmt(r.final):'–',
        r.final!=null?fmt(r.final-r.initial,3):'–',r.capacity?fmt(r.capacity):'–',''];
    });
    const heading=el('h3',t('pH-Verlauf|pH history'));
    heading.append(el('span',t('● Messwert pH|● Measured pH'),'bd-reading-raw'),el('span',t('┄ Ziel pH|┄ Target pH'),'bd-muted'));
    panel.append(heading);
    table(panel,['Messung|Reading','Prozess|Stage','Messwert pH|Measured pH','Ziel pH|Target pH','Säure|Acid','Zugabe|Added','ml','pH danach|pH after','Δ pH','ml/pH',''].map(t),rows);
    const wrap=panel.lastChild;
    for(const [i,r] of readings.entries()){
      const cells=wrap.firstChild.rows[i+1].cells;
      if(r.pending)continue;
      const edit=button('Messung bearbeiten|Edit reading',()=>{
        const fields={};
        for(const [index,key,title,min,max] of [[2,'initial','pH',4,7],[6,'dose','ml',0,10000]]){
          const n=el('input');
          Object.assign(n,{type:'number',step:'any',min,max,required:true,value:r[key]??0});
          n.setAttribute('aria-label',title);
          fields[key]=n;cells[index].replaceChildren(n);
        }
        const save=button('Speichern|Save',()=>run(fields,v=>{
          const item={...r,...v};
          if(!item.dose)delete item.added;
          onEdit(i,item);
        }),'save');
        const cancel=button('Abbrechen|Cancel',()=>phHistory(panel,readings,onEdit),'cancel');
        cells[10].replaceChildren(save,cancel);
        fields.initial.focus();
      },'edit');
      edit.setAttribute('aria-label',edit.title+' '+clock(r.at));
      const remove=button('Messung löschen|Delete reading',()=>{
        if(confirm(t('Messung und Zugabe löschen?|Delete reading and addition?')+' · '+clock(r.at)))onEdit(i,null);
      },'delete');
      remove.setAttribute('aria-label',remove.title+' '+clock(r.at));
      cells[10].append(edit,remove);
    }
    wrap.scrollTop=wrap.scrollHeight;
    if(totals.size)heading.append(el('small',t('Gesamt|Total')+' · '+[...totals].map(([key,n])=>key+' '+fmt(n,3)+' ml').join(' · ')));
    const plot=el('div','','bd-scroll bd-plot');
    plot.append(phChart(readings));panel.append(plot);plot.scrollLeft=plot.scrollWidth;
  }
  function measurementGaps(batch,phase){
    const dose=[];
    if(phase==='mash'&&!(batch.liquor>0))dose.push('liquor');
    if(!(batch.grain>0))dose.push('grain');
    return {dose,balance:!(batch.knockout>0)};
  }
  function measurements(root){
    const b=calculationBasis(),saved=b.name?workspace.value.readings||{}:{};
    let minutes=B.boilMinutes(b.recipe);
    const defaults={preC:50,postC:75};
    function restore(values){
      const data={...defaults};
      for(const stage of ['pre','post']){
        const l=stage+'L',p=stage+'P',c=stage+'C';
        if(values[l]!=null)data[l]=values[l];
        if(values[p]!=null)data[p]=values[p];
        data[c]=values[c]??(values[l]!=null?20:defaults[c]);
      }
      return data;
    }
    const v=states.get('readings')||restore(saved);
    states.set('readings',v);
    const form=el('form','','bd-wide'),grid=el('div','','bd-grid bd-readings');
    const actions=el('div','','actions'),status=el('span','','bd-muted');
    status.setAttribute('role','status');
    const summary=el('section','','bd-wide'),transfer=el('section','','bd-wide');
    form.append(grid,actions);
    for(const [key,title] of [['pre','Pfannevoll|Pre-boil'],['post','Kochende|Post-boil']]){
      const section=el('div','','bd-grid');
      grid.append(section);section.append(el('strong',t(title),'bd-wide'));
      const volume=editField(section,v,field(key+'L','Volumen · l|Volume · L','',0.01));
      const temperature=editField(section,v,field(key+'C','Temperatur · °C|Temperature · °C','',0,100));
      const requireTemperature=()=>{temperature.required=volume.value!=='';};
      volume.addEventListener('input',requireTemperature);
      requireTemperature();
      editField(section,v,field(key+'P','Extrakt · °P|Extract · °P','',0.01,40));
    }
    function clean(data=v){
      const values={};
      for(const stage of ['pre','post']){
        const l=stage+'L',p=stage+'P',c=stage+'C';
        if(Number.isFinite(data[p]))values[p]=data[p];
        if(Number.isFinite(data[l])){
          values[l]=data[l];
          values[c]=data[c];
        }
      }
      return values;
    }
    const dirty=()=>!form.checkValidity()||
      JSON.stringify(clean())!==JSON.stringify(clean(restore(workspace.value.readings||{})));
    const save=task(actions,'Messwerte speichern|Save measurements',async()=>{
      if(!form.reportValidity())return;
      if(!b.name)return;
      const readings=clean(),previous=workspace.value.readings||{};
      if(!Object.keys(readings).length&&Object.keys(previous).length&&
        !confirm(t('Alle Volumen- und Extraktmessungen löschen?|Clear all volume and extract readings?')))return;
      form.inert=true;
      try{
        await savePart({readings});
        update();
        status.textContent=t('✓ Messwerte gespeichert|✓ Measurements saved');
      }finally{form.inert=false;}
    },'save',true);
    save.hidden=!b.name;
    form.onsubmit=e=>{e.preventDefault();if(b.name)save.click();};
    const manual=button('KBH2 · Werte anzeigen|KBH2 · Show values',()=>{
      transfer.replaceChildren();
      const m=B.wortReadings(clean(),b);
      const rows=[
        ['Würzemenge Kochbeginn · l',m.pre],['Stammwürze Kochbeginn · °P',v.preP],
        ['Würzemenge vor Hopfenseihen · l',m.post],['Stammwürze Kochende · °P',v.postP],
      ].filter(([,n])=>n!=null);
      if(rows.length)table(transfer,['KBH2 · '+t('Manuelle Übernahme|Manual transfer'),t('Wert bei 20 °C|Value at 20 °C')],
        rows.map(([name,n])=>[name,fmt(n)]));
      else transfer.append(el('span',t('Keine Messwerte|No measurements')));
    },'info',true);
    actions.append(manual);
    const compare=task(actions,'Brewfather · Vergleichen|Brewfather · Compare',async()=>{
      transfer.replaceChildren();
      await saving;
      if(dirty()||!root.isConnected)return;
      const req={revision:workspace.revision,id:b.ref.id};
      const {changes}=await pdApi('brew-compare',req);
      if(!root.isConnected||dirty()||req.revision!==workspace.revision)return;
      if(!Object.keys(changes).length){
        transfer.append(el('span',t('Keine Änderungen|No changes')));return;
      }
      const names={measuredMashPh:'Maische-pH|Mash pH',
        measuredBoilSize:'Pfannevoll · l|Pre-boil · L',measuredPreBoilGravity:'Pfannevoll · SG|Pre-boil · SG',
        measuredKettleSize:'Kochende · l|Post-boil · L',measuredPostBoilGravity:'Kochende · SG|Post-boil · SG'};
      table(transfer,[b.name+' · '+req.id,'Brewfather','ServiceTool'],Object.entries(changes).map(
        ([k,[old,n]])=>[t(names[k]),old==null?'–':fmt(old,5),fmt(n,5)]));
      task(transfer,'Änderungen an Brewfather senden|Send changes to Brewfather',async()=>{
        await saving;
        if(!root.isConnected||dirty()||req.revision!==workspace.revision)
          throw Error(t('Erneut vergleichen|Compare again'));
        if(!confirm(t('Messwerte in Brewfather aktualisieren?|Update measurements in Brewfather?')+' '+b.name+' · '+req.id))return;
        form.inert=true;
        try{
          const result=await pdApi('brew-transfer',{...req,confirm:changes});
          transfer.replaceChildren(el('strong','Brewfather · '+result.updated+' '+t('Werte bestätigt|values verified')));
        }finally{form.inert=false;}
      },'transfer',true);
    },'info',true);
    compare.hidden=!b.name||b.ref?.kind!=='batches'||!B.matchesBrewfather(b.ref,b.recipe);
    actions.append(status);
    root.classList.add('bd-measurements');
    ph(root,()=>update('ph'));
    const wort=el('section','','bd-wide bd-card bd-section bd-wort');
    const results=el('div','','bd-measure-results');
    results.append(summary,transfer);
    wort.append(el('h3',t('Messwerte|Measurements'),'bd-wide'),form,results);
    root.append(wort);
    const chill=el('section','','bd-wide bd-card bd-section');
    chill.append(el('h3',t('Verdünnen & Kühlen|Dilute & chill'),'bd-wide'));
    root.append(chill);
    const f=cooling(chill);
    const overrides=states.get('cooling-overrides')||new Set();
    states.set('cooling-overrides',overrides);
    f.box.addEventListener('input',e=>{
      if(e.isTrusted)overrides.add(e.target.name);
    });
    const footer=root.querySelector('details.bd-wide');
    for(const [name,href] of [['Braukaiser · Efficiency','https://braukaiser.com/wiki/index.php/Efficiency'],
        ['Brewfather · Update Batch','https://docs.brewfather.app/api#update-batch']])
      footer.append(Object.assign(el('a',name),{href,target:'_blank',rel:'noopener noreferrer'}));
    footer.append(...Array.from(chill.querySelectorAll('details a')));
    chill.querySelector('details').remove();
    root.append(footer);
    function renderSummary(){
      summary.replaceChildren();
      if(!form.checkValidity())return;
      const m=B.wortReadings(clean(),b,minutes);
      for(const [label,n] of [
        ['Sudhausausbeute · %|Brewhouse yield · %',m.yield],
        ['Prognose Kochende · °P|Predicted post-boil · °P',m.forecast],
        ['Verdampfung vor Verdünnung ≈ l/h|Evaporation before dilution ≈ L/h',m.rate]
      ])if(n!=null){
        const row=el('div');row.append(el('span',t(label)),el('strong',fmt(n)));summary.append(row);
      }
    }
    function update(changed){
      transfer.replaceChildren();
      status.textContent=b.name&&dirty()?t('Ungespeichert|Unsaved'):'';
      manual.disabled=!form.checkValidity();
      compare.disabled=dirty();
      compare.disabled ||= !Object.keys(clean()).some(k=>/[PL]$/.test(k))&&!acidLog().readings?.some(r=>r.phase==='mash');
      renderSummary();
      if(!changed||changed.startsWith('post')){
        const valid=!grid.querySelector('[name^=post]:invalid');
        const post=B.wortReadings(clean(),b).post;
        const inputs={coldVolume:post,volume:v.postL,hot:v.postL!=null?v.postC:null,measured:v.postP};
        for(const [key,n] of Object.entries(inputs)){
          if(overrides.has(key)||(!changed&&n==null))continue;
          f.fields[key].value=!valid||!Number.isFinite(n)?'':Number(n.toFixed(3));
          f.fields[key].dispatchEvent(new Event('input',{bubbles:true}));
        }
      }
    }
    if(b.planId){
      pdApi('brew-open',{revision:workspace.revision,options:pdOptions()}).then(plan=>{
        if(!root.isConnected)return;
        minutes=B.boilMinutes(b.recipe,plan);
        renderSummary();
      }).catch(()=>{ /* The recipe remains the fallback for an unavailable plan. */ });
    }
    summary.classList.add('bd-grid','bd-observed');
    form.oninput=e=>update(e.target.name);
    update();
  }
  function ph(root,onSaved){
    const history=acidLog().readings||[],last=history.at(-1),plan=acidLog().plan;
    const batch=calculationBasis();
    const values=states.get('ph')||{phase:last?.phase||'mash',
      acid:last?.acid,target:last?.target??plan?.target};
    Object.assign(values,{style:batch.sourceStyle||batch.style||'',liquor:batch.liquor,grain:batch.grain});
    if(last&&!states.has('ph'))concentrations.set(last.acid,last.percent);
    states.set('ph',values);
    const acids=acidNames;
    const box=el('form','','bd-ph');
    box.append(el('h3',t('pH-Korrektur|pH correction')));
    const results=el('div','','bd-measure-results');
    root.append(box,results);
    const setup=el('div','','bd-grid');
    const measure=el('div','','bd-grid bd-measure');
    const missing=el('div','','bd-wide bd-missing');
    missing.setAttribute('role','status');
    box.append(measure,missing,setup);
    const controls={};
    const add=(parent,f)=>controls[f.k]=input(parent,f,values[f.k]??f.value);
    add(measure,{k:'phase',label:'Prozess|Stage',keys:Object.keys(phases),options:Object.values(phases).map(t)});
    add(setup,{k:'acid',label:'Säure|Acid',options:Object.values(acids).map(t),keys:Object.keys(acids)});
    const setStrength=()=>{
      const f=strengthField(controls.acid.value,'percent');
      if(!controls.percent)controls.percent=input(setup,f,f.value);
      else Object.assign(controls.percent,{max:f.max,value:f.value});
    };
    setStrength();
    controls.style=beerStyle(setup,'style',values.style,!!batch.name);
    bindBasis(controls.style,batch,'sourceStyle',true);
    add(setup,{...liquor,value:''});
    add(setup,{...grain,value:''});
    bindBasis(controls.grain,batch,'grain');
    bindBasis(controls.liquor,batch,'liquor');
    const knockout=input(setup,field('knockout','Geplante Ausschlagmenge · l|Planned knockout volume · L',null,0.01));
    bindBasis(knockout,batch,'knockout',true);
    const volume=el('span','','bd-wide bd-muted');
    setup.append(volume);
    add(measure,field('initial','Messwert pH|Measured pH','',4,7));
    add(measure,field('target','Ziel pH|Target pH',B.phTarget(values.phase,values.style),5.1,5.6));
    const {phase,style,initial,target}=controls;
    const dose=input(measure,field('dose','Zugabe ≈ ml|Addition ≈ mL','',0,10000),'');
    const actions=el('div','','bd-measure-actions');
    const confirmDose=button('Zugabe bestätigen|Confirm addition',()=>commit(true),'apply',true);
    const save=button(batch.name?'Messung speichern|Save reading':'Messung erfassen|Record reading',null,'save',true);
    save.type='submit';
    actions.append(confirmDose,save);measure.append(actions);
    const links=el('details');
    links.append(el('summary',t('Quellen|Sources')));
    for(const [name,url] of [
      ['Braukaiser · Lactate Taste Threshold Experiment','https://www.braukaiser.com/wiki/index.php/Lactate_Taste_Threshold_experiment'],
      ['brau!magazin · Oxidation und Bieralterung § 2.1','https://braumagazin.de/article/oxidation-und-bieralterung/'],
      ['TUM · Herrmann, Tab. 3.7 (WS2)','https://mediatum.ub.tum.de/doc/603637/603637.pdf#page=107'],
      ['Wiley-VCH · Die Technologie der Würzebereitung, Tab. 1.30','https://application.wiley-vch.de/books/sample/3527325336_c01.pdf#page=106'],
      ['Bru’n Water · Porter & Stout','https://www.brunwater.com/articles/is-a-ph-above-54-ok'],
      ['Braukaiser · '+t('Malzpufferung|Malt buffering'),'https://braukaiser.com/wiki/index.php/Beer_color_to_mash_pH_%28v2.0%29'],
      ['The Influence of Brewing Water on the pH of Wort and Beer · PDF p. 4','https://www.themodernbrewhouse.com/wp-content/uploads/2016/11/DeLange-1953-Kolbach-Translation.pdf#page=4'],
      ['Blue Bottle Brewing · '+t('Maischevolumen|Mash volume'),'https://bluebottlebrewing.co.uk/design/calculations/']
    ])links.append(Object.assign(el('a',name),{href:url,target:'_blank',rel:'noopener noreferrer'}));
    chemistrySources(links);
    function refresh(){
      const mash=phase.value==='mash';
      controls.liquor.parentElement.hidden=controls.liquor.disabled=!mash;
      const gaps=measurementGaps(batch,phase.value);
      missing.replaceChildren();
      if(batch.name&&gaps.dose.length)missing.append(el('div',t('Für die pH-Korrektur in „Mein Sud“ ergänzen|Missing in “My batch” for pH correction')+' · '+
        gaps.dose.map(k=>k==='grain'?t('Schüttung|Grist'):t('Hauptguss|Mash water')).join(', ')));
      if(batch.name&&gaps.balance)missing.append(el('div',t('Für die Säurebilanz in mg/l fehlt in „Mein Sud“ die geplante Ausschlagmenge.|The acid balance in mg/L requires the planned knockout volume in “My batch”.')));
      const valid=batch.liquor>0&&batch.grain>0;
      volume.hidden=!mash;
      volume.textContent=t('Maischevolumen|Mash volume')+' ≈ '+(valid?fmt(B.mashVolume(batch.liquor,batch.grain))+' l':'–');
    }
    const log=el('section','','bd-wide bd-history');
    const balance=el('section','','bd-wide bd-preview'),error=el('div','','bd-wide bd-error');
    const resetActions=el('div','','bd-ph-reset');
    balance.setAttribute('aria-live','polite');
    box.append(error);
    results.append(balance,log);
    function showBalance(){
      balance.replaceChildren();
      const r=reading();
      const pending=r&&!dose.disabled&&dose.validity.valid&&dose.valueAsNumber>0?{...r,dose:dose.valueAsNumber}:null;
      const entries=B.acidPreview(batch.grist,acidLog(),batch.knockout,{pending});
      if(!acidCharts(balance,entries,batch.knockout,resetActions))balance.after(resetActions);
    }
    async function storeRows(rows,done=()=>{}){
      if(box.inert)return;
      error.textContent='';
      box.inert=resetActions.inert=log.inert=true;
      try{
        B.recalculate(rows);
        await saveAcid({...acidLog(),readings:rows});
        onSaved();
        done();
        preview();
      }catch(e){error.textContent=e.message;}
      finally{box.inert=resetActions.inert=log.inert=false;}
    }
    links.classList.add('bd-wide');
    root.append(links);
    function reading(){
      if(measurementGaps(batch,phase.value).dose.length)return null;
      if(Object.values(controls).some(n=>!n.disabled&&!n.validity.valid))return null;
      return run(controls,v=>{
        v.style=style.value;
        v.grain=batch.grain;
        if(v.phase==='mash'){
          v.liquor=batch.liquor;
          v.volume=B.mashVolume(v.liquor,v.grain);
          v.mashBuffer=B.mashCapacity(batch.grist,v.grain);
        }
        return {...v,at:values.measuredAt??Date.now()};
      });
    }
    function preview(){
      refresh();
      const r=reading();
      const rows=(acidLog().readings||[]).map(item=>({...item}));
      const amount=r?B.nextDose(r,rows.at(-1)):null;
      if(r&&rows.length)rows.push({...r,pending:true});
      phHistory(log,rows,(index,item)=>{
        const edited=structuredClone(acidLog().readings);
        if(item===null)edited.splice(index,1);
        else edited[index]=item;
        storeRows(edited);
      });
      dose.value=amount??'';
      dose.disabled=!amount;
      confirmDose.hidden=!amount;
      save.hidden=!!amount;
      save.disabled=!r;
      showBalance();
    }
    box.oninput=e=>{
      if(e.target===dose){showBalance();return;}
      if(e.target===controls.acid)setStrength();
      if(e.target===controls.percent&&controls.percent.validity.valid)
        concentrations.set(controls.acid.value,controls.percent.valueAsNumber);
      if(e.target===initial)values.measuredAt=Date.now();
      values[e.target.name]=e.target.value;
      if(e.target===style){
        values.target=target.value=B.phTarget(phase.value,B.styleKey(style.value)||style.value);
      }
      if(e.target===phase){
        values.target=target.value=phase.value==='mash'&&plan?.target!=null&&(style.value===plan.style||style.value===active().sourceStyle)
          ?plan.target:B.phTarget(phase.value,style.value);
        values.initial=initial.value='';
      }
      preview();
    };
    function commit(withDose){
      const r=reading();
      if(!r||!box.reportValidity())return;
      if(withDose&&dose.valueAsNumber>0){
        r.dose=dose.valueAsNumber;r.added=Date.now();
      }
      storeRows([...structuredClone(acidLog().readings||[]),r],()=>{
        values.initial=initial.value='';
        delete values.measuredAt;
        requestAnimationFrame(()=>initial.focus());
      });
    }
    box.onsubmit=e=>{
      e.preventDefault();
      if(!confirmDose.hidden){dose.focus();dose.select();}
      else commit(false);
    };
    const reset=task(resetActions,'Zurücksetzen|Reset',async()=>{
      if((acidLog().readings?.length||acidLog().plan)&&
          !confirm(t('Aufbereitung und pH-Verlauf zurücksetzen?|Reset treatment and pH history?')))return;
      await saveAcid({});
      states.delete('ph');states.delete('water');paint();
    });
    decorate(reset,'reset',t('Aufbereitung und pH-Verlauf zurücksetzen|Reset treatment and pH history'));
    preview();
  }
  function earl(root){
    const mins=(k,label,value)=>field(k,label+' · min',value,1,120,1);
    const f=form(root,[grain,liquor,field('percent','Anteil Schüttung 1 · %|First grist share · %',70,1,80),
      field('split','Anteil Hauptguss 1 · %|First water share · %',50,10,90),malt,
      field('beta','β-Amylase · °C',62,58,66,1),field('alpha','α-Amylase · °C',72,68,75,1),
      mins('b1','β 1',30),mins('a1','α 1',30),field('boil','Kochmaische · min|Boil · min',15,1,120,1),
      field('loss','Kochverlust · l|Boil loss · L',0.5,0),field('hot','Kochmaische vor Guss 2 · °C|Mash before second infusion · °C',98,80,100),
      mins('b2','β 2',30),mins('a2','α 2',35),field('mashout','Abmaischen · min|Mash out · min',15,0,45,1)],
      calculate,(v,out)=>{
        const x=B.earl(v);
        check(x.ratio>=2.5,'Guss 1 erhöhen · mindestens 2,5 l/kg|Increase water 1 · minimum 2.5 L/kg');
        check(v.loss<x.w1&&x.second>=0&&x.second<=100,'Gussaufteilung und Kochverlust prüfen|Check water split and boil loss');
        const mix=(i,w,m)=>t('Guss|Water')+' '+i+' · '+fmt(w)+' l / '+fmt(m)+' kg / '+fmt(x.strike,1)+' °C';
        const rows=[[mix(1,x.w1,x.m1),v.beta,0,false],['β 1',v.beta,v.b1,true],['α 1 · '+t('Jodprobe|Iodine test'),v.alpha,v.a1,false],
          [t('Kochmaische|Boil mash'),100,v.boil,false],
          [t('Guss 2|Water 2')+' · '+fmt(x.w2)+' l / '+fmt(x.second,1)+' °C',0,0,false],
          [t('Malz 2|Grain 2')+' · '+fmt(x.m2)+' kg',v.beta,0,false],
          ['β 2',v.beta,v.b2,true],['α 2 · '+t('Jodprobe|Iodine test'),v.alpha,v.a2,false]];
        if(v.mashout)rows.push([t('Abmaischen|Mash out'),78,v.mashout,false]);
        results(out,{'Einmaischwasser · °C ≈|Strike water · °C ≈':x.strike,'Zweiter Guss · °C ≈|Second infusion · °C ≈':x.second});
        table(out,[t('Schritt|Step'),'°C','min','Auto'],rows.map(([n,c,m,a])=>[n,c||'–',m||'–',a?'✓':'–']));
        const send=button('Als Entwurf im Maischeplaner öffnen|Open draft in Mash planner',async()=>{
          if(pd.busy)return;
          send.disabled=true;
          try{
            await openDesigner();
            if(!send.isConnected||view!=='earl'||pd.busy)return;
            pdCommitPendingProperties();
            const draft=PlanDesigner.create();draft.name='Earl';
            draft.steps=rows.map(r=>PlanDesigner.step(...r));
            if(await pdAccept(draft)){pd.dirty=true;selectWorkspaceView('designer');}
          }catch(err){out.append(el('p',err.message,'bd-error'));}
          finally{send.disabled=false;}
        },'openFolder',true);
        out.append(send);
      });
    const advanced=el('details'),rests=el('div','','bd-grid');
    advanced.append(el('summary',t('Temperaturen, Rasten und Kochverlust|Temperatures, rests and boil loss')),rests);
    for(const label of [...f.grid.children].slice(4))rests.append(label);
    f.actions.before(advanced);
    sourceFooter(root,'earl');
    rests.addEventListener('invalid',()=>{advanced.open=true;},true);
  }
  const ionNames={ca:'Calcium',mg:'Magnesium',na:'Natrium|Sodium',cl:'Chlorid|Chloride',so4:'Sulfat|Sulfate',hco3:'Hydrogencarbonat|Bicarbonate',ra:'RA · °dH'};
  const sourceName=p=>p.source==='local'?t('Lokal|Local'):p.source;
  function settings(root,selected=''){
    root.replaceChildren(el('h3',t('Wasserprofile|Water profiles')));
    const grid=el('div','','bd-grid'),actions=el('div','','actions'),status=el('div');
    status.setAttribute('role','status');
    const select=input(grid,{k:'profile',label:'Profil|Profile',options:[t('Neu|New'),...local.map(p=>(p.preferred?'★ ':'')+p.name+' · '+sourceName(p))],keys:['',...local.map(p=>p.id)]},selected);
    const source=input(grid,{k:'source',label:'Import',options:[t('Manuell|Manual'),'KBH2','Brewfather'],keys:['local','KBH2','Brewfather']});
    const candidates=el('div','','bd-grid'),meta=el('div','','bd-meta'),editor=el('div','','bd-grid');
    const fields={name:input(editor,{k:'name',label:'Name',text:true})};
    for(const k of B.ions)fields[k]=input(editor,field(k,t(ionNames[k])+' · mg/l','',0,5000));
    fields.adjustment=input(editor,field('adjustment','RA-Zusatz · °dH|RA adjustment · °dH',0,-100,100));
    const remove=button('Löschen|Delete',()=>save('water-delete'),'delete');
    const preferred=button('Als Standard|Set default',()=>save('water-default'),'preferred');
    const update=button('Aktualisieren|Refresh',()=>fetchProfiles(current),'refresh');
    let current,preview;
    function populate(p){
      preview=p;
      for(const [k,n] of Object.entries(fields))n.value=p?.[k]??(k==='adjustment'?0:'');
      meta.textContent=p?.updated?sourceName(p)+' · '+new Date(p.updated).toLocaleString(lang):'';
    }
    function choose(){
      current=local.find(p=>p.id===select.value);
      populate(current);
      preferred.disabled=!current||!!current.preferred;
      remove.disabled=!current;
      update.hidden=!current?.ref;
      source.value='local';
      candidates.replaceChildren();status.textContent='';
    }
    editor.oninput=()=>{status.textContent='';};
    select.onchange=choose;
    source.onchange=()=>{
      candidates.replaceChildren();status.textContent='';
      if(preview!==current)populate(current);
      if(source.value!=='local')fetchProfiles();
    };
    choose();
    async function fetchProfiles(existing){
      const src=existing?.source||source.value;
      const rows=[],seen=new Set();
      root.inert=true;status.textContent=t('Laden …|Loading …');
      candidates.replaceChildren();
      try{
        for(const kind of src==='Brewfather'&&!existing?['recipes','batches']:['']){
          let cursor='';
          do{
            const page=await pdApi('water-import',{source:src,ref:existing?.ref,kind,cursor});
            if(!status.isConnected)return;
            for(const p of page.profiles){
              const key=JSON.stringify([p.name,...B.ions.map(k=>p[k]),p.adjustment]);
              if(src==='KBH2'||!seen.has(key))rows.push(p);
              seen.add(key);
            }
            cursor=page.next;
            if(cursor&&seen.has('cursor:'+kind+cursor))throw Error('Brewfather · cursor');
            seen.add('cursor:'+kind+cursor);
          }while(cursor);
        }
        status.textContent='';
        if(existing){
          const p=rows[0];
          if(rows.length!==1||p.incomplete)throw Error(t('Quelle fehlt oder ist unvollständig|Missing or incomplete source'));
          populate({...existing,...p,name:existing.name});
          meta.textContent=t('Vorschau|Preview')+' · '+src+' · '+p.name;
        }else if(rows.length){
          const apply=p=>{
            current=local.find(item=>item.ref===p.ref&&item.source===src);
            select.value=current?.id||'';
            remove.disabled=!current;
            preferred.disabled=!current||!!current.preferred;
            update.hidden=!current;
            populate(current?{...current,...p,name:current.name}:p);
            meta.textContent=t('Vorschau|Preview')+' · '+src+' · '+p.name;
          };
          const valid=rows.filter(p=>!p.incomplete&&B.ions.some(k=>p[k]>0));
          if(rows.length!==valid.length)status.textContent=t('Unvollständig|Incomplete')+' · '+(rows.length-valid.length);
          if(valid.length===1)apply(valid[0]);
          if(valid.length>1){
            const labels=valid.map((p,i)=>(i+1)+' · '+p.name+(p.origin?' · '+p.origin:''));
            const pick=input(candidates,{k:'import',label:src,options:[t('Auswählen|Select'),...labels],keys:['',...valid.map((_,i)=>String(i))]});
            pick.onchange=()=>pick.value?apply(valid[+pick.value]):populate(current);
          }
        }else status.textContent=t('Keine Profile|No profiles');
      }catch(err){status.textContent=err.message;}
      finally{root.inert=false;}
    }
    async function save(action){
      try{
        const data={id:current?.id,updated:current?.updated};
        if(action==='water-save'){
          const profile=run(fields,v=>v);
          if(!profile)return;
          if(!B.ions.some(k=>profile[k]>0)){status.textContent=t('Wasseranalyse fehlt|Missing water analysis');return;}
          if(local.some(p=>p.id!==current?.id&&p.name===profile.name.trim())){
            status.textContent=t('Profilname bereits vergeben|Profile name already in use');fields.name.focus();return;
          }
          if(current&&!confirm(t('Profil ersetzen?|Replace profile?')))return;
          data.profile={...preview,...profile};
        }
        if(action==='water-delete'&&!confirm(t('Profil löschen?|Delete profile?')))return;
        root.inert=true;
        const saved=await pdApi(action,data);
        if(states.has('water')&&(action==='water-default'||action==='water-delete'))delete states.get('water').profile;
        if(!status.isConnected)return;
        local=saved;
        settings(root,local.find(p=>p.id===data.id||p.name===data.profile?.name.trim())?.id);
        root.querySelector('[role=status]').textContent=t(action==='water-delete'?'Gelöscht|Deleted':'Gespeichert|Saved');
      }catch(err){status.textContent=err.message;}
      finally{root.inert=false;}
    }
    actions.append(button('Speichern|Save',()=>save('water-save'),'save'),preferred,update,remove,button('Brauwasser Aufbereitung|Water treatment',()=>selectWorkspaceView('water'),'next',true));
    root.append(grid,candidates,meta,editor,actions,status);
  }
  function bindWaterSliders(panel,controls,recalculate){
    let drag=null,frame=0;
    const trackFor=key=>panel.querySelector('[data-axis="'+key+'"]');
    const limits=track=>[Number(track.dataset.left),Number(track.getAttribute('aria-valuemax'))];
    function update(key,value){
      const track=trackFor(key);
      if(!track)return;
      const [min,max]=limits(track);
      const floor=key==='ra'?min:Math.max(0,min);
      value=Math.max(floor,Math.min(max,value));
      if(controls.wish?.key===key&&controls.wish.value===value)return;
      controls.wish={key,value};
      const top=track.getBoundingClientRect().top;
      recalculate();
      const next=trackFor(key);
      if(!next)return;
      next.focus({preventScroll:true});
      // Adding or removing a dose row must not move the track under the pointer.
      const shift=next.getBoundingClientRect().top-top;
      if(shift)window.scrollBy(0,shift);
    }
    function draw(){
      frame=0;
      if(!drag||!panel.isConnected)return;
      const {key,left,width,min,max,x}=drag;
      const value=min+(max-min)*(x-left)/width;
      update(key,Number(value.toFixed(key==='taste'?3:2)));
    }
    panel.onpointerdown=e=>{
      const track=e.target.closest('[data-axis]');
      if(!track||drag||e.button!==0||!e.isPrimary)return;
      e.preventDefault();
      const {left,width}=track.getBoundingClientRect();
      const [min,max]=limits(track);
      controls.frozen=new Map(Array.from(panel.querySelectorAll('[data-axis]'),n=>[n.dataset.axis,limits(n)]));
      drag={id:e.pointerId,key:track.dataset.axis,left,width,min,max,x:e.clientX};
      panel.setPointerCapture(e.pointerId);
      track.focus({preventScroll:true});
      frame=requestAnimationFrame(draw);
    };
    panel.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      drag.x=e.clientX;
      if(!frame)frame=requestAnimationFrame(draw);
    };
    panel.onpointerup=panel.onpointercancel=panel.onlostpointercapture=e=>{
      if(drag?.id!==e.pointerId)return;
      cancelAnimationFrame(frame);
      frame=0;
      const key=drag.key;
      if(e.type==='pointerup'){drag.x=e.clientX;draw();}
      drag=null;
      controls.frozen=null;
      if(!panel.isConnected)return;
      recalculate();
      trackFor(key)?.focus({preventScroll:true});
    };
    panel.onkeydown=e=>{
      const track=e.target.closest('[data-axis]');
      if(!track||drag)return;
      const key=track.dataset.axis;
      const [min,max]=limits(track);
      const step=(key==='taste'?0.01:key==='ra'?0.1:1)*(e.shiftKey?10:1);
      const now=Number(track.getAttribute('aria-valuenow'));
      const value={ArrowLeft:now-step,ArrowDown:now-step,ArrowRight:now+step,ArrowUp:now+step,Home:min,End:max}[e.key];
      if(!Number.isFinite(value))return;
      e.preventDefault();
      update(key,Number(value.toFixed(3)));
    };
  }
  function renderTargets(panel,style,p,plan,custom,controls){
    const wish=controls?.wish;
    const expanded=panel.querySelector('details')?.open;
    if(controls)controls.label='';
    const scroll=panel.querySelector('.bd-scroll')?.scrollLeft||0;
    function slider(track,key,title,min,max,actual){
      const selected=wish?.key===key;
      const text=x=>key==='taste'?fmt(x*100,1)+' % SO₄':fmt(x)+(key==='ra'?' °dH':' mg/l');
      const value=selected?wish.value:actual;
      track.removeAttribute('aria-hidden');
      track.tabIndex=0;
      track.dataset.axis=key;
      track.dataset.left=min;
      track.setAttribute('role','slider');
      track.setAttribute('aria-label',title);
      track.setAttribute('aria-valuemin',key==='ra'?min:Math.max(0,min));
      track.setAttribute('aria-valuemax',max);
      track.setAttribute('aria-valuenow',value);
      track.setAttribute('aria-valuetext',text(value)+' · '+t('Aufbereitet|Treated')+' '+text(actual));
      if(selected){
        const marker=el('i','','bd-wish');
        marker.style.left=100*(value-min)/(max-min)+'%';
        track.append(marker);
        controls.label=t('Wunsch|Requested')+' · '+title+' '+text(value);
      }
    }
    const ranges=custom.ranges;
    const wrap=el('div','','bd-scroll'),grid=el('table');
    const header=grid.createTHead().insertRow();
    for(const [label,short,cls] of [['Wasserwert|Parameter','Wert|Metric',''],['Rohwasser|Raw water','Vorher|Before','bd-raw'],
      ['Zielbereich|Target','Ziel|Target','bd-band'],['Aufbereitet|Treated','Nachher|After','bd-treated']]){
      const cell=el('th');
      cell.append(el('span',t(label),'bd-full'),el('span',t(short),'bd-short'));
      if(cls&&p){
        const icon=el('i','',cls);icon.setAttribute('aria-hidden','true');cell.prepend(icon);
      }
      header.append(cell);
    }
    const body=grid.createTBody();
    for(const [i,k] of [...B.metrics,'hco3'].entries()){
      const lo=ranges[i*2],hi=ranges[i*2+1];
      const raw=p?(k==='ra'?B.ra(p):p[k]):null;
      const after=plan?.after[k];
      const name=k==='ra'?t('RA Hauptguss|Mash RA'):k==='hco3'?t('HCO₃ Hauptguss|Mash HCO₃'):t(ionNames[k]);
      const row=body.insertRow();
      const label=el('td',name);
      label.append(el('small',k==='ra'?' °dH':' mg/l'));
      const goal=el('td',lo==null?'–':lo===hi?fmt(lo):fmt(lo)+' – '+fmt(hi));
      if(Object.hasOwn(B.targets,style)&&k==='na')goal.prepend(el('small',t('Allg. |General ')));
      if(lo!=null&&raw!=null){
        const scale=el('div','','bd-scale');
        scale.setAttribute('aria-hidden','true');
        // Include both samples in the domain, even far outside the target.
        // Leave room beyond narrow or single-point style bands.
        const margin=Math.max((hi-lo)/4,k==='ra'?2:Math.max(10,hi/2));
        const desired=wish?.key===k?wish.value:raw;
        const [left,right]=controls?.frozen?.get(k)??[
          k==='ra'?Math.min(lo,raw,after??raw,desired)-margin:0,
          Math.max(hi,raw,after??raw,desired)+margin
        ];
        const position=x=>100*Math.max(0,Math.min(1,(x-left)/(right-left)))+'%';
        const band=el('i','','bd-band');
        band.style.left=position(lo);
        band.style.width=100*(hi-lo)/(right-left)+'%';
        if(lo===hi)band.classList.add('bd-point');
        scale.append(band);
        for(const [x,cls] of [[raw,'bd-raw'],[after,'bd-treated']]){
          if(x==null)continue;
          const point=el('i','',cls);point.style.left=position(x);scale.append(point);
        }
        if(plan)slider(scale,k,name,left,right,after);
        goal.append(scale);
      }
      const direction=lo==null?'':after<lo-1e-6?' ↓':after>hi+1e-6?' ↑':'';
      row.append(label,el('td',raw==null?'–':fmt(raw)),goal,
        el('td',after==null?'–':fmt(after)+direction));
    }
    wrap.append(grid);
    const heading=el('div','','bd-target-heading');
    heading.append(el('h3',waterTargetName(style,custom.name)));
    panel.replaceChildren(heading,wrap);
    wrap.scrollLeft=scroll;
    if(p){
      const a=B.analyse(p),more=fold(panel,'Rohwasseranalyse|Source water analysis');
      const balance=a.balance==null?'–':fmt(a.balance)+' %';
      if(plan){
        const {so4,cl}=plan.after;
        const {ratio,sulfateShare}=B.analyse(plan.after);
        const taste=el('section','','bd-taste');
        const head=el('div','','bd-row');
        head.append(el('h3',sulfateShare==null?t('Aufbereitetes Wasser|Treated water'):t('Geschmackliche Tendenz|Flavour tendency')),
          el('span','SO₄ / Cl · '+(ratio==null?'–':fmt(ratio))));
        taste.append(head);
        if(sulfateShare!=null){
          const track=el('div','','bd-scale'),point=el('i','','bd-treated');
          point.style.left=100*sulfateShare+'%';
          track.setAttribute('aria-hidden','true');
          track.append(point);
          slider(track,'taste',t('Sulfatanteil|Sulfate share'),0,1,sulfateShare);
          const ends=el('div','','bd-ends');
          ends.append(el('span',t('Vollmundiger|Fuller')),el('small','1:1'),el('span',t('Trockener|Drier')));
          taste.append(ends,track);
        }
        const ions=el('div','','bd-row');
        ions.append(el('span',t('Chlorid|Chloride')+' '+fmt(cl)+' mg/l'),el('span',t('Sulfat|Sulfate')+' '+fmt(so4)+' mg/l'));
        taste.append(ions);
        const {na,mg}=plan.after;
        const effects=B.flavourEffects(plan.after);
        const effect=(label,text)=>{
          const row=el('div','','bd-row bd-effect');
          row.append(el('span',label),el('small',t(text)));
          taste.append(row);
        };
        const sodium='Na⁺ '+fmt(na)+' · Cl⁻ '+fmt(cl)+' mg/l';
        if(effects.salty)effect(sodium,'Salziger Eindruck möglich · ab 300 mg/l Chlorid mit Natrium und Kalium|May taste salty · from 300 mg/L chloride with sodium and potassium');
        else if(effects.chlorideBody||effects.sodiumBody)
          effect(sodium,effects.chlorideBody?'Mehr Fülle möglich · 50–100 mg/l Chlorid|May add body · 50–100 mg/L chloride':
            'Mehr Fülle möglich · bis 100 mg/l Natrium|May add body · up to 100 mg/L sodium');
        if(effects.bitterness||effects.highSulfate)
          effect('SO₄²⁻ '+fmt(so4)+' mg/l',effects.highSulfate?'Über dem allgemeinen Bereich · bis 250 mg/l|Above general range · up to 250 mg/L':
            'Trockenere, kräftigere Hopfenbittere · 200–250 mg/l|Drier, more pronounced hop bitterness · 200–250 mg/L');
        if(effects.highMagnesium)
          effect('Mg²⁺ '+fmt(mg)+' mg/l','Säuerlich bis adstringierend möglich · allgemein 0–20 mg/l|May taste tart or astringent · generally 0–20 mg/L');
        wrap.after(taste);
        const reset=button('Zurücksetzen|Reset',controls.reset,'reset');
        reset.disabled=!wish;
        heading.append(reset,el('small',wish?controls.label:''));
      }
      more.open=!!expanded;
      more.append(el('div',t('Kationen|Cations')+' '+fmt(a.cations)+' · '+t('Anionen|Anions')+' '+fmt(a.anions)+' mEq/l'));
      more.append(el('div',t('Gesamthärte|Hardness')+' '+fmt(a.hardness)+' °dH · CaCO₃ '+fmt(a.alkalinity)+' mg/l'),
        el('div',t('Ionenbilanz (6 Ionen)|Charge balance (6 ions)')+' '+balance,Math.abs(a.balance)>10?'bd-outside':''));
    }
    if(p?.adjustment)panel.append(el('small',t('RA-Zusatz|RA adjustment')+' '+fmt(p.adjustment)+' °dH'));
  }

  const hydrateName='Calciumchlorid-Dihydrat|Calcium chloride dihydrate';
  const liquidName='Calciumchlorid flüssig|Liquid calcium chloride';
  const saltNames={
    gypsum:'CaSO₄ · 2 H₂O',chloride:'CaCl₂',salt:'NaCl',soda:'NaHCO₃',
    mgcl:'MgCl₂ · 6 H₂O',epsom:'MgSO₄ · 7 H₂O',chalk:'CaCO₃ (CO₂-gelöst)|CaCO₃ (CO₂-dissolved)'
  };
  function waterTargetName(key,name){
    if(!key.startsWith('bw:'))return name;
    if(name==='PseudoBohPils')return t('Pils böhmischer Art|Pseudo Bohemian Pilsner');
    if(lang!=='de')return name;
    const special={'Pale Ale Profile':'Pale Ale','Mild Ale Profile':'Mild Ale','American Lager':'Amerikanisches Lager'};
    if(Object.hasOwn(special,name))return special[name];
    const [color,flavour]=name.split(' ');
    const tone={Yellow:'Hell',Amber:'Bernstein',Brown:'Braun',Black:'Schwarz'}[color];
    const character={Full:'malzbetont',Balanced:'ausgewogen',Dry:'trocken'}[flavour];
    return tone&&character?tone+' – '+character:name;
  }
  function water(root){
    const profiles=local.map(p=>({...p,source:sourceName(p)}));
    const edit=button('Wasserprofile bearbeiten|Edit water profiles',()=>{
      selectWorkspaceView('settings');$('brewWaterSettings').scrollIntoView({block:'center'});
    },'edit');
    root.classList.add('bd-water');
    const targets=el('section','','bd-targets');
    targets.setAttribute('aria-live','polite');
    const catalog=workspace.value.targets||[];
    const basis=calculationBasis();
    if(!basis.name&&profiles.length){
      if(basis.liquor===undefined)basis.liquor=liquor.value;
      if(basis.sparge===undefined)basis.sparge=10;
    }
    const recipeStyle=basis.name?basis.sourceStyle||basis.style||'':'';
    const recipeWater=B.recipeWater(active());
    const groups=[
      ['Rezept|Recipe',recipeWater?['recipe']:[]],
      ['Bierstile|Beer styles',[...Object.keys(B.targets),B.haze]],
      ['Wasserzielprofile|Target water profiles',Object.keys(B.waterPoints).map(B.pointKey)],
      ['Eigene Zielbereiche|Custom ranges',catalog.map(p=>B.customKey(p.name))]
    ].filter(([,keys])=>keys.length);
    const styleField={k:'style',label:'Wasserzielprofil|Target water profile',keys:[''],options:[t('Ziel wählen|Select target')]};
    const names=profiles.map(p=>p.source+' · '+p.name);
    const keys=profiles.map(p=>p.id);
    const applied=acidLog().plan;
    const saved=applied&&applied.liquor===basis.liquor&&applied.sparge===basis.sparge?applied:null;
    if(saved?.doses){
      const restored={...saved.inputs,profile:saved.profile,liquor:saved.liquor,sparge:saved.sparge,
        target:saved.target,timing:saved.timing,product:saved.product,concentration:saved.concentration,
        second:saved.second||'',style:saved.waterTarget??saved.inputs?.style};
      if(!saved.inputs){
        const rinse=Object.keys(acidNames).find(k=>saved.spargeDoses?.[k]>0);
        restored.acidify=!!rinse;
        if(rinse){
          restored.spargeAcid=rinse;
          restored.spargePct=saved.additions.find(a=>a.acid===rinse)?.percent;
        }
        for(const a of saved.additions)restored[a.acid+'Pct']=a.percent;
        if(saved.second)restored.share=saved.ro*100;
      }
      states.set('water',restored);
    }
    const selected=states.get('water')?.profile;
    if(selected&&!keys.includes(selected)){
      const state=states.get('water');
      delete state.profile;
    }
    const defaultIndex=Math.max(0,profiles.findIndex(p=>B.ions.some(k=>p[k]>0)));
    const prior=states.get('water');
    const chosen=prior?.style??B.waterChoice(basis,workspace.value.waterLinks,catalog);
    states.set('water',{...defaults('water'),...workspace.value.waterDefaults,...prior,
      style:chosen,liquor:basis.liquor??'',sparge:basis.sparge??''});
    const controls={wish:null,reset:()=>{controls.wish=null;f.box.requestSubmit();}};
    const f=form(root,[{k:'profile',label:'Rohwasser|Source water',options:names,keys,value:keys[defaultIndex]},
      styleField,liquor,field('sparge','Nachguss · l|Sparge · L',10),grain,
      field('knockout','Geplante Ausschlagmenge · l|Planned knockout volume · L',null,0.01)],calculate,(v,out)=>{
        if(!(basis.liquor>0&&basis.sparge!=null&&basis.sparge>=0))return;
        v.liquor=basis.liquor;
        v.sparge=basis.sparge;
        if(!profiles.length)return;
        const p=profiles[keys.indexOf(v.profile)];
        const percent=Object.fromEntries(Object.keys(acidNames).map(k=>[k,v[k+'Pct']]));
        const enabled={...Object.fromEntries(Object.entries(boxes).map(([k,n])=>[k,n.checked])),...acidFlags()};
        const second=profiles[keys.indexOf(v.second)];
        const sud=basis;
        const plan=B.water(p,v.style,enabled,percent,{recipeWater,preference:controls.wish,second,share:v.share,ranges:own()?.ranges,
          grist:sud.grist,grain:sud.grain,liquor:v.liquor,sparge:v.sparge,timing:v.timing,
          kettleSalts:B.minerals.filter(k=>!kettleBoxes[k].disabled&&kettleBoxes[k].checked),
          target:v.target,spargeAcid:v.spargeAcid,spargePct:v.spargePct,inlet:v.inlet,endpoint:v.endpoint,limit:v.limit});
        check(plan,'Wasseranalyse oder Eingaben prüfen|Check water analysis and inputs');
        const acid=v.spargeAcid||'none';
        const sparge=B.spargePlan(plan,acid,v.spargePct,v.inlet,v.endpoint??5.6,v.limit??25);
        check(sparge);
        renderTreatment(v,out,p,second,plan,sparge,percent,false);
      });
    function renderTreatment(v,out,p,second,plan,sparge,percent,restored){
        const sud=basis;
        const acid=v.spargeAcid||'none';
        const additives=[],added=[];
        for(const [name,share] of [[p.name,1-plan.ro],[second?.name||t('Osmosewasser|RO water'),plan.ro]]){
          if(share)additives.push([name+' · l',share*v.liquor,share*v.sparge,0]);
        }
        for(const key of new Set([...Object.keys(plan.doses),...Object.keys(sparge.doses)])){
          let amounts=B.splitDose(plan,key,v.liquor,v.sparge);
          amounts[1]=(sparge.doses[key]||0)*v.sparge;
          amounts[3]=plan.mashDose?.acid===key?plan.mashDose.ml:0;
          if(!amounts.some(x=>x>0))continue;
          let label;
          if(key==='chloride'){
            amounts=amounts.map(x=>B.calciumDose(x,v.product,v.concentration));
            label=product.selectedOptions[0].textContent+(v.product==='solution'?' '+fmt(v.concentration)+' % · ml':' · g');
          }else if(acidNames[key]){
            if(amounts[1]&&(!(amounts[0]||amounts[3])||v.spargePct!==percent[key])){
              const a={acid:key,percent:v.spargePct,dose:amounts[1]};
              added.push(a);additives.push([acidLabel(a)+' · ml',0,a.dose,0]);
              if(!amounts[0]&&!amounts[3])continue;
              amounts[1]=0;
            }
            const a={acid:key,percent:percent[key],dose:amounts[0]+amounts[1]+amounts[3]};
            added.push(a);label=acidLabel(a)+' · ml';
          }else label=t(saltNames[key])+' · g';
          additives.push([label,...amounts]);
        }
        const amount=x=>!x?'–':x<0.01?'< '+fmt(0.01):fmt(x);
        out.append(el('h3',t('Zugaben|Additions')));
        const split=v.sparge>0,kettle=additives.some(row=>row[3]>0);
        const cols=[0,1,...plan.mashDose?[4]:[],...split?[2]:[],...kettle?[3]:[]];
        const heads=['Mittel|Treatment','Hauptguss|Mash water','Nachguss|Sparge','Pfanne|Kettle','Maische (Plan)|Mash (plan)'];
        const additions=table(out,cols.map(i=>t(heads[i])),additives.map(row=>cols.map(i=>i?amount(row[i]):row[i])));
        const raw=showRawPH(p,v.liquor);
        const after=plan.after?.ph;
        if(raw!=null&&Number.isFinite(after)){
          const outside=Math.abs(after-plan.target)>0.100001;
          const cell=additions.createTFoot().insertRow().insertCell();
          cell.colSpan=cols.length;
          cell.append(t('Maische-pH nach Aufbereitung ≈ |Mash pH after treatment ≈ '),
            el('strong',fmtPH(after),outside?'bd-outside':''));
          if(outside)out.append(el('div',t('pH-Prognose außerhalb des Zielbereichs|Predicted pH outside target range'),'bd-outside'));
        }
        if(split&&acid!=='none'&&!sparge.doses[acid])out.append(el('div',t('Nachguss · Keine Säure nötig|Sparge · No acid required')));
        if(split&&acid!=='none'&&expert.checked&&sparge.after){
          residual.textContent=t('Nachguss · Alkalinität nach Zugabe ≈ |Sparge · Alkalinity after treatment ≈ ')+fmt(B.analyse(sparge.after).alkalinity)+' mg/l CaCO₃';
          residual.hidden=false;
        }
        const impact=el('section','','bd-balance');
        out.append(impact);
        function showImpact(applied){
          impact.replaceChildren();
          const log=acidLog();
          const corrections=(log.readings||[]).filter(r=>r.dose>0);
          const litres=sud.knockout;
          const entries=B.acidPreview(sud.grist,log,litres,{proposal:applied?null:snapshot});
          impact.setAttribute('aria-live','polite');
          impact.hidden=!acidCharts(impact,entries,litres);
          if(impact.hidden)return;
          if(corrections.length)impact.append(el('small',t('Erfasste pH-Gaben|Recorded pH additions')+' · '+corrections.length));
          if(corrections.length)table(impact,[t('Prozess|Stage'),t('Säure|Acid'),'ml'],corrections.map(r=>[t(phases[r.phase]),acidLabel(r),fmt(r.dose)]));
        }
        const snapshot=restored?saved:{additions:added,profile:p.id,style:basis.sourceStyle||basis.style||'',waterTarget:v.style,target:plan.target,liquor:v.liquor,sparge:v.sparge,
          inputs:{...acidFlags(),...Object.fromEntries(preferences.map(n=>[n.name,n.type==='checkbox'?n.checked:n.value])),...v},
          after:plan.after,spargeAfter:sparge.after,raw:p,secondWater:second,
          doses:plan.doses,mashDose:plan.mashDose,spargeDoses:sparge.doses,timing:plan.timing,kettleSalts:plan.kettleSalts,
          ro:plan.ro,second:second?.id,product:v.product,concentration:v.concentration};
        const actions=el('div','','actions');
        const matches=()=>JSON.stringify(snapshot)===JSON.stringify(acidLog().plan);
        task(actions,'Aufbereitung übernehmen|Apply treatment',async()=>{
          if(matches())return;
          if(acidLog().plan&&!confirm(t('Übernommene Aufbereitung ersetzen?|Replace applied treatment?')))return;
          await saveAcid({...acidLog(),plan:snapshot});
          updateWaterAction();
          states.delete('ph');
          reflect();
        },'apply',true);
        const reflect=()=>{
          const applied=matches();
          actions.hidden=applied;
          showImpact(applied);
        };
        reflect();
        out.append(actions);
        if(displayTarget())renderTargets(targets,v.style,p,plan.after?plan:null,displayTarget(),controls);
    }
    const select=f.fields.style;
    for(const [label,items] of groups){
      const group=el('optgroup');
      group.label=t(label);
      for(const key of items){
        const profile=B.waterProfile(key,catalog,recipeWater);
        group.append(new Option(waterTargetName(key,profile.name),key));
      }
      if(select.querySelector('optgroup'))select.append(el('hr'));
      select.append(group);
    }
    select.value=chosen;
    if(select.selectedIndex<0)states.get('water').style=select.value='';
    const refresh=()=>{
      controls.wish=null;
      residual.hidden=true;
      const p=profiles[keys.indexOf(f.fields.profile.value)];
      showRawPH(p,basis.liquor);
      if(f.fields.style.value)renderTargets(targets,f.fields.style.value,p,null,displayTarget());
      else targets.replaceChildren();
    };
    // Reset is an explicit button action, never an implicit form submission.
    const waterAction=f.actions.querySelector('[type=submit]');
    let cannotCalculate=false;
    function updateWaterAction(){
      const reset=!!acidLog().plan;
      waterAction.type=reset?'button':'submit';
      decorate(waterAction,reset?'reset':'calculate',t(reset?'Auf Rohwasser zurücksetzen|Reset to source water':calculate),true);
      waterAction.hidden=!reset&&!profiles.length;
      waterAction.disabled=!reset&&cannotCalculate;
    }
    waterAction.addEventListener('click',async event=>{
      if(waterAction.type!=='button')return;
      event.preventDefault();
      event.stopPropagation();
      resetError.textContent='';
      const log={...acidLog()};
      delete log.plan;
      f.box.inert=report.inert=true;
      try{
        await saveAcid(log);
        values.rawOnly=true;
        f.result.replaceChildren();
        refresh();
        updateWaterAction();
      }catch(err){
        resetError.textContent=err.message;
      }finally{f.box.inert=report.inert=false;}
    });
    // Only the Calculate button (including Enter) submits with a submitter.
    // Slider updates use requestSubmit() without a button.
    f.box.addEventListener('submit',e=>{
      if(e.submitter)controls.wish=null;
      delete values.rawOnly;
    },true);
    bindWaterSliders(targets,controls,()=>f.box.requestSubmit());
    f.box.addEventListener('input',refresh);
    f.actions.addEventListener('click',e=>{const btn=e.target.closest('button');if(btn?.type==='button'&&btn!==manage){sync();refresh();}});
    f.result.className='bd-result bd-treatment';
    const report=el('div','','bd-report');
    report.append(f.result,targets);
    f.box.after(report);
    const settings=fold(f.box,'Aufbereitung konfigurieren|Configure water treatment');
    settings.className='bd-water-settings';
    const gear=el('span','⚙');gear.setAttribute('aria-hidden','true');
    settings.firstChild.prepend(gear);
    settings.addEventListener('invalid',()=>{settings.open=true;},true);
    const group=title=>{
      const section=el('section');
      section.append(el('h3',t(title)));
      return section;
    };
    const details=group('Verfügbare Mittel|Available treatments'),boxes={};
    const values=states.get('water');
    const styleFields=document.createDocumentFragment();
    const beer=beerStyle(styleFields,'sourceStyle',basis.sourceStyle??basis.style??'',!!basis.name);
    bindBasis(beer,basis,'sourceStyle',true);
    for(const label of styleFields.children)label.classList.add('bd-wide');
    f.grid.prepend(styleFields);
    if(!basis.name){
      beer.addEventListener('change',()=>{
        values.target=target.value=B.phTarget('mash',B.styleKey(beer.value)||beer.value);
        const suggested=B.waterChoice(basis,workspace.value.waterLinks,catalog);
        if(suggested&&!select.value){
          select.value=suggested;
          select.dispatchEvent(new Event('input',{bubbles:true}));
          select.dispatchEvent(new Event('change'));
        }
      });
    }
    for(const k of ['liquor','sparge','grain','knockout'])bindBasis(f.fields[k],basis,k,k==='grain'||k==='knockout');
    if(!profiles.length){
      for(const field of [...Object.values(f.fields),beer])field.parentElement.hidden=field.disabled=true;
      settings.hidden=true;
    }else if(basis.name){
      const absent=[];
      if(!(basis.liquor>0))absent.push(t('Hauptguss|Mash water'));
      if(basis.sparge==null||!(basis.sparge>=0))absent.push(t('Nachguss|Sparge'));
      if(absent.length){
        cannotCalculate=true;
        f.grid.append(el('div',t('In „Mein Sud“ ergänzen|Complete in “My batch”')+' · '+absent.join(', '),'bd-wide bd-missing'));
      }
      if(!(basis.knockout>0))f.grid.append(el('div',t('Für die Säurebilanz in mg/l fehlt in „Mein Sud“ die geplante Ausschlagmenge.|The acid balance in mg/L requires the planned knockout volume in “My batch”.'),'bd-wide bd-missing'));
    }
    const toggle=(parent,k,name)=>{
      const l=el('label',t(name),'checkline'),n=el('input');
      n.type='checkbox';n.name=k;n.checked=values[k]??(k==='chloride');
      n.oninput=e=>{
        e.stopPropagation();values[k]=n.checked;syncProduct();sync();f.result.replaceChildren();refresh();
      };
      boxes[k]=n;l.prepend(n);parent.append(l);
    };
    toggle(details,'ro','Osmosewasser|RO water');
    const minerals=el('div','','bd-grid bd-minerals');
    details.append(el('strong',t('Brausalze|Brewing salts')),minerals);
    for(const [k,name] of Object.entries(saltNames))toggle(minerals,k,name);
    const productBox=el('div','','bd-grid bd-product');
    const product=input(productBox,{k:'product',label:'Calciumchlorid (CaCl₂)|Calcium chloride (CaCl₂)',
      options:[hydrateName,'CaCl₂ wasserfrei|Anhydrous CaCl₂',liquidName].map(t),keys:['hydrate','anhydrous','solution']},values.product||'hydrate');
    const concentration=input(productBox,strengthField('chloride','concentration'),values.concentration??33);
    Object.assign(f.fields,{product,concentration});
    details.append(productBox);
    const acids=group('Säuren|Acids'),mashGrid=el('div','','bd-grid');
    acids.append(mashGrid);
    const acidKeys=Object.keys(acidNames);
    // Older preferences allowed several candidates. Prefer the one actually used.
    const used=saved?.mashDose?.acid||acidKeys.find(k=>saved?.doses?.[k]>0);
    const selectedAcid=used||acidKeys.find(k=>values[k]===true)||
      (values.lactic===false?'none':'lactic');
    const mashAcid=input(mashGrid,pick('mashAcid','Säure Hauptguss|Mash water acid',
      {none:'Keine|None',...acidNames}),selectedAcid);
    const acidFlags=()=>Object.fromEntries(acidKeys.map(k=>[k,mashAcid.value===k]));
    for(const k of acidKeys){
      const spec=strengthField(k,k+'Pct');
      const n=input(mashGrid,spec,values[spec.k]??spec.value);
      n.oninput=()=>{if(n.validity.valid)concentrations.set(k,n.valueAsNumber);};
      f.fields[spec.k]=n;
    }
    function syncMashAcid(){
      Object.assign(values,acidFlags());
      for(const k of acidKeys){
        const n=f.fields[k+'Pct'];
        n.parentElement.hidden=n.disabled=mashAcid.value!==k;
      }
    }
    mashAcid.oninput=syncMashAcid;
    syncMashAcid();
    const syncProduct=()=>{
      productBox.hidden=product.disabled=!boxes.chloride.checked;
      concentration.parentElement.hidden=concentration.disabled=product.disabled||product.value!=='solution';
    };
    product.onchange=syncProduct;
    syncProduct();
    const blend=group('Verschnitt|Blend'),blendGrid=el('div','','bd-grid');
    blend.append(blendGrid);
    const add=(parent,spec)=>{
      const n=input(parent,spec,values[spec.k]??spec.value);
      f.fields[spec.k]=n;return n;
    };
    const target=add(f.grid,field('target','Maische · Ziel pH|Mash · Target pH',B.phTarget('mash',beer.value||f.fields.style.value),5.1,5.6));
    const targetLabel=el('span',target.parentElement.firstChild.textContent);
    target.parentElement.firstChild.replaceWith(targetLabel);
    const untreated=el('small');
    targetLabel.append(untreated);
    const fmtPH=x=>x.toLocaleString(lang,{minimumFractionDigits:2,maximumFractionDigits:2});
    function showRawPH(profile,litres){
      const raw=profile?B.mashPH(basis.grist,basis.grain,litres,B.ra(profile)):null;
      untreated.textContent=raw==null?'':' ('+t('unbehandelt|untreated')+' ≈ '+fmtPH(raw)+')';
      return raw;
    }
    if(!profiles.length)target.parentElement.hidden=true;
    const extra=el('section','','bd-menu');
    add(extra,pick('timing','Mineralsalzzugabe|Mineral salt timing',{split:'Haupt- und Nachguss|Mash and sparge',mash:'Nur Hauptguss|Mash only'}));
    if(!recipeStyle)f.fields.style.addEventListener('change',()=>{
      if(beer.value)return;
      values.target=target.value=B.phTarget('mash',f.fields.style.value);
    });
    const second=add(blendGrid,{k:'second',label:'Zweites Wasser|Second water',keys:['',...keys],options:['–',...names]});
    second.required=false;
    const share=add(blendGrid,field('share','Anteil · %|Share · %',25,0.01,100));
    const checkbox=(parent,key,label)=>{
      const line=el('label',t(label),'checkline'),box=el('input');
      box.type='checkbox';box.name=key;box.checked=!!values[key];
      box.oninput=e=>{
        e.stopPropagation();values[key]=box.checked;
        sync();f.result.replaceChildren();refresh();
      };
      line.prepend(box);parent.append(line);return box;
    };
    const sp=el('section','','bd-sparge'),sg=el('div','','bd-grid');
    const acidify=checkbox(sp,'acidify','Nachguss ansäuern|Acidify sparge water');
    sp.append(sg);acids.append(sp);
    const acid=add(sg,pick('spargeAcid','Säure Nachguss|Sparge acid',acidNames));
    if(!acid.value)values.spargeAcid=acid.value='lactic';
    const strength=add(sg,strengthField(acid.value,'spargePct'));
    acid.oninput=()=>{
      const spec=strengthField(acid.value,'spargePct');
      strength.max=spec.max;
      values.spargePct=strength.value=spec.value;
    };
    const advanced=el('section'),saltGrid=el('div','','bd-grid bd-minerals');
    const expert=checkbox(advanced,'expert','Experteneinstellungen|Expert settings');
    const kettleTitle=el('strong',t('Erst beim Würzekochen|Add at boil only'));
    const kettleBoxes=Object.fromEntries(B.minerals.map(k=>[k,checkbox(saltGrid,'kettle_'+k,saltNames[k])]));
    const targetsGrid=el('div','','bd-grid');
    const residual=el('small','','bd-wide');
    advanced.append(kettleTitle,saltGrid,targetsGrid);
    const mode=add(targetsGrid,pick('mode','Nachguss · Ziel|Sparge target',{alk:'Alkalinität|Alkalinity',ph:'pH'}));
    const limit=add(targetsGrid,field('limit','Ziel · mg/l als CaCO₃|Target · mg/L as CaCO₃',25,0,500));
    const inlet=add(targetsGrid,field('inlet','Wasser · Messwert pH|Water · Measured pH','',4,10));
    const endpoint=add(targetsGrid,field('endpoint','Nachguss · Ziel pH|Sparge target pH',5.6,5,6.5));
    targetsGrid.append(residual);
    const hide=(n,flag)=>{n.parentElement.hidden=n.disabled=flag;};
    const sync=()=>{
      for(const o of second.options)o.disabled=o.value===f.fields.profile.value;
      if(second.selectedOptions[0]?.disabled||!second.value)values.second=second.value='';
      hide(share,!second.value);
      boxes.ro.disabled=!!second.value;
      if(second.value)values.ro=boxes.ro.checked=false;
      sp.hidden=acidify.disabled=!profiles.length||!(f.fields.sparge.valueAsNumber>0);
      sg.hidden=acid.disabled=strength.disabled=acidify.disabled||!acidify.checked;
      for(const k of B.minerals)hide(kettleBoxes[k],!expert.checked||!boxes[k].checked);
      kettleTitle.hidden=saltGrid.hidden=B.minerals.every(k=>kettleBoxes[k].disabled);
      targetsGrid.hidden=!expert.checked||acid.disabled;
      hide(mode,targetsGrid.hidden);
      hide(limit,mode.disabled||mode.value!=='alk');
      for(const n of [inlet,endpoint])hide(n,mode.disabled||mode.value!=='ph');
    };
    f.box.addEventListener('input',sync);
    const own=()=>catalog.find(p=>B.customKey(p.name)===f.fields.style.value);
    const displayTarget=()=>own()||B.waterProfile(f.fields.style.value,[],recipeWater);
    const linksFor=(key,oldKey)=>{
      const links=[];
      for(const row of workspace.value.waterLinks||[]){
        if(row.style===recipeStyle)continue;
        if(row.key!==oldKey)links.push(row);
        else if(key)links.push({...row,key});
      }
      if(recipeStyle&&key&&key!=='recipe')links.push({style:recipeStyle,key});
      return links;
    };
    f.fields.style.addEventListener('change',async()=>{
      if(!recipeStyle)return;
      try{
        await savePart({waterLinks:linksFor(f.fields.style.value)});
        warning.hidden=true;
      }catch(err){
        warning.textContent=err.message;warning.hidden=false;
      }
    });
    const openEditor=()=>{
      const old=own(),source=displayTarget();
      const data=old||{name:'',ranges:Array.from({length:12},(_,i)=>source?.ranges[i]??'')};
      const dialog=el('dialog','','profile-dialog bd-target-editor');
      dialog.setAttribute('aria-label',t('Eigene Zielbereiche|Custom ranges'));
      const editor=el('form'),grid=el('div','','bd-range-grid'),actions=el('div','','actions');
      const close=()=>dialog.close();
      dialog.onclose=()=>dialog.remove();
      editor.append(el('h2',t('Eigene Zielbereiche|Custom ranges')));
      const name=input(editor,txt('targetName','Name'),data.name);
      grid.append(el('strong',t('Wasserwert|Parameter')),el('strong','Min.'),el('strong','Max.'));
      const ranges=data.ranges.map((x,i)=>{
        const k=B.metrics[Math.floor(i/2)];
        const label=k==='ra'?'RA · °dH':t(ionNames[k])+' · mg/l';
        if(i%2===0)grid.append(el('span',label));
        const n=input(grid,field('range'+i,'',x,k==='ra'?-100:0),x);
        n.setAttribute('aria-label',label+(i%2?' max':' min'));
        n.oninput=()=>ranges[i|1].setCustomValidity('');
        return n;
      });
      const save=async remove=>{
        if(!remove){
          name.setCustomValidity(!name.value.trim()||name.value.trim()==='style'||catalog.some(p=>p!==old&&p.name===name.value.trim())?
            t('Eindeutigen Namen eingeben|Enter a unique name'):'');
          name.oninput=()=>name.setCustomValidity('');
          for(let i=1;i<ranges.length;i+=2)ranges[i].setCustomValidity(ranges[i].valueAsNumber<ranges[i-1].valueAsNumber?
            t('Maximum kleiner als Minimum|Maximum below minimum'):'');
          if(!editor.reportValidity())return;
        }
        const next=catalog.filter(p=>p!==old);
        if(!remove)next.push({name:name.value.trim(),ranges:ranges.map(n=>n.valueAsNumber)});
        const controls=Array.from(editor.elements);
        controls.forEach(n=>n.disabled=true);
        dialog.oncancel=e=>e.preventDefault();
        try{
          const key=remove?'':B.customKey(name.value.trim());
          const waterLinks=linksFor(key,old?B.customKey(old.name):undefined);
          await savePart({targets:next,waterLinks});
          values.style=key||B.waterChoice(active(),waterLinks,next);
          close();
          if(root.isConnected)paint();
        }finally{
          controls.forEach(n=>n.disabled=false);
          dialog.oncancel=null;
        }
      };
      const submit=task(actions,'Speichern|Save',()=>save(false),'save');
      editor.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();submit.click();}};
      editor.onsubmit=e=>{e.preventDefault();submit.click();};
      actions.append(button('Abbrechen|Cancel',close,'cancel'));
      if(old)task(actions,'Löschen|Delete',()=>save(true),'delete');
      editor.append(grid,actions);dialog.append(editor);root.append(dialog);
      dialog.showModal();
    };
    const manage=button('Eigene Zielbereiche|Custom ranges',openEditor,'settings');
    settings.append(acids,extra,details,blend,advanced);
    f.actions.after(settings);
    sync();refresh();
    const preferences=[
      ...Object.values(boxes),...Object.values(kettleBoxes),acidify,acid,strength,expert,
      mode,limit,endpoint,second,share,product,concentration,f.fields.timing,
      ...Object.keys(acidNames).map(k=>f.fields[k+'Pct'])
    ];
    const warning=el('div','','bd-error');
    warning.setAttribute('role','alert');
    warning.hidden=true;
    const resetError=el('div','','bd-error');
    resetError.setAttribute('role','alert');
    f.actions.after(warning,resetError);
    const lastValid={...workspace.value.waterDefaults};
    f.box.addEventListener('change',async e=>{
      if(e.target!==mashAcid&&!preferences.includes(e.target))return;
      if(lastValid.spargeAcid!==acid.value)delete lastValid.spargePct;
      const waterDefaults={...lastValid,...acidFlags()};
      for(const n of preferences){
        if(n.type==='number'){
          const x=n.valueAsNumber;
          if(!Number.isFinite(x)||x<Number(n.min)||x>Number(n.max)||n.validity.stepMismatch)continue;
          waterDefaults[n.name]=x;
        }else waterDefaults[n.name]=n.type==='checkbox'?n.checked:n.value;
      }
      Object.assign(lastValid,waterDefaults);
      try{
        await savePart({waterDefaults});
        warning.hidden=true;
      }catch(err){
        warning.textContent=err.message;
        warning.hidden=false;
      }
    });
    f.actions.append(edit,manage);
    updateWaterAction();

    if(saved?.doses){
      const p=saved.raw||profiles[keys.indexOf(saved.profile)]||{name:saved.profile};
      const other=saved.secondWater||profiles[keys.indexOf(saved.second)];
      const percent=Object.fromEntries(Object.keys(acidNames).map(k=>[k,f.fields[k+'Pct'].valueAsNumber]));
      renderTreatment({...saved,style:select.value,spargeAcid:acid.disabled?'none':acid.value,
        spargePct:strength.valueAsNumber},f.result,p,other,saved,
        {doses:saved.spargeDoses||{},after:saved.spargeAfter},percent,true);
    }else if(!values.rawOnly&&profiles.length&&active().name&&f.box.checkValidity())f.box.requestSubmit();
    const sources=sourceFooter(root,'water');
    sources.append(Object.assign(el('a','Braukaiser · '+t('Malzpufferung|Malt buffering')),{
      href:'https://braukaiser.com/wiki/index.php/Beer_color_to_mash_pH_%28v2.0%29',target:'_blank',rel:'noopener noreferrer'}));
    chemistrySources(sources);
    sources.append(el('span','Bru’n Water 1.25 · 4. Water Adjustment, B84:H99'),
      Object.assign(el('a','WeldWerks · New England IPA'),{
        href:'https://www.beerandbrewing.com/unlock-the-secrets-of-new-england-style-ipas',
        target:'_blank',rel:'noopener noreferrer'}));
    sources.append(Object.assign(el('a','Braukaiser · Lactate Taste Threshold Experiment'),{
      href:'https://www.braukaiser.com/wiki/index.php/Lactate_Taste_Threshold_experiment',target:'_blank',rel:'noopener noreferrer'}));
    sources.append(Object.assign(el('a','CIAAW · '+t('Atommassen|Atomic weights')),{
      href:'https://www.ciaaw.org/abridged-atomic-weights.htm',target:'_blank',rel:'noopener noreferrer'}));
    sources.append(Object.assign(el('a','Braukaiser · CaCO₃'),{
      href:'https://braukaiser.com/wiki/index.php?title=Building_brewing_water_with_dissolved_chalk',
      target:'_blank',rel:'noopener noreferrer'}));
  }
  const calculationUrl=()=>'/help/brautag-'+(lang==='de'?'de':'en')+'.md';
  async function calculationChapter(url,title){
    const response=await fetch(url);
    if(!response.ok)throw Error(String(response.status));
    const chapter=(await response.text()).split(/^## /m).find(s=>s.split('\n')[0].trim()===title);
    if(!chapter)throw Error(title);
    return chapter.slice(chapter.indexOf('\n')+1).trim();
  }
  function calculationHelp(root,title){
    const dialog=el('dialog','','profile-dialog bd-help');
    const close=button('×',()=>dialog.close());
    close.classList.add('icon-button','dialog-close');
    close.setAttribute('aria-label',t('Schließen|Close'));
    const content=el('div','','bd-calculation');
    dialog.setAttribute('aria-label',title);
    dialog.onclose=()=>dialog.remove();
    dialog.append(el('h2',title),close,content);
    root.append(dialog);
    dialog.showModal();
    async function load(){
      content.textContent='…';
      try{
        const body=await calculationChapter(calculationUrl(),title);
        // The introduction is the short help. The first subsection starts the full method.
        const split=body.search(/^### /m);
        if(split<1)throw Error(title);
        content.innerHTML=guideMarkdown(body.slice(0,split));
        const full=el('details');
        full.append(el('summary',t('Berechnung im Detail|Calculation details')));
        const article=el('article');
        article.innerHTML=guideMarkdown(body.slice(split));
        full.append(article);
        content.append(full);
      }catch{
        content.replaceChildren(button('Hilfe erneut laden|Retry help',load,'refresh',true));
      }
    }
    load();
  }
  function calculationLink(root,title){
    const footer=root.querySelector('details.bd-wide');
    if(!footer)return;
    const url=calculationUrl();
    const link=el('a',t('Berechnung|Calculation'));
    link.href=url+'#'+guideSlug(title);
    const article=el('article','','bd-calculation');
    article.hidden=true;
    article.id='brewCalculation';
    link.setAttribute('aria-controls',article.id);
    link.setAttribute('aria-expanded','false');
    footer.querySelector('summary').after(link,article);
    link.onclick=async event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      article.hidden=!article.hidden;
      link.setAttribute('aria-expanded',String(!article.hidden));
      if(article.hidden||article.hasChildNodes())return;
      article.textContent='…';
      try{
        article.innerHTML=guideMarkdown(await calculationChapter(url,title));
      }catch{
        article.replaceChildren();
        article.hidden=true;
        link.setAttribute('aria-expanded','false');
        link.textContent=t('Berechnung erneut laden|Retry calculation');
        return;
      }
      link.textContent=t('Berechnung|Calculation');
    };
  }
  let workspace,editing;
  const active=()=>workspace?.value.batch||{};
  function defaults(key){
    const b=active();
    if(!b.name)return {};
    const data={grain:b.grain,liquor:b.liquor,sparge:b.sparge,style:b.style||undefined,goal:b.og};
    if(['brew-alcohol','brew-refractometer','brew-priming','brew-efficiency'].includes(key))data.og=b.og;
    if(key==='brew-liquor')data.pre=b.pre;
    if(key==='brew-efficiency')data.volume=b.knockout;
    return Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v===null?'':v]));
  }
  // Use the revision returned by the preceding write, including automatic saves.
  let saving=Promise.resolve();
  function savePart(changes,switchBatch){
    const write=saving.then(async()=>{
      workspace=await pdApi('brew-save',{revision:workspace.revision,...(switchBatch==null?
        {value:{...workspace.value,...changes}}:{switchBatch})});
    });
    saving=write.catch(()=>{});
    return write;
  }
  function task(parent,label,fn,action,withText){
    const error=el('span','','bd-error');
    const btn=button(label,async()=>{
      error.textContent='';btn.disabled=true;
      try{await fn(btn);}catch(e){error.textContent=e.message;}finally{btn.disabled=false;}
    },action,withText);
    parent.append(btn,error);
    return btn;
  }
  function editField(panel,obj,f,optional=true){
    const n=input(panel,f,obj[f.k]??f.value??'');
    n.required=!optional;
    n.oninput=()=>{obj[f.k]=n.type==='number'?(n.value===''?null:n.valueAsNumber):n.value;};
    return n;
  }
  const txt=(k,label)=>({k,label,text:true});
  const pick=(k,label,options)=>({k,label,keys:Object.keys(options),options:Object.values(options).map(t)});
  function fold(panel,title){
    const d=el('details');d.append(el('summary',t(title)));panel.append(d);return d;
  }
  function batch(root,page){
    editing??=structuredClone(active());
    const b=editing;
    if(!b.ref&&b.name===undefined)Object.assign(b,B.recipeBatch({}),{knockout:b.knockout??null,localId:PlanDesigner.id()});
    const sources={manual:'Manuell|Manual',inventory:'Inventar|Inventory',draft:'Entwürfe|Drafts',KBH2:'KBH2',
      mmum:'MMuM · JSON',recipes:'Brewfather · Rezepte|Brewfather · Recipes',batches:'Brewfather · Sude|Brewfather · Batches'};
    const bar=el('section','','bd-wide bd-grid'),actions=el('div','','actions');
    const kind=input(bar,pick('source','Quelle|Source',sources),b.ref?.kind||'manual');
    const list=input(bar,{k:'recipe',label:'Rezept|Recipe',options:[]});
    list.required=false;
    const message=el('span','','bd-error');
    message.setAttribute('role','alert');
    const file=el('input');file.type='file';file.accept='.json,application/json';file.hidden=true;
    bar.append(file,actions);root.append(bar);
    file.onchange=async()=>{
      const ticket=++seq,source=file.files[0];file.value='';
      if(!source)return;
      display(false);
      try{
        const raw=JSON.parse((await source.text()).replace(/^\uFEFF/,''));
        if(!current(ticket))return;
        check(raw?.Rezeptquelle!=null&&raw.Maischform!=null&&Array.isArray(raw.Malze),'Keine MMuM-Rezeptdatei|Invalid MMuM recipe file');
        const info=await pdApi('brew-plans',{recipe:raw,planId:b.planId});
        if(!current(ticket))return;
        applyRecipe({kind:'mmum',id:info.origin.id,label:source.name},raw,info.origin);
        paint({rows:[],cursor:'',catalog:editing.planId===b.planId?info:null});
      }catch(e){if(current(ticket))message.textContent=e.message;}
    };
    let seq=0,cursor=page?.cursor||'';
    const isBF=()=>['recipes','batches'].includes(kind.value);
    const isLocal=()=>['inventory','draft'].includes(kind.value);
    function pickPlan(source,asSource){
      if(pd.busy)return;
      const ticket=++seq;
      const valid=()=>current(ticket)&&pdNode('Dialog').open;
      const accept=(draft,path)=>{
        if(!valid())return;
        const id=path?draft.inventory_ref.id:draft.id;
        const label=path||draft.name+' · V'+(draft.version||1);
        if(asSource){
          const raw=draft.source?.original;
          applyRecipe({kind:source,id,label},raw,draft.source?.origin,draft);
          paint();
        }else{
          if(!Array.from(plan.options).some(o=>o.value===id)){
            const prefix=path?t('Inventar|Inventory'):t('Entwurf|Draft');
            plan.add(new Option(prefix+' · '+label,id),choices);
          }
          picked.add(id);
          plan.value=id;
          choosePlan();
        }
        pdNode('Dialog').close();
      };
      pdRun(async()=>{
        if(source==='draft')return pdDrafts(false,{onPick:value=>accept(value),isCurrent:valid});
        const body=pdDialog(t('Inventar|Inventory'));
        await pdInventoryBrowser(body,{initial:'/Rezepte',boundary:'/Rezepte',readOnly:true,
          onOpen:async row=>accept(await pdApi('inventory-load',{path:row.path}),row.path)});
      });
    }
    const current=ticket=>ticket===seq&&root.isConnected&&view==='batch';
    const selected=()=>({kind:kind.value,id:list.value});
    const same=ref=>ref.kind===b.ref?.kind&&ref.id===String(b.ref.id);
    function applyRecipe(ref,raw,origin,draft){
      if(draft&&!['KBH2','Brewfather','MMuM'].includes(draft.source?.type))raw=undefined;
      const fresh=B.recipeBatch(raw||{});
      if(draft)fresh.name=draft.name;
      const previous=same(ref)&&(!origin?.id||!b.origin?.id||b.origin.id===origin.id)?b:null;
      const keep=previous?.planId!=null?{planId:previous.planId,convert:previous.convert}:{};
      editing={...structuredClone(previous?B.refreshBatch(previous,fresh):fresh),ref,original:fresh,
        recipe:raw,origin,...(b.localId?{localId:b.localId}:{}),...keep};
      if(draft){editing.planId=ref.id;delete editing.convert;}
    }
    function display(ready){
      form.hidden=save.hidden=!ready;
      decorate(save,'apply',t('Sud übernehmen|Use batch'),true);
      message.textContent='';
      update.hidden=isLocal()||!list.value||(!isBF()&&!same(selected()));
      preview.hidden=isLocal()||isBF()||!list.value;
    }
    function renderList(id){
      const batches=kind.value==='batches';
      list.parentElement.firstChild.textContent=t(isLocal()?'Maischeplan|Mash plan':batches?'Sud|Batch':'Rezept|Recipe');
      list.replaceChildren(new Option('–',''));
      for(const row of page.rows)list.add(new Option(row.label,row.id));
      list.value=id||'';
      list.parentElement.hidden=!page.rows.length||kind.value==='mmum';
      list.disabled=isLocal()||list.parentElement.hidden;
      file.hidden=kind.value!=='mmum';
      load.textContent=t(cursor?'Weitere laden|Load more':batches?'Sude laden|Load batches':'Rezepte laden|Load recipes');
      if(isLocal())load.textContent=t(kind.value==='draft'?'Entwurf laden|Load draft':'Aus Inventar laden|Load from inventory');
      decorate(load,'openFolder',load.textContent,true);
      load.hidden=['manual','mmum'].includes(kind.value);
    }
    async function read(){
      const ref=selected(),ticket=++seq;
      display(false);
      if(!ref.id){preview.disabled=load.disabled=update.disabled=false;return;}
      preview.disabled=update.disabled=load.disabled=true;
      try{
        const {raw,origin}=await pdApi('brew-source',{...ref,withOrigin:true});
        if(!current(ticket))return;
        if(isBF())check(B.matchesBrewfather(ref,raw),
          'Brewfather hat eine andere ID geliefert.|Brewfather returned a different ID.');
        ref.label=page.rows.find(r=>r.id===ref.id)?.label||ref.id;
        applyRecipe(ref,raw,origin);
        paint(page);
      }catch(err){
        if(current(ticket))message.textContent=err.message;
      }finally{
        if(current(ticket))preview.disabled=update.disabled=load.disabled=false;
      }
    }
    const load=button('Rezepte laden|Load recipes',async()=>{
      if(isLocal())return pickPlan(kind.value,true);
      const k=kind.value,ticket=++seq;
      load.disabled=update.disabled=preview.disabled=list.disabled=true;
      message.textContent='';
      try{
        const rows=await (k==='KBH2'?pdApi('kbh-list'):pdApi('bf-list',{kind:k,cursor}));
        if(!current(ticket))return;
        const options=new Map((cursor?page.rows:[]).map(r=>[r.id,r]));
        for(const row of rows){
          const id=String(row._id??row.id??'');
          if(!id)continue;
          const name=k==='batches'?row.recipe?.name||row['recipe.name']||row.name:row.name;
          const stamp=k==='batches'?pdBrewfatherTime(row.brewDate):null;
          const date=stamp>0?new Date(stamp).toLocaleDateString(lang):'';
          const label=[row.batchNo??row.number,name||id,date,row.version?'v'+row.version:'']
            .filter(x=>x!=null&&x!=='').join(' · ');
          options.set(id,{id,label});
        }
        check(options.size,'Keine Einträge|No entries');
        const next=isBF()&&rows.length===50?rows.at(-1)._id:'';
        cursor=next&&next!==cursor?next:'';
        const id=list.value;
        if(next&&same(selected())&&!options.has(id))options.set(id,{id,label:b.ref.label||b.name});
        page={rows:[...options.values()],cursor};
        renderList(options.has(id)?id:'');
        display(same(selected()));
      }catch(err){
        if(current(ticket))message.textContent=err.message;
      }finally{
        if(current(ticket))load.disabled=update.disabled=preview.disabled=list.disabled=false;
      }
    });
    const preview=button('Vorschau|Preview',read,'info');
    const update=button('Aktualisieren|Refresh',read,'refresh');
    actions.append(load,preview,update,message);
    list.onchange=()=>{
      if(isBF())return read();
      seq++;preview.disabled=load.disabled=update.disabled=false;
      display(same(selected()));
    };
    kind.onchange=()=>{
      seq++;cursor='';page={rows:[],cursor};
      load.disabled=update.disabled=preview.disabled=list.disabled=false;
      if(kind.value==='manual'&&b.ref){editing={};paint();return;}
      renderList('');
      display(kind.value==='manual');
    };
    const form=el('form','','bd-wide bd-batch'),grid=el('div','','bd-grid'),side=el('section','','bd-stack');
    root.append(form);form.append(grid,side);
    editField(grid,b,txt('name','Sudname|Batch name'),false);
    const styleInput=beerStyle(grid,'style',b.sourceStyle||b.style||'');
    styleInput.oninput=()=>{b.sourceStyle=styleInput.value.trim();b.style=B.styleKey(b.sourceStyle);};
    for(const f of [liquor,field('sparge','Nachguss · l|Sparge · L'),grain,og,
      field('pre','Pfannevoll · l|Pre-boil · L',null,0.01),field('knockout','Geplante Ausschlagmenge · l|Planned knockout volume · L',null,0.01),
      field('pitch','Anstellmenge · l|Wort to pitch · L',null,0.01),txt('yeast','Hefe|Yeast')])editField(grid,b,{...f,value:null});
    for(const key of ['grist','hops']){
      const malt=key==='grist',rows=b[key]??=[];
      const d=fold(side,(malt?t('Malze|Malts'):t('Hopfengaben|Hop additions'))+' ('+rows.length+')');
      const items=el('div','','bd-stack');
      const sum=el('strong');
      const expert=el('input');
      if(malt){
        const label=el('label',t('Experteneinstellungen|Expert settings'),'checkline');
        expert.type='checkbox';
        expert.oninput=e=>{
          e.stopPropagation();
          if(!expert.checked){
            const invalid=items.querySelector('[name=ph]:invalid');
            if(invalid){expert.checked=true;invalid.reportValidity();return;}
          }
          refresh();
        };
        label.prepend(expert);
        d.append(label);
      }
      const total=()=>rows.reduce((a,m)=>a+(m[malt?'kg':'g']||0),0);
      const refresh=()=>{
        const kg=total();
        sum.textContent=fmt(kg,3)+(malt?' kg':' g');
        if(!malt)return;
        Array.from(items.children).forEach((line,i)=>{
          const m=rows[i],acid=m.type==='acid';
          for(const k of ['ph','acidPct']){
            const n=line.querySelector('[name='+k+']');
            n.disabled=n.parentElement.hidden=k==='ph'?acid||!expert.checked:!acid;
            if(k==='acidPct')n.required=acid;
          }
          const issue=(m.type==='base'&&m.ebc>=350)||(m.type==='roast'&&m.ebc>0&&m.ebc<350);
          const info=line.querySelector('output');
          info.classList.toggle('bd-outside',!!issue);
          info.textContent=(kg&&m.kg?fmt(100*m.kg/kg,1)+' %':'–')+(issue?t(' · Typ / EBC prüfen| · Check type / EBC'):'');
        });
      };
      const draw=()=>{
        editing=b;
        d.firstChild.textContent=(malt?t('Malze|Malts'):t('Hopfengaben|Hop additions'))+' ('+rows.length+')';
        items.replaceChildren();refresh();
        for(const row of rows){
          const line=el('div','','bd-grid bd-ingredient');
          for(const f of [txt('name','Name'),...malt?[field('kg','kg',null,0.00001),field('ebc','EBC'),
            field('ph','pH (DI)',null,3,7),pick('type','Typ|Type',{'':'–',base:'Basismalz|Base',cara:'Caramalz|Crystal',roast:'Röstmalz|Roast',acid:'Sauermalz|Acid malt'}),
            field('acidPct','Milchsäure · %|Lactic acid · %',2,1,3)]:
            [field('g','g'),field('alpha','% α',null,0,100)]])editField(line,row,f);
          if(malt){
            const late=el('input'),label=el('label',t('Spätgabe|Late addition'),'checkline');
            late.type='checkbox';late.name='late';late.checked=!!row.late;
            late.oninput=()=>{row.late=late.checked;};
            label.prepend(late);line.append(label,el('output'));
          }
          line.append(button('Entfernen|Remove',()=>{rows.splice(rows.indexOf(row),1);draw();},'delete'));
          items.append(line);
        }
        refresh();
      };
      const tools=el('div','','actions');
      tools.append(button('Hinzufügen|Add',()=>{rows.push({});draw();},'add'),sum);
      if(malt)tools.append(button('Summe übernehmen|Use total',()=>{b.grain=total();grid.querySelector('[name=grain]').value=displayNumber('grain',b.grain);},'apply',true));
      items.oninput=refresh;d.append(items,tools);draw();
    }
    form.addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open=true;},true);
    const bottom=el('div','','actions');
    const status=root.querySelector('.bd-batch-heading [role=status]');
    const showActive=()=>{
      status.replaceChildren(batchBadge());
      if(active().name){
        task(status,'Sud abwählen|Deselect batch',deselectBatch,'discard');
      }
    };
    async function deselectBatch(){
      if(!confirm(t('Sud abwählen und zugehörige Messwerte, Aufbereitung, pH-Verlauf und Hefebestand entfernen?|Deselect batch and remove its measurements, treatment, pH history and yeast stock?')))return;
      await savePart({},'deselect');
      editing=null;states.clear();
      if(view==='batch')paint();
    }
    showActive();
    const plan=input(grid,{k:'plan',label:'Maischeplan|Mash plan',options:[]});
    plan.parentElement.classList.add('bd-wide');
    const choices=el('optgroup');
    choices.label=t('Verknüpfen|Link');
    choices.append(new Option(t('Aus Inventar wählen …|Choose from inventory …'),'inventory'),
      new Option(t('Aus Entwürfen wählen …|Choose from drafts …'),'draft'));
    const unbind=new Option(t('Verknüpfung lösen|Unlink'),'unlink');
    let existingPlan=false,selection='',originKey='';
    const linked=new Map(),removed=new Set(),picked=new Set();
    function reflectSelection(){
      selection=plan.value;
      unbind.hidden=!linked.get(selection)?.some(id=>!removed.has(id));
    }
    function choosePlan(){
      reflectSelection();
      plan.dispatchEvent(new Event('input',{bubbles:true}));
    }
    plan.addEventListener('input',e=>{
      if(['inventory','draft'].includes(plan.value))e.stopPropagation();
    });
    plan.onchange=()=>{
      const action=plan.value;
      if(action==='draft'||action==='inventory'){
        plan.value=selection;
        pickPlan(action,false);
        return;
      }
      if(action==='unlink'){
        for(const id of linked.get(selection)||[])removed.add(id);
        plan.value='none';
      }
      choosePlan();
    };
    const save=task(bottom,'Sud übernehmen|Use batch',async()=>{
      if(form.hidden||!form.reportValidity())return;
      check(b.name?.trim());
      const next=structuredClone(b);
      let planLinks=workspace.value.planLinks||[];
      if(originKey)planLinks=planLinks.filter(link=>link.origin!==originKey||!removed.has(link.id));
      if(plan.value==='none'){
        next.planId='';
        delete next.convert;
      }else if(plan.value==='convert'){
        if(!b.convert||existingPlan||b.origin?.revision!==active().origin?.revision)next.planId=PlanDesigner.id();
        next.convert=true;
      }else{
        next.planId=plan.value;
        delete next.convert;
        if(originKey&&picked.has(next.planId)&&!planLinks.some(link=>link.origin===originKey&&link.id===next.planId)){
          planLinks=[...planLinks,{origin:originKey,id:next.planId}];
        }
      }
      const volumeChanged=active().knockout!==b.knockout;
      const styleChanged=active().sourceStyle!==b.sourceStyle||active().style!==b.style;
      const changed=B.batchChanged(active(),b);
      const hasReadings=[workspace.value.readings,states.get('readings')].some(data=>
        ['preL','preP','postL','postP'].some(key=>Number.isFinite(data?.[key])));
      if(changed&&(hasReadings||acidLog().readings?.length||acidLog().plan||workspace.value.stock?.kind||states.get('yeast')?.dirty)&&
        !confirm(t('Messwerte, Aufbereitung, pH-Verlauf und Hefebestand für den neuen Sud zurücksetzen?|Reset measurements, treatment, pH history and yeast stock for the new batch?')))return;
      // Refresh inherited recipe values only. Keep explicit calculator overrides.
      const inherited=['pitch','og'].filter(k=>active()[k]!==next[k]);
      const refreshStock=stock=>{
        if(!stock?.kind)return stock;
        const copy={...stock};
        for(const k of inherited)if(copy[k]==null||copy[k]===active()[k])copy[k]=next[k]??null;
        return copy;
      };
      const refreshed=refreshStock(states.get('yeast'));
      const stock=refreshStock(workspace.value.stock);
      await savePart({batch:next,planLinks,...(changed?{stock:{},acid:{},readings:{}}:stock?{stock}:{})});
      if(!changed&&refreshed)states.set('yeast',refreshed);
      Object.assign(b,next);
      if(!next.convert)delete b.convert;
      for(const [id,refs] of linked)linked.set(id,refs.filter(ref=>!removed.has(ref)));
      if(originKey&&picked.has(next.planId))linked.set(next.planId,[...new Set([...(linked.get(next.planId)||[]),next.planId])]);
      removed.clear();
      picked.clear();
      reflectSelection();
      if(changed)states.clear();
      else {
        if(volumeChanged)states.delete('brew-efficiency');
        if(styleChanged)states.delete('water');
      }
      editing=b;
      showActive();
      decorate(save,'apply',t('Sud übernommen|Batch applied'),true);
    },'apply',true);
    form.onsubmit=e=>{e.preventDefault();save.click();};
    form.oninput=()=>{editing=b;decorate(save,'apply',t('Sud übernehmen|Use batch'),true);};
    bottom.append(button('Neuer Sud|New batch',()=>{editing={};paint();},'newFile',true),button('Verwerfen|Discard',()=>{editing=null;paint();},'cancel',true));
    function renderPlans({plans,origin}){
        if(!form.isConnected)return;
        originKey=origin?.id||origin?.revision||'';
        if(!originKey&&['recipes','batches'].includes(b.ref?.kind)&&b.ref.id)originKey=b.ref.kind+':'+b.ref.id;
        for(const row of plans){
          linked.set(row.id,row.linkIds||[]);
          const place=row.path?t('Inventar|Inventory')+' · '+row.path:t('Entwurf|Draft')+' · '+row.name+' · V'+row.version;
          const stamp=new Date(row.stamp*1000).toLocaleString(lang);
          plan.add(new Option(place+' · '+stamp+(row.changed?t(' · Rezept geändert| · Recipe changed'):''),row.id));
        }
        if(b.recipe)plan.add(new Option(t('Aus Rezept erstellen|Create from recipe'),'convert'));
        plan.add(new Option(t('Ohne Maischeplan|No mash plan'),'none'));
        plan.append(choices,unbind);
        const pinned=plans.find(row=>row.pinned);
        existingPlan=!!pinned;
        if(b.planId==='')plan.value='none';
        else if(pinned)plan.value=pinned.id;
        else if(b.convert)plan.value='convert';
        else if(planId){
          plan.add(new Option(t('Plan fehlt – neu wählen|Missing plan – select again'),''),0);
          plan.value='';
        }
        reflectSelection();
        plan.disabled=save.disabled=false;
    }
    const planId=b.planId??(isLocal()?b.ref?.id:null);
    plan.disabled=save.disabled=true;
    const catalog=page?.catalog||(!b.recipe&&!planId?{plans:[]}:pdApi('brew-plans',{recipe:b.recipe,origin:b.origin,planId}));
    Promise.resolve(catalog).then(renderPlans).catch(e=>{if(form.isConnected)message.textContent=e.message;});
    root.append(bottom);bottom.classList.add('bd-wide');
    page??={rows:b.ref?.id?[{id:String(b.ref.id),label:b.ref.label||b.name}]:[],cursor:''};
    renderList(b.ref?.id);
    display(true);
    sourceFooter(root,'batch');
  }
  function yeast(root){
    const b=active(),old=workspace.value.stock||{};
    const v=states.get('yeast')||structuredClone(old);
    states.set('yeast',v);
    if(!v.kind)v.kind='dry';
    v.family??='ale';
    if(v.pitch===undefined)v.pitch=b.pitch;
    if(v.og===undefined)v.og=b.og;
    const dry=v.kind==='dry',crop=v.kind==='crop';
    const box=el('form','','bd-form'),grid=el('div','','bd-grid'),out=el('section','','bd-result');
    root.append(box,out);box.append(grid);
    out.setAttribute('aria-live','polite');
    if(b.yeast)grid.append(el('strong',b.yeast,'bd-wide'));
    const add=(spec,optional=false)=>{
      if(v[spec.k]===undefined)v[spec.k]=spec.value;
      return editField(grid,v,{...spec,value:null},optional);
    };
    add(field('pitch','Anstellmenge · l|Wort to pitch · L',null,0.01));
    add({...og,value:null});
    const kind=add(pick('kind','Hefeform|Form',{dry:'Trockenhefe|Dry yeast',liquid:'Flüssighefe|Liquid yeast',crop:'Erntehefe|Harvested yeast'}));
    add(pick('family','Bier|Beer',{ale:'Obergärig|Ale',lager:'Untergärig|Lager'}));
    if(crop){
      add(field('viable','Vitale Zellen · Mio./ml|Viable cells · million/mL',1000,0.01,100000));
      add(field('slurry','Vorrat · ml|Stock · mL',null,0,1000000),true);
    }else{
      if(dry){
        add(field('size','g / Packung|g / pack',null,0.01));
        add(field('perGram','Mrd. Zellen / g|Billion cells / g',10,0.01));
      }else{
        add(field('perPack','Mrd. Zellen / Packung|Billion cells / pack',100,0.01));
        const date=add(txt('date','Herstellungsdatum|Production date'),true);
        const now=new Date();
        date.type='date';date.value=v.date||'';
        date.max=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
      }
      add(field('count','Vorrat · Packungen|Packs on hand',null,0,10000,1),true);
    }
    if(!dry)add(field('limit','Max. Starter je Stufe · l (optional)|Max. starter per step · L (optional)',null,0.001,10000,0.001),true);
    kind.onchange=()=>{
      states.set('yeast',{kind:kind.value,family:v.family,pitch:v.pitch,og:v.og,dirty:true});
      paint();
    };
    const actions=el('div','','actions'),status=el('span');
    const go=button(calculate,null,'calculate',true);go.type='submit';actions.append(go);
    box.append(actions,status);
    const stages=el('section','','bd-wide');
    root.append(stages);
    box.oninput=()=>{v.dirty=true;out.replaceChildren();stages.replaceChildren();status.textContent='';};
    box.onsubmit=e=>{
      e.preventDefault();out.replaceChildren();stages.replaceChildren();
      const d=B.yeastDemand(v);
      if(!d){out.append(el('p',t('Eingaben prüfen|Check inputs'),'bd-error'));return;}
      const line=(name,value)=>{const row=el('div','','bd-row');row.append(el('span',t(name)),el('strong',value));out.append(row);};
      if(dry)line('Hefebedarf ≈|Yeast required ≈',fmt(d.grams)+' g');
      if(d.viability!=null)line(v.date?'Viabilität ≈|Viability ≈':'Viabilität angenommen|Assumed viability',fmt(d.viability*100,1)+' %');
      if(d.packs!=null)line('Packungen ohne Starter|Packs without starter',fmt(d.packs,0));
      if(crop)line('Erntehefe ≈|Harvested yeast ≈',fmt(d.ml,1)+' ml');
      if(d.missing!=null)line('Fehlmenge ohne Starter|Shortfall without starter',fmt(d.missing)+(crop?' ml':t(' Pck.| packs')));
      line('Zellbedarf ≈ · Mrd.|Target ≈ · billions',fmt(d.cells,1));
      if(d.available!=null)line('Vorrat ≈ · Mrd.|Available ≈ · billions',fmt(d.available,2));
      line('Pitch Rate · Mio./ml/°P|Pitch rate · million/mL/°P',fmt(d.rate));
      if(dry||!(d.available<d.cells))return;
      stages.append(el('h3','Starter & Propagation · 9 °P'));
      if(d.steps.length)table(stages,[t('Stufe|Step'),t('Starter · l|Starter · L'),
        t('Trockenmalzextrakt · g|Dry malt extract · g'),t('Start · Mrd.|Start · billions'),
        t('Ende ≈ · Mrd.|End ≈ · billions'),t('Bedarf gedeckt ≈|Target covered ≈')],
        d.steps.map((s,i)=>[i+1,fmt(s.litres,3),fmt(s.dme,1),fmt(s.start),fmt(s.cells),fmt(s.cells/d.cells*100,1)+' %']));
      const remaining=d.cells-(d.steps.at(-1)?.cells??d.available);
      if(remaining>0)stages.append(el('p',t('Fehlende vitale Zellen ≈ · Mrd.|Viable cells short ≈ · billions')+' '+fmt(remaining,2),'bd-error'));
    };
    task(actions,'Speichern|Save',async()=>{
      if(!box.reportValidity())return;
      check(B.yeastDemand(v));
      const saved=structuredClone(v);
      delete saved.dirty;
      for(const key of ['product','name','form','min','max','litres','generation'])delete saved[key];
      if(v.kind!=='liquid')delete saved.date;
      if(old.stages?.length)saved.stages=old.stages;
      box.inert=true;
      try{
        await savePart({stock:saved});
        delete v.dirty;
        if(root.isConnected)status.textContent=t('Gespeichert|Saved');
      }finally{box.inert=false;}
    },'save');
    sourceFooter(root,'yeast');
    if(B.yeastDemand(v)&&box.checkValidity())box.requestSubmit();
  }
  function batchBadge(){
    const node=view==='batch'?el('span'):button('Mein Sud|My batch',()=>selectWorkspaceView('batch'));
    node.textContent=active().name?t('Aktiver Sud|Active batch')+' · '+active().name:t('Kein Sud ausgewählt|No batch selected');
    node.classList.add('bd-active-batch');
    node.classList.toggle('bd-empty',!active().name);
    if(view!=='batch')node.title=t('Mein Sud|My batch');
    return node;
  }
  function batchHeading(title){
    const heading=el('h2',title,'bd-batch-heading');
    const status=el('span');
    status.setAttribute('role','status');
    if(view!=='batch')status.append(batchBadge());
    heading.append(status);
    if(view==='water'||view==='ph'){
      const help=button(t('Hilfe|Help')+' · '+title,()=>calculationHelp(heading.parentElement,title),'help');
      help.classList.add('bd-help-button');
      help.setAttribute('aria-haspopup','dialog');
      heading.append(help);
    }
    return heading;
  }
  function paint(page){
    if(view==='settings'){settings($('brewWaterSettings'));return;}
    const panel=$('brewContent');
    const root=el('section','','card span-2 bd-card');
    const names={batch:'Mein Sud|My batch',yeast:'Hefebedarf|Yeast calculator',ph:'Sud Kontrolle|Batch monitoring',water:'Brauwasser Aufbereitung|Water treatment',earl:'Earls Kochmaischverfahren|Earl’s decoction'};
    const entry=entries.find(([id])=>id===view);
    const title=entry?entry[lang==='de'?1:2]:t(names[view]);
    const withBatch=['batch','water','ph'].includes(view);
    root.append(withBatch?batchHeading(title):el('h2',title));
    if(!withBatch&&active().name){
      const link=button('Mein Sud|My batch',()=>selectWorkspaceView('batch'),'next',true);
      link.textContent=active().name;root.querySelector('h2').append(link);
    }
    panel.replaceChildren(root);
    if(entry)tools(root);else if(view==='batch')batch(root,page);else ({yeast,ph:measurements,water,earl})[view](root);
    calculationLink(root,title);
  }
  let loadingWorkspace;
  async function loadWorkspace(){
    if(pendingAcid)await pendingAcid;
    await saving;
    if(!workspace){
      loadingWorkspace??=pdApi('brew-get').then(loaded=>{
        workspace=loaded;
        B.restoreMaltColors(workspace.value.batch);
        const {acid}=workspace.value;
        if(acid?.litres>0){
          workspace.value.batch??={};
          workspace.value.batch.knockout??=acid.litres;
          delete acid.litres;
        }
      }).finally(()=>{loadingWorkspace=null;});
      await loadingWorkspace;
    }
    return workspace;
  }
  async function show(next,language){
    if(next===view&&language===lang)return;
    view=next;lang=language;
    const id=++requestId;
    if(!['batch','designer','yeast','water','settings','ph','earl'].includes(view)&&!entries.some(([id])=>id===view))return;
    if(next==='designer'){
      const toolbar=document.querySelector('#designerPanel .designer-toolbar');
      if(!toolbar)return;
      toolbar.parentElement.querySelector('.bd-batch-heading')?.remove();
      try{
        await loadWorkspace();
        if(id===requestId)toolbar.before(batchHeading(t('Maischeplaner|Mash planner')));
      }catch(err){if(id===requestId)pdStatus(err.message);}
      return;
    }
    const root=$(view==='settings'?'brewWaterSettings':'brewContent');
    if(!root)return;
    root.replaceChildren();
    try{
      if(view!=='settings')await loadWorkspace();
      if(id!==requestId)return;
      if(['water','settings'].includes(view))local=await pdApi('water-list');
      if(id===requestId)paint();
    }catch(err){
      if(id===requestId){
        root.replaceChildren(el('p',err.message,'bd-error'),button('Erneut versuchen|Retry',()=>{view=null;show(next,language);},'refresh',true));
      }
    }
  }
  async function openPlan(){
    if(typeof startState!=='undefined'&&startState?.busy)return;
    selectWorkspaceView('designer');
    if(workspaceView!=='designer')return;
    const token=requestId;
    try{
      const saved=await loadWorkspace();
      const batch=saved.value.batch;
      if(!batch?.planId||token!==requestId||view!=='designer')return;
      await pd.designerReady;
      if(token!==requestId||view!=='designer'||pd.busy)return;
      if(pd.draft.id===batch.planId||(!pd.draft.group_id&&pd.draft.inventory_ref?.id===batch.planId))return;
      pdCommitPendingProperties();
      const before=pd.draft,baseline=pdFingerprint();
      const plan=await pdApi('brew-open',{revision:saved.revision,options:pdOptions()});
      if(token!==requestId||view!=='designer'||pd.busy||before!==pd.draft||baseline!==pdFingerprint())return;
      if(plan.inventory_ref&&!pd.draft.group_id&&pd.draft.inventory_ref?.id===plan.inventory_ref.id)return;
      await pdAccept(plan);
    }catch(error){if(view==='designer')pdStatus(error.message);}
  }
  return {show,calculators,entries,openPlan};
})();


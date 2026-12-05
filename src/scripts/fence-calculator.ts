import { bindFenceDimensions } from './fence-dimensions';
import { bindInquiryForm } from './inquiry-form';
import { estimateFence, automaticLengthLimit, type DeliveryMode } from '../data/fence-retail';
const form=document.querySelector<HTMLFormElement>('#calculator-form');
if(form){
 const number=(name:string)=>form.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
 const text=(id:string,value:string)=>{document.getElementById(id)!.textContent=value;};
 const format=(value:number)=>new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2}).format(value);
 const money=(value:number)=>new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format(value);
 const update=()=>{
  const data=new FormData(form), length=number('length'), height=number('height');
  const valid=!!length.value&&length.validity.valid&&height.validity.valid;
  const limit=automaticLengthLimit(number('wickets').valueAsNumber,String(data.get('delivery')) as DeliveryMode);
  const range=form.querySelector<HTMLInputElement>('[data-range=length]')!;
  range.max=String(Math.max(.1,limit));
  range.disabled=!limit||length.readOnly;
  if(length.validity.valid)range.value=length.value;
  range.setAttribute('aria-valuetext', `${length.value} m${length.valueAsNumber>limit?' — poza zakresem automatycznej wyceny':''}`);
  text('length-range-hint',limit?`Suwak: do ${limit} m dla wybranej liczby furtek i dostawy, przy jednym odcinku. Większą długość wpisz w polu — wycenimy ją indywidualnie. Inny układ lub wysokość niż 180 cm wymaga osobnej oferty.`:'Dla tej liczby furtek potrzebna jest indywidualna wycena dostawy. Długość wpisz w polu.');
  const rawSections=String(data.get('sections')||'').trim();
  const sections=rawSections ? rawSections.split(';').map(value=>Number(value.trim().replace(',','.'))) : undefined;
  const result=estimateFence({length:length.valueAsNumber,height:height.valueAsNumber,wickets:number('wickets').valueAsNumber,model:String(data.get('model')),delivery:String(data.get('delivery')) as DeliveryMode,sections,gate:data.has('gate')});
  const estimate=valid&&number('wickets').validity.valid&&result.status!=='manual'?result:null;
  const complete=estimate?.status==='estimated';
  const investor=data.get('customerType')==='investor';
  const fenceGross=estimate?Math.round(estimate.fence*1.23*100)/100:0;
  const wicketGross=estimate?Math.round((estimate.gross-fenceGross)*100)/100:0;
  const linePrice=(net:number,gross:number)=>investor?`${money(net)} netto / ${money(gross)} brutto`:money(gross);
  text('customer-price-note',investor?'Pokazujemy ceny netto i brutto (VAT 23%).':'Wszystkie ceny pokazujemy brutto, z VAT 23%.');
  text('summary-price',complete?`${money(investor?estimate.net:estimate.gross)} ${investor?'netto':'brutto'}`:'Wycena indywidualna');
  text('summary-gross',complete?(investor?`${money(estimate.gross)} brutto (VAT 23%)`:'Cena zawiera VAT 23%.'):'Prześlij konfigurację, aby otrzymać ofertę.');
  text('summary-partial',estimate?.status==='partial'?`Częściowy szacunek bez bramy: ${investor?linePrice(estimate.net,estimate.gross):`${money(estimate.gross)} brutto`}. Cena bramy i suma całego zamówienia wymagają oferty.`:'');
  text('summary-fence-label',`Przęsła z dostawą${investor?'':' brutto'}`);
  text('summary-wicket-label',`Furtki z dostawą${investor?'':' brutto'}`);
  text('summary-meter-label',`Cena przęseł${investor?'':' brutto'} / mb`);
  text('summary-fence-price',estimate?linePrice(estimate.fence,fenceGross):'—');
  text('summary-wicket-price',estimate?linePrice(estimate.wicket,wicketGross):'—');
  text('summary-per-meter',estimate?linePrice(estimate.perMeter,Math.round(fenceGross/length.valueAsNumber*100)/100):'—');
  text('summary-modules',estimate?String(estimate.modules):'—');
  text('summary-delivery',!valid||!number('wickets').validity.valid?'Uzupełnij poprawne wymiary i całkowitą liczbę furtek.':result.reason);
  text('summary-price-scope',estimate?(data.has('gate')?'Materiał z budżetem dostawy. Brama do osobnej wyceny.':'Materiał z budżetem dostawy. Bez montażu, fundamentów i rozładunku.'):'Zakres i cenę potwierdzimy w indywidualnej ofercie.');
  text('summary-size',valid?`${format(length.valueAsNumber)} m · ${format(height.valueAsNumber)} cm`:'Uzupełnij poprawne wymiary');
  text('summary-area',valid?`${format(length.valueAsNumber*height.valueAsNumber/100)} m²`:'—');
  text('summary-wickets',number('wickets').validity.valid?`${number('wickets').value} szt.`:'—');
  text('summary-gate',data.has('gate')?'Tak':'Nie');
  for(const key of ['model','color','ground','surface'])text(`summary-${key}`,String(data.get(key)||'—'));
 };
 form.addEventListener('input',event=>{const target=event.target as HTMLInputElement;if(target.dataset.range)number(target.dataset.range).value=target.value;else if(['length','height'].includes(target.name)&&target.validity.valid){const range=form.querySelector<HTMLInputElement>(`[data-range="${target.name}"]`);if(range)range.value=target.value;}update();});
 form.addEventListener('change',update);
 document.querySelectorAll<HTMLButtonElement>('[data-count]').forEach(button=>button.addEventListener('click',()=>{const field=number('wickets');field.value=String(Math.min(99,Math.max(0,(Number(field.value)||0)+Number(button.dataset.count))));update();}));
 const files=form.querySelector<HTMLInputElement>('#calc-files')!;
 files.addEventListener('change',()=>text('calc-file-list',Array.from(files.files||[]).map(file=>file.name).join(', ')));
 const params=new URLSearchParams(location.search);const surface=form.querySelector<HTMLSelectElement>('[name=surface]')!;const requestedSurface=params.get('surface');if(Array.from(surface.options).some(option=>option.value===requestedSurface))surface.value=requestedSurface!;if(params.get('gate')==='1')number('gate').checked=true;for(const key of ['model','color','ground']){const value=params.get(key);if(value)form.querySelectorAll<HTMLInputElement>(`[name="${key}"]`).forEach(input=>input.checked=input.value===value||input.checked&&!Array.from(form.querySelectorAll<HTMLInputElement>(`[name="${key}"]`)).some(x=>x.value===value));}
 const requestedDelivery=params.get('delivery');if(requestedDelivery==='shared'||requestedDelivery==='dedicated')form.querySelector<HTMLSelectElement>('[name=delivery]')!.value=requestedDelivery;
 const requestedWickets=params.get('wickets');if(requestedWickets!==null){const field=number('wickets'),before=field.value;field.value=requestedWickets;if(!field.validity.valid)field.value=before;}
 for(const key of ['length','height']){const value=params.get(key);if(value){const field=number(key),before=field.value;field.value=value;if(!field.validity.valid)field.value=before;const range=form.querySelector<HTMLInputElement>(`[data-range="${key}"]`);if(range)range.value=field.value;}}
 bindFenceDimensions(form);
 update();
 bindInquiryForm(form, 'calculator', document.getElementById('calc-status')!, update);
}

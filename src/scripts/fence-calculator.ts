import { estimateFence, type DeliveryMode } from '../data/fence-pricing';
const form=document.querySelector<HTMLFormElement>('#calculator-form');
if(form){
 const number=(name:string)=>form.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
 const text=(id:string,value:string)=>{document.getElementById(id)!.textContent=value;};
 const format=(value:number)=>new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2}).format(value);
 const money=(value:number)=>new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format(value);
 const update=()=>{
  const data=new FormData(form), length=number('length'), height=number('height');
  const valid=length.validity.valid&&height.validity.valid;
  const rawSections=String(data.get('sections')||'').trim();
  const sections=rawSections ? rawSections.split(';').map(value=>Number(value.trim().replace(',','.'))) : undefined;
  const result=estimateFence({length:length.valueAsNumber,height:height.valueAsNumber,wickets:number('wickets').valueAsNumber,model:String(data.get('model')),delivery:String(data.get('delivery')) as DeliveryMode,sections});
  const estimate=valid&&number('wickets').validity.valid&&result.status==='estimated'?result:null;
  text('summary-price',estimate?`${money(estimate.net)} netto`:'Wycena indywidualna');
  text('summary-gross',estimate?`${money(estimate.gross)} brutto (VAT 23%)`:'Prześlij konfigurację, aby otrzymać ofertę.');
  text('summary-fence-price',estimate?money(estimate.fence):'—');
  text('summary-wicket-price',estimate?money(estimate.wicket):'—');
  text('summary-per-meter',estimate?money(estimate.perMeter):'—');
  text('summary-modules',estimate?String(estimate.modules):'—');
  text('summary-delivery',result.reason);
  text('summary-price-scope',estimate?(data.has('gate')?'Materiał z budżetem dostawy. Brama do osobnej wyceny.':'Materiał z budżetem dostawy. Bez montażu, fundamentów i rozładunku.'):'Zakres i cenę potwierdzimy w indywidualnej ofercie.');
  text('summary-size',valid?`${format(length.valueAsNumber)} m · ${format(height.valueAsNumber)} cm`:'Uzupełnij poprawne wymiary');
  text('summary-area',valid?`${format(length.valueAsNumber*height.valueAsNumber/100)} m²`:'—');
  text('summary-wickets',number('wickets').validity.valid?`${number('wickets').value} szt.`:'—');
  text('summary-gate',data.has('gate')?'Tak':'Nie');
  for(const key of ['model','color','ground','surface'])text(`summary-${key}`,String(data.get(key)||'—'));
 };
 form.addEventListener('input',event=>{const target=event.target as HTMLInputElement;if(target.dataset.range)number(target.dataset.range).value=target.value;else if(['length','height'].includes(target.name)&&target.validity.valid){const range=form.querySelector<HTMLInputElement>(`[data-range="${target.name}"]`)!;range.value=target.value;}update();});
 form.addEventListener('change',update);
 document.querySelectorAll<HTMLButtonElement>('[data-count]').forEach(button=>button.addEventListener('click',()=>{const field=number('wickets');field.value=String(Math.min(99,Math.max(0,(Number(field.value)||0)+Number(button.dataset.count))));update();}));
 const files=form.querySelector<HTMLInputElement>('#calc-files')!;
 files.addEventListener('change',()=>text('calc-file-list',Array.from(files.files||[]).map(file=>file.name).join(', ')));
 const params=new URLSearchParams(location.search);const surface=form.querySelector<HTMLSelectElement>('[name=surface]')!;const requestedSurface=params.get('surface');if(Array.from(surface.options).some(option=>option.value===requestedSurface))surface.value=requestedSurface!;if(params.get('gate')==='1')number('gate').checked=true;for(const key of ['model','color','ground']){const value=params.get(key);if(value)form.querySelectorAll<HTMLInputElement>(`[name="${key}"]`).forEach(input=>input.checked=input.value===value||input.checked&&!Array.from(form.querySelectorAll<HTMLInputElement>(`[name="${key}"]`)).some(x=>x.value===value));}
 const requestedDelivery=params.get('delivery');if(requestedDelivery==='shared'||requestedDelivery==='dedicated')form.querySelector<HTMLSelectElement>('[name=delivery]')!.value=requestedDelivery;
 const requestedWickets=params.get('wickets');if(requestedWickets!==null){const field=number('wickets'),before=field.value;field.value=requestedWickets;if(!field.validity.valid)field.value=before;}
 for(const key of ['length','height']){const value=params.get(key);if(value){const field=number(key),before=field.value;field.value=value;if(!field.validity.valid)field.value=before;form.querySelector<HTMLInputElement>(`[data-range="${key}"]`)!.value=field.value;}}
 update();
 form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;update();const data=new FormData(form);const lines=['Dzień dobry, proszę o wycenę ogrodzenia ProFence.',`Długość przęseł: ${data.get('length')} m`,`Wysokość: ${data.get('height')} cm`,`Model: ${data.get('model')}`,`Kolor: ${data.get('color')}`,`Powierzchnia: ${data.get('surface')}`,`Liczba furtek: ${data.get('wickets')}`,`Odcinki: ${data.get('sections')||'jeden ciąg — do potwierdzenia'}`,`Dostawa: ${data.get('delivery')==='shared'?'łączona — termin i partia do potwierdzenia':'osobna'}`,`Moduły 2 m: ${document.getElementById('summary-modules')!.textContent}`,`Brama przesuwna: ${data.has('gate')?'Tak':'Nie'}`,`Podłoże: ${data.get('ground')}`,`Kod pocztowy: ${data.get('postal')||'nie podano'}`,`E-mail: ${data.get('email')}`,`Telefon: ${data.get('phone')||'nie podano'}`,`Dodatkowe informacje: ${data.get('message')||'brak'}`];lines.push(`Szacunek orientacyjny: ${document.getElementById('summary-price')!.textContent}; ${document.getElementById('summary-gross')!.textContent}`, document.getElementById('summary-delivery')!.textContent||'', 'Jeżeli podano cenę, obejmuje materiał i budżet dostawy. Bez bramy, montażu, fundamentów i rozładunku. Furtki, wyposażenie, koszt transportu oraz dostępność partii łączonej wymagają potwierdzenia w ofercie.');if(files.files?.length)lines.push(`Pliki do ręcznego dołączenia: ${Array.from(files.files).map(f=>f.name).join(', ')}`);document.dispatchEvent(new CustomEvent('profence:inquiry-prepared',{detail:{formId:'calculator'}}));location.href=`mailto:m.blach@sppro.io?subject=${encodeURIComponent('ProFence — konfiguracja do wyceny')}&body=${encodeURIComponent(lines.join('\n'))}`;const status=document.getElementById('calc-status')!;status.hidden=false;status.textContent='Zapytanie nie zostało jeszcze wysłane. Wyślij je w programie pocztowym i dołącz wybrane pliki. Jeśli program się nie otworzył, napisz na m.blach@sppro.io.';});
}

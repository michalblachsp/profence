/** Shared by all quote forms. Child input handlers run before calculator/form handlers. */
export function bindFenceDimensions(form: HTMLFormElement) {
 const root=form.querySelector<HTMLElement>('[data-fence-dimensions]');
 if(!root)return;
 const input=(name:string)=>form.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
 const length=input('length'),a=input('plotLength'),b=input('plotWidth');
 const sections=form.querySelector<HTMLInputElement>('[name=sections]');
 const range=form.querySelector<HTMLInputElement>('[data-range=length]');
 const panel=root.querySelector<HTMLElement>('[data-plot-fields]')!;
 const result=root.querySelector<HTMLElement>('[data-perimeter-result]')!;
 let plot=false,manualLength=length.value,manualSections=sections?.value||'';
 const format=(n:number)=>new Intl.NumberFormat('pl-PL',{maximumFractionDigits:1}).format(n);
 const sync=()=>{
  const next=input('lengthMode').checked===false;
  if(next!==plot){
   if(next){manualLength=length.value;manualSections=sections?.value||'';}
   else {length.value=manualLength;if(sections)sections.value=manualSections;}
  }
  plot=next;panel.hidden=!plot;length.readOnly=plot;
  a.disabled=b.disabled=!plot;a.required=b.required=plot;
  if(range){range.hidden=plot;range.disabled=plot;}
  if(sections)sections.readOnly=plot;
  root.querySelector('[data-length-label]')!.textContent=plot?'Obliczona długość ogrodzenia (m)':'Przybliżona długość ogrodzenia (m)';
  b.setCustomValidity('');
  if(!plot)return;
  const perimeter=Math.round(2*(a.valueAsNumber+b.valueAsNumber)*10)/10;
  if(a.value&&b.value&&a.validity.valid&&b.validity.valid&&perimeter>1000)b.setCustomValidity('Obwód nie może przekraczać 1000 m.');
  const valid=!!a.value&&!!b.value&&a.validity.valid&&b.validity.valid&&Number.isFinite(perimeter)&&perimeter<=1000;
  length.value=valid?String(perimeter):'';
  if(sections)sections.value=valid?[a.value,b.value,a.value,b.value].join('; '):'';
  result.textContent=valid?`2 × (${format(a.valueAsNumber)} + ${format(b.valueAsNumber)}) = ${format(perimeter)} m ogrodzenia.`:'Uzupełnij oba wymiary poprawnie, aby obliczyć długość ogrodzenia (do 1000 m).';
 };
 root.addEventListener('input',sync);
 root.addEventListener('change',sync);
 sync();
}

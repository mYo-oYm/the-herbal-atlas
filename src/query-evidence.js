// Query expansion retrieves source wording; it does not infer clinical suitability.
const topics=[
 {zh:'咳嗽',en:'Cough',query:/咳嗽|止咳|cough/i,terms:['咳','cough']},
 {zh:'便秘',en:'Constipation',query:/便秘|constipat/i,terms:['便秘','通便','潤腸','润肠','constipat','laxative']},
 {zh:'失眠',en:'Insomnia',query:/失眠|不寐|insomnia|sleepless/i,terms:['失眠','不寐','insomnia','sleepless']},
 {zh:'腹泻',en:'Diarrhea',query:/腹泻|腹瀉|diarrh/i,terms:['腹泻','腹瀉','止泻','止瀉','diarrh']},
 {zh:'头痛',en:'Headache',query:/头痛|頭痛|headache/i,terms:['头痛','頭痛','headache']},
 {zh:'腹痛',en:'Abdominal pain',query:/腹痛|abdominal pain/i,terms:['腹痛','abdominal pain']},
 {zh:'发热',en:'Fever',query:/发热|發熱|fever/i,terms:['发热','發熱','fever']},
 {zh:'鼻塞',en:'Nasal congestion',query:/鼻塞|nasal congestion|stuffy nose/i,terms:['鼻塞','鼻竅','鼻窍','nasal']},
 {zh:'食积',en:'Indigestion',query:/食积|食積|消化不良|indigestion/i,terms:['食积','食積','消食','indigestion']}
];
export function symptomEvidence(query,records){const selected=topics.filter(t=>t.query.test(query));if(!selected.length)return null;const terms=[...new Set(selected.flatMap(t=>t.terms))];const hits=records.map(r=>{const zh=r.zh?.traditional||'',en=r.en?.traditional||'';const matched=terms.filter(t=>(zh+' '+en).toLowerCase().includes(t.toLowerCase()));return {record:r,matched};}).filter(h=>h.matched.length);return{topics:selected,terms,hits};}

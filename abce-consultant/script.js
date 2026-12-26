const T={
pt:{skip:"Saltar para o conteúdo",nav_services:"Serviços",nav_approach:"Abordagem",nav_about:"Sobre nós",nav_contact:"Contacto",
hero_eyebrow:"Consultoria de gestão e negócios",hero_title:"Decisões claras para empresas que querem crescer.",hero_lead:"A ABCE Consultant, LDA apoia empresas e organizações com estratégia, gestão e organização, para transformar objectivos em resultados mensuráveis.",hero_cta:"Pedir uma reunião",hero_cta2:"Ver serviços",
v1_t:"Independência",v1_d:"Aconselhamento objectivo, centrado no seu interesse.",v2_t:"Rigor",v2_d:"Análise baseada em factos e dados.",v3_t:"Confidencialidade",v3_d:"A sua informação é tratada com reserva total.",v4_t:"Resultados",v4_d:"Planos práticos, com metas e prazos.",
s_title:"Serviços",s_sub:"Soluções adaptadas à dimensão e ao momento de cada cliente.",
c1_t:"Estratégia e planeamento",c1_d:"Planos de negócio, definição de metas e roteiros de crescimento.",c2_t:"Gestão financeira",c2_d:"Orçamentos, controlo de custos e análise de viabilidade.",c3_t:"Organização e pessoas",c3_d:"Estruturas, processos e desenvolvimento de equipas.",c4_t:"Gestão de projectos",c4_d:"Planeamento, acompanhamento e entrega de projectos.",c5_t:"Formação e capacitação",c5_d:"Programas de formação para gestores e equipas.",c6_t:"Constituição e conformidade",c6_d:"Apoio na criação de empresas e no cumprimento de requisitos legais.",
a_title:"Como trabalhamos",a1_t:"Diagnóstico",a1_d:"Ouvimos, analisamos e identificamos prioridades.",a2_t:"Plano",a2_d:"Propomos acções concretas, com metas e prazos.",a3_t:"Implementação",a3_d:"Acompanhamos a execução ao lado da sua equipa.",a4_t:"Avaliação",a4_d:"Medimos resultados e ajustamos o rumo.",
ab_title:"Sobre a ABCE",ab_p1:"A ABCE Consultant, LDA é uma empresa de consultoria que acompanha empresas e organizações na tomada de decisões e na melhoria da gestão.",ab_p2:"Trabalhamos com proximidade e transparência: cada projecto começa por compreender o seu negócio e termina com resultados que pode medir.",ab_note:"Este texto é um modelo. Substitua-o pela história, missão e equipa reais da empresa.",
ct_title:"Vamos conversar",ct_sub:"Conte-nos o seu desafio. Respondemos em até 2 dias úteis.",ct_mail:"E-mail",ct_phone:"Telefone",ct_addr:"Morada",ct_addr_v:"Maputo, Moçambique",f_name:"Nome",f_mail:"E-mail",f_msg:"Mensagem",f_send:"Enviar mensagem",foot:"Todos os direitos reservados."},
en:{skip:"Skip to content",nav_services:"Services",nav_approach:"Approach",nav_about:"About us",nav_contact:"Contact",
hero_eyebrow:"Business and management consulting",hero_title:"Clear decisions for companies that want to grow.",hero_lead:"ABCE Consultant, LDA supports companies and organisations with strategy, management and organisation, turning goals into measurable results.",hero_cta:"Book a meeting",hero_cta2:"See services",
v1_t:"Independence",v1_d:"Objective advice, centred on your interests.",v2_t:"Rigour",v2_d:"Analysis based on facts and data.",v3_t:"Confidentiality",v3_d:"Your information is handled with full discretion.",v4_t:"Results",v4_d:"Practical plans with targets and deadlines.",
s_title:"Services",s_sub:"Solutions tailored to each client's size and stage.",
c1_t:"Strategy and planning",c1_d:"Business plans, goal setting and growth roadmaps.",c2_t:"Financial management",c2_d:"Budgeting, cost control and feasibility analysis.",c3_t:"Organisation and people",c3_d:"Structures, processes and team development.",c4_t:"Project management",c4_d:"Planning, monitoring and delivery of projects.",c5_t:"Training and capacity building",c5_d:"Training programmes for managers and teams.",c6_t:"Company setup and compliance",c6_d:"Support with setting up companies and meeting legal requirements.",
a_title:"How we work",a1_t:"Diagnosis",a1_d:"We listen, analyse and identify priorities.",a2_t:"Plan",a2_d:"We propose concrete actions with targets and deadlines.",a3_t:"Implementation",a3_d:"We support execution alongside your team.",a4_t:"Review",a4_d:"We measure results and adjust course.",
ab_title:"About ABCE",ab_p1:"ABCE Consultant, LDA is a consulting firm that supports companies and organisations in decision-making and in improving management.",ab_p2:"We work closely and transparently: every project starts by understanding your business and ends with results you can measure.",ab_note:"This text is a template. Replace it with the company's real story, mission and team.",
ct_title:"Let's talk",ct_sub:"Tell us about your challenge. We reply within 2 working days.",ct_mail:"Email",ct_phone:"Phone",ct_addr:"Address",ct_addr_v:"Maputo, Mozambique",f_name:"Name",f_mail:"Email",f_msg:"Message",f_send:"Send message",foot:"All rights reserved."}};
function setLang(l){
  document.documentElement.lang=l;
  document.querySelectorAll("[data-i18n]").forEach(e=>{const v=T[l][e.dataset.i18n];if(v)e.textContent=v});
  document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===l));
  try{localStorage.setItem("abce-lang",l)}catch(e){}
}
document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>setLang(b.dataset.lang)));
let saved="pt";try{saved=localStorage.getItem("abce-lang")||(navigator.language||"pt").slice(0,2)}catch(e){}
setLang(saved==="en"?"en":"pt");
document.getElementById("yr").textContent=new Date().getFullYear();
const burger=document.querySelector(".burger"),menu=document.getElementById("menu");
burger.addEventListener("click",()=>{const o=menu.classList.toggle("open");burger.setAttribute("aria-expanded",o)});
menu.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menu.classList.remove("open");burger.setAttribute("aria-expanded",false)}));

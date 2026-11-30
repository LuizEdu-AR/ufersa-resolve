import { getAccessToken } from './cognitoAuth';
const BASE = (import.meta.env.VITE_TICKETS_API_URL || 'https://api.luizeduardo.zangado.web.ufersa.dev.br/gestao').replace(/\/+$/, '');async function request(path, method='GET', body) {
 const token=await getAccessToken();
 if(!token) throw new Error('Sessão expirada. Entre novamente.');
 const res=await fetch(BASE+path,{method,headers:{Authorization:`Bearer ${token}`,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const data=await res.json();
 if(!res.ok) throw new Error(data.message || `Erro HTTP ${res.status}`);
 return data;
}
export const listTickets=()=>request('/tickets');
export const listAdminTickets=()=>request('/admin/tickets');
export const getTicket=id=>request(`/tickets/${encodeURIComponent(id)}`);
export const createTicket=form=>request('/tickets','POST',{title:form.title,description:form.description,category:form.category,campus:form.campus,block:form.building,location:form.room});
export const changeStatus=(id,status,observation)=>request(`/tickets/${encodeURIComponent(id)}/status`,'PATCH',{status,observation});
export const statuses=['Aberto','Recebido','Em atendimento','Aguardando informação','Aguardando recurso','Resolvido','Encerrado','Cancelado'];
export const formatDate=value=>value?new Date(value).toLocaleString('pt-BR'):'—';
export const normalizeTicket=t=>({...t,location:[t.block,t.location].filter(Boolean).join(' • '),icon:t.category==='Climatização'?'climate':t.category==='Hidráulica'?'water':'electric'});

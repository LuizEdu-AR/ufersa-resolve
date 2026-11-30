import { useEffect, useState } from 'react';
import AppLayout from './components/layout/AppLayout';
import HomePage from './pages/HomePage';
import AssistantPage from './pages/AssistantPage';
import ProfilePage from './pages/ProfilePage';
import NewRequestPage from './pages/NewRequestPage';
import MyRequestsPage from './pages/MyRequestsPage';
import ManagerDashboardPage from './pages/ManagerDashboardPage';
import TicketDetailsPage from './pages/TicketDetailsPage';
import { isAdministrator } from './services/cognitoAuth';
import * as api from './services/ticketsApi';
const pages={perfil:ProfilePage,assistente:AssistantPage,inicio:HomePage,novo:NewRequestPage,meus:MyRequestsPage,painel:ManagerDashboardPage,detalhes:TicketDetailsPage};
function routeFromHash(){const [page,id]=window.location.hash.replace('#/','').split('/');return {page:Object.hasOwn(pages,page)?page:'inicio',id:id?decodeURIComponent(id):null};}
export default function App(){
 const [route,setRoute]=useState(routeFromHash),[data,setData]=useState({key:'',tickets:[],ticket:null,error:''}),[revision,setRevision]=useState(0);
 const admin=isAdministrator();
 const {page,id}=route;
 const key=`${page}/${id}/${revision}`;
 const needsData=['inicio','meus','painel','detalhes'].includes(page);
 useEffect(()=>{const handler=()=>setRoute(routeFromHash());window.addEventListener('hashchange',handler);if(!window.location.hash)window.history.replaceState(null,'','#/inicio');return()=>window.removeEventListener('hashchange',handler);},[]);
 useEffect(()=>{let active=true;if(!needsData||(page==='painel'&&!admin))return; (async()=>{try{const result=page==='detalhes'?await api.getTicket(id):await (page==='painel'?api.listAdminTickets():api.listTickets());if(active)setData({key,tickets:Array.isArray(result)?result.map(api.normalizeTicket).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))):[],ticket:Array.isArray(result)?null:api.normalizeTicket(result),error:''});}catch(e){if(active)setData({key,tickets:[],ticket:null,error:e.message});}})();return()=>{active=false;};},[key,admin,needsData,page,id]);
 const navigate=(target,id=null)=>{const hash=`#/${target}${id?'/'+encodeURIComponent(id):''}`;if(window.location.hash===hash)setRoute(routeFromHash());else window.location.hash=hash;};
 const Page=pages[page];
 return <AppLayout page={page} onNavigate={navigate}>{page==='painel'&&!admin?<section className="panel"><h3>Acesso exclusivo de administradores</h3></section>:needsData&&data.key!==key?<section className="panel" role="status">Carregando chamados...</section>:needsData&&data.error?<section className="panel" role="alert"><h3>Não foi possível carregar</h3><p>{data.error}</p><button className="ghost" onClick={()=>setRevision(v=>v+1)}>Tentar novamente</button></section>:<Page key={`${page}/${id}`} onNavigate={navigate} tickets={data.tickets} ticket={data.ticket} isAdmin={admin} onCreateTicket={api.createTicket} onChangeStatus={async(status,observation)=>{const result=await api.changeStatus(id,status,observation);setData(old=>({...old,ticket:api.normalizeTicket(result)}));}}/>}</AppLayout>;
}

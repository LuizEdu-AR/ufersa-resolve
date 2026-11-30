import StatCard from '../components/common/StatCard';
import TicketList from '../components/tickets/TicketList';
export default function ManagerDashboardPage({tickets=[],onNavigate}){
 const opened=tickets.filter(t=>['Aberto','Recebido'].includes(t.status)).length, attending=tickets.filter(t=>t.status==='Em atendimento').length,resolved=tickets.filter(t=>t.status==='Resolvido').length;
 const counts=Object.entries(tickets.reduce((a,t)=>{a[t.category]=(a[t.category]||0)+1;return a;},Object.create(null)));
 return <><div className="stats"><StatCard value={tickets.length} label="Total de chamados"/><StatCard value={opened} label="Abertos"/><StatCard value={attending} label="Em atendimento"/><StatCard value={resolved} label="Resolvidos"/></div><section className="panel"><h3>Chamados por categoria</h3>{counts.map(([label,value])=><div className="bar" key={label}><span>{label}</span><div><i style={{width:`${value/tickets.length*100}%`}}/></div><b>{value}</b></div>)}</section><section className="panel"><h3>Todas as solicitações</h3><TicketList tickets={tickets} onOpen={id=>onNavigate('detalhes',id)}/></section></>;
}

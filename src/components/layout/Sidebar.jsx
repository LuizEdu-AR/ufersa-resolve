import { Home, PlusCircle, ClipboardList, LayoutDashboard, MessageCircle, LogOut, UserRound } from 'lucide-react';
import Logo from '../common/Logo';
import { useEffect, useState } from 'react';
import { getUser, logout, isAdministrator } from '../../services/cognitoAuth';
const items=[['inicio','Início',Home],['novo','Abrir solicitação',PlusCircle],['meus','Meus chamados',ClipboardList],['painel','Painel gerencial',LayoutDashboard],['assistente','Assistente IA',MessageCircle],['perfil','Meu perfil',UserRound]];
export default function Sidebar({ page, onNavigate }){
  const user = getUser();
  const [profile, setProfile] = useState(null);
  useEffect(() => { const update = event => setProfile(event.detail); window.addEventListener('ufersa-profile-updated', update); return () => window.removeEventListener('ufersa-profile-updated', update); }, []);
  const name = profile?.name || user?.name || user?.email?.split('@')[0] || 'Usuário';
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('');
  const activePage = page === 'detalhes' ? 'meus' : page;
  return <aside><Logo/><nav>{items.filter(([id])=>id!=='painel'||isAdministrator()).map(([id,label,Icon])=><button type="button" key={id} className={activePage===id?'active':''} onClick={()=>onNavigate(id)}><Icon/>{label}</button>)}</nav><div className="profile"><div className="avatar">{profile?.photoUrl ? <img className="sidebar-profile-image" src={profile.photoUrl} alt="" /> : initials}</div><div><b>{name}</b><span>{isAdministrator()?'Administrador':'Discente'}</span></div><button type="button" onClick={logout} title="Sair da conta" aria-label="Sair da conta" className="logout-button"><LogOut/></button></div></aside>
}

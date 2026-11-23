import { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, Loader2, RefreshCw, Save, UserRound } from 'lucide-react';
import { getUser } from '../services/cognitoAuth';
import { getProfile, updateProfile } from '../services/profileApi';

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const fields = [
  ['name', 'Nome completo', 'text', 'Seu nome completo'],
  ['campus', 'Campus', 'text', 'Seu campus na UFERSA'],
  ['course', 'Curso', 'text', 'Seu curso na UFERSA'],
];

function unwrapProfile(value) {
  const data = value?.profile ?? value?.item ?? value?.data ?? value ?? {};
  return data && typeof data === 'object' ? data : {};
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const cognito = getUser() || {};
  const [form, setForm] = useState({
    name: cognito.name || '', email: cognito.email || '', campus: '', course: '', bio: '',
  });
  const [photo, setPhoto] = useState('');
  const [newPhoto, setNewPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const fileInput = useRef(null);
  const previewUrl = newPhoto?.preview || photo;
  const initials = (form.name || cognito.name || 'U').trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join('');

  async function load() {
    setLoading(true);
    setNotice(null);
    try {
      const data = unwrapProfile(await getProfile());
      setForm(current => ({
        ...current,
        name: data.name ?? data.nome ?? current.name,
        email: data.email ?? current.email,
        campus: data.campus ?? current.campus,
        course: data.course ?? data.curso ?? current.course,
        bio: data.bio ?? data.about ?? current.bio,
      }));
      setPhoto(data.photoDataUrl ?? '');
      setNewPhoto(null);
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function selectPhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!TYPES.includes(file.type)) {
      setNotice({ type: 'error', text: 'Selecione uma foto JPG, PNG ou WebP.' }); return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setNotice({ type: 'error', text: 'A foto deve ter no máximo 2 MB.' }); return;
    }
    try {
      const preview = await fileToDataUrl(file);
      setNewPhoto({ file, preview });
      setNotice(null);
    } catch (error) { setNotice({ type: 'error', text: error.message }); }
  }

  async function save(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setNotice({ type: 'error', text: 'Informe seu nome.' }); return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const payload = {
        name: form.name.trim(), campus: form.campus.trim(),
        course: form.course.trim(), bio: form.bio.trim(),
      };
      if (newPhoto) {
        // JSON upload: backend must decode this base64 and put the image in S3.
        payload.photoBase64 = newPhoto.preview;
      }
      const result = unwrapProfile(await updateProfile(payload));
      const returnedPhoto = result.photoDataUrl ?? '';
      if (returnedPhoto) setPhoto(returnedPhoto);
      if (newPhoto && !returnedPhoto) setPhoto(newPhoto.preview);
      setNewPhoto(null);
      setNotice({ type: 'success', text: 'Perfil atualizado. As alterações foram enviadas à API.' });
      window.dispatchEvent(new CustomEvent('ufersa-profile-updated', { detail: { name: payload.name, photoUrl: returnedPhoto || (newPhoto?.preview ?? photo) } }));
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally { setBusy(false); }
  }

  return <section className="user-profile-page">
    <div className="user-profile-intro"><h2>Meu perfil</h2><p>Atualize seus dados e escolha uma foto para seu perfil na UFERSA Resolve.</p></div>
    <form className="user-profile-card" onSubmit={save}>
      <div className="user-profile-photo-row">
        <div className="user-profile-picture">{previewUrl ? <img src={previewUrl} alt="Foto do perfil" /> : <span>{initials}</span>}</div>
        <div className="user-profile-photo-info">
          <strong>Foto de perfil</strong><p>Personalize sua foto. JPG, PNG ou WebP, até 2 MB.</p>
          <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" onChange={selectPhoto} hidden />
          <button type="button" className="user-profile-outline" onClick={() => fileInput.current?.click()} disabled={busy}><Camera size={16} /> Escolher foto</button>
          {newPhoto && <span className="user-profile-pending">Nova foto selecionada — salve para enviar ao S3.</span>}
        </div>
      </div>
      <div className="user-profile-divider" />
      <div className="user-profile-section-head"><UserRound size={19} /><div><h3>Informações pessoais</h3><p>Os dados serão salvos por meio da API de perfil.</p></div></div>
      <div className="user-profile-grid">
        <label>E-mail (Cognito)<input type="email" value={form.email} readOnly disabled title="E-mail definido pela autenticação Cognito" /></label>
        {fields.map(([key, label, type, placeholder]) => <label key={key}>{label}<input type={type} value={form[key]} placeholder={placeholder} onChange={e => setForm(old => ({ ...old, [key]: e.target.value }))} disabled={busy || loading} maxLength={key === 'email' ? 254 : 120} /></label>)}
        <label className="user-profile-wide">Sobre mim<textarea rows="4" placeholder="Conte um pouco sobre você..." value={form.bio} onChange={e => setForm(old => ({ ...old, bio: e.target.value }))} disabled={busy || loading} maxLength={500} /></label>
      </div>
      {notice && <div role="status" className={`user-profile-notice ${notice.type}`}>{notice.type === 'success' && <CheckCircle2 size={17} />}{notice.text}</div>}
      <div className="user-profile-actions"><button type="button" className="user-profile-outline" onClick={load} disabled={busy || loading}><RefreshCw size={16} /> {loading ? 'Carregando...' : 'Recarregar dados'}</button><button type="submit" className="user-profile-save" disabled={busy || loading}>{busy ? <Loader2 size={16} className="user-profile-spin" /> : <Save size={16} />}{busy ? 'Salvando...' : 'Salvar alterações'}</button></div>
    </form>
  </section>;
}

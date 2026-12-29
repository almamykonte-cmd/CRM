"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Activity, Bell, Building2, CalendarDays, ChevronDown, CircleHelp, LayoutDashboard, LogOut, Plus, Search, Settings, Users, Wrench, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Lead = {
  id: string; business_name: string | null; contact_name: string | null; phone: string | null;
  category: string | null; specialty: string | null; neighborhood: string | null;
  pipeline_stage: string | null; priority: string | null; created_at: string;
};
const stages = ["Tous les statuts", "nouveau", "a_contacter", "contact_etabli", "rendez_vous_fixe", "en_negociation", "partenaire_onboarde", "perdu"];
const stageLabels: Record<string, string> = { nouveau:"Nouveau", a_contacter:"À contacter", contact_etabli:"Contact établi", rendez_vous_fixe:"Rendez-vous fixé", en_negociation:"En négociation", partenaire_onboarde:"Partenaire onboardé", perdu:"Perdu" };
const categories = [{value:"vendeur_pieces",label:"Vendeur de pièces"},{value:"garage",label:"Garage"},{value:"mecanicien",label:"Mécanicien"},{value:"carrossier",label:"Carrossier"},{value:"peintre",label:"Peintre automobile"},{value:"electricien_auto",label:"Électricien auto"},{value:"autre",label:"Autre"}];

export default function Dashboard() {
  const [leads,setLeads] = useState<Lead[]>([]);
  const [loading,setLoading] = useState(true);
  const [search,setSearch] = useState("");
  const [stage,setStage] = useState(stages[0]);
  const [session,setSession] = useState<any>(null);
  const [authMode,setAuthMode] = useState<"login"|"signup">("login");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [authError,setAuthError] = useState("");
  const [authBusy,setAuthBusy] = useState(false);
  const [showForm,setShowForm] = useState(false);
  const [saving,setSaving] = useState(false);
  const [formError,setFormError] = useState("");
  const [form,setForm] = useState({business_name:"",contact_name:"",phone:"",category:"vendeur_pieces",specialty:"",neighborhood:"",address:"",priority:"normale",notes:""});

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,next) => setSession(next));
    return () => subscription.unsubscribe();
  }, []);

  async function loadLeads() {
    if (!supabase || !session) return;
    setLoading(true);
    const {data,error} = await supabase.from("leads").select("id,business_name,contact_name,phone,category,specialty,neighborhood,pipeline_stage,priority,created_at").order("created_at",{ascending:false}).limit(500);
    if (error) setFormError(error.message); else setLeads((data || []) as Lead[]);
    setLoading(false);
  }
  useEffect(() => { if (session) loadLeads(); else setLoading(false); }, [session]);

  async function authenticate(e: FormEvent) {
    e.preventDefault(); if (!supabase) return;
    setAuthBusy(true); setAuthError("");
    const result = authMode === "login"
      ? await supabase.auth.signInWithPassword({email,password})
      : await supabase.auth.signUp({email,password,options:{data:{full_name:email.split("@")[0]}}});
    if (result.error) setAuthError(result.error.message);
    else if (authMode === "signup" && !result.data.session) setAuthError("Compte créé. Vérifie ta boîte mail pour confirmer ton adresse avant de te connecter.");
    setAuthBusy(false);
  }
  async function saveLead(e: FormEvent) {
    e.preventDefault(); if (!supabase || !session?.user) return;
    setSaving(true); setFormError("");
    const {error} = await supabase.from("leads").insert({...form,created_by:session.user.id});
    if (error) setFormError(error.message);
    else { setShowForm(false); setForm({business_name:"",contact_name:"",phone:"",category:"vendeur_pieces",specialty:"",neighborhood:"",address:"",priority:"normale",notes:""}); await loadLeads(); }
    setSaving(false);
  }

  const filtered = useMemo(() => leads.filter(l => {
    const q=search.toLowerCase();
    const matches=[l.business_name,l.contact_name,l.phone,l.neighborhood,l.specialty].some(v=>(v||"").toLowerCase().includes(q));
    return matches && (stage===stages[0] || l.pipeline_stage===stage);
  }),[leads,search,stage]);
  const count = (s:string) => leads.filter(l=>l.pipeline_stage===s).length;
  const metrics = [
    {label:"Prospects enregistrés",value:leads.length,icon:Users,color:"#2563eb"},
    {label:"À contacter",value:count("a_contacter")+count("nouveau"),icon:Activity,color:"#d97706"},
    {label:"Rendez-vous fixés",value:count("rendez_vous_fixe"),icon:CalendarDays,color:"#7c3aed"},
    {label:"Partenaires onboardés",value:count("partenaire_onboarde"),icon:Building2,color:"#059669"}
  ];

  if (!supabase) return <main className="grid min-h-screen place-items-center p-6"><div className="rounded-2xl border bg-white p-8">Configuration Supabase manquante. Vérifie les variables d’environnement du projet.</div></main>;
  if (!session) return <main className="grid min-h-screen place-items-center bg-slate-100 p-5"><form onSubmit={authenticate} className="w-full max-w-md rounded-3xl border bg-white p-8 shadow-sm"><div className="mb-7 flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-700 text-xl font-bold text-white">P</div><div><h1 className="text-xl font-bold">Pièce Directe CRM</h1><p className="text-sm text-slate-500">Espace de gestion commerciale</p></div></div><h2 className="mb-1 text-lg font-semibold">{authMode==="login"?"Connexion":"Créer un compte"}</h2><p className="mb-6 text-sm text-slate-500">Connecte-toi pour accéder à la base de prospection.</p><label className="mb-2 block text-sm font-medium">Adresse e-mail</label><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mb-4 w-full rounded-xl border px-3 py-3 outline-blue-600"/><label className="mb-2 block text-sm font-medium">Mot de passe</label><input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mb-4 w-full rounded-xl border px-3 py-3 outline-blue-600"/>{authError&&<p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{authError}</p>}<button disabled={authBusy} className="w-full rounded-xl bg-blue-700 py-3 font-semibold text-white disabled:opacity-60">{authBusy?"Patiente…":authMode==="login"?"Se connecter":"Créer le compte"}</button><button type="button" onClick={()=>{setAuthMode(authMode==="login"?"signup":"login");setAuthError("");}} className="mt-4 w-full text-sm text-blue-700">{authMode==="login"?"Première utilisation ? Créer un compte":"Déjà inscrit ? Se connecter"}</button></form></main>;

  return <div className="min-h-screen md:flex">
    <aside className="w-full border-r border-slate-200 bg-white md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col"><div className="flex h-20 items-center gap-3 border-b px-6"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-700 text-lg font-bold text-white">P</div><div><div className="font-bold">Pièce Directe</div><div className="text-xs text-slate-500">Espace commercial</div></div></div><nav className="flex gap-2 overflow-x-auto p-4 md:flex-col"><div className="rounded-xl bg-blue-50 px-4 py-3 font-semibold text-blue-700"><LayoutDashboard className="mr-3 inline h-4 w-4"/> Tableau de bord</div><div className="rounded-xl px-4 py-3 text-slate-600"><Users className="mr-3 inline h-4 w-4"/> Prospects</div><div className="rounded-xl px-4 py-3 text-slate-600"><Building2 className="mr-3 inline h-4 w-4"/> Partenaires</div><div className="rounded-xl px-4 py-3 text-slate-600"><CalendarDays className="mr-3 inline h-4 w-4"/> Rendez-vous</div><div className="rounded-xl px-4 py-3 text-slate-600"><Wrench className="mr-3 inline h-4 w-4"/> Professionnels auto</div></nav><div className="mt-auto hidden border-t p-4 text-sm text-slate-500 md:block"><Settings className="mr-2 inline h-4 w-4"/> Paramètres <span className="float-right"><CircleHelp className="h-4 w-4"/></span></div></aside>
    <main className="w-full p-5 md:ml-64 md:p-9"><header className="mb-8 flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm text-slate-500">Gestion commerciale / Vue d'ensemble</p><h1 className="mt-1 text-2xl font-bold tracking-tight">Tableau de bord</h1><p className="mt-1 text-sm text-slate-500">Suivez votre prospection et le développement de votre réseau.</p></div><div className="flex items-center gap-3"><button className="rounded-xl border bg-white p-3 text-slate-600"><Bell className="h-5 w-5"/></button><div className="text-right text-xs text-slate-500">{session.user.email}</div><button onClick={()=>{ if (supabase) void supabase.auth.signOut(); }} className="rounded-xl border bg-white px-3 py-2 text-sm"><LogOut className="mr-2 inline h-4 w-4"/> Déconnexion</button></div></header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({label,value,icon:Icon,color})=><div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm text-slate-500">{label}</span><span className="rounded-xl p-2" style={{background:color+"14",color}}><Icon className="h-5 w-5"/></span></div><div className="mt-4 text-3xl font-bold">{loading?"…":value}</div><div className="mt-2 text-xs text-slate-400">Données du CRM</div></div>)}</section>
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3 border-b p-5"><div><h2 className="font-semibold">Base de prospection</h2><p className="mt-1 text-sm text-slate-500">Recherchez et filtrez les contacts commerciaux.</p></div><button onClick={()=>{setFormError("");setShowForm(true);}} className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white"><Plus className="mr-2 inline h-4 w-4"/> Nouveau prospect</button></div>
      <div className="flex flex-wrap gap-3 p-5"><div className="flex min-w-60 flex-1 items-center gap-2 rounded-xl border px-3"><Search className="h-4 w-4 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nom, téléphone, quartier, spécialité…" className="w-full py-2.5 text-sm outline-none"/></div><select value={stage} onChange={e=>setStage(e.target.value)} className="rounded-xl border bg-white px-3 py-2 text-sm">{stages.map(s=><option key={s} value={s}>{s==="Tous les statuts"?s:stageLabels[s]}</option>)}</select></div>
      {formError&&!showForm&&<p className="mx-5 mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{formError}</p>}
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Entreprise / contact</th><th className="px-5 py-3">Catégorie</th><th className="px-5 py-3">Téléphone</th><th className="px-5 py-3">Localisation</th><th className="px-5 py-3">Statut</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map(l=><tr key={l.id} className="hover:bg-slate-50"><td className="px-5 py-4"><div className="font-semibold">{l.business_name||"Sans nom"}</div><div className="text-xs text-slate-500">{l.contact_name||"Contact non renseigné"}</div></td><td className="px-5 py-4">{categories.find(c=>c.value===l.category)?.label||l.specialty||"—"}</td><td className="px-5 py-4">{l.phone||"—"}</td><td className="px-5 py-4">{l.neighborhood||"—"}</td><td className="px-5 py-4"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">{stageLabels[l.pipeline_stage||"nouveau"]||"Nouveau"}</span></td></tr>)}{!loading&&filtered.length===0&&<tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">Aucun prospect à afficher.</td></tr>}</tbody></table></div><div className="border-t px-5 py-3 text-xs text-slate-500">{loading?"Chargement…":filtered.length+" prospect(s) affiché(s)"} <span className="float-right">500 derniers contacts maximum</span></div></section>
    </main>
    {showForm&&<div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4"><form onSubmit={saveLead} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"><div className="mb-5 flex items-center justify-between"><div><h2 className="text-lg font-bold">Nouveau prospect</h2><p className="text-sm text-slate-500">Ajoute un vendeur ou un professionnel automobile.</p></div><button type="button" onClick={()=>setShowForm(false)} className="rounded-lg p-2 hover:bg-slate-100"><X/></button></div><div className="grid gap-4 sm:grid-cols-2">{[{label:"Nom de l'entreprise / atelier",key:"business_name",required:true},{label:"Nom du contact",key:"contact_name"},{label:"Téléphone",key:"phone"},{label:"Spécialité",key:"specialty"},{label:"Quartier",key:"neighborhood"},{label:"Adresse",key:"address"}].map(f=><label key={f.key} className="text-sm font-medium">{f.label}<input required={!!f.required} value={(form as any)[f.key]} onChange={e=>setForm({...form,[f.key]:e.target.value})} className="mt-1 w-full rounded-xl border px-3 py-2.5 font-normal"/></label>)}<label className="text-sm font-medium">Catégorie<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="mt-1 w-full rounded-xl border bg-white px-3 py-2.5 font-normal">{categories.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select></label><label className="text-sm font-medium">Priorité<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})} className="mt-1 w-full rounded-xl border bg-white px-3 py-2.5 font-normal"><option value="basse">Basse</option><option value="normale">Normale</option><option value="haute">Haute</option><option value="urgente">Urgente</option></select></label></div><label className="mt-4 block text-sm font-medium">Notes<textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} rows={3} className="mt-1 w-full rounded-xl border px-3 py-2.5 font-normal"/></label>{formError&&<p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{formError}</p>}<div className="mt-5 flex justify-end gap-3"><button type="button" onClick={()=>setShowForm(false)} className="rounded-xl border px-4 py-2.5">Annuler</button><button disabled={saving} className="rounded-xl bg-blue-700 px-5 py-2.5 font-semibold text-white disabled:opacity-60">{saving?"Enregistrement…":"Enregistrer le prospect"}</button></div></form></div>}
  </div>;
}

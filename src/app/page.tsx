"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, Bell, Building2, CalendarDays, ChevronDown, CircleHelp, LayoutDashboard, LogOut, Plus, Search, Settings, Users, Wrench } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Lead = {
  id: string;
  business_name: string | null;
  contact_name: string | null;
  phone: string | null;
  category: string | null;
  specialty: string | null;
  neighborhood: string | null;
  pipeline_stage: string | null;
  priority: string | null;
  created_at: string;
};

const stages = ["Tous les statuts", "nouveau", "a_contacter", "contact_etabli", "rendez_vous_fixe", "en_negociation", "partenaire_onboarde", "perdu"];
const stageLabels: Record<string, string> = {
  nouveau: "Nouveau", a_contacter: "À contacter", contact_etabli: "Contact établi",
  rendez_vous_fixe: "Rendez-vous fixé", en_negociation: "En négociation",
  partenaire_onboarde: "Partenaire onboardé", perdu: "Perdu"
};

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState(stages[0]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) { setLoading(false); return; }
      const { data, error } = await supabase.from("leads")
        .select("id,business_name,contact_name,phone,category,specialty,neighborhood,pipeline_stage,priority,created_at")
        .order("created_at", { ascending: false }).limit(100);
      if (active) {
        if (!error && data) setLeads(data as Lead[]);
        setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => leads.filter((lead) => {
    const q = search.toLowerCase();
    const matches = [lead.business_name, lead.contact_name, lead.phone, lead.neighborhood, lead.specialty].some(v => (v || "").toLowerCase().includes(q));
    return matches && (stage === stages[0] || lead.pipeline_stage === stage);
  }), [leads, search, stage]);

  const count = (s: string) => leads.filter(l => l.pipeline_stage === s).length;
  const metrics = [
    { label: "Prospects enregistrés", value: leads.length, icon: Users, color: "#2563eb" },
    { label: "À contacter", value: count("a_contacter") + count("nouveau"), icon: Activity, color: "#d97706" },
    { label: "Rendez-vous fixés", value: count("rendez_vous_fixe"), icon: CalendarDays, color: "#7c3aed" },
    { label: "Partenaires onboardés", value: count("partenaire_onboarde"), icon: Building2, color: "#059669" },
  ];

  return (
    <div className="min-h-screen md:flex">
      <aside className="w-full border-r border-slate-200 bg-white md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col">
        <div className="flex h-20 items-center gap-3 border-b px-6">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-700 text-lg font-bold text-white">P</div>
          <div><div className="font-bold">Pièce Directe</div><div className="text-xs text-slate-500">Espace commercial</div></div>
        </div>
        <nav className="flex gap-2 overflow-x-auto p-4 md:flex-col">
          <div className="rounded-xl bg-blue-50 px-4 py-3 font-semibold text-blue-700"><LayoutDashboard className="mr-3 inline h-4 w-4"/> Tableau de bord</div>
          <div className="rounded-xl px-4 py-3 text-slate-600"><Users className="mr-3 inline h-4 w-4"/> Prospects</div>
          <div className="rounded-xl px-4 py-3 text-slate-600"><Building2 className="mr-3 inline h-4 w-4"/> Partenaires</div>
          <div className="rounded-xl px-4 py-3 text-slate-600"><CalendarDays className="mr-3 inline h-4 w-4"/> Rendez-vous</div>
          <div className="rounded-xl px-4 py-3 text-slate-600"><Wrench className="mr-3 inline h-4 w-4"/> Professionnels auto</div>
        </nav>
        <div className="mt-auto hidden border-t p-4 text-sm text-slate-500 md:block"><Settings className="mr-2 inline h-4 w-4"/> Paramètres <span className="float-right"><CircleHelp className="h-4 w-4"/></span></div>
      </aside>

      <main className="w-full p-5 md:ml-64 md:p-9">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-sm text-slate-500">Gestion commerciale / Vue d'ensemble</p><h1 className="mt-1 text-2xl font-bold tracking-tight">Tableau de bord</h1><p className="mt-1 text-sm text-slate-500">Suivez votre prospection et le développement de votre réseau.</p></div>
          <div className="flex items-center gap-3"><button className="rounded-xl border bg-white p-3 text-slate-600"><Bell className="h-5 w-5"/></button><button className="flex items-center gap-2 rounded-xl border bg-white px-3 py-2 text-sm"><span className="grid h-8 w-8 place-items-center rounded-full bg-blue-100 font-semibold text-blue-700">AD</span> Administrateur <ChevronDown className="h-4 w-4"/></button></div>
        </header>

        {!supabase && <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">La connexion Supabase n'est pas encore configurée dans cet environnement.</div>}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map(({label,value,icon:Icon,color}) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm text-slate-500">{label}</span><span className="rounded-xl p-2" style={{background: color + "14", color}}><Icon className="h-5 w-5"/></span></div><div className="mt-4 text-3xl font-bold">{loading ? "…" : value}</div><div className="mt-2 text-xs text-slate-400">Données du CRM</div></div>)}
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5"><div><h2 className="font-semibold">Base de prospection</h2><p className="mt-1 text-sm text-slate-500">Recherchez et filtrez les contacts commerciaux.</p></div><button className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white"><Plus className="mr-2 inline h-4 w-4"/> Nouveau prospect</button></div>
          <div className="flex flex-wrap gap-3 p-5"><div className="flex min-w-60 flex-1 items-center gap-2 rounded-xl border px-3"><Search className="h-4 w-4 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nom, téléphone, quartier, spécialité…" className="w-full py-2.5 text-sm outline-none"/></div><select value={stage} onChange={e=>setStage(e.target.value)} className="rounded-xl border bg-white px-3 py-2 text-sm">{stages.map(s=><option key={s} value={s}>{s==="Tous les statuts" ? s : stageLabels[s]}</option>)}</select></div>
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Entreprise / contact</th><th className="px-5 py-3">Catégorie</th><th className="px-5 py-3">Téléphone</th><th className="px-5 py-3">Localisation</th><th className="px-5 py-3">Statut</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map(l=><tr key={l.id} className="hover:bg-slate-50"><td className="px-5 py-4"><div className="font-semibold">{l.business_name || "Sans nom"}</div><div className="text-xs text-slate-500">{l.contact_name || "Contact non renseigné"}</div></td><td className="px-5 py-4">{l.specialty || l.category || "—"}</td><td className="px-5 py-4">{l.phone || "—"}</td><td className="px-5 py-4">{l.neighborhood || "—"}</td><td className="px-5 py-4"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">{stageLabels[l.pipeline_stage || "nouveau"] || "Nouveau"}</span></td></tr>)}{!loading && filtered.length===0 && <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">Aucun prospect à afficher.</td></tr>}</tbody></table></div>
          <div className="border-t px-5 py-3 text-xs text-slate-500">{loading ? "Chargement…" : filtered.length + " prospect(s) affiché(s)"} <span className="float-right">100 derniers contacts maximum</span></div>
        </section>
      </main>
    </div>
  );
}

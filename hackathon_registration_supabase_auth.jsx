import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Loader2, LogIn, LogOut, UserPlus, CheckCircle2, Github, Mail, Users, CalendarDays, Sparkles, ShieldCheck, FileText, ArrowRight, Trash2 } from "lucide-react";

/**
 * -------------------------------------------------------------
 * Hackathon Registration Site (Single-file React App)
 * Auth & DB: Supabase (@supabase/supabase-js)
 * Styling: Tailwind + shadcn/ui + Framer Motion
 * -------------------------------------------------------------
 * HOW TO USE
 * 1) Replace SUPABASE_URL and SUPABASE_ANON_KEY below.
 * 2) In your Supabase project, run the SQL from the README notes (chat) to create the `registrations` table.
 * 3) (Optional) Enable Google OAuth in Supabase Auth settings and add your site URL to redirect URLs.
 * 4) Preview this file or drop into your React/Next.js project.
 * -------------------------------------------------------------
 */

// 🔧 Replace with your Supabase project keys
const SUPABASE_URL = "https://YOUR-PROJECT-REF.supabase.co"; // e.g., https://abcd1234.supabase.co
const SUPABASE_ANON_KEY = "YOUR-ANON-PUBLIC-KEY"; // from Project Settings → API → anon key

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const tracks = [
  { id: "ai", label: "AI & Data" },
  { id: "web3", label: "Web3 & FinTech" },
  { id: "health", label: "HealthTech" },
  { id: "climate", label: "Climate & Sustainability" },
  { id: "open", label: "Open Innovation" },
];

const rules = [
  "Original work only",
  "Max team size 4",
  "Respect code of conduct",
  "Submit before deadline",
];

function useAuth() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      setSession(data.session);
      setLoading(false);
    };
    init();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const user = session?.user ?? null;
  return { user, session, loading };
}

function BrandHeader() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-5xl mx-auto px-4 pt-8 pb-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 shadow-lg" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">SparkHack 2025</h1>
            <p className="text-sm text-muted-foreground">Build fast. Ship bold. Make it sparkle ✨</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <Badge variant="secondary" className="rounded-full"><CalendarDays className="h-3.5 w-3.5 mr-1"/>Nov 15–16, 2025</Badge>
          <Badge variant="outline" className="rounded-full"><Users className="h-3.5 w-3.5 mr-1"/>Onsite + Online</Badge>
        </div>
      </div>
    </motion.header>
  );
}

function AuthPanel({ user }: { user: any }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signUp = async () => {
    try {
      setBusy(true); setError(null);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) throw error;
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const signIn = async () => {
    try {
      setBusy(true); setError(null);
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      setBusy(true); setError(null);
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google" });
      if (error) throw error;
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  if (user) {
    return (
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Signed in as</p>
            <p className="font-medium">{user.email}</p>
          </div>
          <Button variant="outline" onClick={signOut}>
            <LogOut className="h-4 w-4 mr-2"/> Sign out
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardContent className="p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Full name</label>
            <Input value={fullName} onChange={(e)=>setFullName(e.target.value)} placeholder="Ada Lovelace"/>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Email</label>
            <Input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com"/>
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium">Password</label>
            <Input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="••••••••"/>
          </div>
        </div>
        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">{error}</div>
        )}
        <div className="flex flex-wrap gap-3">
          <Button onClick={signIn} disabled={busy}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <LogIn className="mr-2 h-4 w-4"/>}
            Sign in
          </Button>
          <Button variant="secondary" onClick={signUp} disabled={busy}>
            <UserPlus className="mr-2 h-4 w-4"/>
            Create account
          </Button>
          <Button variant="outline" onClick={signInWithGoogle} disabled={busy}>
            <Github className="mr-2 h-4 w-4"/>
            Continue with Google
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">By continuing you agree to the event rules & privacy policy.</p>
      </CardContent>
    </Card>
  );
}

function RegistrationForm({ user }: { user: any }) {
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    institution: "",
    team_name: "",
    team_size: "1",
    track: "ai",
    project_idea: "",
    agree_rules: false,
    members: [""],
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onField = (k: string, v: any) => setForm(prev => ({ ...prev, [k]: v }));

  const addMember = () => setForm(prev => ({ ...prev, members: [...prev.members, ""] }));
  const removeMember = (i: number) => setForm(prev => ({ ...prev, members: prev.members.filter((_, idx) => idx !== i) }));
  const setMember = (i: number, v: string) => setForm(prev => ({ ...prev, members: prev.members.map((m, idx) => idx === i ? v : m) }));

  const submit = async () => {
    if (!user) return;

    // Simple validation
    if (!form.full_name || !form.team_name || !form.project_idea) {
      setError("Please fill required fields: Full name, Team name, and Project idea.");
      return;
    }
    if (!form.agree_rules) {
      setError("Please accept the rules to continue.");
      return;
    }

    setSaving(true); setError(null); setSaved(false);
    try {
      const payload = {
        user_id: user.id,
        email: user.email,
        full_name: form.full_name,
        phone: form.phone,
        institution: form.institution,
        team_name: form.team_name,
        team_size: parseInt(form.team_size || "1", 10),
        track: form.track,
        project_idea: form.project_idea,
        members: form.members.filter(Boolean),
      };
      const { error } = await supabase.from("registrations").upsert(payload, { onConflict: "user_id" });
      if (error) throw error;
      setSaved(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardContent className="p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold">Registration</h3>
          <p className="text-sm text-muted-foreground">One submission per account. You can edit anytime before the deadline.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Full name *</label>
            <Input value={form.full_name} onChange={(e)=>onField("full_name", e.target.value)} placeholder="Your name"/>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Phone</label>
            <Input value={form.phone} onChange={(e)=>onField("phone", e.target.value)} placeholder="e.g., +91 98765 43210"/>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Institution / Company</label>
            <Input value={form.institution} onChange={(e)=>onField("institution", e.target.value)} placeholder="Your college or org"/>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Team name *</label>
            <Input value={form.team_name} onChange={(e)=>onField("team_name", e.target.value)} placeholder="Creative team name"/>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Team size</label>
            <Select value={form.team_size} onValueChange={(v)=>onField("team_size", v)}>
              <SelectTrigger><SelectValue placeholder="Select"/></SelectTrigger>
              <SelectContent>
                {[1,2,3,4].map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Track</label>
            <Select value={form.track} onValueChange={(v)=>onField("track", v)}>
              <SelectTrigger><SelectValue placeholder="Choose a track"/></SelectTrigger>
              <SelectContent>
                {tracks.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium">Project idea *</label>
            <Textarea rows={5} value={form.project_idea} onChange={(e)=>onField("project_idea", e.target.value)} placeholder="What will you build?"/>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Checkbox id="agree" checked={form.agree_rules} onCheckedChange={(v)=>onField("agree_rules", Boolean(v))}/>
            <label htmlFor="agree" className="text-sm">I have read & agree to the event rules.</label>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {rules.map(r => (
              <div key={r} className="text-xs text-muted-foreground bg-muted/40 rounded-xl px-3 py-2">{r}</div>
            ))}
          </div>
        </div>

        <Separator/>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium flex items-center"><Users className="h-4 w-4 mr-2"/> Team members (optional)</h4>
            <Button variant="outline" size="sm" onClick={addMember}><UserPlus className="h-3.5 w-3.5 mr-1"/> Add</Button>
          </div>
          <div className="grid gap-3">
            {form.members.map((m, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input value={m} onChange={(e)=>setMember(i, e.target.value)} placeholder={`Member ${i+1} full name`}/>
                {i>0 && (
                  <Button variant="ghost" size="icon" onClick={()=>removeMember(i)} aria-label="Remove member">
                    <Trash2 className="h-4 w-4"/>
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">{error}</div>}
        {saved && (
          <div className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl p-3 flex items-center">
            <CheckCircle2 className="h-4 w-4 mr-2"/> Registration saved. You can update anytime.
          </div>
        )}

        <div className="flex justify-end">
          <Button onClick={submit} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <FileText className="mr-2 h-4 w-4"/>}
            Save registration
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function MyRegistration({ user }: { user: any }) {
  const [record, setRecord] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("registrations")
        .select("*")
        .eq("user_id", user.id)
        .single();
      if (mounted) {
        setRecord(data ?? null);
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [user]);

  if (!user) return null;

  return (
    <Card className="border-0 shadow-lg">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">My submission</h3>
          <Badge variant="secondary" className="rounded-full"><ShieldCheck className="h-3.5 w-3.5 mr-1"/> {record ? "Submitted" : "Draft"}</Badge>
        </div>
        {loading ? (
          <div className="text-sm text-muted-foreground flex items-center"><Loader2 className="h-4 w-4 mr-2 animate-spin"/> Loading...</div>
        ) : record ? (
          <div className="grid md:grid-cols-2 gap-3 text-sm">
            <div><span className="font-medium">Team:</span> {record.team_name} ({record.team_size})</div>
            <div><span className="font-medium">Track:</span> {tracks.find(t=>t.id===record.track)?.label || record.track}</div>
            <div className="md:col-span-2"><span className="font-medium">Idea:</span> {record.project_idea}</div>
            {Array.isArray(record.members) && record.members.length > 0 && (
              <div className="md:col-span-2">
                <span className="font-medium">Members:</span> {record.members.filter(Boolean).join(", ")}
              </div>
            )}
            <div className="text-xs text-muted-foreground md:col-span-2">Submitted by {record.full_name} • {record.email}</div>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">No submission found yet. Fill the form and save.</div>
        )}
      </CardContent>
    </Card>
  );
}

function LandingHero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="max-w-5xl mx-auto px-4"
    >
      <Card className="border-0 shadow-xl overflow-hidden">
        <CardContent className="p-0">
          <div className="grid md:grid-cols-2">
            <div className="p-8 md:p-10">
              <Badge className="rounded-full mb-3 w-fit"><Sparkles className="h-3.5 w-3.5 mr-1"/> Registrations Open</Badge>
              <h2 className="text-3xl font-bold leading-tight">Dream it. Build it. Ship it in 24 hours.</h2>
              <p className="text-muted-foreground mt-3">Join hundreds of builders to prototype ambitious ideas across AI, fintech, health, climate and more. Food, mentors & swag included.</p>
              <ul className="mt-5 grid gap-2 text-sm">
                <li className="flex items-center"><CheckCircle2 className="h-4 w-4 mr-2"/> Free to participate</li>
                <li className="flex items-center"><CheckCircle2 className="h-4 w-4 mr-2"/> Teams up to 4</li>
                <li className="flex items-center"><CheckCircle2 className="h-4 w-4 mr-2"/> Cash prizes & goodies</li>
              </ul>
            </div>
            <div className="bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white p-8 md:p-10 flex items-center">
              <div>
                <h3 className="text-xl font-semibold mb-2">Key dates</h3>
                <ul className="text-white/90 text-sm space-y-2">
                  <li className="flex items-center"><CalendarDays className="h-4 w-4 mr-2"/> Registration closes: Nov 10, 2025</li>
                  <li className="flex items-center"><CalendarDays className="h-4 w-4 mr-2"/> Hackathon: Nov 15–16, 2025</li>
                  <li className="flex items-center"><CalendarDays className="h-4 w-4 mr-2"/> Demo Day: Nov 16, 2025</li>
                </ul>
                <Button className="mt-5 bg-white text-gray-900 hover:bg-white/90">View Tracks <ArrowRight className="h-4 w-4 ml-2"/></Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  );
}

export default function App() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <BrandHeader/>

      <main className="max-w-5xl mx-auto px-4 pb-20 space-y-8">
        <LandingHero/>

        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="grid md:grid-cols-5 gap-6"
        >
          <div className="md:col-span-2 space-y-4">
            <AuthPanel user={user}/>
            <Card className="border-0">
              <CardContent className="p-6 space-y-3">
                <h3 className="text-sm font-semibold">Why join?</h3>
                <p className="text-sm text-muted-foreground">Mentorship, resources, food & fun. Meet founders and ship a project you’re proud of.</p>
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-3 space-y-6">
            {loading ? (
              <Card className="border-0 shadow-lg"><CardContent className="p-6 text-sm text-muted-foreground flex items-center"><Loader2 className="h-4 w-4 mr-2 animate-spin"/> Loading auth...</CardContent></Card>
            ) : user ? (
              <Tabs defaultValue="form" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="form">Registration</TabsTrigger>
                  <TabsTrigger value="mine">My submission</TabsTrigger>
                </TabsList>
                <TabsContent value="form" className="mt-4">
                  <RegistrationForm user={user}/>
                </TabsContent>
                <TabsContent value="mine" className="mt-4">
                  <MyRegistration user={user}/>
                </TabsContent>
              </Tabs>
            ) : (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-1">Create an account to register</h3>
                  <p className="text-sm text-muted-foreground">Sign in above, then complete the registration form. Takes ~2 minutes.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </motion.section>

        <footer className="text-center text-xs text-muted-foreground pt-8">
          Built with Supabase • © 2025 SparkHack
        </footer>
      </main>
    </div>
  );
}

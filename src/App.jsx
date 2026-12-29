import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithCustomToken,
  signInAnonymously,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  LayoutDashboard,
  BookOpen,
  Mic,
  MicOff,
  HelpCircle,
  Shield,
  Volume2,
  Play,
  RotateCcw,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Upload,
  LogOut,
  Settings,
  Flame,
  Trophy,
  Target,
  Sparkles,
  Lock,
  Check,
  X,
  Plus,
  Image as ImageIcon
} from 'lucide-react';

// ==========================================
// 1. FIREBASE CONFIGURATION
// ==========================================
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDummyKey',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'bijoy-nihongo-lab-9a7cd.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'bijoy-nihongo-lab-9a7cd',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'bijoy-nihongo-lab-9a7cd.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1234567890',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:1234567890:web:abcdef123456'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'bijoy-nihongo-lab';

// ==========================================
// 2. CONSTANTS & HELPERS
// ==========================================
const BOOK_PARTS = [
  { id: 'starter', name: 'Starter (A1)' },
  { id: 'elementary1', name: 'Elementary 1 (A2 পার্ট ১)' },
  { id: 'elementary2', name: 'Elementary 2 (A2)' },
  { id: 'preint', name: 'Pre-Intermediate (A2/B1)' }
];

const LESSONS = Array.from({ length: 18 }, (_, i) => i + 1);

const JFT_SECTIONS = [
  { id: 'all', label: 'সকল সেকশন (৪টি সেকশন)' },
  { id: 'vocab_script', label: 'লিপি ও শব্দভাণ্ডার (কান্জি/ভোকাবুলারি)' },
  { id: 'conv_grammar', label: 'কথোপকথন ও ব্যাকরণ (গ্রামার)' },
  { id: 'listening', label: 'শ্রবণ দক্ষতা (লিসেনিং)' },
  { id: 'reading', label: 'পাঠ বোধগম্যতা (রিডিং)' }
];

const ADMIN_EMAIL = 'hmdbijoy43@gmail.com';

const speakJapanese = (text) => {
  if (!text || typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = 'ja-JP';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  } catch (e) {
    console.error('TTS error:', e);
  }
};

const calcSimilarity = (a, b) => {
  const s1 = String(a || '').replace(/[\s。、！？.,!?]/g, '').toLowerCase();
  const s2 = String(b || '').replace(/[\s。、！？.,!?]/g, '').toLowerCase();
  if (!s1 || !s2) return 0;
  if (s1 === s2) return 100;
  let matches = 0;
  for (const ch of s1) {
    if (s2.includes(ch)) matches++;
  }
  return Math.min(100, Math.round((matches / Math.max(s1.length, s2.length)) * 100));
};

// ==========================================
// 3. MAIN APP COMPONENT
// ==========================================
export default function App() {
  const [authUser, setAuthUser] = useState(null);
  const [userDoc, setUserDoc] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState(null);

  const [usersList, setUsersList] = useState([]);
  const [cards, setCards] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [jftQuestions, setJftQuestions] = useState([]);
  const [interviewQuestions, setInterviewQuestions] = useState([]);

  const notify = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
      setAuthLoading(false);
      if (u) {
        const ref = doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', u.uid);
        onSnapshot(ref, (snap) => {
          if (snap.exists()) setUserDoc({ id: snap.id, ...snap.data() });
        });
      } else {
        setUserDoc(null);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authUser) return;
    const base = ['artifacts', appId, 'public', 'data'];
    const u1 = onSnapshot(collection(db, ...base, 'bnl_users'), (s) => setUsersList(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u2 = onSnapshot(collection(db, ...base, 'bnl_cards'), (s) => setCards(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u3 = onSnapshot(collection(db, ...base, 'bnl_conversations'), (s) => setConversations(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u4 = onSnapshot(collection(db, ...base, 'bnl_jft_questions'), (s) => setJftQuestions(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u5 = onSnapshot(collection(db, ...base, 'bnl_interview_questions'), (s) => setInterviewQuestions(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return () => { u1(); u2(); u3(); u4(); u5(); };
  }, [authUser]);

  const updateUserDoc = async (patch) => {
    if (!authUser) return;
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', authUser.uid), patch, { merge: true });
  };

  const handleLogout = async () => {
    await auth.signOut();
    setUserDoc(null);
    setShowSettings(false);
  };

  const isAdmin = userDoc?.role === 'admin' || userDoc?.email === ADMIN_EMAIL;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0b1f3f] text-white flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="text-2xl font-extrabold">ビジョイ日本語ラボ</div>
          <div className="text-xs text-blue-200">লোড হচ্ছে...</div>
        </div>
      </div>
    );
  }

  if (!authUser || !userDoc) {
    return <AuthScreen notify={notify} />;
  }

  if (userDoc.status === 'blocked') {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center space-y-4 border shadow">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-extrabold text-slate-900">আপনার একাউন্ট ব্লক করা হয়েছে</h2>
          <p className="text-sm text-slate-500">এডমিনের সাথে যোগাযোগ করুন।</p>
          <button type="button" onClick={handleLogout} className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold cursor-pointer">লগআউট</button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
    { id: 'learn', label: 'শিখি', icon: BookOpen },
    { id: 'conversation', label: 'কনভারসেশন', icon: Mic },
    { id: 'jft', label: 'JFT- Mock Test', icon: Target },
    { id: 'interview', label: 'ভাইবা (Voice)', icon: Trophy },
    ...(isAdmin ? [{ id: 'admin', label: 'এডমিন প্যানেল', icon: Shield }] : [])
  ];

  return (
    <div className="min-h-screen bg-[#f0f5fb] text-slate-800 pb-16">
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl text-sm font-bold text-white flex items-center gap-2 ${toast.type === 'error' ? 'bg-rose-600' : 'bg-emerald-600'}`}>
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="bg-[#0b1f3f] text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-extrabold text-xl shadow">ビ</div>
            <div>
              <div className="font-extrabold text-base leading-tight">ビジョイ日本語ラボ</div>
              <div className="text-[11px] text-amber-200">Bijoy Nihongo Lab</div>
            </div>
          </div>

          <nav className="flex items-center bg-[#152d54] p-1 rounded-full overflow-x-auto max-w-full gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition cursor-pointer ${active ? 'bg-white text-[#0b1f3f] shadow' : 'text-blue-100 hover:text-white'}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="flex items-center gap-2 bg-[#152d54] hover:bg-[#1e3d70] px-3 py-1.5 rounded-full transition cursor-pointer"
          >
            {userDoc.photoUrl ? (
              <img src={userDoc.photoUrl} alt={userDoc.name} className="w-8 h-8 rounded-full object-cover border border-white/30" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-extrabold text-xs">
                {(userDoc.name || 'U')[0]}
              </div>
            )}
            <span className="text-xs font-bold hidden sm:inline max-w-[110px] truncate">{userDoc.name}</span>
            <Settings className="w-4 h-4 text-blue-200" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && <DashboardView user={userDoc} cards={cards} setActiveTab={setActiveTab} />}
        {activeTab === 'learn' && <LearnView cards={cards} />}
        {activeTab === 'conversation' && <ConversationView conversations={conversations} notify={notify} />}
        {activeTab === 'jft' && <JftMockTestView jftQuestions={jftQuestions} cards={cards} conversations={conversations} user={userDoc} updateUserDoc={updateUserDoc} notify={notify} />}
        {activeTab === 'interview' && <VoiceInterviewView interviewQuestions={interviewQuestions} notify={notify} />}
        {activeTab === 'admin' && isAdmin && (
          <AdminPanel
            usersList={usersList}
            cards={cards}
            conversations={conversations}
            jftQuestions={jftQuestions}
            interviewQuestions={interviewQuestions}
            notify={notify}
          />
        )}
      </main>

      {showSettings && (
        <SettingsModal
          user={userDoc}
          onClose={() => setShowSettings(false)}
          updateUserDoc={updateUserDoc}
          onLogout={handleLogout}
          notify={notify}
        />
      )}
    </div>
  );
}

// ==========================================
// 4. AUTH SCREEN
// ==========================================
function AuthScreen({ notify }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim()) return notify('ইমেইল লিখুন', 'error');
    setLoading(true);
    try {
      const cred = await signInAnonymously(auth);
      const isAdm = email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', cred.user.uid),
        {
          name: name.trim() || email.split('@')[0],
          email: email.trim().toLowerCase(),
          role: isAdm ? 'admin' : 'student',
          status: 'approved',
          todayPractice: 0,
          totalAttempts: 0,
          avgScore: 0,
          recentPractice: [],
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );
      notify('স্বাগতম! লগইন সফল হয়েছে।');
    } catch (err) {
      console.error(err);
      notify('লগইনে সমস্যা হয়েছে।', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1f3f] via-[#122e5c] to-[#1e40af] flex items-center justify-center p-4">
      <form onSubmit={handleLogin} className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-5">
        <div className="text-center space-y-1">
          <div className="w-14 h-14 rounded-2xl bg-[#0b1f3f] text-white font-extrabold text-2xl flex items-center justify-center mx-auto">ビ</div>
          <h1 className="text-2xl font-extrabold text-slate-900">ビジョイ日本語ラボ</h1>
          <p className="text-xs text-slate-500">Bijoy Nihongo Lab — লগইন করুন</p>
        </div>
        <div className="space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="আপনার নাম" className="w-full px-4 py-3 rounded-xl border text-sm" />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="আপনার ইমেইল (example@gmail.com)" className="w-full px-4 py-3 rounded-xl border text-sm" />
        </div>
        <button disabled={loading} type="submit" className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm cursor-pointer">
          {loading ? 'প্রবেশ করছে...' : 'প্রবেশ করুন'}
        </button>
      </form>
    </div>
  );
}

// ==========================================
// 5. DASHBOARD
// ==========================================
function DashboardView({ user, cards, setActiveTab }) {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#0d2b5c] via-[#173f7e] to-[#1e54a6] text-white p-6 md:p-8 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-400/20 text-amber-200 text-xs font-bold">Irodori ৭২ লেসন প্রোগ্রাম</span>
          <h1 className="text-2xl md:text-3xl font-extrabold">স্বাগতম, {user?.name}!</h1>
          <p className="text-xs text-blue-100">আজকের লক্ষ্য পূরণ করুন এবং JFT- Mock Test ও ভাইবা অনুশীলন করুন।</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setActiveTab('jft')} className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm cursor-pointer">JFT- Mock Test →</button>
          <button type="button" onClick={() => setActiveTab('interview')} className="px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm cursor-pointer">ভাইবা অনুশীলন →</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border shadow-sm">
          <div className="text-xs text-slate-500 font-bold">আজকের অনুশীলন</div>
          <div className="text-3xl font-extrabold text-blue-700 mt-1">{user?.todayPractice || 0} টি</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border shadow-sm">
          <div className="text-xs text-slate-500 font-bold">মোট পরীক্ষা/চেষ্টা</div>
          <div className="text-3xl font-extrabold text-purple-700 mt-1">{user?.totalAttempts || 0} বার</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border shadow-sm">
          <div className="text-xs text-slate-500 font-bold">গড় স্কোর</div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-1">{user?.avgScore || 0}%</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border shadow-sm">
          <div className="text-xs text-slate-500 font-bold">মোট কার্ড ভাণ্ডার</div>
          <div className="text-3xl font-extrabold text-indigo-700 mt-1">{cards.length} টি</div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 6. LEARN VIEW
// ==========================================
function LearnView({ cards = [] }) {
  const [book, setBook] = useState('starter');
  const [lesson, setLesson] = useState(1);
  const [type, setType] = useState('vocab');
  const [idx, setIdx] = useState(0);

  const filtered = useMemo(
    () => cards.filter((c) => (c.level || 'starter') === book && Number(c.lesson) === Number(lesson) && (c.type || 'vocab') === type),
    [cards, book, lesson, type]
  );

  const current = filtered[idx] || null;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <select value={book} onChange={(e) => { setBook(e.target.value); setIdx(0); }} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-slate-50">
            {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => { setLesson(Number(e.target.value)); setIdx(0); }} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-slate-50">
            {LESSONS.map((n) => <option key={n} value={n}>অধ্যায় {n}</option>)}
          </select>
        </div>
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
          <button type="button" onClick={() => { setType('vocab'); setIdx(0); }} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${type === 'vocab' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>ভোকাবুলারি</button>
          <button type="button" onClick={() => { setType('kanji'); setIdx(0); }} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${type === 'kanji' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>কাঞ্জি</button>
        </div>
      </div>

      {!current ? (
        <div className="bg-white rounded-3xl p-10 border text-center text-sm text-slate-500">এই অধ্যায়ে এখনো কোনো কার্ড যুক্ত করা হয়নি।</div>
      ) : (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-10 border-2 border-blue-100 text-center space-y-4 shadow-sm">
          <div className="text-xs font-bold text-slate-400">কার্ড {idx + 1} / {filtered.length}</div>
          <div className="text-5xl font-extrabold text-slate-900">{current.jp}</div>
          {current.kanji && <div className="inline-block px-4 py-1.5 rounded-2xl bg-indigo-50 text-indigo-700 text-lg font-bold">কাঞ্জি: {current.kanji}</div>}
          <div className="text-xl font-bold text-emerald-700">{current.bn}</div>
          <div className="pt-4 flex justify-center gap-2 flex-wrap">
            <button type="button" onClick={() => setIdx((i) => Math.max(0, i - 1))} className="px-4 py-2.5 rounded-xl bg-slate-200 text-xs font-bold cursor-pointer">আগেরটি</button>
            <button type="button" onClick={() => speakJapanese(current.jp)} className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"><Volume2 className="w-4 h-4" /> শুনুন</button>
            <button type="button" onClick={() => setIdx((i) => Math.min(filtered.length - 1, i + 1))} className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">পরেরটি</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 7. CONVERSATION VIEW
// ==========================================
function ConversationView({ conversations = [], notify }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [score, setScore] = useState(null);

  const current = conversations[selectedIdx] || null;

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('আপনার ব্রাউজারে স্পিচ রিকগনিশন সাপোর্ট করে না।', 'error');
    const rec = new SR();
    rec.lang = 'ja-JP';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || '';
      setSpokenText(text);
      if (current?.jp) setScore(calcSimilarity(text, current.jp));
    };
    rec.start();
  };

  return (
    <div className="grid lg:grid-cols-12 gap-5">
      <div className="lg:col-span-4 bg-white rounded-3xl p-4 border space-y-2 max-h-[520px] overflow-y-auto">
        <div className="text-sm font-extrabold text-slate-800 pb-2 border-b">কনভারসেশন তালিকা ({conversations.length})</div>
        {conversations.length === 0 && <div className="text-xs text-slate-400 py-4 text-center">কোনো কনভারসেশন নেই।</div>}
        {conversations.map((c, i) => (
          <button key={c.id} type="button" onClick={() => { setSelectedIdx(i); setSpokenText(''); setScore(null); }} className={`w-full text-left p-3 rounded-2xl text-xs font-bold border transition cursor-pointer ${i === selectedIdx ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'}`}>
            <div>{c.jp}</div>
            <div className={`text-[11px] mt-0.5 ${i === selectedIdx ? 'text-blue-100' : 'text-slate-500'}`}>{c.bn}</div>
          </button>
        ))}
      </div>

      <div className="lg:col-span-8 bg-white rounded-3xl p-6 border space-y-5">
        {!current ? (
          <div className="text-center text-sm text-slate-400 py-10">বাম পাশ থেকে একটি বাক্য সিলেক্ট করুন।</div>
        ) : (
          <>
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800">আদর্শ বাক্য</span>
                <button type="button" onClick={() => speakJapanese(current.jp)} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"><Volume2 className="w-3.5 h-3.5" /> শুনুন</button>
              </div>
              <div className="text-2xl font-extrabold text-slate-900">{current.jp}</div>
              <div className="text-sm font-bold text-slate-700">{current.bn}</div>
            </div>

            <div className="text-center space-y-3 py-4">
              <button type="button" onClick={startVoice} className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center text-white shadow-lg transition cursor-pointer ${listening ? 'bg-rose-600 animate-pulse' : 'bg-blue-600 hover:bg-blue-700'}`}>
                {listening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
              </button>
              <div className="text-xs font-bold text-slate-600">{listening ? 'শুনছি... জাপানিতে বলুন' : 'কথা বলতে মাইক্রোফোনে চাপ দিন'}</div>
            </div>

            {spokenText && (
              <div className="p-4 rounded-2xl bg-slate-50 border space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span>আপনি বলেছেন:</span>
                  {score !== null && <span className="text-emerald-700">উচ্চারণ মিল: {score}%</span>}
                </div>
                <div className="text-base font-extrabold text-slate-900">{spokenText}</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 8. VOICE INTERVIEW VIEW
// ==========================================
function VoiceInterviewView({ interviewQuestions = [], notify }) {
  const sorted = useMemo(() => [...interviewQuestions].sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999)), [interviewQuestions]);
  const [idx, setIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  const current = sorted[idx] || null;

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('আপনার ব্রাউজারে স্পিচ রিকগনিশন নেই।', 'error');
    const rec = new SR();
    rec.lang = 'ja-JP';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => setTranscript(e.results?.[0]?.[0]?.transcript || '');
    rec.start();
  };

  return (
    <div className="grid lg:grid-cols-12 gap-5">
      <div className="lg:col-span-4 bg-white rounded-3xl p-4 border space-y-2 max-h-[560px] overflow-y-auto">
        <div className="text-sm font-extrabold text-slate-900 pb-2 border-b">ভাইবা প্রশ্ন চার্ট ({sorted.length})</div>
        {sorted.length === 0 && <div className="text-xs text-slate-400 py-6 text-center">এডমিন প্যানেল থেকে ভাইবা প্রশ্ন যুক্ত করুন।</div>}
        {sorted.map((q, i) => (
          <button key={q.id} type="button" onClick={() => { setIdx(i); setTranscript(''); speakJapanese(q.question); }} className={`w-full text-left p-3 rounded-2xl border text-xs transition cursor-pointer ${i === idx ? 'bg-[#0b1f3f] text-white border-[#0b1f3f]' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'}`}>
            <div className="font-extrabold">#{q.order || i + 1} [{q.category || 'সাধারণ'}] {q.question}</div>
            <div className={`text-[11px] mt-0.5 ${i === idx ? 'text-blue-200' : 'text-slate-500'}`}>{q.bengali}</div>
          </button>
        ))}
      </div>

      <div className="lg:col-span-8 bg-white rounded-3xl p-6 border space-y-5">
        {!current ? (
          <div className="text-center text-sm text-slate-400 py-10">চার্ট থেকে একটি প্রশ্ন নির্বাচন করুন।</div>
        ) : (
          <>
            <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-blue-700">প্রশ্ন ও বাংলা অর্থ</span>
                <button type="button" onClick={() => speakJapanese(current.question)} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"><Play className="w-3.5 h-3.5" /> প্রশ্ন শুনুন</button>
              </div>
              <div className="text-2xl font-extrabold text-slate-900">{current.question}</div>
              <div className="text-sm font-bold text-slate-600">{current.bengali}</div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={startVoice} className={`px-5 py-3 rounded-2xl text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer ${listening ? 'bg-rose-600 animate-pulse' : 'bg-emerald-600 hover:bg-emerald-700'}`}>
                <Mic className="w-4 h-4" /> {listening ? 'শুনছি...' : 'উত্তর দিন / কথা বলুন'}
              </button>
              <button type="button" onClick={() => { setIdx((i) => Math.min(sorted.length - 1, i + 1)); setTranscript(''); }} className="px-5 py-3 rounded-2xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">
                পরের প্রশ্ন →
              </button>
            </div>

            {transcript && (
              <div className="p-4 rounded-2xl bg-slate-50 border text-sm font-bold text-slate-900">
                <span className="text-xs text-slate-500 block mb-1">আপনার উত্তর:</span>
                {transcript}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <div className="text-xs font-extrabold text-emerald-800">আদর্শ উত্তর</div>
                <div className="text-sm font-extrabold text-slate-900">{current.modelAnswer}</div>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                <div className="text-xs font-extrabold text-amber-800">টিপস</div>
                <div className="text-xs font-bold text-slate-700">{current.tips || 'স্পষ্ট ও ভদ্রভাবে উত্তর দিন।'}</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 9. JFT- MOCK TEST VIEW (NO DEMO QUESTIONS)
// ==========================================
function JftMockTestView({ jftQuestions = [], user, updateUserDoc, notify }) {
  const [studentName, setStudentName] = useState(user?.name || '');
  const [selectedBook, setSelectedBook] = useState('starter');
  const [selectedChapters, setSelectedChapters] = useState([1, 2, 3, 4, 5]);
  const [section, setSection] = useState('all');

  const [jftConfig, setJftConfig] = useState({ password: '' });
  const [passwordInput, setPasswordInput] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [answersMap, setAnswersMap] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);

  useEffect(() => {
    const unsubCfg = onSnapshot(
      doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() || {};
          setJftConfig({ password: String(data.password || '') });
          if (!data.password) setIsUnlocked(true);
        } else {
          setIsUnlocked(true);
        }
      },
      () => setIsUnlocked(true)
    );
    return () => unsubCfg();
  }, []);

  useEffect(() => {
    if (user?.name && !studentName) setStudentName(user.name);
  }, [user?.name]);

  const toggleChapter = (n) => {
    setSelectedChapters((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n].sort((a, b) => a - b)));
  };

  const handleStartExam = () => {
    const pool = jftQuestions.filter((q) => {
      const bookOk = (q.book || 'starter') === selectedBook;
      const chOk = selectedChapters.length === 0 || selectedChapters.includes(Number(q.lesson));
      const secOk = section === 'all' || q.section === section;
      return bookOk && chOk && secOk;
    });
    if (pool.length === 0) return notify('এই বই/অধ্যায়/সেকশনে কোনো প্রশ্ন নেই! এডমিন প্যানেল থেকে প্রশ্ন আপলোড করুন।', 'error');
    const shuffled = [...pool].sort(() => Math.random() - 0.5).map((q) => {
      const opts = Array.isArray(q.options) ? q.options.slice(0, 3) : [];
      const correctText = opts[Number(q.correctIndex) || 0] || opts[0] || '';
      const reshuffled = [...opts].sort(() => Math.random() - 0.5);
      return { ...q, options: reshuffled, correctIndex: Math.max(0, reshuffled.indexOf(correctText)) };
    });
    setQuestions(shuffled);
    setAnswersMap({});
    setSubmitted(false);
    setShowCertificate(false);
  };

  const totalCount = questions.length;
  const todayDateBn = new Date().toLocaleDateString('bn-BD');
  const currentBookLabel = BOOK_PARTS.find((b) => b.id === selectedBook)?.name || 'সব বই';

  const evalSummary = useMemo(() => {
    let correctCount = 0;
    let wrongCount = 0;
    const secStats = {
      vocab_script: { correct: 0, total: 0, maxScale: 65, jp: '文字と語彙', en: 'Script and Vocabulary' },
      conv_grammar: { correct: 0, total: 0, maxScale: 60, jp: '会話と表現', en: 'Conversation and Expression' },
      listening: { correct: 0, total: 0, maxScale: 60, jp: '聴解', en: 'Listening Comprehension' },
      reading: { correct: 0, total: 0, maxScale: 65, jp: '読解', en: 'Reading Comprehension' }
    };

    const items = questions.map((q) => {
      const picked = answersMap[q.id];
      const isCorrect = picked !== undefined && picked === q.correctIndex;
      const sk = secStats[q.section] ? q.section : 'vocab_script';
      secStats[sk].total += 1;
      if (isCorrect) {
        correctCount++;
        secStats[sk].correct += 1;
      } else if (picked !== undefined) {
        wrongCount++;
      }
      return { q, picked, isCorrect };
    });

    const scaleScore = totalCount > 0 ? Math.max(10, Math.round((250 * correctCount) / totalCount)) : 10;
    const accuracyPct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const isPassed = scaleScore >= 200;
    return { items, correctCount, wrongCount, scaleScore, accuracyPct, isPassed, secStats };
  }, [questions, answersMap, totalCount]);

  const handleSubmitExam = async () => {
    setSubmitted(true);
    setShowCertificate(true);
    const prevAttempts = Number(user?.totalAttempts) || 0;
    const prevAvg = Number(user?.avgScore) || 0;
    const newAttempts = prevAttempts + 1;
    const newAvg = Math.round((prevAvg * prevAttempts + evalSummary.accuracyPct) / newAttempts);
    const recent = [
      { title: `JFT- Mock (${currentBookLabel})`, score: `${evalSummary.scaleScore}/250 (${evalSummary.accuracyPct}%)`, date: todayDateBn },
      ...(user?.recentPractice || []).slice(0, 9)
    ];
    await updateUserDoc({
      todayPractice: (Number(user?.todayPractice) || 0) + 1,
      totalAttempts: newAttempts,
      avgScore: newAvg,
      recentPractice: recent
    });
    notify('পরীক্ষা জমা হয়েছে ও ফলাফল সংরক্ষিত হয়েছে!');
  };

  if (jftConfig.password && !isUnlocked) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-slate-200 shadow-lg text-center space-y-5 my-8">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center"><Lock className="w-8 h-8" /></div>
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">JFT- Mock Test লক করা আছে</h2>
          <p className="text-xs text-slate-500 mt-1">এডমিন প্রদত্ত পাসওয়ার্ড দিয়ে পরীক্ষায় প্রবেশ করুন</p>
        </div>
        <input type="text" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} placeholder="পাসওয়ার্ড লিখুন" className="w-full px-4 py-3 rounded-2xl border border-slate-300 text-center font-bold text-sm" />
        <button
          type="button"
          onClick={() => {
            if (passwordInput.trim() === jftConfig.password.trim()) {
              setIsUnlocked(true);
              notify('সফলভাবে আনলক হয়েছে!');
            } else {
              notify('ভুল পাসওয়ার্ড!', 'error');
            }
          }}
          className="w-full py-3 rounded-2xl bg-[#0b1f3f] hover:bg-blue-900 text-white font-extrabold text-sm cursor-pointer"
        >
          প্রবেশ করুন
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#0b1f3f] via-[#153a73] to-[#1d4ed8] text-white p-6">
        <div className="text-xs font-bold text-amber-200">ビジョイ日本語ラボ • অফিসিয়াল ২৫০ স্কেল</div>
        <h1 className="text-2xl font-extrabold mt-1">JFT- Mock Test</h1>
      </div>

      <div className="bg-white rounded-3xl p-6 border space-y-4">
        <div className="grid md:grid-cols-3 gap-3">
          <input value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="শিক্ষার্থীর নাম" className="px-4 py-2.5 rounded-xl border text-sm font-semibold" />
          <select value={selectedBook} onChange={(e) => setSelectedBook(e.target.value)} className="px-4 py-2.5 rounded-xl border border-blue-300 text-sm font-bold bg-white">
            {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={section} onChange={(e) => setSection(e.target.value)} className="px-4 py-2.5 rounded-xl border text-sm font-bold bg-white">
            {JFT_SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-600">অধ্যায় নির্বাচন করুন (১–১৮):</div>
          <div className="flex flex-wrap gap-1.5">
            {LESSONS.map((n) => (
              <button key={n} type="button" onClick={() => toggleChapter(n)} className={`w-9 h-9 rounded-xl text-xs font-extrabold border cursor-pointer ${selectedChapters.includes(n) ? 'bg-[#0b1f3f] text-white border-[#0b1f3f]' : 'bg-slate-50 text-slate-700'}`}>{n}</button>
            ))}
          </div>
        </div>

        <button type="button" onClick={handleStartExam} className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm cursor-pointer">
          পরীক্ষা শুরু করুন
        </button>
      </div>

      {questions.length > 0 && !submitted && (
        <div className="space-y-4">
          {questions.map((q, i) => (
            <div key={q.id} className="bg-white rounded-3xl p-6 border space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>প্রশ্ন {i + 1} / {questions.length} • অধ্যায় {q.lesson}</span>
                {q.section === 'listening' && (
                  <button type="button" onClick={() => speakJapanese(q.audioText || q.question)} className="px-3 py-1 rounded-full bg-emerald-600 text-white flex items-center gap-1 cursor-pointer">
                    <Volume2 className="w-3.5 h-3.5" /> শুনুন
                  </button>
                )}
              </div>
              {q.imageUrl && <img src={q.imageUrl} alt="Question" className="max-h-72 rounded-2xl border mx-auto" />}
              <div className="text-lg font-extrabold text-slate-900">{q.question}</div>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {(q.options || []).map((opt, oi) => (
                  <button key={oi} type="button" onClick={() => setAnswersMap((m) => ({ ...m, [q.id]: oi }))} className={`p-3.5 rounded-2xl border text-sm font-bold text-left cursor-pointer ${answersMap[q.id] === oi ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 hover:bg-slate-100 text-slate-800'}`}>
                    {oi + 1}. {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button type="button" onClick={handleSubmitExam} className="w-full py-4 rounded-2xl bg-[#0b1f3f] hover:bg-blue-900 text-white font-extrabold text-base cursor-pointer">
            পরীক্ষা জমা দিন ও সার্টিফিকেট দেখুন
          </button>
        </div>
      )}

      {submitted && showCertificate && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-lg font-extrabold text-slate-900">সার্টিফিকেট ও স্কোর রিপোর্ট — ビジョイ日本語ラボ</h4>
              <p className="text-xs text-slate-500">প্রিন্ট করুন বা PDF হিসেবে সংরক্ষণ করুন</p>
            </div>
            <button type="button" onClick={() => window.print()} className="px-5 py-2.5 rounded-2xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">প্রিন্ট / PDF সংরক্ষণ করুন</button>
          </div>
          <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4">
              <div>
                <div className="text-xs font-extrabold text-blue-700">ビジョイ日本語ラボ • JFT-Basic Assessment Report</div>
                <div className="text-xl font-extrabold text-slate-900 mt-0.5">{studentName?.trim() || 'সম্মানিত শিক্ষার্থী'} — {currentBookLabel} (অধ্যায় {selectedChapters.join(', ') || '১–১৮'})</div>
              </div>
              <div className="text-xs font-bold text-slate-500">তারিখ: {todayDateBn}</div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 items-start">
              <div className="space-y-3">
                <div className="flex items-start gap-5">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">総合得点:</div>
                    <div className="text-[11px] text-slate-500 font-semibold">Total Score</div>
                  </div>
                  <div>
                    <div className="text-4xl font-extrabold text-slate-900">{evalSummary.scaleScore}</div>
                    <div className="text-xs text-slate-600 font-semibold">সঠিক উত্তর: {evalSummary.correctCount} / {totalCount} টি স্কোরেবল আইটেম</div>
                    <div className="text-[11px] text-slate-400">নম্বর = ২৫০ × {evalSummary.correctCount} ÷ {totalCount || 1}</div>
                  </div>
                </div>
                <div className="flex items-start gap-5 pt-2">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">判定結果:</div>
                    <div className="text-[11px] text-slate-500 font-semibold">Assessment Results</div>
                  </div>
                  <div>
                    <div className={`text-2xl font-extrabold ${evalSummary.isPassed ? 'text-slate-900' : 'text-rose-600'}`}>{evalSummary.isPassed ? 'A2.2(A2) Pass' : 'Fail (<200)'}</div>
                    <span className={`inline-block mt-1 px-3 py-1 rounded-lg border text-xs font-extrabold ${evalSummary.isPassed ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-rose-50 border-rose-300 text-rose-700'}`}>
                      {evalSummary.isPassed ? '✓ A2.2(A2) 合格 (Passed)' : '✕ 不合格 (Failed)'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 md:text-right">
                <div className="text-sm font-extrabold text-slate-900">得点範囲: 10–250 <span className="block text-[11px] font-semibold text-slate-500">Range of Scores</span></div>
                <div className="text-xs font-bold text-slate-700">判定基準点 A1: 145, A2.1: 175, A2.2(A2): 200 <span className="block text-[11px] text-slate-400">Passing Score</span></div>
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs inline-block text-left md:text-right">
                  <div className="font-extrabold">※ ১৪৫ এর নিচে পেলে ফেইল (Fail)</div>
                  <div className="text-[10px] mt-0.5">145点未満: 不合格 / 145–174: A1 Pass / 175–199: A2.1 Pass / 200+: A2.2 Pass</div>
                </div>
              </div>
            </div>

            <div className="pt-4 space-y-2">
              <div className="relative h-5 rounded-full bg-gradient-to-r from-pink-400 via-rose-500 via-amber-400 to-lime-500">
                <div className="absolute -top-6 font-extrabold text-xs text-slate-900 -translate-x-1/2" style={{ left: `${Math.min(100, Math.max(0, ((evalSummary.scaleScore - 10) / 240) * 100))}%` }}>{evalSummary.scaleScore}</div>
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-white border-4 border-orange-500 shadow" style={{ left: `${Math.min(100, Math.max(0, ((evalSummary.scaleScore - 10) / 240) * 100))}%` }} />
                <div className="absolute top-0 bottom-0 w-0.5 bg-slate-900" style={{ left: `${((145 - 10) / 240) * 100}%` }} />
                <div className="absolute top-0 bottom-0 w-0.5 bg-slate-900" style={{ left: `${((175 - 10) / 240) * 100}%` }} />
                <div className="absolute top-0 bottom-0 w-0.5 bg-slate-900" style={{ left: `${((200 - 10) / 240) * 100}%` }} />
              </div>
              <div className="flex justify-between text-[11px] font-bold text-slate-700"><span>10</span><span>145</span><span>175</span><span>200</span><span>250</span></div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-slate-800">জিপিএ ও মূল্যায়ন মানদণ্ড (Assessment Grading Scale):</div>
                <span className="px-3 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-extrabold">200 এর নিচে পেলে সরাসরি ফেইল (Fail)</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                <div className={`p-3 rounded-2xl border bg-white ${evalSummary.scaleScore < 145 ? 'border-rose-500 ring-2 ring-rose-200' : 'border-slate-200'}`}><div className="text-[11px] text-slate-500 font-bold">১০ – ১৪৪ পয়েন্ট</div><div className="text-sm font-extrabold text-rose-600 mt-1">ফেইল (Fail)</div></div>
                <div className={`p-3 rounded-2xl border bg-white ${evalSummary.scaleScore >= 145 && evalSummary.scaleScore < 175 ? 'border-rose-500 ring-2 ring-rose-200' : 'border-slate-200'}`}><div className="text-[11px] text-slate-500 font-bold">১৪৫ – ১৭৪ পয়েন্ট</div><div className="text-sm font-extrabold text-rose-600 mt-1">ফেইল (&lt;200)</div></div>
                <div className={`p-3 rounded-2xl border bg-white ${evalSummary.scaleScore >= 175 && evalSummary.scaleScore < 200 ? 'border-rose-500 ring-2 ring-rose-200' : 'border-slate-200'}`}><div className="text-[11px] text-slate-500 font-bold">১৭৫ – ১৯৯ পয়েন্ট</div><div className="text-sm font-extrabold text-rose-600 mt-1">ফেইল (&lt;200)</div></div>
                <div className={`p-3 rounded-2xl border bg-emerald-50 ${evalSummary.scaleScore >= 200 ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-slate-200'}`}><div className="text-[11px] text-slate-600 font-bold">২০০ – ২৫০ পয়েন্ট</div><div className="text-sm font-extrabold text-emerald-700 mt-1">A2.2(A2) Pass</div></div>
              </div>
            </div>

            <div className="space-y-4 pt-2 border-t">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-extrabold text-slate-900">セクション毎の正答率:</div>
                  <div className="text-[11px] text-slate-500 font-semibold">Percentage of Correct Answers for Each Section</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-bold">ওয়েটেড ২৫০ স্কেল (ভোকাবুলারি ৬৫, ব্যাকরণ ৬০, লিসেনিং ৬০, রিডিং ৬৫)</span>
              </div>
              <div className="space-y-3">
                {Object.entries(evalSummary.secStats).map(([k, s]) => {
                  const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
                  const scaled = s.total > 0 ? Math.round((s.correct / s.total) * s.maxScale) : 0;
                  return (
                    <div key={k} className="grid sm:grid-cols-12 gap-2 items-center">
                      <div className="sm:col-span-4">
                        <div className="text-sm font-extrabold text-slate-900">{s.jp}</div>
                        <div className="text-[11px] text-slate-500 font-semibold">{s.en}</div>
                        <div className="text-[11px] text-slate-700 font-bold">সঠিক: {s.correct}/{s.total} (স্কেল: {scaled}/{s.maxScale} 点)</div>
                      </div>
                      <div className="sm:col-span-8">
                        <div className="relative h-4 rounded-full bg-slate-200">
                          <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-orange-500" style={{ width: `${pct}%` }} />
                          <div className="absolute -top-5 text-[11px] font-extrabold text-slate-800 -translate-x-1/2" style={{ left: `${pct}%` }}>{pct}%</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 10. ADMIN PANEL
// ==========================================
function AdminPanel({ usersList = [], cards = [], conversations = [], jftQuestions = [], interviewQuestions = [], notify }) {
  const [subTab, setSubTab] = useState('jftBulk');
  const [bulkLevel, setBulkLevel] = useState('starter');
  const [bulkLesson, setBulkLesson] = useState(1);
  const [bulkType, setBulkType] = useState('vocab');
  const [bulkText, setBulkText] = useState('');
  const [convBulkText, setConvBulkText] = useState('');

  const [viOrder, setViOrder] = useState(1);
  const [viCategory, setViCategory] = useState('পরিচয়');
  const [viQuestion, setViQuestion] = useState('');
  const [viModelAnswer, setViModelAnswer] = useState('');
  const [viBengali, setViBengali] = useState('');
  const [viTips, setViTips] = useState('');
  const [editingViId, setEditingViId] = useState(null);
  const [editViForm, setEditViForm] = useState({ order: 1, category: '', question: '', modelAnswer: '', bengali: '', tips: '' });

  const [jftAdminMode, setJftAdminMode] = useState('bulk');
  const [jftBook, setJftBook] = useState('starter');
  const [jftLesson, setJftLesson] = useState(1);
  const [jftSection, setJftSection] = useState('conv_grammar');
  const [jftBulkText, setJftBulkText] = useState('');
  const [jftImageItems, setJftImageItems] = useState([]);
  const [jftChartImage, setJftChartImage] = useState('');
  const [jftChartBulkText, setJftChartBulkText] = useState('');
  const [jftPasswordSetting, setJftPasswordSetting] = useState('');
  const [editingJftId, setEditingJftId] = useState(null);
  const [editJftForm, setEditJftForm] = useState({ book: 'starter', lesson: 1, section: 'vocab_script', question: '', opt1: '', opt2: '', opt3: '', correctIndex: 0, explanation: '' });
  const [selectedStudent, setSelectedStudent] = useState(null);

  const studentsOnly = usersList.filter((u) => u.role !== 'admin');

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'), (snap) => {
      if (snap.exists()) setJftPasswordSetting(String(snap.data()?.password || ''));
    });
    return () => unsub();
  }, []);

  const handleSaveJftPassword = async () => {
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'), { password: jftPasswordSetting.trim(), updatedAt: new Date().toISOString() }, { merge: true });
    notify('JFT- Mock Test পাসওয়ার্ড আপডেট হয়েছে!');
  };

  const handleBulkCards = async () => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const [jp, bn, kanji = ''] = line.split('|').map((s) => s.trim());
      if (jp && bn) await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards'), { level: bulkLevel, lesson: bulkLesson, type: bulkType, jp, bn, kanji });
    }
    setBulkText('');
    notify(`${lines.length}টি কার্ড ইমপোর্ট হয়েছে!`);
  };

  const handleConvBulk = async () => {
    const lines = convBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const [jp, bn] = line.split('|').map((s) => s.trim());
      if (jp && bn) await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), { jp, bn });
    }
    setConvBulkText('');
    notify(`${lines.length}টি কনভারসেশন ইমপোর্ট হয়েছে!`);
  };

  const handleJftBulk = async () => {
    const lines = jftBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    let count = 0;
    for (const line of lines) {
      const [question, optsRaw, ansRaw, explanation = ''] = line.split('|').map((s) => s.trim());
      const options = (optsRaw || '').split(',').map((o) => o.trim()).filter(Boolean);
      const correctIndex = Math.max(0, (Number(ansRaw) || 1) - 1);
      if (question && options.length >= 2) {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
          book: jftBook, lesson: jftLesson, section: jftSection, question, options, correctIndex, explanation
        });
        count++;
      }
    }
    setJftBulkText('');
    notify(`${count}টি JFT প্রশ্ন সেভ হয়েছে!`);
  };

  const handleMultiImageSelect = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const r = new FileReader();
      r.onload = () => setJftImageItems((prev) => [...prev, { img: String(r.result || ''), question: '', opts: '', ans: '1', explanation: '' }]);
      r.readAsDataURL(file);
    });
  };

  const handleSaveMultiImages = async () => {
    for (const item of jftImageItems) {
      const options = item.opts.split(',').map((o) => o.trim()).filter(Boolean);
      if (!item.question || options.length < 2) continue;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
        book: jftBook, lesson: jftLesson, section: jftSection, imageUrl: item.img, question: item.question, options, correctIndex: Math.max(0, (Number(item.ans) || 1) - 1), explanation: item.explanation
      });
    }
    setJftImageItems([]);
    notify('ছবিযুক্ত প্রশ্নগুলো সেভ হয়েছে!');
  };

  const handleSaveChartBulk = async () => {
    const lines = jftChartBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const [question, optsRaw, ansRaw, explanation = ''] = line.split('|').map((s) => s.trim());
      const options = (optsRaw || '').split(',').map((o) => o.trim()).filter(Boolean);
      if (question && options.length >= 2) {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
          book: jftBook, lesson: jftLesson, section: jftSection, imageUrl: jftChartImage, question, options, correctIndex: Math.max(0, (Number(ansRaw) || 1) - 1), explanation
        });
      }
    }
    setJftChartBulkText('');
    setJftChartImage('');
    notify('চার্টভিত্তিক প্রশ্নগুলো সেভ হয়েছে!');
  };

  const handleAddInterview = async () => {
    if (!viQuestion.trim()) return notify('ভাইবা প্রশ্ন লিখুন', 'error');
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions'), {
      order: Number(viOrder) || interviewQuestions.length + 1,
      category: viCategory,
      question: viQuestion,
      modelAnswer: viModelAnswer,
      bengali: viBengali,
      tips: viTips
    });
    setViQuestion(''); setViModelAnswer(''); setViBengali(''); setViTips('');
    setViOrder((o) => Number(o) + 1);
    notify('ভাইবা প্রশ্ন যুক্ত হয়েছে!');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setSubTab('manage')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'manage' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>সব কার্ড ({cards.length})</button>
        <button type="button" onClick={() => setSubTab('bulk')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'bulk' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>ভোকাব/কাঞ্জি বাল্ক</button>
        <button type="button" onClick={() => setSubTab('convBulk')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'convBulk' ? 'bg-indigo-600 text-white' : 'bg-white border text-slate-700'}`}>কনভারসেশন বাল্ক</button>
        <button type="button" onClick={() => setSubTab('jftBulk')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'jftBulk' ? 'bg-emerald-700 text-white' : 'bg-white border text-slate-700'}`}>JFT- বাল্ক ও ছবি ({jftQuestions.length})</button>
        <button type="button" onClick={() => setSubTab('interviewAdmin')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'interviewAdmin' ? 'bg-[#0b1f3f] text-white' : 'bg-white border text-slate-700'}`}>ভাইবা প্রশ্ন চার্ট ({interviewQuestions.length})</button>
        <button type="button" onClick={() => setSubTab('students')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'students' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>শিক্ষার্থীদের অনুমোদন ({studentsOnly.length})</button>
      </div>

      {subTab === 'manage' && (
        <div className="bg-white rounded-3xl p-6 border space-y-2">
          {cards.slice(0, 40).map((c) => (
            <div key={c.id} className="p-3 rounded-xl bg-slate-50 border flex items-center justify-between text-xs">
              <span><strong>[{c.level} • L{c.lesson}]</strong> {c.jp} → {c.bn}</span>
              <button type="button" onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_cards', c.id))} className="text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}

      {subTab === 'bulk' && (
        <div className="bg-white rounded-3xl p-6 border space-y-4">
          <div className="flex flex-wrap gap-2">
            <select value={bulkLevel} onChange={(e) => setBulkLevel(e.target.value)} className="px-3.5 py-2 rounded-xl border text-xs font-bold">{BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
            <select value={bulkLesson} onChange={(e) => setBulkLesson(Number(e.target.value))} className="px-3.5 py-2 rounded-xl border text-xs font-bold">{LESSONS.map((n) => <option key={n} value={n}>অধ্যায় {n}</option>)}</select>
            <select value={bulkType} onChange={(e) => setBulkType(e.target.value)} className="px-3.5 py-2 rounded-xl border text-xs font-bold"><option value="vocab">ভোকাবুলারি</option><option value="kanji">কাঞ্জি</option></select>
          </div>
          <textarea value={bulkText} onChange={(e) => setBulkText(e.target.value)} rows={6} placeholder="জাপানি | বাংলা অর্থ | কাঞ্জি (ঐচ্ছিক)" className="w-full p-3 rounded-2xl border text-xs font-mono" />
          <button type="button" onClick={handleBulkCards} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">ইমপোর্ট করুন</button>
        </div>
      )}

      {subTab === 'convBulk' && (
        <div className="bg-white rounded-3xl p-6 border space-y-4">
          <textarea value={convBulkText} onChange={(e) => setConvBulkText(e.target.value)} rows={6} placeholder="জাপানি বাক্য | বাংলা অর্থ" className="w-full p-3 rounded-2xl border text-xs font-mono" />
          <button type="button" onClick={handleConvBulk} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">কনভারসেশন ইমপোর্ট করুন</button>
        </div>
      )}

      {subTab === 'jftBulk' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-extrabold text-amber-900">JFT- Mock Test পাসওয়ার্ড লক (খালি রাখলে আনলক থাকবে):</div>
            <div className="flex items-center gap-2">
              <input value={jftPasswordSetting} onChange={(e) => setJftPasswordSetting(e.target.value)} placeholder="পাসওয়ার্ড লিখুন" className="px-3.5 py-2 rounded-xl border bg-white text-xs font-bold" />
              <button type="button" onClick={handleSaveJftPassword} className="px-4 py-2 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">পাসওয়ার্ড আপডেট</button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setJftAdminMode('bulk')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${jftAdminMode === 'bulk' ? 'bg-emerald-700 text-white' : 'bg-slate-100'}`}>টেক্সট বাল্ক</button>
            <button type="button" onClick={() => setJftAdminMode('multiImage')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${jftAdminMode === 'multiImage' ? 'bg-indigo-700 text-white' : 'bg-slate-100'}`}>একাধিক ছবি আপলোড</button>
            <button type="button" onClick={() => setJftAdminMode('chartMulti')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${jftAdminMode === 'chartMulti' ? 'bg-teal-700 text-white' : 'bg-slate-100'}`}>একাধিক চার্ট আপলোড</button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select value={jftBook} onChange={(e) => setJftBook(e.target.value)} className="px-4 py-2.5 rounded-xl border border-blue-300 text-sm font-bold bg-white">{BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
            <select value={jftLesson} onChange={(e) => setJftLesson(Number(e.target.value))} className="px-4 py-2.5 rounded-xl border text-sm font-bold bg-white">{LESSONS.map((n) => <option key={n} value={n}>অধ্যায় {n}</option>)}</select>
            <select value={jftSection} onChange={(e) => setJftSection(e.target.value)} className="px-4 py-2.5 rounded-xl border text-sm font-bold bg-white">{JFT_SECTIONS.filter((s) => s.id !== 'all').map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
          </div>

          {jftAdminMode === 'bulk' && (
            <div className="space-y-3">
              <textarea value={jftBulkText} onChange={(e) => setJftBulkText(e.target.value)} rows={6} placeholder="A: すみません、トイレはどこですか。 B: （ ）です。 | あそこ, だれ, なん | 1 | দূরের কোনো জায়গা বোঝাতে あそこ ব্যবহার হয়।" className="w-full p-3 rounded-2xl border text-xs font-mono" />
              <button type="button" onClick={handleJftBulk} className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold cursor-pointer">প্রশ্ন সেভ করুন</button>
            </div>
          )}

          {jftAdminMode === 'multiImage' && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 space-y-4">
              <input type="file" multiple accept="image/*" onChange={handleMultiImageSelect} className="text-xs" />
              {jftImageItems.map((it, i) => (
                <div key={i} className="p-3 rounded-xl bg-white border space-y-2 text-xs">
                  <img src={it.img} alt="" className="max-h-32 rounded-lg border" />
                  <input value={it.question} onChange={(e) => setJftImageItems((p) => p.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)))} placeholder="প্রশ্ন" className="w-full px-2.5 py-1.5 rounded-lg border" />
                  <div className="grid sm:grid-cols-3 gap-2">
                    <input value={it.opts} onChange={(e) => setJftImageItems((p) => p.map((x, j) => (j === i ? { ...x, opts: e.target.value } : x)))} placeholder="অপশন১, অপশন২, অপশন৩" className="px-2.5 py-1.5 rounded-lg border" />
                    <input value={it.ans} onChange={(e) => setJftImageItems((p) => p.map((x, j) => (j === i ? { ...x, ans: e.target.value } : x)))} placeholder="সঠিক (1-3)" className="px-2.5 py-1.5 rounded-lg border" />
                    <input value={it.explanation} onChange={(e) => setJftImageItems((p) => p.map((x, j) => (j === i ? { ...x, explanation: e.target.value } : x)))} placeholder="ব্যাখ্যা" className="px-2.5 py-1.5 rounded-lg border" />
                  </div>
                </div>
              ))}
              {jftImageItems.length > 0 && <button type="button" onClick={handleSaveMultiImages} className="px-5 py-2.5 rounded-xl bg-indigo-700 text-white text-xs font-extrabold cursor-pointer">সব ছবিযুক্ত প্রশ্ন সেভ করুন</button>}
            </div>
          )}

          {jftAdminMode === 'chartMulti' && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-4">
              <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setJftChartImage(String(r.result || '')); r.readAsDataURL(f); }} className="text-xs" />
              {jftChartImage && <img src={jftChartImage} alt="Chart" className="max-h-48 rounded-xl border" />}
              <textarea value={jftChartBulkText} onChange={(e) => setJftChartBulkText(e.target.value)} rows={5} placeholder="প্রশ্ন | অপশন১, অপশন২, অপশন৩ | সঠিক নম্বর | ব্যাখ্যা" className="w-full p-3 rounded-2xl border text-xs font-mono bg-white" />
              <button type="button" onClick={handleSaveChartBulk} className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-extrabold cursor-pointer">চার্ট প্রশ্ন সেভ করুন</button>
            </div>
          )}

          <div className="space-y-2 pt-3 border-t">
            <div className="text-sm font-extrabold text-slate-800">প্রশ্ন ভাণ্ডার ({jftQuestions.length} টি)</div>
            {jftQuestions.map((q, idx) => {
              const isEd = editingJftId === q.id;
              return (
                <div key={q.id} className="p-3.5 rounded-2xl bg-slate-50 border space-y-2 text-xs">
                  {isEd ? (
                    <div className="space-y-2">
                      <div className="grid sm:grid-cols-3 gap-2">
                        <select value={editJftForm.book} onChange={(e) => setEditJftForm((f) => ({ ...f, book: e.target.value }))} className="px-2 py-1.5 rounded-lg border bg-white">{BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
                        <select value={editJftForm.lesson} onChange={(e) => setEditJftForm((f) => ({ ...f, lesson: Number(e.target.value) }))} className="px-2 py-1.5 rounded-lg border bg-white">{LESSONS.map((n) => <option key={n} value={n}>অধ্যায় {n}</option>)}</select>
                        <select value={editJftForm.section} onChange={(e) => setEditJftForm((f) => ({ ...f, section: e.target.value }))} className="px-2 py-1.5 rounded-lg border bg-white">{JFT_SECTIONS.filter((s) => s.id !== 'all').map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
                      </div>
                      <input value={editJftForm.question} onChange={(e) => setEditJftForm((f) => ({ ...f, question: e.target.value }))} className="w-full px-2.5 py-1.5 rounded-lg border bg-white" placeholder="প্রশ্ন" />
                      <div className="grid sm:grid-cols-3 gap-2">
                        <input value={editJftForm.opt1} onChange={(e) => setEditJftForm((f) => ({ ...f, opt1: e.target.value }))} className="px-2.5 py-1.5 rounded-lg border bg-white" placeholder="অপশন ১" />
                        <input value={editJftForm.opt2} onChange={(e) => setEditJftForm((f) => ({ ...f, opt2: e.target.value }))} className="px-2.5 py-1.5 rounded-lg border bg-white" placeholder="অপশন ২" />
                        <input value={editJftForm.opt3} onChange={(e) => setEditJftForm((f) => ({ ...f, opt3: e.target.value }))} className="px-2.5 py-1.5 rounded-lg border bg-white" placeholder="অপশন ৩" />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        <select value={editJftForm.correctIndex} onChange={(e) => setEditJftForm((f) => ({ ...f, correctIndex: Number(e.target.value) }))} className="px-2.5 py-1.5 rounded-lg border bg-white"><option value={0}>সঠিক: ১</option><option value={1}>সঠিক: ২</option><option value={2}>সঠিক: ৩</option></select>
                        <input value={editJftForm.explanation} onChange={(e) => setEditJftForm((f) => ({ ...f, explanation: e.target.value }))} className="px-2.5 py-1.5 rounded-lg border bg-white" placeholder="ব্যাখ্যা" />
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={async () => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions', q.id), { book: editJftForm.book, lesson: editJftForm.lesson, section: editJftForm.section, question: editJftForm.question, options: [editJftForm.opt1, editJftForm.opt2, editJftForm.opt3], correctIndex: editJftForm.correctIndex, explanation: editJftForm.explanation }); setEditingJftId(null); notify('JFT প্রশ্ন আপডেট হয়েছে!'); }} className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">সেভ</button>
                        <button type="button" onClick={() => setEditingJftId(null)} className="px-3 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold cursor-pointer">বাতিল</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-extrabold text-slate-900">#{idx + 1} [{BOOK_PARTS.find((b) => b.id === (q.book || 'starter'))?.name || 'Starter (A1)'} • অধ্যায় {q.lesson}] {q.question}</div>
                        <div className="text-slate-500">{JFT_SECTIONS.find((s) => s.id === q.section)?.label || q.section} • সঠিক: {(q.options || [])[Number(q.correctIndex) || 0] || ''}</div>
                      </div>
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => { const opts = q.options || []; setEditingJftId(q.id); setEditJftForm({ book: q.book || 'starter', lesson: Number(q.lesson) || 1, section: q.section || 'vocab_script', question: q.question || '', opt1: opts[0] || '', opt2: opts[1] || '', opt3: opts[2] || '', correctIndex: Number(q.correctIndex) || 0, explanation: q.explanation || '' }); }} className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-700 font-bold cursor-pointer">ইডিট</button>
                        <button type="button" onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions', q.id))} className="text-rose-600 p-1.5 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'interviewAdmin' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-6">
          <div className="grid sm:grid-cols-3 gap-2 text-xs">
            <input type="number" value={viOrder} onChange={(e) => setViOrder(e.target.value)} placeholder="সিরিয়াল নম্বর" className="px-3 py-2 rounded-xl border" />
            <input value={viCategory} onChange={(e) => setViCategory(e.target.value)} placeholder="ক্যাটাগরি (যেমন: পরিচয়)" className="px-3 py-2 rounded-xl border" />
            <input value={viQuestion} onChange={(e) => setViQuestion(e.target.value)} placeholder="জাপানি প্রশ্ন" className="px-3 py-2 rounded-xl border" />
            <input value={viModelAnswer} onChange={(e) => setViModelAnswer(e.target.value)} placeholder="আদর্শ উত্তর" className="px-3 py-2 rounded-xl border" />
            <input value={viBengali} onChange={(e) => setViBengali(e.target.value)} placeholder="বাংলা অর্থ" className="px-3 py-2 rounded-xl border" />
            <input value={viTips} onChange={(e) => setViTips(e.target.value)} placeholder="টিপস" className="px-3 py-2 rounded-xl border" />
          </div>
          <button type="button" onClick={handleAddInterview} className="px-5 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">ভাইবা প্রশ্ন যুক্ত করুন</button>

          <div className="space-y-2 pt-3 border-t">
            {[...interviewQuestions].sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999)).map((q, i) => {
              const isEd = editingViId === q.id;
              return (
                <div key={q.id} className="p-3.5 rounded-2xl bg-slate-50 border space-y-2 text-xs">
                  {isEd ? (
                    <div className="space-y-2">
                      <div className="grid sm:grid-cols-3 gap-2">
                        <input type="number" value={editViForm.order} onChange={(e) => setEditViForm((f) => ({ ...f, order: Number(e.target.value) }))} className="px-2.5 py-1.5 rounded-lg border bg-white" placeholder="সিরিয়াল" />
                        <input value={editViForm.category} onChange={(e) => setEditViForm((f) => ({ ...f, category: e.target.value }))} className="px-2.5 py-1.5 rounded-lg border bg-white" placeholder="ক্যাটাগরি" />
                        <input value={editViForm.question} onChange={(e) => setEditViForm((f) => ({ ...f, question: e.target.value }))} className="px-2.5 py-1.5 rounded-lg border bg-white" placeholder="প্রশ্ন" />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        <input value={editViForm.modelAnswer} onChange={(e) => setEditViForm((f) => ({ ...f, modelAnswer: e.target.value }))} className="px-2.5 py-1.5 rounded-lg border bg-white" placeholder="আদর্শ উত্তর" />
                        <input value={editViForm.bengali} onChange={(e) => setEditViForm((f) => ({ ...f, bengali: e.target.value }))} className="px-2.5 py-1.5 rounded-lg border bg-white" placeholder="বাংলা অর্থ" />
                      </div>
                      <input value={editViForm.tips} onChange={(e) => setEditViForm((f) => ({ ...f, tips: e.target.value }))} className="w-full px-2.5 py-1.5 rounded-lg border bg-white" placeholder="টিপস" />
                      <div className="flex gap-2">
                        <button type="button" onClick={async () => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions', q.id), { ...editViForm }); setEditingViId(null); notify('ভাইবা প্রশ্ন আপডেট হয়েছে!'); }} className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">সেভ</button>
                        <button type="button" onClick={() => setEditingViId(null)} className="px-3 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold cursor-pointer">বাতিল</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-extrabold text-slate-900">#{q.order || i + 1} [{q.category}] {q.question}</div>
                        <div className="text-slate-600">{q.bengali} • উত্তর: {q.modelAnswer}</div>
                      </div>
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => { setEditingViId(q.id); setEditViForm({ order: Number(q.order) || i + 1, category: q.category || '', question: q.question || '', modelAnswer: q.modelAnswer || '', bengali: q.bengali || '', tips: q.tips || '' }); }} className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-700 font-bold cursor-pointer">ইডিট</button>
                        <button type="button" onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions', q.id))} className="text-rose-600 p-1.5 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'students' && (
        <div className="bg-white rounded-3xl p-6 border overflow-x-auto space-y-4">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-600 text-xs">
              <tr><th className="p-3">ছবি ও নাম</th><th className="p-3">ইমেইল</th><th className="p-3">আজকের পড়া / চেষ্টা</th><th className="p-3">গড় স্কোর</th><th className="p-3">স্ট্যাটাস</th><th className="p-3 text-right">অ্যাকশন</th></tr>
            </thead>
            <tbody className="divide-y">
              {studentsOnly.map((st) => (
                <tr key={st.id}>
                  <td className="p-3 font-bold flex items-center gap-2">
                    {st.photoUrl ? <img src={st.photoUrl} alt={st.name} className="w-8 h-8 rounded-full object-cover border" /> : <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">{(st.name || 'U')[0]}</div>}
                    <span>{st.name}</span>
                  </td>
                  <td className="p-3">{st.email}</td>
                  <td className="p-3 text-xs font-bold">{st.todayPractice || 0} টি / {st.totalAttempts || 0} বার</td>
                  <td className="p-3 text-xs font-extrabold text-emerald-700">{st.avgScore || 0}%</td>
                  <td className="p-3"><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${st.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : st.status === 'blocked' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{st.status}</span></td>
                  <td className="p-3 text-right space-x-2 whitespace-nowrap">
                    <button type="button" onClick={() => setSelectedStudent(st)} className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer">বিস্তারিত</button>
                    <button type="button" onClick={() => updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', st.id), { status: 'approved' })} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"><Check className="w-3.5 h-3.5 inline" /> অনুমোদন</button>
                    <button type="button" onClick={() => updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', st.id), { status: 'blocked' })} className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"><X className="w-3.5 h-3.5 inline" /> ব্লক</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {selectedStudent && (
            <div className="p-5 rounded-2xl bg-slate-50 border border-blue-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="font-extrabold text-slate-900">{selectedStudent.name} — পরীক্ষার ও পড়ার ইতিহাস</div>
                <button type="button" onClick={() => setSelectedStudent(null)} className="text-xs font-bold text-rose-600 cursor-pointer">বন্ধ করুন</button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white border">আজকের অনুশীলন: <strong>{selectedStudent.todayPractice || 0} টি</strong></div>
                <div className="p-3 rounded-xl bg-white border">মোট পরীক্ষা/চেষ্টা: <strong>{selectedStudent.totalAttempts || 0} বার</strong></div>
                <div className="p-3 rounded-xl bg-white border">গড় স্কোর: <strong>{selectedStudent.avgScore || 0}%</strong></div>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-600">সাম্প্রতিক পরীক্ষা:</div>
                {(selectedStudent.recentPractice || []).length === 0 ? (
                  <div className="text-xs text-slate-400">এখনও কোনো পরীক্ষার রেকর্ড নেই।</div>
                ) : (selectedStudent.recentPractice || []).map((rp, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-white border text-xs flex justify-between">
                    <span className="font-bold">{rp.title}</span>
                    <span className="text-emerald-700 font-extrabold">{rp.score} • {rp.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// 11. SETTINGS MODAL
// ==========================================
function SettingsModal({ user, onClose, updateUserDoc, onLogout, notify }) {
  const [name, setName] = useState(user?.name || '');
  const [photoUrl, setPhotoUrl] = useState(user?.photoUrl || '');

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await updateUserDoc({ name: name.trim() || user?.name, photoUrl });
    notify('প্রোফাইল আপডেট হয়েছে!');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="font-extrabold text-lg text-slate-800">একাউন্ট সেটিংস</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center gap-4">
            {photoUrl ? <img src={photoUrl} alt="Profile" className="w-16 h-16 rounded-full object-cover border" /> : <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-extrabold">{(name || 'U')[0]}</div>}
            <label className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer">
              ছবি আপলোড করুন
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">আপনার নাম</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer">সেভ করুন</button>
        </form>
        <button type="button" onClick={onLogout} className="w-full py-2.5 rounded-xl bg-rose-50 text-rose-600 font-bold text-sm cursor-pointer">লগআউট করুন</button>
      </div>
    </div>
  );
}

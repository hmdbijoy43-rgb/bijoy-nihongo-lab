import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithCustomToken,
  signInAnonymously,
  onAuthStateChanged,
  signOut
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
  Ban,
  MessageSquarePlus,
  Clock,
  X
} from 'lucide-react';

const firebaseConfig = {
  apiKey: "AIzaSyDb90rvujK5ExGLZcAByL-ywLRic0XldRo",
  authDomain: "bijoy-nihongo-lab-9a7cd.firebaseapp.com",
  projectId: "bijoy-nihongo-lab-9a7cd",
  storageBucket: "bijoy-nihongo-lab-9a7cd.firebasestorage.app",
  messagingSenderId: "723130984522",
  appId: "1:723130984522:web:395ad35224a947bd14deb3",
  measurementId: "G-QMCZNXH9PB"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

const ADMIN_EMAIL = 'hmdbijoy43@gmail.com';

const LEVELS = [
  { id: 'starter', name: 'Starter (A1)', color: 'bg-blue-600' },
  { id: 'elem1', name: 'Elementary 1 (A2 পার্ট ১)', color: 'bg-indigo-600' },
  { id: 'elem2', name: 'Elementary 2 (A2)', color: 'bg-violet-600' },
  { id: 'preint', name: 'Pre-Intermediate (A2/B1)', color: 'bg-sky-600' }
];

const LESSONS = Array.from({ length: 18 }, (_, i) => i + 1);

const playAudio = (text, audioUrl = '', rate = 1.0) => {
  try {
    if (audioUrl && audioUrl.trim().startsWith('http')) {
      const audio = new Audio(audioUrl);
      audio.playbackRate = rate;
      audio.play().catch(() => speakTTS(text, rate));
      return;
    }
    speakTTS(text, rate);
  } catch {
    speakTTS(text, rate);
  }
};

const speakTTS = (text, rate = 1.0) => {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'ja-JP';
  utter.rate = rate;
  window.speechSynthesis.speak(utter);
};

const calculateSimilarity = (target, spoken) => {
  if (!target || !spoken) return 0;
  const clean = (s) => s.replace(/[\s。、！？.,!?]/g, '').toLowerCase();
  const a = clean(target);
  const b = clean(spoken);
  if (a === b) return 100;
  if (!a.length || !b.length) return 0;
  let matches = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] === b[i]) matches++;
  }
  const charSet = new Set(b.split(''));
  let overlap = 0;
  for (const ch of a) {
    if (charSet.has(ch)) overlap++;
  }
  return Math.min(98, Math.round(((matches / a.length) * 0.5 + (overlap / a.length) * 0.5) * 100));
};

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [sessionEmail, setSessionEmail] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [usersList, setUsersList] = useState([]);
  const [cards, setCards] = useState([]);
  const [conversations, setConversations] = useState([]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedLevel, setSelectedLevel] = useState('starter');
  const [selectedLesson, setSelectedLesson] = useState(1);
  const [toast, setToast] = useState(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const [authMode, setAuthMode] = useState('login');
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formConfirmPassword, setFormConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth init error:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;

    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_users');
    const unsubUsers = onSnapshot(usersRef, (snap) => {
      setUsersList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const cardsRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards');
    const unsubCards = onSnapshot(cardsRef, (snap) => {
      setCards(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const convRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations');
    const unsubConv = onSnapshot(convRef, (snap) => {
      setConversations(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubUsers();
      unsubCards();
      unsubConv();
    };
  }, [firebaseUser]);

  const currentUserRecord = useMemo(() => {
    if (!isLoggedIn || !sessionEmail) return null;
    return usersList.find((u) => (u.email || '').toLowerCase() === sessionEmail.toLowerCase()) || null;
  }, [usersList, sessionEmail, isLoggedIn]);

  const isAdmin =
    (currentUserRecord?.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
    sessionEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const seedAdminDemoContent = async () => {
    if (!firebaseUser) return;
    try {
      const starterCards = [
        {
          level: 'starter',
          lesson: 1,
          type: 'vocab',
          japanese: 'こんにちは',
          reading: 'こんにちは',
          kanji: '今日は',
          bengali: 'নমস্কার / হ্যালো',
          exampleSentence: 'こんにちは、おげんきですか。 (হ্যালো, আপনি কেমন আছেন?)',
          audioUrl: ''
        },
        {
          level: 'starter',
          lesson: 1,
          type: 'vocab',
          japanese: 'ありがとう',
          reading: 'ありがとう',
          kanji: '有難う',
          bengali: 'ধন্যবাদ',
          exampleSentence: 'てつだってくれてありがとう。 (সাহায্য করার জন্য ধন্যবাদ।)',
          audioUrl: ''
        },
        {
          level: 'starter',
          lesson: 1,
          type: 'kanji',
          japanese: 'わたし',
          reading: 'わたし',
          kanji: '私',
          bengali: 'আমি',
          exampleSentence: 'わたしはがくせいです。 (আমি একজন ছাত্র।)',
          audioUrl: ''
        }
      ];
      for (const c of starterCards) {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards'), {
          ...c,
          createdAt: new Date().toISOString()
        });
      }
      const starterConvs = [
        { chapter: '১। প্রাথমিক পরিচয় দেওয়া', japanese: 'わたしのなまえはビジョイです。', bengali: 'আমার নাম বিজয়।', audioUrl: '' },
        { chapter: '১। প্রাথমিক পরিচয় দেওয়া', japanese: 'バングラデシュからきました。', bengali: 'আমি বাংলাদেশ থেকে এসেছি।', audioUrl: '' }
      ];
      for (const s of starterConvs) {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
          ...s,
          createdAt: new Date().toISOString(),
          createdBy: ADMIN_EMAIL
        });
      }
      notify('নমুনা লেসন ও কনভারসেশন যোগ হয়েছে!');
    } catch {
      notify('ডেটা যোগ করতে সমস্যা হয়েছে', 'error');
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const emailClean = formEmail.trim().toLowerCase();
    const passClean = formPassword.trim();

    if (!emailClean || !passClean) {
      setAuthError('অনুগ্রহ করে ইমেইল এবং পাসওয়ার্ড দিন।');
      return;
    }

    try {
      const existing = usersList.find((u) => (u.email || '').toLowerCase() === emailClean);

      if (authMode === 'register') {
        if (!formName.trim()) return setAuthError('আপনার পুরো নাম লিখুন।');
        if (passClean.length < 4) return setAuthError('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
        if (passClean !== formConfirmPassword.trim()) return setAuthError('দুটি পাসওয়ার্ড মেলেনি।');
        if (existing) return setAuthError('এই ইমেইল দিয়ে আগেই একাউন্ট খোলা হয়েছে।');

        const isFirstAdmin = emailClean === ADMIN_EMAIL.toLowerCase();
        const docId = emailClean.replace(/[^a-z0-9]/g, '_');
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', docId), {
          name: formName.trim(),
          email: emailClean,
          password: passClean,
          photoUrl: '',
          role: isFirstAdmin ? 'admin' : 'student',
          status: isFirstAdmin ? 'approved' : 'pending',
          todayPractice: 0,
          totalAttempts: 0,
          quizScores: [],
          avgScore: 0,
          completedLessons: [],
          learnedCardIds: [],
          wrongQuestions: [],
          recentPractice: [],
          createdAt: new Date().toISOString()
        });
        setSessionEmail(emailClean);
        setIsLoggedIn(true);
        notify(isFirstAdmin ? 'এডমিন একাউন্ট তৈরি হয়েছে!' : 'রেজিস্ট্রেশন সম্পন্ন! অনুমোদনের অপেক্ষায় আছে।');
      } else {
        if (!existing) {
          if (emailClean === ADMIN_EMAIL.toLowerCase()) {
            const docId = emailClean.replace(/[^a-z0-9]/g, '_');
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', docId), {
              name: 'Md. Bijoy (Admin)',
              email: emailClean,
              password: passClean,
              photoUrl: '',
              role: 'admin',
              status: 'approved',
              todayPractice: 0,
              totalAttempts: 0,
              quizScores: [],
              avgScore: 0,
              completedLessons: [],
              learnedCardIds: [],
              wrongQuestions: [],
              recentPractice: [],
              createdAt: new Date().toISOString()
            });
            setSessionEmail(emailClean);
            setIsLoggedIn(true);
            return;
          }
          return setAuthError('এই ইমেইলে কোনো একাউন্ট পাওয়া যায়নি।');
        }
        if (existing.password !== passClean) return setAuthError('পাসওয়ার্ড ভুল হয়েছে।');
        setSessionEmail(emailClean);
        setIsLoggedIn(true);
        setActiveTab('dashboard');
        notify('সফলভাবে লগইন হয়েছে!');
      }
    } catch {
      setAuthError('সার্ভার সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch {}
    setIsLoggedIn(false);
    setSessionEmail('');
    setFormPassword('');
    setFormConfirmPassword('');
    setActiveTab('dashboard');
  };

  const updateUserDoc = async (updates) => {
    if (!currentUserRecord?.id) return;
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', currentUserRecord.id), updates);
    } catch (e) {
      console.error('Update user failed:', e);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0c1e3e] flex items-center justify-center text-white">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-lg font-semibold">ビジョイ日本語ラボ লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0b1b36] via-[#122b54] to-[#0f3460] flex items-center justify-center p-4">
        <div className="w-full max-w-5xl grid md:grid-cols-12 bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/20">
          <div className="md:col-span-7 bg-gradient-to-br from-[#0f2952] to-[#1d4ed8] text-white p-8 md:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center text-2xl font-bold border border-white/20">
                  ビ
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">ビジョイ日本語ラボ</h1>
                  <p className="text-blue-200 text-sm">Bijoy Nihongo Lab • জাপানি লার্নিং প্ল্যাটফর্ম</p>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 space-y-4">
                <h2 className="text-lg font-bold text-amber-300">
                  ビジョイ日本語ラボ (Bijoy Nihongo Lab)-এ স্বাগতম!
                </h2>
                <p className="text-sm text-blue-100 font-medium">
                  এই ওয়েবসাইটে একাউন্ট খুললে আপনি যা যা পাবেন:
                </p>
                <ul className="space-y-3 text-sm leading-relaxed text-white/95">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span><strong>Irodori ভিত্তিক ৪টি লেভেল:</strong> Starter (A1) থেকে Pre-Intermediate (A2/B1) পর্যন্ত প্রতিটি লেভেলের ১ থেকে ১৮টি করে মোট ৭২টি লেসন।</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span><strong>পার্ট-বাই-পার্ট কাঞ্জি:</strong> প্রতিটি লেসনের সাথে আলাদা কাঞ্জি শেখার সুবিধা।</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span><strong>অডিও ও ফ্ল্যাশকার্ড:</strong> প্রতিটি শব্দের জাপানি উচ্চারণ ও ইন্টারঅ্যাক্টিভ কার্ড।</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span><strong>স্মার্ট কুইজ ও ভুলের তালিকা:</strong> কুইজে না পারা বা ভুল করা প্রশ্নগুলো আলাদাভাবে রিভিউ করার সুবিধা।</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span><strong>পার্সোনাল প্রগ্রেস ট্র্যাকার:</strong> প্রতিদিনের অনুশীলন ও গড় স্কোর দেখার ড্যাশবোর্ড।</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs text-blue-200/90">
              <Lock className="w-4 h-4 text-amber-300" />
              <span>নিরাপত্তা নীতি: এখানে কোনো ফ্রি বা ডেমো কনটেন্ট নেই। এডমিন অনুমোদনের পর সকল লেসন উন্মুক্ত হবে।</span>
            </div>
          </div>

          <div className="md:col-span-5 p-8 md:p-10 flex flex-col justify-center bg-slate-50">
            <div className="flex bg-slate-200/80 p-1 rounded-xl mb-6">
              <button
                onClick={() => { setAuthMode('login'); setAuthError(''); }}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition cursor-pointer ${authMode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                লগইন করুন
              </button>
              <button
                onClick={() => { setAuthMode('register'); setAuthError(''); }}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition cursor-pointer ${authMode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                নতুন একাউন্ট খুলুন
              </button>
            </div>

            <h3 className="text-xl font-bold text-slate-800 mb-1">
              {authMode === 'login' ? 'আপনার একাউন্টে প্রবেশ করুন' : 'নতুন একাউন্ট খুলুন (রেজিস্ট্রেশন)'}
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              {authMode === 'login' ? 'ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন' : 'এডমিন অনুমোদনের পর সব ৭২টি লেসন ও কনভারসেশন দেখতে পাবেন'}
            </p>

            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">পূর্ণ নাম</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="যেমন: মো: বিজয় হোসেন"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ইমেইল / জিমেইল</label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="example@gmail.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">পাসওয়ার্ড</label>
                <input
                  type="password"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">পাসওয়ার্ড নিশ্চিত করুন</label>
                  <input
                    type="password"
                    value={formConfirmPassword}
                    onChange={(e) => setFormConfirmPassword(e.target.value)}
                    placeholder="পাসওয়ার্ডটি আবার লিখুন"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition cursor-pointer"
              >
                {authMode === 'login' ? 'লগইন করুন' : 'নতুন একাউন্ট তৈরি করুন'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin && currentUserRecord && currentUserRecord.status !== 'approved') {
    const isBlocked = currentUserRecord.status === 'blocked';
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl text-center space-y-5">
          <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${isBlocked ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
            {isBlocked ? <Ban className="w-8 h-8" /> : <Clock className="w-8 h-8" />}
          </div>
          <h2 className="text-2xl font-bold text-slate-800">
            {isBlocked ? 'একাউন্ট স্থগিত করা হয়েছে' : 'অনুমোদনের অপেক্ষায় আছে'}
          </h2>
          <button onClick={handleLogout} className="w-full py-2.5 rounded-xl bg-slate-800 text-white font-semibold text-sm">
            লগআউট করুন
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f5fb] text-slate-800 flex flex-col">
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-semibold flex items-center gap-2 ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}>
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0b1f3f] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-extrabold text-lg shrink-0">ビ</div>
            <div className="leading-tight">
              <div className="font-extrabold text-base md:text-lg">ビジョイ日本語ラボ</div>
              <div className="text-[11px] text-blue-200 max-w-md hidden sm:block">
                পড়াটি আপনার ভালো লাগলে এবং উপকারে আসলে, আমার জন্য একটু দোয়া করবেন যেন আরও সহজভাবে আপনাদের সামনে জাপানি ভাষা তুলে ধরতে পারি।
              </div>
            </div>
          </div>

          <nav className="flex items-center bg-[#152d54] p-1 rounded-full overflow-x-auto max-w-full">
            <NavTab icon={<LayoutDashboard className="w-4 h-4" />} label="ড্যাশবোর্ড" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <NavTab icon={<BookOpen className="w-4 h-4" />} label="শিখি" active={activeTab === 'learn'} onClick={() => setActiveTab('learn')} />
            <NavTab icon={<Mic className="w-4 h-4" />} label="কনভারসেশন" active={activeTab === 'conversation'} onClick={() => setActiveTab('conversation')} />
            <NavTab icon={<HelpCircle className="w-4 h-4" />} label="পরীক্ষা দাও" active={activeTab === 'quiz'} onClick={() => setActiveTab('quiz')} />
            {isAdmin && (
              <NavTab icon={<Shield className="w-4 h-4" />} label="এডমিন প্যানেল" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettingsModal(true)}
              className="flex items-center gap-2 bg-[#163059] px-3 py-1.5 rounded-full text-sm"
            >
              <Settings className="w-3.5 h-3.5 text-blue-200" />
              <span className="hidden sm:inline">{currentUserRecord?.name || sessionEmail}</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 bg-rose-600 px-3 py-1.5 rounded-full text-xs font-bold text-white"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">লগআউট</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            user={currentUserRecord}
            cards={cards}
            isAdmin={isAdmin}
            onStartLesson={(lvl, lsn) => {
              setSelectedLevel(lvl);
              setSelectedLesson(lsn);
              setActiveTab('learn');
            }}
            onSeed={seedAdminDemoContent}
          />
        )}

        {activeTab === 'learn' && (
          <LearnView
            level={selectedLevel}
            lesson={selectedLesson}
            setLevel={setSelectedLevel}
            setLesson={setSelectedLesson}
            cards={cards}
            user={currentUserRecord}
            updateUserDoc={updateUserDoc}
            notify={notify}
          />
        )}

        {activeTab === 'conversation' && (
          <ConversationView
            conversations={conversations}
            user={currentUserRecord}
            updateUserDoc={updateUserDoc}
            notify={notify}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            level={selectedLevel}
            lesson={selectedLesson}
            setLevel={setSelectedLevel}
            setLesson={setSelectedLesson}
            cards={cards}
            user={currentUserRecord}
            updateUserDoc={updateUserDoc}
            notify={notify}
          />
        )}

        {activeTab === 'admin' && isAdmin && (
          <AdminPanel
            usersList={usersList}
            cards={cards}
            conversations={conversations}
            notify={notify}
            onSeed={seedAdminDemoContent}
          />
        )}
      </main>

      {showSettingsModal && (
        <SettingsModal
          user={currentUserRecord}
          onClose={() => setShowSettingsModal(false)}
          updateUserDoc={updateUserDoc}
          onLogout={handleLogout}
          notify={notify}
        />
      )}
    </div>
  );
}

function NavTab({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs md:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
        active ? 'bg-white text-[#0b1f3f]' : 'text-blue-100 hover:text-white'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function DashboardView({ user, cards, isAdmin, onStartLesson, onSeed }) {
  const [expandedLevel, setExpandedLevel] = useState('starter');
  const [dropdownLessons, setDropdownLessons] = useState({ starter: 1, elem1: 1, elem2: 1, preint: 1 });

  const todayPractice = user?.todayPractice || 0;
  const totalAttempts = user?.totalAttempts || 0;
  const avgScore = user?.avgScore || 0;
  const completedCount = (user?.completedLessons || []).length;
  const recent = (user?.recentPractice || []).slice().reverse().slice(0, 8);
  const progressPct = Math.min(100, Math.round((todayPractice / 20) * 100));

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#0d2b5c] via-[#173f7e] to-[#1e54a6] text-white p-6 md:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3 flex-1">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/40 text-amber-200 px-3 py-1 rounded-full text-xs font-bold">
            <Flame className="w-3.5 h-3.5 text-amber-300" />
            <span>Irodori ৭২ লেসন প্রোগ্রাম</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold">স্বাগতম, {user?.name || 'শিক্ষার্থী'}!</h2>
          <div className="max-w-md space-y-1.5">
            <div className="flex justify-between text-xs text-blue-100">
              <span>আজকের অনুশীলন লক্ষ্য</span>
              <span>{todayPractice} / 20 শব্দ</span>
            </div>
            <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-300 to-emerald-400 rounded-full transition-all" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {isAdmin && cards.length === 0 && (
            <button onClick={onSeed} className="px-5 py-3 rounded-2xl bg-amber-400 text-slate-900 font-bold text-sm">
              নমুনা লেসন লোড করুন
            </button>
          )}
          <button
            onClick={() => onStartLesson('starter', 1)}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-500 text-white font-bold text-sm cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>এখান থেকে চালিয়ে যান: লেসন ১</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBox title="আজকের অনুশীলন" value={`${todayPractice} টি`} sub="আজ শেখা শব্দ ও কাঞ্জি" icon={<Flame className="w-5 h-5 text-blue-600" />} />
        <StatBox title="মোট চেষ্টা" value={`${totalAttempts} বার`} sub="ফ্ল্যাশকার্ড ও কুইজ" icon={<Sparkles className="w-5 h-5 text-purple-600" />} />
        <StatBox title="গড় স্কোর" value={`${avgScore}%`} sub="সব কুইজের গড় নম্বর" icon={<Trophy className="w-5 h-5 text-emerald-600" />} />
        <StatBox title="সম্পন্ন মডিউল" value={`${completedCount} / 72`} sub="Irodori মোট লেসন" icon={<Target className="w-5 h-5 text-indigo-600" />} />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-3">
          <h3 className="text-lg font-extrabold text-slate-800">কোর্স লেভেল ও লেসন</h3>
          {LEVELS.map((lvl) => {
            const isOpen = expandedLevel === lvl.id;
            const selectedLsn = dropdownLessons[lvl.id];
            const lvlCards = cards.filter((c) => c.level === lvl.id);
            return (
              <div key={lvl.id} className="rounded-2xl border border-slate-200 overflow-hidden">
                <button
                  onClick={() => setExpandedLevel(isOpen ? '' : lvl.id)}
                  className="w-full p-4 flex items-center justify-between bg-slate-50 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-lg text-white text-xs font-bold ${lvl.color}`}>{lvl.name}</span>
                    <span className="text-xs text-slate-500">মোট {lvlCards.length} টি কার্ড</span>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="p-4 bg-white flex flex-col sm:flex-row gap-3">
                    <select
                      value={selectedLsn}
                      onChange={(e) => setDropdownLessons((p) => ({ ...p, [lvl.id]: Number(e.target.value) }))}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border text-sm font-semibold"
                    >
                      {LESSONS.map((n) => (
                        <option key={n} value={n}>লেসন {n} — ভোকাবুলারি + কাঞ্জি</option>
                      ))}
                    </select>
                    <button
                      onClick={() => onStartLesson(lvl.id, selectedLsn)}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold cursor-pointer"
                    >
                      শুরু করুন
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-4 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-extrabold text-slate-800">সাম্প্রতিক অনুশীলন</h3>
          </div>
          {recent.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm">এখনও কোনো অনুশীলন রেকর্ড নেই।</div>
          ) : (
            <div className="space-y-3 max-h-[360px] overflow-y-auto">
              {recent.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-800 truncate">{item.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold shrink-0">{item.score}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">{item.date}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatBox({ title, value, sub, icon }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500">{title}</span>
        {icon}
      </div>
      <div className="text-2xl md:text-3xl font-extrabold text-slate-900">{value}</div>
      {sub && <div className="text-[11px] text-slate-400">{sub}</div>}
    </div>
  );
}

function LearnView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [cardType, setCardType] = useState('vocab');
  const [studyMode, setStudyMode] = useState('all'); // 'all' | 'missed'
  const [direction, setDirection] = useState('jpToBn'); // 'jpToBn' | 'bnToJp'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const lessonCards = useMemo(
    () => cards.filter((c) => c.level === level && Number(c.lesson) === Number(lesson) && c.type === cardType),
    [cards, level, lesson, cardType]
  );

  const learnedIds = user?.learnedCardIds || [];
  const missedCardIds = user?.missedCardIds || [];

  const filteredCards = useMemo(() => {
    if (studyMode === 'missed') {
      return lessonCards.filter((c) => missedCardIds.includes(c.id));
    }
    return lessonCards;
  }, [lessonCards, studyMode, missedCardIds]);

  const totalCount = lessonCards.length;
  const learnedCount = lessonCards.filter((c) => learnedIds.includes(c.id)).length;
  const remainingCount = Math.max(0, totalCount - learnedCount);
  const lessonMissedCount = lessonCards.filter((c) => missedCardIds.includes(c.id)).length;

  useEffect(() => {
    setCurrentIndex(0);
    setFlipped(false);
  }, [level, lesson, cardType, studyMode]);

  const currentCard = filteredCards[currentIndex];

  const handleMarkLearned = async () => {
    if (!currentCard) return;
    const isNew = !learnedIds.includes(currentCard.id);
    const nextMissed = missedCardIds.filter((id) => id !== currentCard.id);
    const lessonKey = `${level}-${lesson}`;
    const completedLessons = user?.completedLessons || [];
    const nextRecent = [
      ...(user?.recentPractice || []),
      { title: `${currentCard.japanese} (${currentCard.bengali})`, score: 'শিখেছি', date: new Date().toLocaleTimeString('bn-BD') }
    ];
    await updateUserDoc({
      learnedCardIds: isNew ? [...learnedIds, currentCard.id] : learnedIds,
      missedCardIds: nextMissed,
      completedLessons: completedLessons.includes(lessonKey) ? completedLessons : [...completedLessons, lessonKey],
      todayPractice: (user?.todayPractice || 0) + (isNew ? 1 : 0),
      totalAttempts: (user?.totalAttempts || 0) + 1,
      recentPractice: nextRecent
    });
    notify('শেখা হিসেবে সংরক্ষিত হয়েছে!');
    if (currentIndex < filteredCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setFlipped(false);
    }
  };

  const handleMarkMissed = async () => {
    if (!currentCard) return;
    const nextMissed = missedCardIds.includes(currentCard.id) ? missedCardIds : [...missedCardIds, currentCard.id];
    const nextWrong = user?.wrongQuestions || [];
    const existsInWrong = nextWrong.some((w) => w.japanese === currentCard.japanese);
    await updateUserDoc({
      missedCardIds: nextMissed,
      wrongQuestions: existsInWrong
        ? nextWrong
        : [...nextWrong, { japanese: currentCard.japanese, bengali: currentCard.bengali, reading: currentCard.reading || '' }],
      totalAttempts: (user?.totalAttempts || 0) + 1
    });
    notify('পারিনি লিস্টে যুক্ত হয়েছে — পরে রিভিশন দিন!', 'error');
    if (currentIndex < filteredCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setFlipped(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-4 py-2.5 rounded-xl border text-sm font-bold">
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => setLesson(Number(e.target.value))} className="px-4 py-2.5 rounded-xl border text-sm font-bold">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl gap-1">
          <button onClick={() => setCardType('vocab')} className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${cardType === 'vocab' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>ভোকাবুলারি</button>
          <button onClick={() => setCardType('kanji')} className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${cardType === 'kanji' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}>পার্ট-বাই-পার্ট কাঞ্জি</button>
        </div>
      </div>

      {/* Direction Switcher (Japanese <-> Bengali) */}
      <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-center gap-2 bg-blue-50/70 border border-blue-200 rounded-2xl p-2.5">
        <span className="text-xs font-extrabold text-blue-900 px-2">শেখার ধরন:</span>
        <button
          type="button"
          onClick={() => { setDirection('jpToBn'); setFlipped(false); }}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${direction === 'jpToBn' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-700 border'}`}
        >
          জাপানি → বাংলা
        </button>
        <button
          type="button"
          onClick={() => { setDirection('bnToJp'); setFlipped(false); }}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${direction === 'bnToJp' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-700 border'}`}
        >
          বাংলা → জাপানি
        </button>
      </div>

      {/* Flashcard Counters & Revision Mode Bar */}
      <div className="max-w-2xl mx-auto bg-white rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-800">মোট কার্ড: {totalCount}</span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800">পড়েছি: {learnedCount}</span>
          <span className="px-3 py-1.5 rounded-full bg-amber-100 text-amber-800">বাকি: {remainingCount}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStudyMode('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${studyMode === 'all' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}
          >
            সব কার্ড
          </button>
          <button
            type="button"
            onClick={() => setStudyMode('missed')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${studyMode === 'missed' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}
          >
            পারিনি / রিভিশন ({lessonMissedCount})
          </button>
        </div>
      </div>

      {!currentCard ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500">
          {studyMode === 'missed' ? 'এই লেসনে রিভিশনের জন্য কোনো কার্ড নেই।' : 'এই লেসনে কোনো কার্ড নেই।'}
        </div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 px-1">
            <span>কার্ড {currentIndex + 1} / {filteredCards.length}</span>
            <span>{learnedIds.includes(currentCard.id) ? '✓ পড়া হয়েছে' : missedCardIds.includes(currentCard.id) ? '↺ রিভিশন লিস্টে আছে' : 'নতুন'}</span>
          </div>
          <div
            onClick={() => setFlipped(!flipped)}
            className="min-h-[300px] bg-white rounded-3xl p-8 shadow-lg border-2 border-blue-100 flex flex-col items-center justify-center text-center cursor-pointer"
          >
            {!flipped ? (
              direction === 'jpToBn' ? (
                <div className="space-y-3">
                  <div className="text-4xl md:text-6xl font-extrabold text-slate-900">{currentCard.reading || currentCard.japanese}</div>
                  {currentCard.kanji && <div className="text-2xl font-bold text-indigo-700">কাঞ্জি: {currentCard.kanji}</div>}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-3xl md:text-5xl font-extrabold text-emerald-700">{currentCard.bengali}</div>
                  <div className="text-xs font-bold text-slate-400">জাপানি উচ্চারণ ও কাঞ্জি দেখতে ট্যাপ করুন</div>
                </div>
              )
            ) : direction === 'jpToBn' ? (
              <div className="space-y-4">
                <div className="text-3xl font-extrabold text-emerald-700">{currentCard.bengali}</div>
                {currentCard.exampleSentence && <div className="text-sm font-bold text-slate-700">{currentCard.exampleSentence}</div>}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-4xl md:text-5xl font-extrabold text-slate-900">{currentCard.reading || currentCard.japanese}</div>
                {currentCard.kanji && <div className="text-2xl font-bold text-indigo-700">কাঞ্জি: {currentCard.kanji}</div>}
                {currentCard.exampleSentence && <div className="text-sm font-bold text-slate-700">{currentCard.exampleSentence}</div>}
              </div>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => { setCurrentIndex((p) => (p - 1 + filteredCards.length) % filteredCards.length); setFlipped(false); }}
              className="px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-sm cursor-pointer"
            >
              ← ব্যাক
            </button>
            <button
              type="button"
              onClick={() => playAudio(currentCard.japanese, currentCard.audioUrl, 1.0)}
              className="px-5 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" /> শুনুন
            </button>
            <button
              type="button"
              onClick={handleMarkLearned}
              className="px-6 py-3 rounded-2xl bg-blue-600 text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" /> শিখেছি
            </button>
            <button
              type="button"
              onClick={handleMarkMissed}
              className="px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm cursor-pointer"
            >
              পারিনি
            </button>
            <button
              type="button"
              onClick={() => { setCurrentIndex((p) => (p + 1) % filteredCards.length); setFlipped(false); }}
              className="px-5 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-sm cursor-pointer"
            >
              পরেরটি →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ConversationView({ conversations, user, updateUserDoc, notify }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [newChapter, setNewChapter] = useState('১। প্রাথমিক পরিচয় দেওয়া');
  const [newJp, setNewJp] = useState('');
  const [newBn, setNewBn] = useState('');
  const [openChapters, setOpenChapters] = useState({});
  const recognitionRef = useRef(null);

  const groupedChapters = useMemo(() => {
    const map = new Map();
    conversations.forEach((item, idx) => {
      const chap = item.chapter || 'সাধারণ কথোপকথন';
      if (!map.has(chap)) map.set(chap, []);
      map.get(chap).push({ item, idx });
    });
    return Array.from(map.entries());
  }, [conversations]);

  const currentItem = conversations[selectedIdx];
  const currentChapterItems = useMemo(() => {
    if (!currentItem) return [];
    const chap = currentItem.chapter || 'সাধারণ কথোপকথন';
    return conversations.filter((c) => (c.chapter || 'সাধারণ কথোপকথন') === chap);
  }, [conversations, currentItem]);

  const posInChapter = useMemo(() => {
    if (!currentItem || currentChapterItems.length === 0) return 0;
    const idx = currentChapterItems.findIndex((c) => c.id === currentItem.id);
    return idx >= 0 ? idx : 0;
  }, [currentItem, currentChapterItems]);

  const handleToggleMic = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return notify('Chrome ব্যবহার করুন', 'error');
    const rec = new SpeechRecognition();
    rec.lang = 'ja-JP';
    recognitionRef.current = rec;
    setIsRecording(true);
    setEvalResult(null);
    rec.onresult = async (e) => {
      const spoken = e.results[0][0].transcript;
      const score = calculateSimilarity(currentItem?.japanese || '', spoken);
      const feedback =
        score >= 85
          ? 'চমৎকার উচ্চারণ! একদম স্পষ্টভাবে জাপানি বাক্যটি বলেছেন।'
          : score >= 60
          ? 'ভালো চেষ্টা! আরেকটু ধীরে ও স্পষ্টভাবে উচ্চারণ করুন।'
          : 'আদর্শ উত্তর শুনে আবার চেষ্টা করুন।';
      setEvalResult({ score, spoken, feedback });
      await updateUserDoc({
        totalAttempts: (user?.totalAttempts || 0) + 1,
        todayPractice: (user?.todayPractice || 0) + 1,
        recentPractice: [
          ...(user?.recentPractice || []),
          { title: currentItem?.bengali || 'কনভারসেশন', score: `${score}/100`, date: new Date().toLocaleTimeString('bn-BD') }
        ]
      });
    };
    rec.onerror = () => {
      setIsRecording(false);
      notify('ভয়েস শোনা যায়নি, আবার চেষ্টা করুন', 'error');
    };
    rec.onend = () => setIsRecording(false);
    rec.start();
  };

  const handleAddCustomSentence = async (e) => {
    e.preventDefault();
    if (!newJp.trim() || !newBn.trim()) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
      chapter: newChapter.trim() || '১। প্রাথমিক পরিচয় দেওয়া',
      japanese: newJp.trim(),
      bengali: newBn.trim(),
      audioUrl: '',
      createdAt: new Date().toISOString(),
      createdBy: user?.email || 'student'
    });
    setNewJp('');
    setNewBn('');
    setShowBuilder(false);
    notify('নতুন বাক্য তৈরি হয়েছে!');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800">কনভারসেশন ও স্পিকিং স্টুডিও</h2>
          <p className="text-xs text-slate-500">শুনুন, জাপানিতে বলুন এবং তাৎক্ষণিক মূল্যায়ন পান</p>
        </div>
        <button
          onClick={() => setShowBuilder(!showBuilder)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold cursor-pointer"
        >
          <MessageSquarePlus className="w-4 h-4" /> নতুন বাক্য তৈরি করুন
        </button>
      </div>

      {showBuilder && (
        <form onSubmit={handleAddCustomSentence} className="bg-blue-50 border border-blue-200 rounded-2xl p-5 grid md:grid-cols-4 gap-3">
          <input value={newChapter} onChange={(e) => setNewChapter(e.target.value)} placeholder="অধ্যায়" className="px-3 py-2 rounded-xl border bg-white text-sm" />
          <input value={newJp} onChange={(e) => setNewJp(e.target.value)} placeholder="জাপানি বাক্য" className="px-3 py-2 rounded-xl border bg-white text-sm" />
          <input value={newBn} onChange={(e) => setNewBn(e.target.value)} placeholder="বাংলা অর্থ" className="px-3 py-2 rounded-xl border bg-white text-sm" />
          <button type="submit" className="bg-blue-600 text-white font-bold rounded-xl py-2 text-sm">সংরক্ষণ করুন</button>
        </form>
      )}

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Chapters & Sentences Accordion */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-4 border border-slate-200 shadow-sm max-h-[680px] overflow-y-auto space-y-3">
          <div className="flex items-center justify-between px-1 pb-2 border-b">
            <h3 className="font-extrabold text-sm text-slate-800">চ্যাপ্টার ও পাঠসমূহ</h3>
            <span className="text-[11px] font-bold text-blue-600">{conversations.length} টি</span>
          </div>

          {groupedChapters.length === 0 ? (
            <p className="text-xs text-slate-400 p-4 text-center">কোনো কনভারসেশন নেই।</p>
          ) : (
            groupedChapters.map(([chap, entries], cIdx) => {
              const isCurrentChap = currentItem && (currentItem.chapter || 'সাধারণ কথোপকথন') === chap;
              const isExpanded = openChapters[chap] ?? (isCurrentChap || cIdx === 0);
              return (
                <div key={chap} className="rounded-2xl border border-slate-200/90 overflow-hidden bg-slate-50/50">
                  <button
                    type="button"
                    onClick={() => setOpenChapters((prev) => ({ ...prev, [chap]: !isExpanded }))}
                    className="w-full px-3.5 py-3 flex items-center justify-between text-left bg-white hover:bg-blue-50/40 transition cursor-pointer"
                  >
                    <div className="pr-2">
                      <div className="text-xs font-extrabold text-slate-800 leading-snug">{chap}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">0/{entries.length}</div>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>

                  {isExpanded && (
                    <div className="p-2 space-y-1.5 bg-slate-50/80 border-t border-slate-100">
                      {entries.map(({ item, idx }, i) => {
                        const active = idx === selectedIdx;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => { setSelectedIdx(idx); setEvalResult(null); }}
                            className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                              active
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'bg-white hover:bg-blue-50 text-slate-700 border border-slate-200/60'
                            }`}
                          >
                            {i + 1}। {item.bengali}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Middle Column: Structured Studio Card */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 md:p-7 border border-slate-200 shadow-sm space-y-6">
          {currentItem ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-blue-600 mb-1">শিখি • শুনুন এবং বলুন</div>
                  <h3 className="text-2xl font-extrabold text-slate-900">{currentItem.chapter || 'কথোপকথন'}</h3>
                  <div className="text-xs font-semibold text-slate-500 mt-1">
                    পাঠ {posInChapter + 1} / {currentChapterItems.length || conversations.length}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold shrink-0">
                  মডিউল {selectedIdx + 1}
                </span>
              </div>

              {/* Ideal Answer Box */}
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-700">আদর্শ উত্তর (কান দিয়ে শুনে শিখুন)</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => playAudio(currentItem.japanese, currentItem.audioUrl, 1.0)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> উত্তর শুনুন
                    </button>
                    <button
                      type="button"
                      onClick={() => playAudio(currentItem.japanese, currentItem.audioUrl, 0.78)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold cursor-pointer"
                    >
                      ধীরে (০.৮x)
                    </button>
                  </div>
                </div>
                <div className="text-xs font-bold text-emerald-800">উত্তরের বাংলা অর্থ ও জাপানি বাক্য:</div>
                <div className="text-xl md:text-2xl font-extrabold text-slate-900">{currentItem.bengali}</div>
                <div className="text-sm font-bold text-slate-700">{currentItem.japanese}</div>
                <p className="text-[11px] text-emerald-800/80">
                  অডিওটি বারবার শুনে হুবহু আসল জাপানি সুর ও উচ্চারণ নকল করে বলুন।
                </p>
              </div>

              {/* Big Red Mic Stage */}
              <div className="border border-slate-200 rounded-2xl p-7 text-center space-y-4 bg-slate-50/60">
                <p className="text-sm font-extrabold text-slate-800">
                  {isRecording ? 'শুনছি... এখন জাপানিতে বলুন' : 'এবার জাপানি কথাটি বলুন।'}
                </p>
                <button
                  type="button"
                  onClick={handleToggleMic}
                  className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center shadow-xl transition cursor-pointer ${
                    isRecording ? 'bg-red-600 animate-pulse ring-8 ring-red-200' : 'bg-rose-500 hover:bg-rose-600'
                  } text-white`}
                >
                  {isRecording ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
                </button>
                <div>
                  <div className="text-xs font-bold text-slate-700">কথা বলতে এখানে চাপ দিন</div>
                  <div className="text-[11px] text-slate-400">কথা বলা শুরু ও শেষ করতে একই বোতাম চাপুন।</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setEvalResult(null)}
                  className="py-3.5 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> আবার চেষ্টা করি
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIdx((prev) => (prev + 1) % conversations.length);
                    setEvalResult(null);
                  }}
                  className="py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow cursor-pointer"
                >
                  পরের কথা <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-3 text-xs text-slate-600">
                মনোযোগ দিয়ে শুনুন এবং নিজে জাপানিতে বলুন। কথার পর স্বয়ংক্রিয়ভাবে আপনার অগ্রগতি যোগ হবে।
              </div>
            </>
          ) : (
            <div className="text-slate-400 py-16 text-center">কোনো বাক্য নির্বাচিত নেই।</div>
          )}
        </div>

        {/* Right Column: Evaluation */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-extrabold text-base text-slate-800">আপনার কথার মূল্যায়ন</h3>
          {!evalResult ? (
            <div className="bg-emerald-50/80 border border-emerald-100 rounded-2xl p-4 text-xs text-slate-600 leading-relaxed space-y-1.5">
              <div className="font-bold text-slate-800">আপনার উত্তর এখানে দেখা যাবে।</div>
              জাপানিতে বলুন। স্কোর এবং বাংলা উচ্চারণ মূল্যায়ন এখানে সাথে সাথে দেখানো হবে।
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-center p-4 rounded-2xl bg-blue-50 border border-blue-200">
                <div className="text-xs font-bold text-blue-600">সঠিকতার স্কোর</div>
                <div className="text-3xl font-extrabold text-blue-700">{evalResult.score}%</div>
              </div>
              <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border">
                <div className="font-bold text-slate-500 mb-0.5">আপনি যা বলেছেন:</div>
                {evalResult.spoken}
              </div>
              <div className="text-xs text-emerald-900 bg-emerald-50 p-3 rounded-xl border border-emerald-200 font-medium">
                {evalResult.feedback}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function QuizView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [quizMode, setQuizMode] = useState('normal'); // 'normal' | 'wrongOnly'
  const [direction, setDirection] = useState('jpToBn'); // 'jpToBn' | 'bnToJp'
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [completedInSession, setCompletedInSession] = useState([]);

  const wrongList = user?.wrongQuestions || [];

  const pool = useMemo(() => {
    if (quizMode === 'wrongOnly') {
      return wrongList.map((w, idx) => ({
        id: `wrong-${idx}-${w.japanese}`,
        japanese: w.japanese,
        reading: w.reading || w.japanese,
        bengali: w.bengali
      }));
    }
    return cards.filter((c) => c.level === level && Number(c.lesson) === Number(lesson));
  }, [quizMode, wrongList, cards, level, lesson]);

  useEffect(() => {
    setQIdx(0);
    setScore(0);
    setAnswered(null);
    setCompletedInSession([]);
  }, [level, lesson, quizMode, direction]);

  const currentQ = pool[qIdx];

  const getPrompt = (item) => (direction === 'jpToBn' ? (item.reading || item.japanese) : item.bengali);
  const getAnswer = (item) => (direction === 'jpToBn' ? item.bengali : (item.reading || item.japanese));

  const options = useMemo(() => {
    if (!currentQ) return [];
    const correctAns = getAnswer(currentQ);
    const sourcePool = cards.length >= 4 ? cards : pool;
    const others = [...new Set(sourcePool.map((c) => getAnswer(c)).filter((ans) => ans && ans !== correctAns))].slice(0, 3);
    return [correctAns, ...others].sort(() => Math.random() - 0.5);
  }, [currentQ, cards, pool, direction]);

  const handleAnswer = async (opt) => {
    if (answered !== null || !currentQ) return;
    const correctAns = getAnswer(currentQ);
    const isCorrect = opt === correctAns;
    setAnswered(opt);

    const qKey = currentQ.id || currentQ.japanese;
    if (!completedInSession.includes(qKey)) {
      setCompletedInSession((prev) => [...prev, qKey]);
    }

    if (isCorrect) {
      setScore((s) => s + 1);
      if (quizMode === 'wrongOnly') {
        const nextWrong = wrongList.filter((w) => w.japanese !== currentQ.japanese);
        await updateUserDoc({ wrongQuestions: nextWrong });
      }
    } else {
      const exists = wrongList.some((w) => w.japanese === currentQ.japanese);
      if (!exists) {
        await updateUserDoc({
          wrongQuestions: [
            ...wrongList,
            { japanese: currentQ.japanese, reading: currentQ.reading || currentQ.japanese, bengali: currentQ.bengali }
          ]
        });
      }
      notify('ভুল হয়েছে — "পারিনি / ভুল হওয়া" লিস্টে যুক্ত হয়েছে!', 'error');
    }
  };

  const totalCount = pool.length;
  const doneCount = Math.min(totalCount, completedInSession.length);
  const remainingCount = Math.max(0, totalCount - doneCount);

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="bg-white rounded-3xl p-5 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-3 py-2 rounded-xl border text-sm font-bold">
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => setLesson(Number(e.target.value))} className="px-3 py-2 rounded-xl border text-sm font-bold">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setQuizMode('normal')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${quizMode === 'normal' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}
          >
            সব প্রশ্ন
          </button>
          <button
            type="button"
            onClick={() => setQuizMode('wrongOnly')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${quizMode === 'wrongOnly' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}
          >
            পারিনি / ভুল হওয়া ({wrongList.length})
          </button>
        </div>
      </div>

      {/* Direction Switcher (Japanese <-> Bengali) */}
      <div className="flex flex-wrap items-center justify-center gap-2 bg-indigo-50/70 border border-indigo-200 rounded-2xl p-2.5">
        <span className="text-xs font-extrabold text-indigo-900 px-2">পরীক্ষার ধরন:</span>
        <button
          type="button"
          onClick={() => setDirection('jpToBn')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${direction === 'jpToBn' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-700 border'}`}
        >
          জাপানি → বাংলা
        </button>
        <button
          type="button"
          onClick={() => setDirection('bnToJp')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${direction === 'bnToJp' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-700 border'}`}
        >
          বাংলা → জাপানি
        </button>
      </div>

      {/* Quiz Card Counters (Total / Done / Remaining) */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-800">মোট প্রশ্ন: {totalCount}</span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800">দিয়েছি: {doneCount}</span>
          <span className="px-3 py-1.5 rounded-full bg-amber-100 text-amber-800">বাকি: {remainingCount}</span>
        </div>
        <span className="text-blue-700">সঠিক: {score}</span>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200 space-y-5">
        {!currentQ ? (
          <div className="text-center text-slate-500 py-8 space-y-2">
            <div className="font-bold">
              {quizMode === 'wrongOnly' ? 'দারুণ! কোনো ভুল বা পারিনি এমন প্রশ্ন বাকি নেই।' : 'এই লেসনে কুইজের কার্ড নেই।'}
            </div>
            {quizMode === 'wrongOnly' && (
              <button
                type="button"
                onClick={() => setQuizMode('normal')}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
              >
                সব প্রশ্নে ফিরে যান
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex justify-between text-xs font-bold text-slate-500">
              <span>প্রশ্ন {qIdx + 1} / {totalCount}</span>
              <span>{direction === 'jpToBn' ? 'বাংলা অর্থ বেছে নিন' : 'জাপানি শব্দ বেছে নিন'}</span>
            </div>
            <div className="text-center text-3xl md:text-4xl font-extrabold text-slate-900 py-2">
              {getPrompt(currentQ)}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {options.map((opt, i) => {
                const correctAns = getAnswer(currentQ);
                const isSelected = answered === opt;
                const isCorrect = opt === correctAns;
                let cls = 'bg-slate-50 hover:bg-blue-50 border-slate-200 text-slate-800';
                if (answered !== null) {
                  if (isCorrect) cls = 'bg-emerald-100 border-emerald-500 text-emerald-900';
                  else if (isSelected) cls = 'bg-red-100 border-red-500 text-red-900';
                }
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAnswer(opt)}
                    className={`p-4 rounded-2xl border-2 font-bold text-sm transition cursor-pointer ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => { setQIdx((p) => (p - 1 + totalCount) % totalCount); setAnswered(null); }}
                className="px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-sm cursor-pointer"
              >
                ← ব্যাক
              </button>
              {answered !== null && (
                <button
                  type="button"
                  onClick={async () => {
                    if (qIdx + 1 >= totalCount) {
                      const pct = totalCount > 0 ? Math.round((score / totalCount) * 100) : 0;
                      await updateUserDoc({
                        avgScore: pct,
                        totalAttempts: (user?.totalAttempts || 0) + 1,
                        recentPractice: [
                          ...(user?.recentPractice || []),
                          {
                            title: quizMode === 'wrongOnly' ? 'ভুল রিভিশন পরীক্ষা' : `পরীক্ষা (${level} L${lesson})`,
                            score: `${pct}%`,
                            date: new Date().toLocaleTimeString('bn-BD')
                          }
                        ]
                      });
                      notify(`পরীক্ষা শেষ! স্কোর: ${pct}%`);
                      setQIdx(0);
                      setScore(0);
                      setCompletedInSession([]);
                    } else {
                      setQIdx(qIdx + 1);
                    }
                    setAnswered(null);
                  }}
                  className="flex-1 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer"
                >
                  পরের প্রশ্ন →
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 5. ADMIN PANEL (STUDENTS, CARDS & CONVERSATIONS)
// ==========================================
function AdminPanel({ usersList, cards, conversations, notify, onSeed }) {
  const [subTab, setSubTab] = useState('bulk'); // 'bulk' | 'convBulk' | 'manage' | 'conv' | 'students'
  const [bulkLevel, setBulkLevel] = useState('starter');
  const [bulkLesson, setBulkLesson] = useState(1);
  const [bulkType, setBulkType] = useState('vocab');
  const [bulkText, setBulkText] = useState('');
  const [convBulkText, setConvBulkText] = useState('');

  // Single Card add state
  const [sLevel, setSLevel] = useState('starter');
  const [sLesson, setSLesson] = useState(1);
  const [sType, setSType] = useState('vocab');
  const [sHira, setSHira] = useState('');
  const [sKanji, setSKanji] = useState('');
  const [sBn, setSBn] = useState('');
  const [sEx, setSEx] = useState('');

  // Single Conversation add state
  const [cChap, setCChap] = useState('১। প্রাথমিক পরিচয় দেওয়া');
  const [cJp, setCJp] = useState('');
  const [cBn, setCBn] = useState('');
  const [cAudio, setCAudio] = useState('');

  const studentsOnly = usersList.filter((u) => (u.email || '').toLowerCase() !== ADMIN_EMAIL.toLowerCase());

  const handleBulkImport = async () => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return;
    let count = 0;
    for (const line of lines) {
      const parts = line.includes('\t') ? line.split('\t') : line.split(',');
      const hiragana = (parts[0] || '').trim();
      const kanji = (parts[1] || '').trim();
      const bn = (parts[2] || '').trim();
      const exampleSentence = (parts[3] || '').trim();
      const audioUrl = (parts[4] || '').trim();
      if (!hiragana || !bn) continue;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards'), {
        level: bulkLevel,
        lesson: Number(bulkLesson),
        type: bulkType,
        japanese: hiragana,
        reading: hiragana,
        kanji,
        bengali: bn,
        exampleSentence,
        audioUrl,
        createdAt: new Date().toISOString()
      });
      count++;
    }
    setBulkText('');
    notify(`${count} টি কার্ড সফলভাবে আপলোড হয়েছে!`);
  };

  const handleSingleCardAdd = async (e) => {
    e.preventDefault();
    if (!sHira.trim() || !sBn.trim()) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards'), {
      level: sLevel,
      lesson: Number(sLesson),
      type: sType,
      japanese: sHira.trim(),
      reading: sHira.trim(),
      kanji: sKanji.trim(),
      bengali: sBn.trim(),
      exampleSentence: sEx.trim(),
      audioUrl: '',
      createdAt: new Date().toISOString()
    });
    setSHira('');
    setSKanji('');
    setSBn('');
    setSEx('');
    notify('নতুন কার্ড যোগ করা হয়েছে!');
  };

  const handleConversationBulkImport = async () => {
    const lines = convBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return;
    let count = 0;
    for (const line of lines) {
      const parts = line.includes('\t') ? line.split('\t') : line.split(',');
      const chapter = (parts[0] || '').trim() || 'সাধারণ কথোপকথন';
      const jp = (parts[1] || '').trim();
      const bn = (parts[2] || '').trim();
      const extra = (parts[3] || '').trim();
      const isUrl = extra.startsWith('http');
      if (!jp || !bn) continue;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
        chapter,
        japanese: jp,
        bengali: bn,
        reading: isUrl ? '' : extra,
        audioUrl: isUrl ? extra : '',
        createdAt: new Date().toISOString(),
        createdBy: ADMIN_EMAIL
      });
      count++;
    }
    setConvBulkText('');
    notify(`${count} টি কনভারসেশন বাক্য এক ক্লিকে আপলোড হয়েছে!`);
  };

  const handleAddConv = async (e) => {
    e.preventDefault();
    if (!cJp.trim() || !cBn.trim()) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
      chapter: cChap.trim() || 'সাধারণ কথোপকথন',
      japanese: cJp.trim(),
      bengali: cBn.trim(),
      audioUrl: cAudio.trim(),
      createdAt: new Date().toISOString(),
      createdBy: ADMIN_EMAIL
    });
    setCJp('');
    setCBn('');
    setCAudio('');
    notify('নতুন কনভারসেশন যোগ হয়েছে!');
  };

  const handleToggleStudentStatus = async (student, newStatus) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', student.id), {
      status: newStatus
    });
    notify(`${student.name}-এর স্ট্যাটাস এখন: ${newStatus}`);
  };

  const handleDeleteStudent = async (student) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', student.id));
    notify(`${student.name}-এর একাউন্ট ডিলিট করা হয়েছে`, 'error');
  };

  const handleDeleteCard = async (id) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_cards', id));
    notify('কার্ড ডিলিট করা হয়েছে');
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#0b1f3f] text-white rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <Shield className="w-6 h-6 text-amber-300" /> এডমিন কন্ট্রোল প্যানেল
          </h2>
          <p className="text-xs text-blue-200 mt-1">শিক্ষার্থী Approve/Block/Delete, কার্ড ও কনভারসেশন একবারে ম্যানেজ করুন</p>
        </div>
        <button onClick={onSeed} className="px-4 py-2 rounded-xl bg-amber-400 text-slate-900 font-bold text-xs cursor-pointer">
          নমুনা ডেটা লোড করুন
        </button>
      </div>

      {/* Admin Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setSubTab('bulk')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'bulk' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>
          কার্ড যোগ ও বাল্ক ইমপোর্ট
        </button>
        <button onClick={() => setSubTab('convBulk')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'convBulk' ? 'bg-indigo-600 text-white' : 'bg-white border text-slate-700'}`}>
          কনভারসেশন বাল্ক ইমপোর্ট
        </button>
        <button onClick={() => setSubTab('manage')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'manage' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>
          সব কার্ডের তালিকা ({cards.length})
        </button>
        <button onClick={() => setSubTab('conv')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'conv' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>
          কনভারসেশন ম্যানেজ ({conversations.length})
        </button>
        <button onClick={() => setSubTab('students')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'students' ? 'bg-emerald-600 text-white' : 'bg-white border text-slate-700'}`}>
          শিক্ষার্থী Approve / Delete ({studentsOnly.length})
        </button>
      </div>

      {/* Single + Bulk Card Import */}
      {subTab === 'bulk' && (
        <div className="space-y-5">
          <form onSubmit={handleSingleCardAdd} className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold text-slate-800">একটি নতুন কার্ড যোগ করুন</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <select value={sLevel} onChange={(e) => setSLevel(e.target.value)} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
                {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <select value={sLesson} onChange={(e) => setSLesson(Number(e.target.value))} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
                {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
              </select>
              <select value={sType} onChange={(e) => setSType(e.target.value)} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
                <option value="vocab">ভোকাবুলারি</option>
                <option value="kanji">কাঞ্জি</option>
              </select>
            </div>
            <div className="grid sm:grid-cols-4 gap-3">
              <input value={sHira} onChange={(e) => setSHira(e.target.value)} placeholder="হিরাগানা *" className="px-3 py-2.5 rounded-xl border text-sm" />
              <input value={sKanji} onChange={(e) => setSKanji(e.target.value)} placeholder="কাঞ্জি (ঐচ্ছিক)" className="px-3 py-2.5 rounded-xl border text-sm" />
              <input value={sBn} onChange={(e) => setSBn(e.target.value)} placeholder="বাংলা অর্থ *" className="px-3 py-2.5 rounded-xl border text-sm" />
              <input value={sEx} onChange={(e) => setSEx(e.target.value)} placeholder="উদাহরণ বাক্য (ঐচ্ছিক)" className="px-3 py-2.5 rounded-xl border text-sm" />
            </div>
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer">
              কার্ড যোগ করুন
            </button>
          </form>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold text-slate-800">এক ক্লিকে বাল্ক ইমপোর্ট (অনেকগুলো কার্ড একসাথে)</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <select value={bulkLevel} onChange={(e) => setBulkLevel(e.target.value)} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
                {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <select value={bulkLesson} onChange={(e) => setBulkLesson(Number(e.target.value))} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
                {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
              </select>
              <select value={bulkType} onChange={(e) => setBulkType(e.target.value)} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
                <option value="vocab">ভোকাবুলারি</option>
                <option value="kanji">কাঞ্জি</option>
              </select>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              ফরম্যাট: <span className="font-mono text-blue-700">হিরাগানা, কাঞ্জি, বাংলা অর্থ, উদাহরণ বাক্য</span>
            </p>
            <textarea
              rows={6}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="こんにちは, 今日は, হ্যালো, こんにちは、おげんきですか。"
              className="w-full p-4 rounded-2xl border border-slate-300 text-sm font-mono bg-slate-50"
            />
            <button onClick={handleBulkImport} className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" /> এক ক্লিকে সব কার্ড যোগ করুন
            </button>
          </div>
        </div>
      )}

      {/* Conversation Bulk Import */}
      {subTab === 'convBulk' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
          <h3 className="text-lg font-extrabold text-slate-800">কনভারসেশন ও স্পিকিং বাল্ক ইমপোর্ট</h3>
          <p className="text-xs text-slate-500">
            ফরম্যাট: <span className="font-mono text-indigo-700">অধ্যায়, জাপানি বাক্য, বাংলা অর্থ, অডিও লিংক (ঐচ্ছিক)</span>
          </p>
          <textarea
            rows={8}
            value={convBulkText}
            onChange={(e) => setConvBulkText(e.target.value)}
            placeholder="১। প্রাথমিক পরিচয়, わたしのなまえはビジョイです。, আমার নাম বিজয়।"
            className="w-full p-4 rounded-2xl border border-indigo-200 text-sm font-mono bg-indigo-50/40"
          />
          <button onClick={handleConversationBulkImport} className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /> এক ক্লিকে সব কনভারসেশন আপলোড করুন
          </button>
        </div>
      )}

      {/* Manage All Cards */}
      {subTab === 'manage' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-600 text-xs">
              <tr>
                <th className="p-3">লেভেল/লেসন</th>
                <th className="p-3">হিরাগানা</th>
                <th className="p-3">কাঞ্জি</th>
                <th className="p-3">বাংলা অর্থ</th>
                <th className="p-3">উদাহরণ বাক্য</th>
                <th className="p-3">ডিলিট</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {cards.map((c) => (
                <tr key={c.id}>
                  <td className="p-3 font-semibold whitespace-nowrap">{c.level} • L{c.lesson}</td>
                  <td className="p-3 font-bold">{c.reading || c.japanese}</td>
                  <td className="p-3 text-indigo-700 font-semibold">{c.kanji || '-'}</td>
                  <td className="p-3">{c.bengali}</td>
                  <td className="p-3 text-xs text-slate-600 max-w-xs truncate">{c.exampleSentence || '-'}</td>
                  <td className="p-3">
                    <button onClick={() => handleDeleteCard(c.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Manage Conversations */}
      {subTab === 'conv' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-5">
          <form onSubmit={handleAddConv} className="grid md:grid-cols-4 gap-3">
            <input value={cChap} onChange={(e) => setCChap(e.target.value)} placeholder="চ্যাপ্টার" className="px-3 py-2 rounded-xl border text-sm" />
            <input value={cJp} onChange={(e) => setCJp(e.target.value)} placeholder="জাপানি বাক্য" className="px-3 py-2 rounded-xl border text-sm" />
            <input value={cBn} onChange={(e) => setCBn(e.target.value)} placeholder="বাংলা অর্থ" className="px-3 py-2 rounded-xl border text-sm" />
            <input value={cAudio} onChange={(e) => setCAudio(e.target.value)} placeholder="MP3 URL (ঐচ্ছিক)" className="px-3 py-2 rounded-xl border text-sm" />
            <button type="submit" className="md:col-span-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer">
              কনভারসেশন যোগ করুন
            </button>
          </form>
          <div className="space-y-2">
            {conversations.map((s) => (
              <div key={s.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border text-sm">
                <div>
                  <span className="font-bold">{s.japanese}</span> — <span className="text-slate-600">{s.bengali}</span>
                </div>
                <button
                  onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations', s.id))}
                  className="text-red-600 p-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Student Chart, Approve, Block & Delete */}
      {subTab === 'students' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-600 text-xs">
              <tr>
                <th className="p-3">নাম ও ইমেইল</th>
                <th className="p-3">আজকের অনুশীলন</th>
                <th className="p-3">মোট চেষ্টা</th>
                <th className="p-3">গড় স্কোর</th>
                <th className="p-3">সম্পন্ন</th>
                <th className="p-3">স্ট্যাটাস</th>
                <th className="p-3">কন্ট্রোল (Approve / Block / Delete)</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {studentsOnly.map((st) => (
                <tr key={st.id}>
                  <td className="p-3">
                    <div className="font-bold">{st.name}</div>
                    <div className="text-xs text-slate-500">{st.email}</div>
                  </td>
                  <td className="p-3 font-bold">{st.todayPractice || 0}</td>
                  <td className="p-3">{st.totalAttempts || 0}</td>
                  <td className="p-3 font-bold text-emerald-600">{st.avgScore || 0}%</td>
                  <td className="p-3">{(st.completedLessons || []).length}/72</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      st.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                      st.status === 'blocked' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {st.status}
                    </span>
                  </td>
                  <td className="p-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => handleToggleStudentStatus(st, 'approved')}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleToggleStudentStatus(st, 'blocked')}
                      className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Block
                    </button>
                    <button
                      onClick={() => handleDeleteStudent(st)}
                      className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 6. ACCOUNT SETTINGS MODAL
// ==========================================
function SettingsModal({ user, onClose, updateUserDoc, onLogout, notify }) {
  const [name, setName] = useState(user?.name || '');
  const [photoUrl, setPhotoUrl] = useState(user?.photoUrl || '');
  const [newPassword, setNewPassword] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    const updates = { name: name.trim(), photoUrl: photoUrl.trim() };
    if (newPassword.trim()) updates.password = newPassword.trim();
    await updateUserDoc(updates);
    notify('প্রোফাইল আপডেট হয়েছে!');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold">একাউন্ট সেটিংস</h3>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-600">আপনার নাম</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full mt-1 px-3 py-2.5 rounded-xl border text-sm" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600">ছবির লিংক (Photo URL)</label>
            <input value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://..." className="w-full mt-1 px-3 py-2.5 rounded-xl border text-sm" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600">নতুন পাসওয়ার্ড (পরিবর্তন করতে চাইলে)</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" className="w-full mt-1 px-3 py-2.5 rounded-xl border text-sm" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer">
            সেভ করুন
          </button>
        </form>
        <button onClick={onLogout} className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-100 cursor-pointer">
          <LogOut className="w-4 h-4" /> লগআউট করুন
        </button>
      </div>
    </div>
  );
}

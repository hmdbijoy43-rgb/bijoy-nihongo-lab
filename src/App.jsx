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
  Clock,
  X,
  Edit3
} from 'lucide-react';

// ==========================================
// FIREBASE INITIALIZATION
// ==========================================
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDb90rvujK5ExGLZcAByL-ywLRic0XldRo',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'bijoy-nihongo-lab-9a7cd.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'bijoy-nihongo-lab-9a7cd',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'bijoy-nihongo-lab-9a7cd.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '723130984522',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:723130984522:web:395ad35224a947bd14deb3',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-QMCZNXH9PB'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

const ADMIN_EMAIL = 'hmdbijoy43@gmail.com';

const BOOK_PARTS = [
  { id: 'starter', name: 'Starter (A1)', bn: 'বই/অংশ ১: Starter (A1)', color: 'bg-blue-600' },
  { id: 'elem1', name: 'Elementary 1 (A2 পার্ট ১)', bn: 'বই/অংশ ২: Elementary 1 (A2 পার্ট ১)', color: 'bg-indigo-600' },
  { id: 'elem2', name: 'Elementary 2 (A2)', bn: 'বই/অংশ ৩: Elementary 2 (A2)', color: 'bg-violet-600' },
  { id: 'preint', name: 'Pre-Intermediate (A2/B1)', bn: 'বই/অংশ ৪: Pre-Intermediate (A2/B1)', color: 'bg-sky-600' }
];

const LEVELS = [
  ...BOOK_PARTS,
  { id: 'irodori_kanji', name: 'ইরোদরি সকল কাঞ্জি', bn: 'ইরোদরি সকল কাঞ্জি', color: 'bg-emerald-600' },
  { id: 'sentence_voice', name: 'Sentence Voice Practice', bn: 'বাক্য ভয়েস প্র্যাকটিস', color: 'bg-teal-600' },
  { id: 'hiragana_katakana', name: 'হিরাগানা ও কাতাকানা', bn: 'হিরাগানা ও কাতাকানা', color: 'bg-amber-600' },
  { id: 'revision', name: 'রিভিশন দেওয়া', bn: 'রিভিশন দেওয়া', color: 'bg-rose-600' }
];

const LESSONS = Array.from({ length: 18 }, (_, i) => i + 1);

const JFT_SECTIONS = [
  { id: 'all', label: 'সকল সেকশন (৪টি সেকশন)' },
  { id: 'vocab_script', label: 'লিপি ও শব্দভাণ্ডার (কান্জি/ভোকাবুলারি)' },
  { id: 'conv_grammar', label: 'কথোপকথন ও ব্যাকরণ (গ্রামার)' },
  { id: 'listening', label: 'শ্রবণ দক্ষতা (লিসেনিং)' },
  { id: 'reading', label: 'পাঠ বোধগম্যতা (রিডিং)' }
];

const FALLBACK_QUIZ_QUESTIONS = [
  { id: 'fq1', level: 'starter', lesson: 1, japanese: 'こんにちは', reading: 'こんにちは', bengali: 'নমস্কার / হ্যালো' },
  { id: 'fq2', level: 'starter', lesson: 1, japanese: 'ありがとう', reading: 'ありがとう', bengali: 'ধন্যবাদ' },
  { id: 'fq3', level: 'starter', lesson: 1, japanese: 'わたし', reading: 'わたし', bengali: 'আমি' },
  { id: 'fq4', level: 'starter', lesson: 1, japanese: 'すみません', reading: 'すみません', bengali: 'দুঃখিত / ক্ষমা করবেন' },
  { id: 'fq5', level: 'starter', lesson: 1, japanese: 'はい', reading: 'はい', bengali: 'হ্যাঁ' },
  { id: 'fq6', level: 'starter', lesson: 1, japanese: 'いいえ', reading: 'いいえ', bengali: 'না' }
];

const DEFAULT_INTERVIEW_QUESTIONS = [
  {
    id: 'vi-1',
    order: 1,
    category: 'পরিচয়',
    question: 'お名前は何ですか？',
    bengali: 'আপনার নাম কী?',
    modelAnswer: 'わたしのなまえはビジョイです。',
    modelBengali: 'আমার নাম বিজয়।',
    tips: 'প্রথমে নিজের নাম পরিষ্কার ও আত্মবিশ্বাসের সাথে বলুন। শেষে です যোগ করুন।'
  },
  {
    id: 'vi-2',
    order: 2,
    category: 'ঠিকানা',
    question: 'どこに住んでいますか？',
    bengali: 'আপনি কোথায় থাকেন?',
    modelAnswer: 'バングラデシュのボグラに住んでいます。',
    modelBengali: 'আমি বাংলাদেশের বগুড়ায় থাকি।',
    tips: 'দেশ বা শহরের নামের পরে の এবং 住んでいます ব্যবহার করুন।'
  }
];

const HIRAGANA_DATA = [
  { ch: 'あ', rm: 'a', bn: 'আ' }, { ch: 'い', rm: 'i', bn: 'ই' }, { ch: 'う', rm: 'u', bn: 'উ' }, { ch: 'え', rm: 'e', bn: 'এ' }, { ch: 'お', rm: 'o', bn: 'ও' },
  { ch: 'か', rm: 'ka', bn: 'কা' }, { ch: 'き', rm: 'ki', bn: 'কি' }, { ch: 'く', rm: 'ku', bn: 'কু' }, { ch: 'け', rm: 'ke', bn: 'কে' }, { ch: 'こ', rm: 'ko', bn: 'কো' },
  { ch: 'さ', rm: 'sa', bn: 'সা' }, { ch: 'し', rm: 'shi', bn: 'শি' }, { ch: 'す', rm: 'su', bn: 'সু' }, { ch: 'せ', rm: 'se', bn: 'সে' }, { ch: 'そ', rm: 'so', bn: 'সো' },
  { ch: 'た', rm: 'ta', bn: 'তা' }, { ch: 'ち', rm: 'chi', bn: 'চি' }, { ch: 'つ', rm: 'tsu', bn: 'তসু' }, { ch: 'て', rm: 'te', bn: 'তে' }, { ch: 'と', rm: 'to', bn: 'তো' },
  { ch: 'な', rm: 'na', bn: 'না' }, { ch: 'に', rm: 'ni', bn: 'নি' }, { ch: 'ぬ', rm: 'nu', bn: 'নু' }, { ch: 'ね', rm: 'ne', bn: 'নে' }, { ch: 'の', rm: 'no', bn: 'নো' },
  { ch: 'は', rm: 'ha', bn: 'হা' }, { ch: 'ひ', rm: 'hi', bn: 'হি' }, { ch: 'ふ', rm: 'fu', bn: 'ফু' }, { ch: 'へ', rm: 'he', bn: 'হে' }, { ch: 'ほ', rm: 'ho', bn: 'হো' },
  { ch: 'ま', rm: 'ma', bn: 'মা' }, { ch: 'み', rm: 'mi', bn: 'মি' }, { ch: 'む', rm: 'mu', bn: 'মু' }, { ch: 'め', rm: 'me', bn: 'মে' }, { ch: 'も', rm: 'mo', bn: 'মো' },
  { ch: 'や', rm: 'ya', bn: 'ইয়া' }, { ch: 'ゆ', rm: 'yu', bn: 'ইউ' }, { ch: 'よ', rm: 'yo', bn: 'ইয়ো' },
  { ch: 'ら', rm: 'ra', bn: 'রা' }, { ch: 'り', rm: 'ri', bn: 'রি' }, { ch: 'る', rm: 'ru', bn: 'রু' }, { ch: 'れ', rm: 're', bn: 'রে' }, { ch: 'ろ', rm: 'ro', bn: 'রো' },
  { ch: 'わ', rm: 'wa', bn: 'ওয়া' }, { ch: 'を', rm: 'wo', bn: 'ও' }, { ch: 'ん', rm: 'n', bn: 'ন' }
];

const KATAKANA_DATA = [
  { ch: 'ア', rm: 'a', bn: 'আ' }, { ch: 'イ', rm: 'i', bn: 'ই' }, { ch: 'ウ', rm: 'u', bn: 'উ' }, { ch: 'エ', rm: 'e', bn: 'এ' }, { ch: 'オ', rm: 'o', bn: 'ও' },
  { ch: 'カ', rm: 'ka', bn: 'কা' }, { ch: 'キ', rm: 'ki', bn: 'কি' }, { ch: 'ク', rm: 'ku', bn: 'কু' }, { ch: 'ケ', rm: 'ke', bn: 'কে' }, { ch: 'コ', rm: 'ko', bn: 'কো' },
  { ch: 'サ', rm: 'sa', bn: 'সা' }, { ch: 'シ', rm: 'shi', bn: 'শি' }, { ch: 'ス', rm: 'su', bn: 'সু' }, { ch: 'セ', rm: 'se', bn: 'সে' }, { ch: 'ソ', rm: 'so', bn: 'সো' },
  { ch: 'タ', rm: 'ta', bn: 'তা' }, { ch: 'チ', rm: 'chi', bn: 'চি' }, { ch: 'ツ', rm: 'tsu', bn: 'তসু' }, { ch: 'テ', rm: 'te', bn: 'তে' }, { ch: 'ト', rm: 'to', bn: 'তো' },
  { ch: 'ナ', rm: 'na', bn: 'না' }, { ch: 'ニ', rm: 'ni', bn: 'নি' }, { ch: 'ヌ', rm: 'nu', bn: 'নু' }, { ch: 'ネ', rm: 'ne', bn: 'নে' }, { ch: 'ノ', rm: 'no', bn: 'নো' },
  { ch: 'ハ', rm: 'ha', bn: 'হা' }, { ch: 'ヒ', rm: 'hi', bn: 'হি' }, { ch: 'フ', rm: 'fu', bn: 'ফু' }, { ch: 'ヘ', rm: 'he', bn: 'হে' }, { ch: 'ホ', rm: 'ho', bn: 'হো' },
  { ch: 'マ', rm: 'ma', bn: 'মা' }, { ch: 'ミ', rm: 'mi', bn: 'মি' }, { ch: 'ム', rm: 'mu', bn: 'মু' }, { ch: 'メ', rm: 'me', bn: 'মে' }, { ch: 'モ', rm: 'mo', bn: 'মো' },
  { ch: 'ヤ', rm: 'ya', bn: 'ইয়া' }, { ch: 'ユ', rm: 'yu', bn: 'ইউ' }, { ch: 'ヨ', rm: 'yo', bn: 'ইয়ো' },
  { ch: 'ラ', rm: 'ra', bn: 'রা' }, { ch: 'リ', rm: 'ri', bn: 'রি' }, { ch: 'ル', rm: 'ru', bn: 'রু' }, { ch: 'レ', rm: 're', bn: 'রে' }, { ch: 'ロ', rm: 'ro', bn: 'রো' },
  { ch: 'ワ', rm: 'wa', bn: 'ওয়া' }, { ch: 'ヲ', rm: 'wo', bn: 'ও' }, { ch: 'ン', rm: 'n', bn: 'ন' }
];

const speakTTS = (text, rate = 1.0) => {
  if (!('speechSynthesis' in window) || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.lang = 'ja-JP';
    utter.rate = rate;
    window.speechSynthesis.speak(utter);
  } catch (e) {
    console.error('TTS error:', e);
  }
};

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

const calculateSimilarity = (target, spoken) => {
  if (!target || !spoken) return 0;
  const clean = (s) => String(s).replace(/[\s。、！？.,!?]/g, '').toLowerCase();
  const a = clean(target);
  const b = clean(spoken);
  if (a === b) return 100;
  if (!a.length || !b.length) return 0;
  let matches = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] === b[i]) matches++;
  }
  const setB = new Set(b.split(''));
  let overlap = 0;
  for (const ch of a) {
    if (setB.has(ch)) overlap++;
  }
  return Math.min(98, Math.round(((matches / a.length) * 0.5 + (overlap / a.length) * 0.5) * 100));
};

const getMissedTokens = (target, spoken) => {
  if (!target) return [];
  const cleanSpoken = String(spoken || '').replace(/[\s。、！？.,!?]/g, '').toLowerCase();
  const parts = String(target).split(/[、。！？\s]+/).map((s) => s.trim()).filter(Boolean);
  const missed = [];
  for (const p of parts) {
    const cp = p.replace(/[\s。、！？.,!?]/g, '').toLowerCase();
    if (cp && !cleanSpoken.includes(cp) && !missed.includes(p)) missed.push(p);
  }
  return missed.slice(0, 6);
};

// ==========================================
// MAIN APP
// ==========================================
export default function App() {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [sessionEmail, setSessionEmail] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [usersList, setUsersList] = useState([]);
  const [cards, setCards] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [scriptItems, setScriptItems] = useState([]);
  const [jftQuestions, setJftQuestions] = useState([]);
  const [interviewQuestions, setInterviewQuestions] = useState([]);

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
      } catch (e) {
        console.error('Auth init error:', e);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;
    const base = ['artifacts', appId, 'public', 'data'];
    const u1 = onSnapshot(collection(db, ...base, 'bnl_users'), (s) => setUsersList(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u2 = onSnapshot(collection(db, ...base, 'bnl_cards'), (s) => setCards(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u3 = onSnapshot(collection(db, ...base, 'bnl_conversations'), (s) => setConversations(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u4 = onSnapshot(collection(db, ...base, 'bnl_scripts'), (s) => setScriptItems(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u5 = onSnapshot(collection(db, ...base, 'bnl_jft_questions'), (s) => setJftQuestions(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u6 = onSnapshot(collection(db, ...base, 'bnl_interview_questions'), (s) => setInterviewQuestions(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return () => { u1(); u2(); u3(); u4(); u5(); u6(); };
  }, [firebaseUser]);

  const currentUserRecord = useMemo(() => {
    if (!isLoggedIn || !sessionEmail) return null;
    return usersList.find((u) => (u.email || '').toLowerCase() === sessionEmail.toLowerCase()) || null;
  }, [usersList, sessionEmail, isLoggedIn]);

  const isAdmin =
    currentUserRecord?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
    sessionEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const updateUserDoc = async (updates) => {
    if (!currentUserRecord?.id) return;
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', currentUserRecord.id), updates);
    } catch (e) {
      console.error('Update user failed:', e);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const emailClean = formEmail.trim().toLowerCase();
    const passClean = formPassword.trim();
    if (!emailClean || !passClean) return setAuthError('ইমেইল এবং পাসওয়ার্ড দিন।');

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
          avgScore: 0,
          completedLessons: [],
          learnedCardIds: [],
          recentPractice: [],
          createdAt: new Date().toISOString()
        });
        setSessionEmail(emailClean);
        setIsLoggedIn(true);
        notify('একাউন্ট তৈরি হয়েছে!');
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
              avgScore: 0,
              completedLessons: [],
              learnedCardIds: [],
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
      setAuthError('সার্ভার সমস্যা হয়েছে।');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setSessionEmail('');
    setFormPassword('');
    setFormConfirmPassword('');
    setShowSettingsModal(false);
    setActiveTab('dashboard');
  };

  if (authLoading) {
    return <div className="min-h-screen bg-[#0c1e3e] flex items-center justify-center text-white font-bold">লোড হচ্ছে...</div>;
  }

  // Screenshot 1 exact split login UI
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#081934] via-[#0f2952] to-[#0a2244] flex items-center justify-center p-4">
        <div className="w-full max-w-5xl grid md:grid-cols-12 bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/15">
          <div className="md:col-span-7 bg-gradient-to-br from-[#0e2d5e] to-[#1a4991] text-white p-8 md:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-2xl font-extrabold border border-white/20">ビ</div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">ビジョイ日本語ラボ</h1>
                  <p className="text-blue-200 text-sm">Bijoy Nihongo Lab • জাপানি লার্নিং প্ল্যাটফর্ম</p>
                </div>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 border border-white/15 space-y-4">
                <h2 className="text-lg font-bold text-amber-300">ビジョイ日本語ラボ (Bijoy Nihongo Lab)-এ স্বাগতম!</h2>
                <ul className="space-y-3 text-sm leading-relaxed text-white/95">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span><strong>Irodori ভিত্তিক ৪টি লেভেল:</strong> Starter (A1) থেকে Pre-Intermediate পর্যন্ত ৭২টি লেসন।</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span><strong>JFT- Mock Test:</strong> ১–১৮ অধ্যায়, শাফেল, ja-JP লিসেনিং ও সার্টিফিকেট।</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span><strong>ভাইবা ও কনভারসেশন:</strong> ভয়েস প্রশ্ন চার্ট, রেকর্ড প্লেব্যাক ও উচ্চারণ ফিডব্যাক।</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs text-blue-200/90">
              <Lock className="w-4 h-4 text-amber-300" />
              <span>নিরাপত্তা নীতি: এডমিন অনুমোদনের পর সকল লেসন উন্মুক্ত হবে।</span>
            </div>
          </div>

          <div className="md:col-span-5 p-8 md:p-10 flex flex-col justify-center bg-slate-50">
            <div className="flex bg-slate-200/80 p-1 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setAuthError(''); }}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition cursor-pointer ${authMode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}
              >
                লগইন করুন
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('register'); setAuthError(''); }}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition cursor-pointer ${authMode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}
              >
                নতুন একাউন্ট খুলুন
              </button>
            </div>
            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /><span>{authError}</span>
              </div>
            )}
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">পূর্ণ নাম</label>
                  <input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="যেমন: মো: বিজয় হোসেন" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm" />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ইমেইল / জিমেইল</label>
                <input type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="hmdbijoy43@gmail.com" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">পাসওয়ার্ড</label>
                <input type="password" value={formPassword} onChange={(e) => setFormPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm" />
              </div>
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">পাসওয়ার্ড নিশ্চিত করুন</label>
                  <input type="password" value={formConfirmPassword} onChange={(e) => setFormConfirmPassword(e.target.value)} placeholder="পাসওয়ার্ডটি আবার লিখুন" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm" />
                </div>
              )}
              <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg transition cursor-pointer">
                {authMode === 'login' ? 'লগইন করুন' : 'নতুন একাউন্ট তৈরি করুন'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin && currentUserRecord && currentUserRecord.status !== 'approved') {
    const blocked = currentUserRecord.status === 'blocked';
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl text-center space-y-4">
          {blocked ? <Ban className="w-12 h-12 text-rose-600 mx-auto" /> : <Clock className="w-12 h-12 text-amber-500 mx-auto" />}
          <h2 className="text-xl font-extrabold">{blocked ? 'একাউন্ট ব্লক করা হয়েছে' : 'অনুমোদনের অপেক্ষায় আছে'}</h2>
          <button type="button" onClick={handleLogout} className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold cursor-pointer">লগআউট</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f6fb] text-slate-800 flex flex-col">
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-semibold flex items-center gap-2 ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}>
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Screenshot 2 exact Header */}
      <header className="sticky top-0 z-40 bg-[#0b1f3f] text-white shadow-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-extrabold text-lg shrink-0 mt-0.5">ビ</div>
              <div className="leading-tight">
                <div className="font-extrabold text-base md:text-lg">ビジョイ日本語ラボ</div>
                <div className="text-[11px] text-amber-200 leading-snug">
                  পড়াটি আপনার ভালো লাগলে এবং উপকারে আসলে, আমার জন্য একটু দোয়া করবেন যেন আরও সহজভাবে আপনাদের সামনে জাপানি ভাষা তুলে ধরতে পারি।
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSettingsModal(true)}
                className="flex items-center gap-2 bg-[#163059] hover:bg-[#1d3e72] px-3 py-1.5 rounded-full border border-white/15 text-xs font-bold cursor-pointer"
              >
                {currentUserRecord?.photoUrl ? (
                  <img src={currentUserRecord.photoUrl} alt="Profile" className="w-6 h-6 rounded-full object-cover border border-white/30" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">
                    {(currentUserRecord?.name || 'M')[0]}
                  </div>
                )}
                <span className="max-w-[160px] truncate">{currentUserRecord?.name || sessionEmail}</span>
                <Settings className="w-3.5 h-3.5 text-blue-200" />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 px-3.5 py-1.5 rounded-full text-xs font-bold text-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>লগআউট</span>
              </button>
            </div>
          </div>

          <nav className="flex items-center bg-[#152d54] p-1 rounded-full border border-white/10 overflow-x-auto max-w-full">
            <NavTab icon={<LayoutDashboard className="w-4 h-4" />} label="ড্যাশবোর্ড" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <NavTab icon={<BookOpen className="w-4 h-4" />} label="শিখি" active={activeTab === 'learn'} onClick={() => setActiveTab('learn')} />
            <NavTab icon={<Mic className="w-4 h-4" />} label="কনভারসেশন" active={activeTab === 'conversation'} onClick={() => setActiveTab('conversation')} />
            <NavTab icon={<HelpCircle className="w-4 h-4" />} label="পরীক্ষা দাও" active={activeTab === 'quiz'} onClick={() => setActiveTab('quiz')} />
            <NavTab icon={<Trophy className="w-4 h-4" />} label="JFT- Mock Test" active={activeTab === 'jft'} onClick={() => setActiveTab('jft')} />
            <NavTab icon={<Mic className="w-4 h-4" />} label="ভাইবা (Voice Interview)" active={activeTab === 'interview'} onClick={() => setActiveTab('interview')} />
            <NavTab icon={<Sparkles className="w-4 h-4" />} label="হিরাগানা-কাতাকানা" active={activeTab === 'kana'} onClick={() => setActiveTab('kana')} />
            {isAdmin && <NavTab icon={<Shield className="w-4 h-4" />} label="এডমিন প্যানেল" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            user={currentUserRecord}
            cards={cards}
            onStartLesson={(lvl, lsn) => {
              setSelectedLevel(lvl);
              setSelectedLesson(lsn);
              setActiveTab('learn');
            }}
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
        {activeTab === 'jft' && (
          <JftMockTestView
            jftQuestions={jftQuestions}
            user={currentUserRecord}
            updateUserDoc={updateUserDoc}
            notify={notify}
          />
        )}
        {activeTab === 'interview' && (
          <VoiceInterviewView interviewQuestions={interviewQuestions} notify={notify} />
        )}
        {activeTab === 'kana' && <KanaQuizView scriptItems={scriptItems} />}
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
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
        active ? 'bg-white text-[#0b1f3f] shadow' : 'text-blue-100 hover:bg-white/10'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

// Screenshot 2 exact Dashboard layout + 4 book cards
function DashboardView({ user, cards, onStartLesson }) {
  const completedCount = Array.isArray(user?.completedLessons) ? user.completedLessons.length : 0;
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#0e2d5e] via-[#154185] to-[#1a4e9e] text-white p-6 md:p-8 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-amber-200 text-xs font-bold">
            <Flame className="w-3.5 h-3.5" /> Irodori ৭২ লেসন প্রোগ্রাম
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold">স্বাগতম, {user?.name || 'Md. Bijoy (Admin)'}!</h1>
        </div>
        <button
          type="button"
          onClick={() => onStartLesson('starter', 1)}
          className="px-5 py-3 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm flex items-center gap-2 cursor-pointer shadow"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>শুরু করুন: লেসন ১</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold">আজকের অনুশীলন</div>
            <div className="text-2xl font-extrabold text-slate-900">{user?.todayPractice || 0} টি</div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold">মোট চেষ্টা</div>
            <div className="text-2xl font-extrabold text-slate-900">{user?.totalAttempts || 0} বার</div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold">গড় স্কোর</div>
            <div className="text-2xl font-extrabold text-slate-900">{user?.avgScore || 0}%</div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold">সম্পন্ন মডিউল</div>
            <div className="text-2xl font-extrabold text-slate-900">{completedCount} / 72</div>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {BOOK_PARTS.map((b, i) => (
          <button
            key={b.id}
            type="button"
            onClick={() => onStartLesson(b.id, 1)}
            className={`text-left bg-white rounded-2xl p-5 border shadow-sm hover:shadow-md transition cursor-pointer ${
              i === 2 ? 'border-blue-400 ring-1 ring-blue-200' : 'border-slate-200'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl ${b.color} text-white font-extrabold flex items-center justify-center text-sm mb-4`}>
              {i + 1}
            </div>
            <div className="text-base font-extrabold text-slate-900">{b.name}</div>
            <div className="text-xs text-slate-500 mt-1">১৮টি লেসন • ভোকাবুলারি ও কাঞ্জি</div>
            <div className="text-xs font-bold text-blue-600 mt-4 flex items-center gap-1">
              <span>লেসন খুলুন</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function LearnView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const list = useMemo(
    () => cards.filter((c) => (c.level || 'starter') === level && Number(c.lesson) === Number(lesson)),
    [cards, level, lesson]
  );
  const cur = list[idx] || null;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap gap-2 justify-between">
        <div className="flex gap-2">
          <select value={level} onChange={(e) => { setLevel(e.target.value); setIdx(0); setFlipped(false); }} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-white">
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => { setLesson(Number(e.target.value)); setIdx(0); setFlipped(false); }} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-white">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
        </div>
      </div>

      {!cur ? (
        <div className="bg-white rounded-3xl p-12 border text-center text-slate-500">এই লেসনে কোনো কার্ড নেই।</div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-4">
          <div
            onClick={() => setFlipped((f) => !f)}
            className="bg-white rounded-3xl p-10 border-2 border-blue-100 shadow-lg min-h-[280px] flex flex-col items-center justify-center text-center cursor-pointer"
          >
            {!flipped ? (
              <>
                <div className="text-5xl font-extrabold text-slate-900">{cur.japanese}</div>
                {cur.kanji && <div className="mt-3 px-4 py-1.5 rounded-2xl bg-indigo-50 text-indigo-700 font-bold">{cur.kanji}</div>}
              </>
            ) : (
              <>
                <div className="text-3xl font-extrabold text-emerald-700">{cur.bengali}</div>
                {cur.exampleSentence && <div className="mt-3 text-sm text-slate-600">{cur.exampleSentence}</div>}
              </>
            )}
          </div>
          <div className="flex justify-center gap-2 flex-wrap">
            <button type="button" onClick={() => { setFlipped(false); setIdx((i) => Math.max(0, i - 1)); }} className="px-4 py-2.5 rounded-xl bg-slate-200 font-bold text-sm cursor-pointer">আগেরটি</button>
            <button type="button" onClick={() => playAudio(cur.japanese, cur.audioUrl)} className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm cursor-pointer flex items-center gap-1"><Volume2 className="w-4 h-4" /> শুনুন</button>
            <button type="button" onClick={async () => { await updateUserDoc({ todayPractice: (Number(user?.todayPractice) || 0) + 1 }); notify('শিখেছি হিসেবে মার্ক হয়েছে!'); }} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer">শিখেছি</button>
            <button type="button" onClick={() => { setFlipped(false); setIdx((i) => Math.min(list.length - 1, i + 1)); }} className="px-4 py-2.5 rounded-xl bg-slate-200 font-bold text-sm cursor-pointer">পরেরটি</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ConversationView({ conversations, user, updateUserDoc, notify }) {
  const [idx, setIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [spoken, setSpoken] = useState('');
  const [score, setScore] = useState(null);
  const [missed, setMissed] = useState([]);
  const [audioUrl, setAudioUrl] = useState('');
  const [recording, setRecording] = useState(false);
  const mrRef = useRef(null);
  const chunksRef = useRef([]);
  const cur = conversations[idx] || null;

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('ব্রাউজারে ভয়েস সাপোর্ট নেই।', 'error');
    const rec = new SR();
    rec.lang = 'ja-JP';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = async (e) => {
      const text = e.results?.[0]?.[0]?.transcript || '';
      setSpoken(text);
      const target = cur?.japanese || '';
      const sim = calculateSimilarity(target, text);
      setScore(sim);
      setMissed(getMissedTokens(target, text));
      await updateUserDoc({
        todayPractice: (Number(user?.todayPractice) || 0) + 1,
        totalAttempts: (Number(user?.totalAttempts) || 0) + 1
      });
    };
    rec.start();
  };

  const toggleRecord = async () => {
    if (recording) {
      mrRef.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        setAudioUrl(URL.createObjectURL(new Blob(chunksRef.current, { type: 'audio/webm' })));
        stream.getTracks().forEach((t) => t.stop());
      };
      mrRef.current = mr;
      mr.start();
      setRecording(true);
    } catch {
      notify('মাইক্রোফোন অনুমতি নেই।', 'error');
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-5">
      <div className="lg:col-span-4 bg-white rounded-3xl p-4 border space-y-2 max-h-[520px] overflow-y-auto">
        {conversations.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={() => { setIdx(i); setSpoken(''); setScore(null); }}
            className={`w-full text-left p-3 rounded-2xl border text-xs font-bold cursor-pointer ${i === idx ? 'bg-blue-600 text-white' : 'bg-slate-50'}`}
          >
            <div>{c.japanese}</div>
            <div className="opacity-80">{c.bengali}</div>
          </button>
        ))}
      </div>
      <div className="lg:col-span-8 bg-white rounded-3xl p-6 border space-y-4">
        {!cur ? (
          <div className="text-center text-slate-400 py-10">কোনো কনভারসেশন নেই।</div>
        ) : (
          <>
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-emerald-800">আদর্শ বাক্য</span>
                <button type="button" onClick={() => playAudio(cur.japanese, cur.audioUrl)} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer">শুনুন</button>
              </div>
              <div className="text-2xl font-extrabold">{cur.japanese}</div>
              <div className="text-sm font-bold text-slate-700">{cur.bengali}</div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={startVoice} className={`px-5 py-3 rounded-2xl text-white text-xs font-extrabold cursor-pointer flex items-center gap-1.5 ${listening ? 'bg-rose-600 animate-pulse' : 'bg-blue-600'}`}>
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{listening ? 'শুনছি...' : 'কথা বলুন'}</span>
              </button>
              <button type="button" onClick={toggleRecord} className={`px-4 py-3 rounded-2xl text-white text-xs font-extrabold cursor-pointer ${recording ? 'bg-amber-600' : 'bg-slate-800'}`}>
                {recording ? 'রেকর্ড বন্ধ' : 'ভয়েস রেকর্ড'}
              </button>
            </div>
            {audioUrl && <audio controls src={audioUrl} className="w-full" />}
            {spoken && (
              <div className="p-4 rounded-2xl bg-slate-50 border space-y-2 text-xs font-bold">
                <div className="flex justify-between">
                  <span>আপনি বলেছেন: {spoken}</span>
                  {score !== null && <span className="text-emerald-700">মিল: {score}%</span>}
                </div>
                {missed.length > 0 && <div className="text-rose-700">ভালো করে বলতে হবে: {missed.join(' , ')}</div>}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function QuizView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const pool = useMemo(() => {
    const f = cards.filter((c) => (c.level || 'starter') === level && Number(c.lesson) === Number(lesson));
    return f.length >= 4 ? f : FALLBACK_QUIZ_QUESTIONS;
  }, [cards, level, lesson]);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);
  const cur = pool[qIdx % pool.length];
  const opts = useMemo(() => [...pool.filter((x) => x.id !== cur.id).slice(0, 3), cur].sort(() => Math.random() - 0.5), [pool, cur]);

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border space-y-5">
      <div className="flex flex-wrap justify-between gap-2 text-xs font-bold">
        <select value={level} onChange={(e) => { setLevel(e.target.value); setQIdx(0); setPicked(null); }} className="px-3 py-1.5 rounded-xl border bg-white">
          {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <select value={lesson} onChange={(e) => { setLesson(Number(e.target.value)); setQIdx(0); setPicked(null); }} className="px-3 py-1.5 rounded-xl border bg-white">
          {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
        </select>
        <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700">স্কোর: {score}</span>
      </div>
      <div className="text-center space-y-2">
        <div className="text-4xl font-extrabold">{cur.japanese}</div>
        <button type="button" onClick={() => playAudio(cur.japanese)} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer">শুনুন</button>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {opts.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={async () => {
              if (picked) return;
              setPicked(o.id);
              const ok = o.id === cur.id;
              if (ok) setScore((s) => s + 1);
              await updateUserDoc({
                todayPractice: (Number(user?.todayPractice) || 0) + 1,
                totalAttempts: (Number(user?.totalAttempts) || 0) + 1
              });
              notify(ok ? 'সঠিক উত্তর!' : `সঠিক উত্তর: ${cur.bengali}`, ok ? 'success' : 'error');
            }}
            className={`p-4 rounded-2xl border text-sm font-bold text-left cursor-pointer ${
              picked === o.id ? (o.id === cur.id ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-rose-50 border-rose-500 text-rose-800') : 'bg-slate-50'
            }`}
          >
            {o.bengali}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => { setPicked(null); setQIdx((i) => i + 1); }} className="w-full py-3 rounded-2xl bg-[#0b1f3f] text-white text-sm font-extrabold cursor-pointer">
        পরের প্রশ্ন →
      </button>
    </div>
  );
}

function KanaQuizView({ scriptItems }) {
  const [mode, setMode] = useState('hiragana');
  const list = useMemo(() => {
    const custom = scriptItems.filter((s) => s.scriptType === mode);
    if (custom.length > 0) return custom.map((c) => ({ ch: c.char, rm: c.romaji, bn: c.bengali }));
    return mode === 'hiragana' ? HIRAGANA_DATA : KATAKANA_DATA;
  }, [scriptItems, mode]);

  return (
    <div className="bg-white rounded-3xl p-6 border space-y-5">
      <div className="flex gap-2">
        <button type="button" onClick={() => setMode('hiragana')} className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${mode === 'hiragana' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>হিরাগানা</button>
        <button type="button" onClick={() => setMode('katakana')} className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${mode === 'katakana' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>কাতাকানা</button>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 gap-3">
        {list.map((item, i) => (
          <button key={i} type="button" onClick={() => playAudio(item.ch)} className="p-3 rounded-2xl border bg-slate-50 hover:bg-blue-50 text-center cursor-pointer">
            <div className="text-2xl font-extrabold">{item.ch}</div>
            <div className="text-xs font-bold text-blue-700">{item.rm}</div>
            <div className="text-[11px] text-slate-500">{item.bn}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function VoiceInterviewView({ interviewQuestions = [], notify }) {
  const sorted = useMemo(() => {
    const base = interviewQuestions.length > 0 ? interviewQuestions : DEFAULT_INTERVIEW_QUESTIONS;
    return [...base].sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
  }, [interviewQuestions]);
  const [idx, setIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const cur = sorted[idx] || sorted[0];

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('ব্রাউজারে ভয়েস সাপোর্ট নেই।', 'error');
    const rec = new SR();
    rec.lang = 'ja-JP';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => setTranscript(e.results?.[0]?.[0]?.transcript || '');
    rec.start();
  };

  return (
    <div className="grid lg:grid-cols-12 gap-5">
      <div className="lg:col-span-4 bg-white rounded-3xl p-4 border space-y-2 max-h-[540px] overflow-y-auto">
        <div className="text-sm font-extrabold pb-2 border-b">ভাইবা প্রশ্ন চার্ট ({sorted.length})</div>
        {sorted.map((q, i) => (
          <button
            key={q.id}
            type="button"
            onClick={() => { setIdx(i); setTranscript(''); playAudio(q.question); }}
            className={`w-full text-left p-3 rounded-2xl border text-xs cursor-pointer ${i === idx ? 'bg-[#0b1f3f] text-white' : 'bg-slate-50'}`}
          >
            <div className="font-extrabold">#{q.order || i + 1} [{q.category || 'সাধারণ'}] {q.question}</div>
            <div className="text-[11px] opacity-80 mt-0.5">{q.bengali}</div>
          </button>
        ))}
      </div>
      <div className="lg:col-span-8 bg-white rounded-3xl p-6 border space-y-4">
        <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-extrabold text-blue-700">প্রশ্ন ও বাংলা অর্থ</span>
            <button type="button" onClick={() => playAudio(cur.question)} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
              <Play className="w-3.5 h-3.5" /> শুনুন
            </button>
          </div>
          <div className="text-2xl font-extrabold">{cur.question}</div>
          <div className="text-sm font-bold text-slate-600">{cur.bengali}</div>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button type="button" onClick={startVoice} className={`px-5 py-3 rounded-2xl text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer ${listening ? 'bg-rose-600 animate-pulse' : 'bg-emerald-600'}`}>
            <Mic className="w-4 h-4" /> {listening ? 'শুনছি...' : 'উত্তর দিন'}
          </button>
          <button type="button" onClick={() => { setIdx((i) => Math.min(sorted.length - 1, i + 1)); setTranscript(''); }} className="px-5 py-3 rounded-2xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">
            পরের প্রশ্ন →
          </button>
        </div>
        {transcript && <div className="p-4 rounded-2xl bg-slate-50 border text-sm font-bold">আপনার উত্তর: {transcript}</div>}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
            <div className="text-xs font-extrabold text-emerald-800">আদর্শ উত্তর</div>
            <div className="text-sm font-bold mt-1">{cur.modelAnswer}</div>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <div className="text-xs font-extrabold text-amber-800">টিপস</div>
            <div className="text-xs font-bold mt-1">{cur.tips}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function JftMockTestView({ jftQuestions = [], user, updateUserDoc, notify }) {
  const [studentName, setStudentName] = useState(user?.name || '');
  const [selectedBook, setSelectedBook] = useState('starter');
  const [selectedChapters, setSelectedChapters] = useState([1, 2, 3, 4, 5]);
  const [section, setSection] = useState('all');

  const [jftPassword, setJftPassword] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'),
      (snap) => {
        if (snap.exists()) {
          const pw = String(snap.data()?.password || '');
          setJftPassword(pw);
          if (!pw) setUnlocked(true);
        } else {
          setUnlocked(true);
        }
      },
      () => setUnlocked(true)
    );
    return () => unsub();
  }, []);

  if (jftPassword && !unlocked) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border shadow-lg text-center space-y-4 my-8">
        <Lock className="w-10 h-10 text-blue-600 mx-auto" />
        <h2 className="text-xl font-extrabold">JFT- Mock Test লক করা আছে</h2>
        <input value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} placeholder="পাসওয়ার্ড লিখুন" className="w-full px-4 py-3 rounded-2xl border text-center font-bold text-sm" />
        <button
          type="button"
          onClick={() => {
            if (passwordInput.trim() === jftPassword.trim()) {
              setUnlocked(true);
              notify('আনলক হয়েছে!');
            } else {
              notify('ভুল পাসওয়ার্ড!', 'error');
            }
          }}
          className="w-full py-3 rounded-2xl bg-[#0b1f3f] text-white font-extrabold text-sm cursor-pointer"
        >
          প্রবেশ করুন
        </button>
      </div>
    );
  }

  const startExam = () => {
    const pool = jftQuestions.filter(
      (q) =>
        (q.book || 'starter') === selectedBook &&
        (selectedChapters.length === 0 || selectedChapters.includes(Number(q.lesson))) &&
        (section === 'all' || q.section === section)
    );
    if (pool.length === 0) return notify('এই ফিল্টারে কোনো প্রশ্ন নেই। এডমিন প্যানেল থেকে প্রশ্ন যুক্ত করুন।', 'error');

    const prepared = [...pool].sort(() => Math.random() - 0.5).map((q) => {
      const opts = Array.isArray(q.options) ? q.options.slice(0, 3) : [];
      const rawIdx = Number(q.correctIndex);
      const safeIdx = Number.isFinite(rawIdx) && rawIdx >= 0 && rawIdx < opts.length ? rawIdx : 0;
      const correctText = opts[safeIdx] || opts[0] || '';
      const reshuffled = opts.map((text, i) => ({ text, isCorrect: text === correctText && i === safeIdx })).sort(() => Math.random() - 0.5);
      return { ...q, options: reshuffled.map((x) => x.text), correctIndex: Math.max(0, reshuffled.findIndex((x) => x.isCorrect)) };
    });
    setQuestions(prepared);
    setAnswers({});
    setSubmitted(false);
  };

  const correctCount = questions.filter((q) => answers[q.id] === Number(q.correctIndex)).length;
  const pct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const bookLabel = BOOK_PARTS.find((b) => b.id === selectedBook)?.name || 'Starter (A1)';

  const submitExam = async () => {
    setSubmitted(true);
    const prevAttempts = Number(user?.totalAttempts) || 0;
    const prevAvg = Number(user?.avgScore) || 0;
    const nextAttempts = prevAttempts + 1;
    const nextAvg = Math.round((prevAvg * prevAttempts + pct) / nextAttempts);
    await updateUserDoc({
      todayPractice: (Number(user?.todayPractice) || 0) + 1,
      totalAttempts: nextAttempts,
      avgScore: nextAvg,
      recentPractice: [
        { title: `JFT- Mock (${bookLabel})`, score: `${correctCount}/${questions.length} (${pct}%)`, date: new Date().toLocaleDateString('bn-BD') },
        ...(user?.recentPractice || []).slice(0, 9)
      ]
    });
    notify('পরীক্ষা জমা হয়েছে!');
  };

  return (
    <div className="space-y-6">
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
        <div className="flex flex-wrap gap-1.5">
          {LESSONS.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setSelectedChapters((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]))}
              className={`w-9 h-9 rounded-xl text-xs font-extrabold border cursor-pointer ${selectedChapters.includes(n) ? 'bg-[#0b1f3f] text-white' : 'bg-slate-50'}`}
            >
              {n}
            </button>
          ))}
        </div>
        <button type="button" onClick={startExam} className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm cursor-pointer">
          পরীক্ষা শুরু করুন
        </button>
      </div>

      {questions.length > 0 && !submitted && (
        <div className="space-y-4">
          {questions.map((q, i) => (
            <div key={q.id} className="bg-white rounded-3xl p-6 border space-y-3">
              <div className="flex justify-between text-xs font-bold text-slate-500">
                <span>প্রশ্ন {i + 1} / {questions.length} • অধ্যায় {q.lesson}</span>
                {q.section === 'listening' && (
                  <button type="button" onClick={() => playAudio(q.audioText || q.question)} className="px-3 py-1 rounded-full bg-emerald-600 text-white cursor-pointer">শুনুন</button>
                )}
              </div>
              {q.imageUrl && <img src={q.imageUrl} alt="" className="max-h-72 rounded-2xl border mx-auto" />}
              <div className="text-lg font-extrabold">{q.question}</div>
              <div className="grid sm:grid-cols-3 gap-2">
                {(q.options || []).map((opt, oi) => (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                    className={`p-3 rounded-2xl border text-sm font-bold text-left cursor-pointer ${answers[q.id] === oi ? 'bg-blue-600 text-white' : 'bg-slate-50'}`}
                  >
                    {oi + 1}. {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button type="button" onClick={submitExam} className="w-full py-4 rounded-2xl bg-[#0b1f3f] text-white font-extrabold cursor-pointer">
            পরীক্ষা জমা দিন
          </button>
        </div>
      )}

      {submitted && (
        <div className="bg-white rounded-3xl p-8 border-2 border-blue-200 text-center space-y-4 shadow-md">
          <div className="text-xs font-extrabold text-blue-700">ビジョイ日本語ラボ • পরীক্ষার সার্টিফিকেট</div>
          <h3 className="text-2xl font-extrabold text-slate-900">{studentName || user?.name || 'শিক্ষার্থী'}</h3>
          <p className="text-sm font-bold text-slate-600">{bookLabel} • অধ্যায় {selectedChapters.join(', ') || '১–১৮'}</p>
          <div className="text-4xl font-extrabold text-emerald-700">{correctCount} / {questions.length} ({pct}%)</div>
          <div className="pt-2 flex justify-center gap-3">
            <button type="button" onClick={() => window.print()} className="px-5 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">প্রিন্ট / PDF</button>
            <button type="button" onClick={() => { setSubmitted(false); setQuestions([]); }} className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-extrabold cursor-pointer">নতুন পরীক্ষা</button>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminPanel({ usersList = [], cards = [], conversations = [], jftQuestions = [], interviewQuestions = [], notify }) {
  const [subTab, setSubTab] = useState('jftBulk');
  const [jftPasswordSetting, setJftPasswordSetting] = useState('');

  const [jftBook, setJftBook] = useState('starter');
  const [jftLesson, setJftLesson] = useState(1);
  const [jftSection, setJftSection] = useState('conv_grammar');

  const [bulkLevel, setBulkLevel] = useState('starter');
  const [bulkLesson, setBulkLesson] = useState(1);
  const [bulkType, setBulkType] = useState('vocab');
  const [bulkText, setBulkText] = useState('');

  const [convBulkText, setConvBulkText] = useState('');

  const [jftBulkText, setJftBulkText] = useState('');
  const [jftImageItems, setJftImageItems] = useState([]);
  const [jftChartImage, setJftChartImage] = useState('');
  const [jftChartBulkText, setJftChartBulkText] = useState('');

  const [editingJftId, setEditingJftId] = useState(null);
  const [editJftForm, setEditJftForm] = useState({ book: 'starter', lesson: 1, section: 'vocab_script', question: '', opt1: '', opt2: '', opt3: '', correctIndex: 0, explanation: '' });

  const [viOrder, setViOrder] = useState(interviewQuestions.length + 1);
  const [viCategory, setViCategory] = useState('পরিচয়');
  const [viQuestion, setViQuestion] = useState('');
  const [viModelAnswer, setViModelAnswer] = useState('');
  const [viBengali, setViBengali] = useState('');
  const [viTips, setViTips] = useState('');
  const [editingViId, setEditingViId] = useState(null);
  const [editViForm, setEditViForm] = useState({ order: 1, category: '', question: '', modelAnswer: '', bengali: '', tips: '' });

  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'), (snap) => {
      if (snap.exists()) setJftPasswordSetting(String(snap.data()?.password || ''));
    });
    return () => unsub();
  }, []);

  const saveJftPassword = async () => {
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'), { password: jftPasswordSetting.trim() }, { merge: true });
    notify('JFT- Mock Test পাসওয়ার্ড আপডেট হয়েছে!');
  };

  const handleBulkCards = async () => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const [japanese, bengali, kanji = ''] = line.split('|').map((s) => s.trim());
      if (japanese && bengali) await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards'), { level: bulkLevel, lesson: bulkLesson, type: bulkType, japanese, bengali, kanji });
    }
    setBulkText('');
    notify(`${lines.length}টি কার্ড যুক্ত হয়েছে!`);
  };

  const handleConvBulk = async () => {
    const lines = convBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const [japanese, bengali] = line.split('|').map((s) => s.trim());
      if (japanese && bengali) await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), { japanese, bengali });
    }
    setConvBulkText('');
    notify(`${lines.length}টি কনভারসেশন যুক্ত হয়েছে!`);
  };

  const handleJftBulk = async () => {
    const lines = jftBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const [question, optsRaw, ansRaw, explanation = ''] = line.split('|').map((s) => s.trim());
      const options = (optsRaw || '').split(',').map((o) => o.trim()).filter(Boolean);
      if (question && options.length >= 2) {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
          book: jftBook, lesson: jftLesson, section: jftSection, question, options, correctIndex: Math.max(0, (Number(ansRaw) || 1) - 1), explanation
        });
      }
    }
    setJftBulkText('');
    notify('JFT প্রশ্ন সেভ হয়েছে!');
  };

  const handleMultiImageSelect = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const r = new FileReader();
      r.onload = () => setJftImageItems((p) => [...p, { img: String(r.result || ''), question: '', opts: '', ans: '1', explanation: '' }]);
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
    notify('ছবিযুক্ত প্রশ্নগুলো সেভ হয়েছে!');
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
    notify('চার্ট প্রশ্ন সেভ হয়েছে!');
  };

  const handleAddInterview = async () => {
    if (!viQuestion.trim()) return notify('ভাইবা প্রশ্ন লিখুন', 'error');
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions'), {
      order: Number(viOrder) || interviewQuestions.length + 1,
      category: viCategory, question: viQuestion, modelAnswer: viModelAnswer, bengali: viBengali, tips: viTips
    });
    setViQuestion(''); setViModelAnswer(''); setViBengali(''); setViTips('');
    setViOrder((o) => Number(o) + 1);
    notify('ভাইবা প্রশ্ন যুক্ত হয়েছে!');
  };

  const sortedInterviews = useMemo(
    () => [...interviewQuestions].sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999)),
    [interviewQuestions]
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-extrabold text-amber-900">JFT- Mock Test পাসওয়ার্ড লক:</div>
        <div className="flex items-center gap-2">
          <input value={jftPasswordSetting} onChange={(e) => setJftPasswordSetting(e.target.value)} placeholder="পাসওয়ার্ড লিখুন" className="px-3.5 py-2 rounded-xl border bg-white text-xs font-bold" />
          <button type="button" onClick={saveJftPassword} className="px-4 py-2 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">পাসওয়ার্ড আপডেট</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 bg-white p-3 rounded-2xl border">
        {[
          ['jftBulk', `JFT প্রশ্ন (${jftQuestions.length})`],
          ['interview', `ভাইবা প্রশ্ন (${interviewQuestions.length})`],
          ['cards', `কার্ড বাল্ক (${cards.length})`],
          ['conv', `কনভারসেশন (${conversations.length})`],
          ['users', `শিক্ষার্থী (${usersList.length})`]
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setSubTab(id)} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${subTab === id ? 'bg-[#0b1f3f] text-white' : 'bg-slate-100'}`}>
            {label}
          </button>
        ))}
      </div>

      {subTab === 'jftBulk' && (
        <div className="bg-white rounded-3xl p-6 border space-y-5">
          <div className="flex flex-wrap gap-2">
            <select value={jftBook} onChange={(e) => setJftBook(e.target.value)} className="px-4 py-2.5 rounded-2xl border-2 border-blue-300 bg-white text-sm font-extrabold">
              {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <select value={jftLesson} onChange={(e) => setJftLesson(Number(e.target.value))} className="px-4 py-2.5 rounded-2xl border bg-white text-sm font-extrabold">
              {LESSONS.map((n) => <option key={n} value={n}>অধ্যায় {n}</option>)}
            </select>
            <select value={jftSection} onChange={(e) => setJftSection(e.target.value)} className="px-4 py-2.5 rounded-2xl border bg-white text-sm font-extrabold">
              <option value="conv_grammar">কথোপকথন ও ব্যাকরণ (গ্রামার)</option>
              <option value="vocab_script">লিপি ও শব্দভাণ্ডার</option>
              <option value="listening">শ্রবণ দক্ষতা (লিসেনিং)</option>
              <option value="reading">পাঠ বোধগম্যতা (রিডিং)</option>
            </select>
          </div>

          <div className="space-y-2">
            <textarea rows={3} value={jftBulkText} onChange={(e) => setJftBulkText(e.target.value)} placeholder="প্রশ্ন | অপশন১, অপশন২, অপশন৩ | সঠিক নম্বর (1-3) | ব্যাখ্যা" className="w-full p-3 rounded-2xl border text-xs font-mono" />
            <button type="button" onClick={handleJftBulk} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer">বাল্ক JFT সেভ</button>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border space-y-3">
            <div className="text-xs font-extrabold">একাধিক ছবি আপলোড</div>
            <input type="file" accept="image/*" multiple onChange={handleMultiImageSelect} className="text-xs" />
            {jftImageItems.map((it, i) => (
              <div key={i} className="grid md:grid-cols-5 gap-2 items-center bg-white p-2 rounded-xl border">
                <img src={it.img} alt="" className="h-14 rounded object-cover" />
                <input value={it.question} onChange={(e) => setJftImageItems((p) => p.map((x, xi) => xi === i ? { ...x, question: e.target.value } : x))} placeholder="প্রশ্ন" className="px-2 py-1.5 border rounded text-xs" />
                <input value={it.opts} onChange={(e) => setJftImageItems((p) => p.map((x, xi) => xi === i ? { ...x, opts: e.target.value } : x))} placeholder="অপশন১, অপশন২, অপশন৩" className="px-2 py-1.5 border rounded text-xs" />
                <input value={it.ans} onChange={(e) => setJftImageItems((p) => p.map((x, xi) => xi === i ? { ...x, ans: e.target.value } : x))} placeholder="সঠিক (1-3)" className="px-2 py-1.5 border rounded text-xs" />
                <button type="button" onClick={() => setJftImageItems((p) => p.filter((_, xi) => xi !== i))} className="text-rose-600 text-xs font-bold cursor-pointer">বাদ</button>
              </div>
            ))}
            {jftImageItems.length > 0 && <button type="button" onClick={handleSaveMultiImages} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer">সব ছবিযুক্ত প্রশ্ন সেভ</button>}
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-2">
            <div className="text-xs font-extrabold">একাধিক চার্ট আপলোড</div>
            <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setJftChartImage(String(r.result || '')); r.readAsDataURL(f); }} className="text-xs" />
            <textarea rows={2} value={jftChartBulkText} onChange={(e) => setJftChartBulkText(e.target.value)} placeholder="চার্টের প্রশ্ন | অপশন১, অপশন২, অপশন৩ | সঠিক (1-3) | ব্যাখ্যা" className="w-full p-2.5 rounded-xl border bg-white text-xs font-mono" />
            <button type="button" onClick={handleSaveChartBulk} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold cursor-pointer">চার্ট প্রশ্ন সেভ</button>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {jftQuestions.map((q) => (
              <div key={q.id} className="p-3 rounded-2xl bg-slate-50 border text-xs">
                {editingJftId === q.id ? (
                  <div className="space-y-2">
                    <input value={editJftForm.question} onChange={(e) => setEditJftForm((f) => ({ ...f, question: e.target.value }))} className="w-full px-2 py-1.5 border rounded bg-white" />
                    <div className="grid grid-cols-3 gap-2">
                      <input value={editJftForm.opt1} onChange={(e) => setEditJftForm((f) => ({ ...f, opt1: e.target.value }))} className="px-2 py-1.5 border rounded bg-white" />
                      <input value={editJftForm.opt2} onChange={(e) => setEditJftForm((f) => ({ ...f, opt2: e.target.value }))} className="px-2 py-1.5 border rounded bg-white" />
                      <input value={editJftForm.opt3} onChange={(e) => setEditJftForm((f) => ({ ...f, opt3: e.target.value }))} className="px-2 py-1.5 border rounded bg-white" />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions', q.id), {
                            question: editJftForm.question,
                            options: [editJftForm.opt1, editJftForm.opt2, editJftForm.opt3].filter(Boolean),
                            correctIndex: Number(editJftForm.correctIndex) || 0,
                            explanation: editJftForm.explanation
                          });
                          setEditingJftId(null);
                          notify('প্রশ্ন আপডেট হয়েছে!');
                        }}
                        className="px-3 py-1 rounded bg-emerald-600 text-white font-bold cursor-pointer"
                      >
                        সেভ
                      </button>
                      <button type="button" onClick={() => setEditingJftId(null)} className="px-3 py-1 rounded bg-slate-200 font-bold cursor-pointer">বাতিল</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center gap-2">
                    <div>
                      <span className="font-extrabold">[{q.book || 'starter'} • অধ্যায় {q.lesson}]</span> {q.question}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingJftId(q.id);
                          setEditJftForm({
                            book: q.book || 'starter',
                            lesson: q.lesson || 1,
                            section: q.section || 'vocab_script',
                            question: q.question || '',
                            opt1: q.options?.[0] || '',
                            opt2: q.options?.[1] || '',
                            opt3: q.options?.[2] || '',
                            correctIndex: q.correctIndex || 0,
                            explanation: q.explanation || ''
                          });
                        }}
                        className="text-blue-600 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> ইডিট
                      </button>
                      <button type="button" onClick={async () => { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions', q.id)); notify('ডিলিট হয়েছে'); }} className="text-rose-600 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'interview' && (
        <div className="bg-white rounded-3xl p-6 border space-y-4">
          <div className="grid sm:grid-cols-4 gap-2">
            <input type="number" value={viOrder} onChange={(e) => setViOrder(e.target.value)} placeholder="সিরিয়াল" className="px-3 py-2 border rounded-xl text-xs" />
            <input value={viCategory} onChange={(e) => setViCategory(e.target.value)} placeholder="ক্যাটাগরি" className="px-3 py-2 border rounded-xl text-xs" />
            <input value={viQuestion} onChange={(e) => setViQuestion(e.target.value)} placeholder="জাপানি প্রশ্ন" className="px-3 py-2 border rounded-xl text-xs" />
            <input value={viBengali} onChange={(e) => setViBengali(e.target.value)} placeholder="বাংলা অর্থ" className="px-3 py-2 border rounded-xl text-xs" />
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <input value={viModelAnswer} onChange={(e) => setViModelAnswer(e.target.value)} placeholder="আদর্শ উত্তর" className="px-3 py-2 border rounded-xl text-xs" />
            <input value={viTips} onChange={(e) => setViTips(e.target.value)} placeholder="টিপস" className="px-3 py-2 border rounded-xl text-xs" />
          </div>
          <button type="button" onClick={handleAddInterview} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer">ভাইবা প্রশ্ন যুক্ত করুন</button>

          <div className="space-y-2">
            {sortedInterviews.map((q) => (
              <div key={q.id} className="p-3 rounded-2xl bg-slate-50 border text-xs">
                {editingViId === q.id ? (
                  <div className="space-y-2">
                    <div className="grid sm:grid-cols-3 gap-2">
                      <input type="number" value={editViForm.order} onChange={(e) => setEditViForm((f) => ({ ...f, order: e.target.value }))} className="px-2 py-1.5 border rounded bg-white" />
                      <input value={editViForm.question} onChange={(e) => setEditViForm((f) => ({ ...f, question: e.target.value }))} className="px-2 py-1.5 border rounded bg-white" />
                      <input value={editViForm.bengali} onChange={(e) => setEditViForm((f) => ({ ...f, bengali: e.target.value }))} className="px-2 py-1.5 border rounded bg-white" />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions', q.id), {
                            order: Number(editViForm.order) || 1,
                            question: editViForm.question,
                            bengali: editViForm.bengali,
                            modelAnswer: editViForm.modelAnswer,
                            tips: editViForm.tips
                          });
                          setEditingViId(null);
                          notify('ভাইবা প্রশ্ন আপডেট হয়েছে!');
                        }}
                        className="px-3 py-1 rounded bg-emerald-600 text-white font-bold cursor-pointer"
                      >
                        সেভ
                      </button>
                      <button type="button" onClick={() => setEditingViId(null)} className="px-3 py-1 rounded bg-slate-200 font-bold cursor-pointer">বাতিল</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center">
                    <div><strong>#{q.order}</strong> {q.question} — {q.bengali}</div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingViId(q.id);
                          setEditViForm({ order: q.order || 1, category: q.category || '', question: q.question || '', modelAnswer: q.modelAnswer || '', bengali: q.bengali || '', tips: q.tips || '' });
                        }}
                        className="text-blue-600 font-bold cursor-pointer"
                      >
                        ইডিট
                      </button>
                      <button type="button" onClick={async () => { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions', q.id)); notify('ডিলিট হয়েছে'); }} className="text-rose-600 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'cards' && (
        <div className="bg-white rounded-3xl p-6 border space-y-3">
          <div className="flex gap-2">
            <select value={bulkLevel} onChange={(e) => setBulkLevel(e.target.value)} className="px-3 py-2 border rounded-xl text-xs font-bold">
              {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
            <select value={bulkLesson} onChange={(e) => setBulkLesson(Number(e.target.value))} className="px-3 py-2 border rounded-xl text-xs font-bold">
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
            <select value={bulkType} onChange={(e) => setBulkType(e.target.value)} className="px-3 py-2 border rounded-xl text-xs font-bold">
              <option value="vocab">ভোকাবুলারি</option>
              <option value="kanji">কাঞ্জি</option>
            </select>
          </div>
          <textarea rows={4} value={bulkText} onChange={(e) => setBulkText(e.target.value)} placeholder="こんにちは | নমস্কার | 今日は" className="w-full p-3 border rounded-2xl text-xs font-mono" />
          <button type="button" onClick={handleBulkCards} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer">কার্ড বাল্ক সেভ</button>
        </div>
      )}

      {subTab === 'conv' && (
        <div className="bg-white rounded-3xl p-6 border space-y-3">
          <textarea rows={4} value={convBulkText} onChange={(e) => setConvBulkText(e.target.value)} placeholder="わたしのなまえはビジョイです。 | আমার নাম বিজয়।" className="w-full p-3 border rounded-2xl text-xs font-mono" />
          <button type="button" onClick={handleConvBulk} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer">কনভারসেশন সেভ</button>
        </div>
      )}

      {subTab === 'users' && (
        <div className="bg-white rounded-3xl p-6 border space-y-3">
          {usersList.map((u) => (
            <div key={u.id} className="p-3 rounded-2xl bg-slate-50 border flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                {u.photoUrl ? (
                  <img src={u.photoUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-extrabold">{(u.name || 'U')[0]}</div>
                )}
                <div>
                  <div className="font-extrabold">{u.name} ({u.email})</div>
                  <div className="text-slate-500">আজ: {u.todayPractice || 0} • চেষ্টা: {u.totalAttempts || 0} • গড়: {u.avgScore || 0}%</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setSelectedStudent(u)} className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 font-bold cursor-pointer">বিস্তারিত</button>
                <button type="button" onClick={async () => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', u.id), { status: 'approved' }); notify('অনুমোদিত'); }} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">অনুমোদন</button>
                <button type="button" onClick={async () => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', u.id), { status: 'blocked' }); notify('ব্লক করা হয়েছে'); }} className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">ব্লক</button>
              </div>
            </div>
          ))}

          {selectedStudent && (
            <div className="p-5 rounded-2xl bg-slate-50 border border-blue-200 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <div className="font-extrabold text-sm">{selectedStudent.name} — পরীক্ষার ও পড়ার ইতিহাস</div>
                <button type="button" onClick={() => setSelectedStudent(null)} className="text-rose-600 font-bold cursor-pointer">বন্ধ</button>
              </div>
              {(selectedStudent.recentPractice || []).length === 0 ? (
                <div className="text-slate-500">এখনও কোনো পরীক্ষার রেকর্ড নেই।</div>
              ) : (
                (selectedStudent.recentPractice || []).map((rp, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-white border flex justify-between">
                    <span className="font-bold">{rp.title}</span>
                    <span className="text-emerald-700 font-extrabold">{rp.score} • {rp.date}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SettingsModal({ user, onClose, updateUserDoc, onLogout, notify }) {
  const [name, setName] = useState(user?.name || '');
  const [photoUrl, setPhotoUrl] = useState(user?.photoUrl || '');

  const onPhoto = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setPhotoUrl(String(r.result || ''));
    r.readAsDataURL(f);
  };

  const save = async (e) => {
    e.preventDefault();
    await updateUserDoc({ name: name.trim() || user?.name, photoUrl });
    notify('প্রোফাইল আপডেট হয়েছে!');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
        <div className="flex justify-between items-center border-b pb-3">
          <h3 className="font-extrabold text-lg">একাউন্ট সেটিংস</h3>
          <button type="button" onClick={onClose} className="cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={save} className="space-y-4">
          <div className="flex items-center gap-4">
            {photoUrl ? (
              <img src={photoUrl} alt="Profile" className="w-16 h-16 rounded-full object-cover border" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-extrabold">{(name || 'U')[0]}</div>
            )}
            <label className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              <span>ছবি আপলোড</span>
              <input type="file" accept="image/*" onChange={onPhoto} className="hidden" />
            </label>
          </div>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer">সেভ করুন</button>
        </form>
        <button type="button" onClick={onLogout} className="w-full py-2.5 rounded-xl bg-rose-50 text-rose-600 font-bold text-sm cursor-pointer">লগআউট</button>
      </div>
    </div>
  );
}

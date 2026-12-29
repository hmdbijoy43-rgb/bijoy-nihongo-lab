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
  Edit3,
  Printer,
  Image as ImageIcon,
  Eye
} from 'lucide-react';

// ==========================================
// FIREBASE INITIALIZATION
// ==========================================
const firebaseConfig = {
  apiKey:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_API_KEY) ||
    'AIzaSyDb90rvujK5ExGLZcAByL-ywLRic0XldRo',
  authDomain:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_AUTH_DOMAIN) ||
    'bijoy-nihongo-lab-9a7cd.firebaseapp.com',
  projectId:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_PROJECT_ID) ||
    'bijoy-nihongo-lab-9a7cd',
  storageBucket:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_STORAGE_BUCKET) ||
    'bijoy-nihongo-lab-9a7cd.firebasestorage.app',
  messagingSenderId:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID) ||
    '723130984522',
  appId:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_APP_ID) ||
    '1:723130984522:web:395ad35224a947bd14deb3',
  measurementId:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_MEASUREMENT_ID) ||
    'G-QMCZNXH9PB'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

const ADMIN_EMAIL = 'hmdbijoy43@gmail.com';

const BOOK_PARTS = [
  { id: 'starter', name: 'Starter (A1)', bn: 'বই/অংশ ১: Starter (A1)', desc: '১৮টি লেসন • ভোকাবুলারি ও কাঞ্জি', badge: '1', color: 'bg-blue-600' },
  { id: 'elem1', name: 'Elementary 1 (A2 পার্ট ১)', bn: 'বই/অংশ ২: Elementary 1 (A2 পার্ট ১)', desc: '১৮টি লেসন • ভোকাবুলারি ও কাঞ্জি', badge: '2', color: 'bg-indigo-600' },
  { id: 'elem2', name: 'Elementary 2 (A2)', bn: 'বই/অংশ ৩: Elementary 2 (A2)', desc: '১৮টি লেসন • ভোকাবুলারি ও কাঞ্জি', badge: '3', color: 'bg-violet-600' },
  { id: 'preint', name: 'Pre-Intermediate (A2/B1)', bn: 'বই/অংশ ৪: Pre-Intermediate (A2/B1)', desc: '১৮টি লেসন • ভোকাবুলারি ও কাঞ্জি', badge: '4', color: 'bg-sky-600' }
];

const LEVELS = [
  ...BOOK_PARTS,
  { id: 'irodori_kanji', name: 'ইরোদরি সকল কাঞ্জি', bn: 'ইরোদরি সকল কাঞ্জি', desc: 'সকল কাঞ্জি অনুশীলন', badge: 'K', color: 'bg-emerald-600' },
  { id: 'sentence_voice', name: 'Sentence Voice Practice', bn: 'বাক্য ভয়েস প্র্যাকটিস', desc: 'ভয়েস বাক্য অনুশীলন', badge: 'V', color: 'bg-teal-600' },
  { id: 'hiragana_katakana', name: 'হিরাগানা ও কাতাকানা', bn: 'হিরাগানা ও কাতাকানা', desc: 'বর্ণমালা অনুশীলন', badge: 'あ', color: 'bg-amber-600' },
  { id: 'revision', name: 'রিভিশন দেওয়া', bn: 'রিভিশন দেওয়া', desc: 'পুনরালোচনা', badge: 'R', color: 'bg-rose-600' }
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
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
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

const compressImageFile = (file, maxWidth = 800, quality = 0.72) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / (img.width || maxWidth));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round((img.width || maxWidth) * scale);
        canvas.height = Math.round((img.height || maxWidth) * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const shuffleArray = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
    const u4 = onSnapshot(collection(db, ...base, 'bnl_jft_questions'), (s) => setJftQuestions(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u5 = onSnapshot(collection(db, ...base, 'bnl_interview_questions'), (s) => setInterviewQuestions(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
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
          wrongCardIds: [],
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
              wrongCardIds: [],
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
    return (
      <div className="min-h-screen bg-[#0c1e3e] flex items-center justify-center text-white font-bold">
        লোড হচ্ছে...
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
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition cursor-pointer ${
                  authMode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                লগইন করুন
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition cursor-pointer ${
                  authMode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                নতুন একাউন্ট খুলুন
              </button>
            </div>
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
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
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
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">পাসওয়ার্ড</label>
                <input
                  type="password"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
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
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                </div>
              )}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg transition cursor-pointer"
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
    const blocked = currentUserRecord.status === 'blocked';
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl text-center space-y-4">
          {blocked ? <Ban className="w-12 h-12 text-rose-600 mx-auto" /> : <Clock className="w-12 h-12 text-amber-500 mx-auto" />}
          <h2 className="text-xl font-extrabold">{blocked ? 'একাউন্ট ব্লক করা হয়েছে' : 'অনুমোদনের অপেক্ষায় আছে'}</h2>
          <button type="button" onClick={handleLogout} className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold cursor-pointer">
            লগআউট
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f5fb] text-slate-800 flex flex-col">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-semibold flex items-center gap-2 ${
            toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
          }`}
        >
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0b1f3f] text-white shadow-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-extrabold text-lg shrink-0">ビ</div>
            <div className="leading-tight">
              <div className="font-extrabold text-base md:text-lg">ビジョイ日本語ラボ</div>
              <div className="text-[11px] text-amber-200 max-w-md leading-snug">
                পড়াটি আপনার ভালো লাগলে এবং উপকারে আসলে, আমার জন্য একটু দোয়া করবেন যেন আরও সহজভাবে আপনাদের সামনে জাপানি ভাষা তুলে ধরতে পারি।
              </div>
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

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSettingsModal(true)}
              className="flex items-center gap-2 bg-[#163059] hover:bg-[#1d3e72] px-3 py-1.5 rounded-full border border-white/15 text-sm cursor-pointer"
            >
              {currentUserRecord?.photoUrl ? (
                <img src={currentUserRecord.photoUrl} alt="Profile" className="w-6 h-6 rounded-full object-cover border border-white/30" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">
                  {(currentUserRecord?.name || 'U')[0]}
                </div>
              )}
              <span className="max-w-[120px] truncate hidden sm:inline font-medium">{currentUserRecord?.name || sessionEmail}</span>
              <Settings className="w-3.5 h-3.5 text-blue-200" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 bg-rose-600/90 hover:bg-rose-600 px-3 py-1.5 rounded-full text-xs font-bold text-white cursor-pointer"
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
            onOpenBook={(lvl, lsn) => {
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
            level={selectedLevel}
            lesson={selectedLesson}
            setLevel={setSelectedLevel}
            setLesson={setSelectedLesson}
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
          <VoiceInterviewView
            interviewQuestions={interviewQuestions}
            notify={notify}
          />
        )}
        {activeTab === 'kana' && <KanaQuizView />}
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

function DashboardView({ user, cards, onOpenBook }) {
  const completedCount = (user?.completedLessons || []).length;
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#0f2c59] via-[#174182] to-[#1e56a0] text-white p-6 md:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-200 text-xs font-bold">
            <Flame className="w-3.5 h-3.5" /> Irodori ৭২ লেসন প্রোগ্রাম
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold">স্বাগতম, {user?.name || 'শিক্ষার্থী'}!</h1>
          <p className="text-blue-100 text-xs">মোট কার্ড: {cards.length} টি</p>
        </div>
        <button
          type="button"
          onClick={() => onOpenBook('starter', 1)}
          className="px-5 py-3 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
        >
          <Play className="w-4 h-4" />
          <span>শুরু করুন: লেসন ১</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center"><Flame className="w-5 h-5" /></div>
          <div><div className="text-xs text-slate-500 font-semibold">আজকের অনুশীলন</div><div className="text-2xl font-extrabold">{user?.todayPractice || 0} টি</div></div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center"><Target className="w-5 h-5" /></div>
          <div><div className="text-xs text-slate-500 font-semibold">মোট চেষ্টা</div><div className="text-2xl font-extrabold">{user?.totalAttempts || 0} বার</div></div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><Trophy className="w-5 h-5" /></div>
          <div><div className="text-xs text-slate-500 font-semibold">গড় স্কোর</div><div className="text-2xl font-extrabold">{user?.avgScore || 0}%</div></div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center"><CheckCircle2 className="w-5 h-5" /></div>
          <div><div className="text-xs text-slate-500 font-semibold">সম্পন্ন মডিউল</div><div className="text-2xl font-extrabold">{completedCount} / 72</div></div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {BOOK_PARTS.map((book) => (
          <div
            key={book.id}
            onClick={() => onOpenBook(book.id, 1)}
            className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-blue-400 shadow-sm cursor-pointer transition space-y-2"
          >
            <div className={`w-9 h-9 rounded-xl ${book.color} text-white font-extrabold flex items-center justify-center text-sm`}>
              {book.badge}
            </div>
            <div className="font-extrabold text-slate-900">{book.name}</div>
            <div className="text-xs text-slate-500">{book.desc}</div>
            <div className="text-xs font-bold text-blue-600 pt-1 flex items-center gap-1">
              <span>লেসন খুলুন</span> <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LearnView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [tabType, setTabType] = useState('vocab');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const list = useMemo(() => {
    const base = cards.filter((c) => (c.level || 'starter') === level && Number(c.lesson) === Number(lesson));
    if (tabType === 'missed') {
      const wrongIds = new Set(user?.wrongCardIds || []);
      return base.filter((c) => wrongIds.has(c.id));
    }
    return base.filter((c) => (c.type || 'vocab') === tabType);
  }, [cards, level, lesson, tabType, user]);

  const cur = list[idx] || null;
  const wrongCount = (user?.wrongCardIds || []).length;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2">
          <select value={level} onChange={(e) => { setLevel(e.target.value); setIdx(0); setFlipped(false); }} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-white">
            {BOOK_PARTS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => { setLesson(Number(e.target.value)); setIdx(0); setFlipped(false); }} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-white">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl gap-1 text-xs font-bold">
          <button type="button" onClick={() => { setTabType('vocab'); setIdx(0); setFlipped(false); }} className={`px-3 py-1.5 rounded-lg cursor-pointer ${tabType === 'vocab' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>ভোকাবুলারি</button>
          <button type="button" onClick={() => { setTabType('kanji'); setIdx(0); setFlipped(false); }} className={`px-3 py-1.5 rounded-lg cursor-pointer ${tabType === 'kanji' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>কাঞ্জি</button>
          <button type="button" onClick={() => { setTabType('missed'); setIdx(0); setFlipped(false); }} className={`px-3 py-1.5 rounded-lg cursor-pointer ${tabType === 'missed' ? 'bg-rose-600 text-white' : 'text-rose-600'}`}>পারিনি ({wrongCount})</button>
        </div>
      </div>

      {!cur ? (
        <div className="bg-white rounded-3xl p-12 border text-center text-slate-500">এই লেসনে কোনো কার্ড নেই।</div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex justify-between text-xs font-bold text-slate-500 px-1">
            <span>কার্ড {idx + 1} / {list.length}</span>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">জাপানি → বাংলা</span>
          </div>
          <div
            onClick={() => setFlipped((f) => !f)}
            className="bg-white rounded-3xl p-10 border-2 border-blue-100 shadow-lg min-h-[280px] flex flex-col items-center justify-center text-center cursor-pointer"
          >
            {!flipped ? (
              <>
                <div className="text-5xl font-extrabold text-slate-900">{cur.japanese}</div>
                <div className="mt-3 px-4 py-1.5 rounded-2xl bg-indigo-50 text-indigo-700 font-bold">কাঞ্জি: {cur.kanji || '-'}</div>
                <div className="mt-3 text-xs text-slate-400">বাংলা অর্থ দেখতে কার্ডে ক্লিক করুন</div>
              </>
            ) : (
              <>
                <div className="text-3xl font-extrabold text-emerald-700">{cur.bengali}</div>
                {cur.reading && <div className="mt-2 text-sm font-bold text-slate-600">{cur.reading}</div>}
                {cur.exampleSentence && <div className="mt-3 text-sm text-slate-600">{cur.exampleSentence}</div>}
              </>
            )}
          </div>
          <div className="flex justify-center gap-2 flex-wrap">
            <button type="button" onClick={() => { setFlipped(false); setIdx((i) => Math.max(0, i - 1)); }} className="px-4 py-2.5 rounded-xl bg-slate-200 font-bold text-sm cursor-pointer">আগেরটি</button>
            <button type="button" onClick={() => playAudio(cur.japanese, cur.audioUrl)} className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm cursor-pointer flex items-center gap-1.5"><Volume2 className="w-4 h-4" /> শুনুন</button>
            <button
              type="button"
              onClick={async () => {
                const nextWrong = Array.from(new Set([...(user?.wrongCardIds || []), cur.id]));
                await updateUserDoc({ wrongCardIds: nextWrong, todayPractice: (Number(user?.todayPractice) || 0) + 1 });
                notify('পারিনি লিস্টে যুক্ত হয়েছে');
              }}
              className="px-4 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-sm cursor-pointer"
            >
              পারিনি
            </button>
            <button
              type="button"
              onClick={async () => {
                const nextLearned = Array.from(new Set([...(user?.learnedCardIds || []), cur.id]));
                await updateUserDoc({ learnedCardIds: nextLearned, todayPractice: (Number(user?.todayPractice) || 0) + 1 });
                notify('শিখেছি হিসেবে মার্ক হয়েছে!');
              }}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer"
            >
              শিখেছি
            </button>
            <button type="button" onClick={() => { setFlipped(false); setIdx((i) => Math.min(list.length - 1, i + 1)); }} className="px-4 py-2.5 rounded-xl bg-slate-200 font-bold text-sm cursor-pointer">পরেরটি</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ConversationView({ level, lesson, setLevel, setLesson, conversations, user, updateUserDoc, notify }) {
  const [idx, setIdx] = useState(0);
  const [hideAnswer, setHideAnswer] = useState(false);
  const [listening, setListening] = useState(false);
  const [spoken, setSpoken] = useState('');
  const [score, setScore] = useState(null);
  const [missed, setMissed] = useState([]);
  const [audioUrl, setAudioUrl] = useState('');
  const [recording, setRecording] = useState(false);
  const mrRef = useRef(null);
  const chunksRef = useRef([]);

  const filtered = useMemo(
    () => conversations.filter((c) => (c.level || 'starter') === level && Number(c.lesson) === Number(lesson)),
    [conversations, level, lesson]
  );
  const list = filtered.length ? filtered : conversations;
  const cur = list[idx] || null;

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
    if (recording && mrRef.current) {
      mrRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => chunksRef.current.push(ev.data);
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mrRef.current = mr;
      setRecording(true);
    } catch {
      notify('মাইক্রোফোন অনুমতি দিন।', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2">
          <select value={level} onChange={(e) => { setLevel(e.target.value); setIdx(0); }} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-white">
            {BOOK_PARTS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => { setLesson(Number(e.target.value)); setIdx(0); }} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-white">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
        </div>
        <button type="button" onClick={() => setHideAnswer((h) => !h)} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-slate-50 cursor-pointer">
          {hideAnswer ? 'উত্তর দেখান' : 'উত্তর লুকান'}
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-white rounded-3xl p-4 border space-y-2 max-h-[520px] overflow-y-auto">
          <div className="text-xs font-extrabold text-slate-700 pb-2 border-b">বিষয় ও বাক্যসমূহ ({list.length})</div>
          {list.map((item, i) => (
            <button
              key={item.id || i}
              type="button"
              onClick={() => { setIdx(i); setSpoken(''); setScore(null); setMissed([]); }}
              className={`w-full text-left p-3 rounded-2xl text-xs transition cursor-pointer ${
                i === idx ? 'bg-blue-600 text-white font-bold' : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <div className="font-bold">{item.topic || item.chapter || `বাক্য ${i + 1}`}</div>
              <div className="truncate opacity-90 mt-0.5">{item.bengali}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border space-y-5">
          {!cur ? (
            <div className="text-center text-slate-500 py-12">কোনো কনভারসেশন নেই।</div>
          ) : (
            <>
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-800">আদর্শ উত্তর</span>
                  <button type="button" onClick={() => playAudio(cur.japanese, cur.audioUrl)} className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold cursor-pointer flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5" /> শুনুন
                  </button>
                </div>
                <div className="text-2xl font-extrabold text-slate-900">{hideAnswer ? '••••••' : cur.japanese}</div>
                <div className="text-sm font-bold text-slate-700">{cur.bengali}</div>
              </div>

              <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 text-center space-y-3">
                <button
                  type="button"
                  onClick={listening ? () => setListening(false) : startVoice}
                  className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center text-white shadow-lg cursor-pointer ${
                    listening ? 'bg-slate-800 animate-pulse' : 'bg-rose-500 hover:bg-rose-600'
                  }`}
                >
                  {listening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                </button>
                <div className="text-xs font-bold text-slate-700">কথা বলতে এখানে চাপ দিন</div>
                <div className="flex justify-center gap-2">
                  <button type="button" onClick={toggleRecord} className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">
                    {recording ? 'রেকর্ড বন্ধ করুন' : 'ভয়েস রেকর্ড'}
                  </button>
                  {audioUrl && <audio src={audioUrl} controls className="h-8" />}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-3 bg-white rounded-3xl p-5 border space-y-3">
          <div className="text-xs font-extrabold text-slate-800">আপনার কথার মূল্যায়ন</div>
          {score === null ? (
            <div className="text-xs text-slate-400 text-center py-10">মাইক্রোফোনে কথা বললে এখানে স্কোর দেখাবে।</div>
          ) : (
            <div className="space-y-2 text-xs">
              <div className="p-4 rounded-2xl bg-blue-50 text-center">
                <div className="text-3xl font-extrabold text-blue-700">{score}%</div>
                <div className="text-blue-600 font-bold mt-0.5">উচ্চারণ মিল</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border"><strong>বলেছেন:</strong> {spoken}</div>
              {missed.length > 0 && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold">
                  বাদ পড়া অংশ: {missed.join(' , ')}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function QuizView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [mode, setMode] = useState('ja2bn');
  const [cardType, setCardType] = useState('vocab');
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);

  const pool = useMemo(() => {
    const matched = cards.filter(
      (c) => (c.level || 'starter') === level && Number(c.lesson) === Number(lesson) && (c.type || 'vocab') === cardType
    );
    return matched.length >= 4 ? matched : FALLBACK_QUIZ_QUESTIONS;
  }, [cards, level, lesson, cardType]);

  const questions = useMemo(() => shuffleArray(pool).slice(0, Math.min(25, pool.length)), [pool]);
  const cur = questions[qIdx] || questions[0];

  const options = useMemo(() => {
    if (!cur) return [];
    const distractors = shuffleArray(pool.filter((x) => x.id !== cur.id)).slice(0, 3);
    return shuffleArray([cur, ...distractors]);
  }, [cur, pool]);

  const handlePick = async (opt) => {
    if (selected) return;
    setSelected(opt.id);
    const ok = opt.id === cur.id;
    const nextScore = ok ? score + 1 : score;
    if (ok) setScore(nextScore);

    if (qIdx + 1 === questions.length) {
      const pct = Math.round((nextScore / questions.length) * 100);
      const history = [
        { title: `কুইজ (${level} L${lesson})`, score: `${pct}%`, date: new Date().toLocaleDateString('bn-BD') },
        ...(user?.recentPractice || [])
      ].slice(0, 15);
      await updateUserDoc({
        todayPractice: (Number(user?.todayPractice) || 0) + 1,
        totalAttempts: (Number(user?.totalAttempts) || 0) + 1,
        avgScore: pct,
        recentPractice: history
      });
      notify(`কুইজ শেষ! স্কোর: ${pct}%`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => { setQIdx(0); setSelected(null); setScore(0); }} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer">স্মার্ট কুইজ</button>
          <button type="button" onClick={() => setMode(mode === 'ja2bn' ? 'bn2ja' : 'ja2bn')} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer">
            {mode === 'ja2bn' ? 'জাপানি → বাংলা' : 'বাংলা → জাপানি'}
          </button>
        </div>
        <div className="flex gap-2 flex-wrap">
          <select value={level} onChange={(e) => { setLevel(e.target.value); setQIdx(0); setSelected(null); }} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
            {BOOK_PARTS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={cardType} onChange={(e) => { setCardType(e.target.value); setQIdx(0); setSelected(null); }} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
            <option value="vocab">ভোকাবুলারি</option>
            <option value="kanji">কাঞ্জি</option>
          </select>
          <select value={lesson} onChange={(e) => { setLesson(Number(e.target.value)); setQIdx(0); setSelected(null); }} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
        </div>
      </div>

      {cur && (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border shadow-sm space-y-5 text-center">
          <div className="text-xs font-bold text-slate-400">প্রশ্ন {qIdx + 1} / {questions.length} • স্কোর: {score}</div>
          <div className="text-4xl font-extrabold text-slate-900">{mode === 'ja2bn' ? cur.japanese : cur.bengali}</div>
          <button type="button" onClick={() => speakTTS(cur.japanese)} className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold cursor-pointer">
            🔊 উচ্চারণ শুনুন
          </button>
          <div className="grid sm:grid-cols-2 gap-3 text-left">
            {options.map((opt) => {
              const isPicked = selected === opt.id;
              const isRight = opt.id === cur.id;
              let cls = 'bg-slate-50 border-slate-200 hover:border-blue-400';
              if (selected) {
                if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                else if (isPicked) cls = 'bg-rose-50 border-rose-500 text-rose-900';
              }
              return (
                <button key={opt.id} type="button" onClick={() => handlePick(opt)} className={`p-4 rounded-2xl border-2 font-bold text-sm cursor-pointer ${cls}`}>
                  {mode === 'ja2bn' ? opt.bengali : opt.japanese}
                </button>
              );
            })}
          </div>
          {selected && (
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setQIdx((i) => (i + 1 < questions.length ? i + 1 : 0));
              }}
              className="px-6 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer"
            >
              পরের প্রশ্ন →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// JFT- MOCK TEST (পাসওয়ার্ড লক + ডেমো প্রশ্ন ছাড়া + সাধারণ সার্টিফিকেট)
// ==========================================
function JftMockTestView({ jftQuestions = [], user, updateUserDoc, notify }) {
  const [studentName, setStudentName] = useState(user?.name || '');
  const [selectedBook, setSelectedBook] = useState('starter');
  const [selectedChapters, setSelectedChapters] = useState([1, 2, 3, 4, 5]);
  const [section, setSection] = useState('all');

  const [jftPassword, setJftPassword] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  const [examQuestions, setExamQuestions] = useState([]);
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

  const filteredPool = useMemo(() => {
    return jftQuestions.filter((q) => {
      const bookOk = (q.book || 'starter') === selectedBook;
      const chapOk = selectedChapters.length === 0 || selectedChapters.includes(Number(q.lesson || 1));
      const secOk = section === 'all' || (q.section || 'vocab_script') === section;
      return bookOk && chapOk && secOk;
    });
  }, [jftQuestions, selectedBook, selectedChapters, section]);

  useEffect(() => {
    setExamQuestions(filteredPool);
    setAnswers({});
    setSubmitted(false);
  }, [filteredPool]);

  if (jftPassword && !unlocked) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border shadow-lg text-center space-y-4 my-8">
        <Lock className="w-10 h-10 text-blue-600 mx-auto" />
        <h2 className="text-xl font-extrabold">JFT- Mock Test লক করা আছে</h2>
        <p className="text-xs text-slate-500">এডমিনের দেওয়া পাসওয়ার্ড দিয়ে প্রবেশ করুন।</p>
        <input
          type="password"
          value={passwordInput}
          onChange={(e) => setPasswordInput(e.target.value)}
          placeholder="পাসওয়ার্ড লিখুন"
          className="w-full px-4 py-3 rounded-2xl border text-center font-bold text-sm"
        />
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

  const toggleChapter = (ch) => {
    setSelectedChapters((prev) => (prev.includes(ch) ? prev.filter((x) => x !== ch) : [...prev, ch]));
  };

  const correctCount = examQuestions.reduce((acc, q, i) => {
    const picked = answers[q.id ?? i];
    const correctIdx = Number(q.correctIndex ?? 0);
    return acc + (picked === correctIdx ? 1 : 0);
  }, 0);

  const pct = examQuestions.length ? Math.round((correctCount / examQuestions.length) * 100) : 0;
  const passed = pct >= 60;

  const handleSubmit = async () => {
    setSubmitted(true);
    const history = [
      {
        title: `JFT (${BOOK_PARTS.find((b) => b.id === selectedBook)?.name || selectedBook})`,
        score: `${correctCount}/${examQuestions.length} (${pct}%)`,
        date: new Date().toLocaleDateString('bn-BD')
      },
      ...(user?.recentPractice || [])
    ].slice(0, 15);

    await updateUserDoc({
      todayPractice: (Number(user?.todayPractice) || 0) + 1,
      totalAttempts: (Number(user?.totalAttempts) || 0) + 1,
      avgScore: pct,
      recentPractice: history
    });
    notify(`পরীক্ষা জমা হয়েছে! স্কোর: ${correctCount}/${examQuestions.length}`);
  };

  const bookLabel = BOOK_PARTS.find((b) => b.id === selectedBook)?.name || selectedBook;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-6 border space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">JFT- Mock Test ({bookLabel} • ১–১৮ অধ্যায়)</h1>
            <p className="text-xs text-slate-500">নাম লিখুন, বই, অধ্যায় ও সেকশন বেছে নিন — প্রশ্নগুলো এলোমেলোভাবে আসবে</p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-slate-100 text-xs font-extrabold">
            উত্তর: {Object.keys(answers).length} / {examQuestions.length}
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          <input
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="শিক্ষার্থীর নাম"
            className="px-4 py-2.5 rounded-xl border text-sm font-semibold"
          />
          <select value={selectedBook} onChange={(e) => setSelectedBook(e.target.value)} className="px-4 py-2.5 rounded-xl border text-sm font-bold bg-white">
            {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={section} onChange={(e) => setSection(e.target.value)} className="px-4 py-2.5 rounded-xl border text-sm font-bold bg-white">
            {JFT_SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span>{bookLabel} — অধ্যায় সিলেক্ট করুন (অধ্যায় ১ থেকে ১৮):</span>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => setSelectedChapters([1, 2, 3, 4, 5])} className="px-2.5 py-1 rounded-lg bg-[#0b1f3f] text-white cursor-pointer">১–৫ অধ্যায়</button>
              <button type="button" onClick={() => setSelectedChapters([6, 7, 8, 9, 10])} className="px-2.5 py-1 rounded-lg bg-white border cursor-pointer">৬–১০ অধ্যায়</button>
              <button type="button" onClick={() => setSelectedChapters(LESSONS)} className="px-2.5 py-1 rounded-lg bg-white border cursor-pointer">সব অধ্যায়</button>
              <button type="button" onClick={() => setSelectedChapters([])} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 cursor-pointer">ক্লিয়ার</button>
            </div>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
            {LESSONS.map((n) => {
              const active = selectedChapters.includes(n);
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => toggleChapter(n)}
                  className={`py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                    active ? 'bg-[#0b1f3f] text-white' : 'bg-white border text-slate-700'
                  }`}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-blue-700">
            বই: {bookLabel} • নির্বাচিত অধ্যায়: {selectedChapters.length ? selectedChapters.join(', ') : 'সব'}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setExamQuestions((q) => shuffleArray(q)); notify('প্রশ্নগুলো এলোমেলো করা হয়েছে'); }}
              className="px-3.5 py-2 rounded-xl border font-bold bg-white cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> এলোমেলো করুন
            </button>
            <button
              type="button"
              onClick={() => { setAnswers({}); setSubmitted(false); }}
              className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 font-bold bg-rose-50 cursor-pointer"
            >
              রিসেট
            </button>
          </div>
        </div>
      </div>

      {examQuestions.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border text-center text-slate-500 text-sm">
          এই বই/অধ্যায়/সেকশনে কোনো JFT প্রশ্ন পাওয়া যায়নি। এডমিন প্যানেল থেকে প্রশ্ন যোগ করুন।
        </div>
      ) : (
        <div className="space-y-4">
          {examQuestions.map((q, i) => {
            const qKey = q.id ?? i;
            const opts = Array.isArray(q.options) && q.options.length ? q.options : [q.opt1 || 'A', q.opt2 || 'B', q.opt3 || 'C'];
            return (
              <div key={qKey} className="bg-white rounded-3xl p-6 border space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-1 rounded-full bg-[#0b1f3f] text-white">#{i + 1}</span>
                    <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">{bookLabel}</span>
                    <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">অধ্যায় {q.lesson || 1}</span>
                  </div>
                  {(q.section === 'listening' || q.audioText) && (
                    <button
                      type="button"
                      onClick={() => speakTTS(q.audioText || q.question)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#0b1f3f] text-white cursor-pointer flex items-center gap-1.5"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> লিসেনিং অডিও শুনুন
                    </button>
                  )}
                </div>

                {q.imageUrl && (
                  <img src={q.imageUrl} alt="JFT Chart" className="max-h-72 rounded-2xl border object-contain bg-slate-50" />
                )}

                <div className="text-lg font-extrabold text-slate-900">{q.question}</div>

                <div className="space-y-2">
                  {opts.map((opt, oi) => {
                    const picked = answers[qKey] === oi;
                    const isCorrect = Number(q.correctIndex ?? 0) === oi;
                    let cls = 'border-slate-200 bg-white hover:border-blue-400';
                    if (picked) cls = 'border-blue-600 bg-blue-50';
                    if (submitted) {
                      if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                      else if (picked) cls = 'border-rose-500 bg-rose-50 text-rose-900';
                    }
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => !submitted && setAnswers((prev) => ({ ...prev, [qKey]: oi }))}
                        className={`w-full text-left p-3.5 rounded-2xl border-2 text-sm font-bold flex items-center gap-3 cursor-pointer ${cls}`}
                      >
                        <span className="w-6 h-6 rounded-full border flex items-center justify-center text-xs">{oi + 1}</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {submitted && q.explanation && (
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    <strong>ব্যাখ্যা:</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {!submitted ? (
            <div className="text-center">
              <button
                type="button"
                onClick={handleSubmit}
                className="px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg cursor-pointer"
              >
                পরীক্ষা জমা দিন
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 border-2 border-slate-200 shadow-lg space-y-4 text-center">
              <div className="flex justify-end">
                <button type="button" onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-[#0b1f3f] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5" /> প্রিন্ট / PDF
                </button>
              </div>
              <div className="text-xs font-extrabold text-blue-700 uppercase">ビジョイ日本語ラボ • Certificate of Completion</div>
              <h2 className="text-2xl font-extrabold text-slate-900">{studentName || user?.name || 'শিক্ষার্থী'}</h2>
              <p className="text-sm text-slate-600">{bookLabel} • অধ্যায়: {selectedChapters.join(', ') || 'সব'}</p>
              <div className="text-4xl font-extrabold text-slate-900">{correctCount} / {examQuestions.length} ({pct}%)</div>
              <div className={`inline-block px-5 py-2 rounded-full text-sm font-extrabold ${passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                {passed ? 'PASSED' : 'NEEDS PRACTICE'}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// VOICE INTERVIEW (সিরিয়াল অনুযায়ী সাজানো)
// ==========================================
function VoiceInterviewView({ interviewQuestions = [], notify }) {
  const sorted = useMemo(
    () => [...interviewQuestions].sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999)),
    [interviewQuestions]
  );
  const [idx, setIdx] = useState(0);
  const [autoNext, setAutoNext] = useState(true);
  const [spoken, setSpoken] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [recording, setRecording] = useState(false);
  const mrRef = useRef(null);
  const chunksRef = useRef([]);

  const cur = sorted[idx] || null;

  const startAnswer = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('ব্রাউজারে ভয়েস সাপোর্ট নেই।', 'error');
    const rec = new SR();
    rec.lang = 'ja-JP';
    rec.onresult = (e) => {
      const txt = e.results?.[0]?.[0]?.transcript || '';
      setSpoken(txt);
      if (autoNext && idx + 1 < sorted.length) {
        setTimeout(() => setIdx((i) => i + 1), 1500);
      }
    };
    rec.start();
  };

  const toggleRec = async () => {
    if (recording && mrRef.current) {
      mrRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => chunksRef.current.push(ev.data);
      mr.onstop = () => {
        setAudioUrl(URL.createObjectURL(new Blob(chunksRef.current, { type: 'audio/webm' })));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mrRef.current = mr;
      setRecording(true);
    } catch {
      notify('মাইক্রোফোন অনুমতি দিন', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-6 border flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">ভাইবা প্রশ্ন চার্ট (Voice Interview)</h1>
          <p className="text-xs text-slate-500">সিরিয়াল প্রশ্ন চার্ট, ja-JP ভয়েস প্রশ্ন, মাইক্রোফোন উত্তর ও রেকর্ড প্লেব্যাক</p>
        </div>
        <label className="flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-xl border bg-slate-50 cursor-pointer">
          <input type="checkbox" checked={autoNext} onChange={(e) => setAutoNext(e.target.checked)} />
          <span>অটো-নেক্সট চালু</span>
        </label>
      </div>

      {sorted.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border text-center text-slate-500 text-sm">
          এখনও কোনো ভাইবা প্রশ্ন যোগ করা হয়নি। এডমিন প্যানেল থেকে প্রশ্ন যোগ করুন।
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 bg-white rounded-3xl p-4 border space-y-2">
            <div className="text-sm font-extrabold pb-2 border-b">ভাইবা প্রশ্ন চার্ট ({sorted.length}টি)</div>
            {sorted.map((q, i) => (
              <button
                key={q.id}
                type="button"
                onClick={() => { setIdx(i); setSpoken(''); }}
                className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                  i === idx ? 'bg-[#0b1f3f] text-white border-[#0b1f3f]' : 'bg-slate-50 text-slate-800 border-slate-200'
                }`}
              >
                <div className="flex justify-between text-[11px] font-bold opacity-80">
                  <span>#{q.order || i + 1} • {q.category || 'ভাইবা'}</span>
                  {i === idx && <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">বর্তমান</span>}
                </div>
                <div className="font-extrabold text-sm mt-1">{q.question}</div>
                <div className="text-xs opacity-85 mt-0.5">{q.bengali}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-white rounded-3xl p-6 border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-extrabold">
                প্রশ্ন #{cur.order || idx + 1} / {sorted.length} • {cur.category || 'ভাইবা'}
              </span>
              <div className="flex gap-2 flex-wrap">
                <button type="button" onClick={() => speakTTS(cur.question)} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">
                  🔊 প্রশ্ন শুনুন (ja-JP)
                </button>
                <button type="button" onClick={startAnswer} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer">
                  🎤 উত্তর দিন / কথা বলুন
                </button>
                <button type="button" onClick={() => setIdx((i) => (i + 1) % sorted.length)} className="px-4 py-2 rounded-xl bg-[#0b1f3f] text-white text-xs font-bold cursor-pointer">
                  পরের প্রশ্ন →
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
                <div className="text-xs font-extrabold text-blue-700">প্রশ্ন ও বাংলা অর্থ</div>
                <div className="text-lg font-extrabold text-slate-900">{cur.question}</div>
                <div className="text-xs text-slate-600">{cur.bengali}</div>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <div className="text-xs font-extrabold text-emerald-700">আদর্শ উত্তর</div>
                <div className="text-base font-extrabold text-slate-900">{cur.modelAnswer}</div>
                <div className="text-xs text-slate-600">{cur.modelBengali}</div>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                <div className="text-xs font-extrabold text-amber-700">টিপস</div>
                <div className="text-xs text-slate-700">{cur.tips || 'স্পষ্ট ও ভদ্রভাবে উত্তর দিন।'}</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border flex flex-wrap items-center justify-between gap-3 text-xs">
              <div><strong>আপনার ভয়েস উত্তর:</strong> {spoken || 'এখনও কিছু বলা হয়নি'}</div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={toggleRec} className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white font-bold cursor-pointer">
                  {recording ? 'রেকর্ড বন্ধ করুন' : 'রেকর্ড করুন'}
                </button>
                {audioUrl && <audio src={audioUrl} controls className="h-8" />}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// HIRAGANA & KATAKANA QUIZ
// ==========================================
function KanaQuizView() {
  const [script, setScript] = useState('hiragana');
  const [dir, setDir] = useState('ch2rm');
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);

  const data = script === 'hiragana' ? HIRAGANA_DATA : KATAKANA_DATA;
  const questions = useMemo(() => shuffleArray(data).slice(0, 20), [data, script]);
  const cur = questions[qIdx] || questions[0];

  const options = useMemo(() => {
    if (!cur) return [];
    const dist = shuffleArray(data.filter((x) => x.ch !== cur.ch)).slice(0, 3);
    return shuffleArray([cur, ...dist]);
  }, [cur, data]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1 text-xs font-bold">
            <button type="button" onClick={() => { setScript('hiragana'); setQIdx(0); setPicked(null); setScore(0); }} className={`px-3.5 py-1.5 rounded-lg cursor-pointer ${script === 'hiragana' ? 'bg-blue-600 text-white' : 'text-slate-700'}`}>হিরাগানা (あ)</button>
            <button type="button" onClick={() => { setScript('katakana'); setQIdx(0); setPicked(null); setScore(0); }} className={`px-3.5 py-1.5 rounded-lg cursor-pointer ${script === 'katakana' ? 'bg-blue-600 text-white' : 'text-slate-700'}`}>কাতাকানা (ア)</button>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1 text-xs font-bold">
            <button type="button" onClick={() => { setDir('ch2rm'); setPicked(null); }} className={`px-3.5 py-1.5 rounded-lg cursor-pointer ${dir === 'ch2rm' ? 'bg-emerald-600 text-white' : 'text-slate-700'}`}>বর্ণ → রোমাজি</button>
            <button type="button" onClick={() => { setDir('rm2ch'); setPicked(null); }} className={`px-3.5 py-1.5 rounded-lg cursor-pointer ${dir === 'rm2ch' ? 'bg-emerald-600 text-white' : 'text-slate-700'}`}>রোমাজি → বর্ণ</button>
          </div>
        </div>
        <div className="text-xs font-bold text-slate-600">মোট ২০টি র‍্যান্ডম বর্ণের পরীক্ষা • স্কোর: {score}</div>
      </div>

      {cur && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl p-8 border shadow-sm text-center space-y-5">
          <div className="text-xs font-bold text-slate-400">প্রশ্ন {qIdx + 1} / 20</div>
          <div className="text-6xl font-extrabold text-slate-900">{dir === 'ch2rm' ? cur.ch : cur.rm}</div>
          <button type="button" onClick={() => speakTTS(cur.ch)} className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold cursor-pointer">
            🔊 উচ্চারণ শুনুন
          </button>
          <div className="grid grid-cols-2 gap-3">
            {options.map((opt) => {
              const isSelected = picked === opt.ch;
              const isRight = opt.ch === cur.ch;
              let cls = 'bg-slate-50 border-slate-200';
              if (picked) {
                if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                else if (isSelected) cls = 'bg-rose-50 border-rose-500 text-rose-900';
              }
              return (
                <button
                  key={opt.ch}
                  type="button"
                  onClick={() => {
                    if (picked) return;
                    setPicked(opt.ch);
                    if (opt.ch === cur.ch) setScore((s) => s + 1);
                  }}
                  className={`p-3.5 rounded-2xl border-2 font-extrabold text-lg cursor-pointer ${cls}`}
                >
                  {dir === 'ch2rm' ? opt.rm : opt.ch}
                </button>
              );
            })}
          </div>
          {picked && (
            <button
              type="button"
              onClick={() => { setPicked(null); setQIdx((i) => (i + 1 < 20 ? i + 1 : 0)); }}
              className="px-6 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer"
            >
              পরের বর্ণ →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// ADMIN PANEL (হিরাগানা/কাতাকানা বাল্ক বাদ + JFT ইডিট/ডিলিট + ভাইবা সিরিয়াল/ইডিট + পাসওয়ার্ড লক + বিস্তারিত মোডাল)
// ==========================================
function AdminPanel({ usersList = [], cards = [], conversations = [], jftQuestions = [], interviewQuestions = [], notify }) {
  const [subTab, setSubTab] = useState('cardsList');

  const [filterLevel, setFilterLevel] = useState('all');
  const [filterLesson, setFilterLesson] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const [bulkLevel, setBulkLevel] = useState('starter');
  const [bulkLesson, setBulkLesson] = useState(1);
  const [bulkType, setBulkType] = useState('vocab');
  const [bulkText, setBulkText] = useState('');

  const [convLevel, setConvLevel] = useState('starter');
  const [convLesson, setConvLesson] = useState(1);
  const [convText, setConvText] = useState('');

  const [jftPasswordSetting, setJftPasswordSetting] = useState('');
  const [jftBook, setJftBook] = useState('starter');
  const [jftLesson, setJftLesson] = useState(1);
  const [jftSection, setJftSection] = useState('conv_grammar');
  const [jftChartImage, setJftChartImage] = useState('');
  const [jftChartBulkText, setJftChartBulkText] = useState('');

  const [editingJftId, setEditingJftId] = useState(null);
  const [editJftForm, setEditJftForm] = useState({
    book: 'starter',
    lesson: 1,
    section: 'vocab_script',
    question: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctIndex: 0,
    explanation: ''
  });

  const [viOrder, setViOrder] = useState(1);
  const [viCategory, setViCategory] = useState('পরিচয়');
  const [viQuestion, setViQuestion] = useState('');
  const [viBengali, setViBengali] = useState('');
  const [viModel, setViModel] = useState('');
  const [viModelBengali, setViModelBengali] = useState('');
  const [viTips, setViTips] = useState('');

  const [editingViId, setEditingViId] = useState(null);
  const [editViForm, setEditViForm] = useState({
    order: 1,
    category: '',
    question: '',
    bengali: '',
    modelAnswer: '',
    modelBengali: '',
    tips: ''
  });

  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'),
      (snap) => {
        if (snap.exists()) setJftPasswordSetting(String(snap.data()?.password || ''));
      }
    );
    return () => unsub();
  }, []);

  const saveJftPassword = async () => {
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'),
      { password: jftPasswordSetting.trim() },
      { merge: true }
    );
    notify('JFT- Mock Test পাসওয়ার্ড আপডেট হয়েছে!');
  };

  const filteredCards = useMemo(() => {
    return cards.filter((c) => {
      if (filterLevel !== 'all' && (c.level || 'starter') !== filterLevel) return false;
      if (filterLesson !== 'all' && Number(c.lesson) !== Number(filterLesson)) return false;
      if (filterType !== 'all' && (c.type || 'vocab') !== filterType) return false;
      return true;
    });
  }, [cards, filterLevel, filterLesson, filterType]);

  const sortedInterviews = useMemo(
    () => [...interviewQuestions].sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999)),
    [interviewQuestions]
  );

  const handleBulkCards = async () => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('কমপক্ষে ১টি লাইন দিন', 'error');
    for (const line of lines) {
      const parts = line.split(/[|,]/).map((p) => p.trim());
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards'), {
        level: bulkLevel,
        lesson: Number(bulkLesson),
        type: bulkType,
        japanese: parts[0] || '',
        kanji: parts[1] || '',
        bengali: parts[2] || parts[1] || '',
        exampleSentence: parts[3] || '',
        createdAt: new Date().toISOString()
      });
    }
    setBulkText('');
    notify(`${lines.length}টি কার্ড যোগ হয়েছে!`);
  };

  const handleBulkConv = async () => {
    const lines = convText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('কমপক্ষে ১টি লাইন দিন', 'error');
    for (const line of lines) {
      const parts = line.split(/[|,]/).map((p) => p.trim());
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
        level: convLevel,
        lesson: Number(convLesson),
        topic: parts[0] || 'কনভারসেশন',
        japanese: parts[1] || parts[0] || '',
        bengali: parts[2] || parts[1] || '',
        createdAt: new Date().toISOString()
      });
    }
    setConvText('');
    notify(`${lines.length}টি কনভারসেশন যোগ হয়েছে!`);
  };

  const handleJftBulkImport = async () => {
    const lines = jftChartBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('প্রশ্নের লাইন লিখুন', 'error');
    for (const line of lines) {
      const parts = line.split('|').map((p) => p.trim());
      const opts = (parts[1] || '').split(',').map((o) => o.trim()).filter(Boolean);
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
        book: jftBook,
        lesson: Number(jftLesson),
        section: jftSection,
        question: parts[0] || '',
        options: opts.length ? opts : ['অপশন ১', 'অপশন ২', 'অপশন ৩'],
        correctIndex: Math.max(0, (Number(parts[2]) || 1) - 1),
        explanation: parts[3] || '',
        imageUrl: jftChartImage || '',
        createdAt: new Date().toISOString()
      });
    }
    setJftChartBulkText('');
    setJftChartImage('');
    notify(`${lines.length}টি JFT প্রশ্ন যোগ হয়েছে!`);
  };

  const startEditJft = (q) => {
    const opts = Array.isArray(q.options) ? q.options : [q.opt1 || '', q.opt2 || '', q.opt3 || ''];
    setEditingJftId(q.id);
    setEditJftForm({
      book: q.book || 'starter',
      lesson: Number(q.lesson) || 1,
      section: q.section || 'vocab_script',
      question: q.question || '',
      opt1: opts[0] || '',
      opt2: opts[1] || '',
      opt3: opts[2] || '',
      correctIndex: Number(q.correctIndex) || 0,
      explanation: q.explanation || ''
    });
  };

  const saveEditJft = async (id) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions', id), {
      book: editJftForm.book,
      lesson: Number(editJftForm.lesson),
      section: editJftForm.section,
      question: editJftForm.question,
      options: [editJftForm.opt1, editJftForm.opt2, editJftForm.opt3].filter(Boolean),
      correctIndex: Number(editJftForm.correctIndex),
      explanation: editJftForm.explanation
    });
    setEditingJftId(null);
    notify('JFT প্রশ্ন আপডেট হয়েছে!');
  };

  const handleAddInterview = async () => {
    if (!viQuestion.trim()) return notify('প্রশ্ন লিখুন', 'error');
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions'), {
      order: Number(viOrder) || sortedInterviews.length + 1,
      category: viCategory,
      question: viQuestion.trim(),
      bengali: viBengali.trim(),
      modelAnswer: viModel.trim(),
      modelBengali: viModelBengali.trim(),
      tips: viTips.trim(),
      createdAt: new Date().toISOString()
    });
    setViQuestion('');
    setViBengali('');
    setViModel('');
    setViModelBengali('');
    setViTips('');
    setViOrder((o) => Number(o) + 1);
    notify('ভাইবা প্রশ্ন যুক্ত হয়েছে!');
  };

  const startEditVi = (q) => {
    setEditingViId(q.id);
    setEditViForm({
      order: Number(q.order) || 1,
      category: q.category || '',
      question: q.question || '',
      bengali: q.bengali || '',
      modelAnswer: q.modelAnswer || '',
      modelBengali: q.modelBengali || '',
      tips: q.tips || ''
    });
  };

  const saveEditVi = async (id) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions', id), {
      ...editViForm,
      order: Number(editViForm.order) || 1
    });
    setEditingViId(null);
    notify('ভাইবা প্রশ্ন আপডেট হয়েছে!');
  };

  return (
    <div className="space-y-5">
      <div className="bg-[#0b1f3f] text-white rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold">এডমিন কন্ট্রোল প্যানেল</h1>
          <p className="text-xs text-blue-200">অধ্যায়ভিত্তিক কার্ড ফিল্টার, বাল্ক ইমপোর্ট, JFT প্রশ্ন/ছবি, ভাইবা চার্ট ও শিক্ষার্থী অনুমোদন</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={jftPasswordSetting}
            onChange={(e) => setJftPasswordSetting(e.target.value)}
            placeholder="JFT পাসওয়ার্ড (খালি রাখলে লক নেই)"
            className="px-3.5 py-2 rounded-xl bg-white text-slate-900 text-xs font-bold w-56"
          />
          <button type="button" onClick={saveJftPassword} className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer">
            পাসওয়ার্ড সেভ
          </button>
        </div>
      </div>

      {/* হিরাগানা/কাতাকানা বাল্ক ইমপোর্ট সম্পূর্ণ বাদ */}
      <div className="flex flex-wrap gap-2 bg-white p-3 rounded-2xl border">
        <button type="button" onClick={() => setSubTab('cardsList')} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${subTab === 'cardsList' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>সব কার্ডের তালিকা ({cards.length})</button>
        <button type="button" onClick={() => setSubTab('cardsBulk')} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${subTab === 'cardsBulk' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>ভোকাবুলারি/কাঞ্জি বাল্ক ইমপোর্ট</button>
        <button type="button" onClick={() => setSubTab('convBulk')} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${subTab === 'convBulk' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>কনভারসেশন বাল্ক ইমপোর্ট</button>
        <button type="button" onClick={() => setSubTab('jftBulk')} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${subTab === 'jftBulk' ? 'bg-emerald-700 text-white' : 'bg-slate-100'}`}>JFT- বাল্ক ও ছবি ({jftQuestions.length})</button>
        <button type="button" onClick={() => setSubTab('interview')} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${subTab === 'interview' ? 'bg-[#0b1f3f] text-white' : 'bg-slate-100'}`}>ভাইবা প্রশ্ন চার্ট ({interviewQuestions.length})</button>
        <button type="button" onClick={() => setSubTab('users')} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${subTab === 'users' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>শিক্ষার্থীদের অনুমোদন ({usersList.length})</button>
      </div>

      {subTab === 'cardsList' && (
        <div className="bg-white rounded-3xl p-6 border space-y-4">
          <div className="flex flex-wrap gap-2">
            <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
              <option value="all">সব লেভেল</option>
              {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <select value={filterLesson} onChange={(e) => setFilterLesson(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
              <option value="all">সব অধ্যায় / লেসন</option>
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
              <option value="all">সব ধরন</option>
              <option value="vocab">ভোকাবুলারি</option>
              <option value="kanji">কাঞ্জি</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="py-2">লেভেল/লেসন</th>
                  <th className="py-2">হিরাগানা</th>
                  <th className="py-2">কাঞ্জি</th>
                  <th className="py-2">বাংলা অর্থ</th>
                  <th className="py-2 text-right">ডিলিট</th>
                </tr>
              </thead>
              <tbody>
                {filteredCards.slice(0, 100).map((c) => (
                  <tr key={c.id} className="border-b">
                    <td className="py-2.5">{c.level || 'starter'} • L{c.lesson}</td>
                    <td className="py-2.5 font-bold">{c.japanese}</td>
                    <td className="py-2.5 text-indigo-700">{c.kanji || '-'}</td>
                    <td className="py-2.5">{c.bengali}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={async () => { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_cards', c.id)); notify('ডিলিট হয়েছে'); }}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'cardsBulk' && (
        <div className="bg-white rounded-3xl p-6 border space-y-4">
          <div className="flex flex-wrap gap-2">
            <select value={bulkLevel} onChange={(e) => setBulkLevel(e.target.value)} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
              {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <select value={bulkLesson} onChange={(e) => setBulkLesson(Number(e.target.value))} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
            <select value={bulkType} onChange={(e) => setBulkType(e.target.value)} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
              <option value="vocab">ভোকাবুলারি</option>
              <option value="kanji">কাঞ্জি</option>
            </select>
          </div>
          <textarea
            rows={7}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder="হিরাগানা | কাঞ্জি | বাংলা অর্থ | উদাহরণ বাক্য"
            className="w-full p-4 rounded-2xl border text-sm font-mono"
          />
          <button type="button" onClick={handleBulkCards} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer">
            কার্ড ইমপোর্ট করুন
          </button>
        </div>
      )}

      {subTab === 'convBulk' && (
        <div className="bg-white rounded-3xl p-6 border space-y-4">
          <div className="flex gap-2">
            <select value={convLevel} onChange={(e) => setConvLevel(e.target.value)} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
              {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <select value={convLesson} onChange={(e) => setConvLesson(Number(e.target.value))} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
          </div>
          <textarea
            rows={6}
            value={convText}
            onChange={(e) => setConvText(e.target.value)}
            placeholder="বিষয় | জাপানি বাক্য | বাংলা অর্থ"
            className="w-full p-4 rounded-2xl border text-sm font-mono"
          />
          <button type="button" onClick={handleBulkConv} className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer">
            কনভারসেশন ইমপোর্ট করুন
          </button>
        </div>
      )}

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
              <option value="vocab_script">লিপি ও শব্দভাণ্ডার (কান্জি/ভোকাবুলারি)</option>
              <option value="listening">শ্রবণ দক্ষতা (লিসেনিং)</option>
              <option value="reading">পাঠ বোধগম্যতা (রিডিং)</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold cursor-pointer flex items-center gap-2">
              <ImageIcon className="w-4 h-4" /> ছবি / চার্ট আপলোড করুন
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) setJftChartImage(await compressImageFile(file));
                }}
              />
            </label>
            {jftChartImage && <img src={jftChartImage} alt="Preview" className="h-16 rounded-xl border object-cover" />}
          </div>

          <textarea
            rows={5}
            value={jftChartBulkText}
            onChange={(e) => setJftChartBulkText(e.target.value)}
            placeholder="প্রশ্ন | অপশন১, অপশন২, অপশন৩ | সঠিক নম্বর (1-3) | ব্যাখ্যা"
            className="w-full p-4 rounded-2xl border text-sm font-mono"
          />
          <button type="button" onClick={handleJftBulkImport} className="px-6 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold cursor-pointer">
            JFT প্রশ্ন সংরক্ষণ করুন
          </button>

          <div className="space-y-2.5 pt-4 border-t">
            <div className="text-sm font-extrabold">সংরক্ষিত JFT প্রশ্নসমূহ ({jftQuestions.length})</div>
            {jftQuestions.map((q) => (
              <div key={q.id} className="p-4 rounded-2xl bg-slate-50 border space-y-2 text-xs">
                {editingJftId === q.id ? (
                  <div className="space-y-2">
                    <input value={editJftForm.question} onChange={(e) => setEditJftForm({ ...editJftForm, question: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-white font-bold" />
                    <div className="grid sm:grid-cols-3 gap-2">
                      <input value={editJftForm.opt1} onChange={(e) => setEditJftForm({ ...editJftForm, opt1: e.target.value })} placeholder="অপশন ১" className="px-3 py-2 rounded-xl border bg-white" />
                      <input value={editJftForm.opt2} onChange={(e) => setEditJftForm({ ...editJftForm, opt2: e.target.value })} placeholder="অপশন ২" className="px-3 py-2 rounded-xl border bg-white" />
                      <input value={editJftForm.opt3} onChange={(e) => setEditJftForm({ ...editJftForm, opt3: e.target.value })} placeholder="অপশন ৩" className="px-3 py-2 rounded-xl border bg-white" />
                    </div>
                    <div className="flex gap-2">
                      <select value={editJftForm.correctIndex} onChange={(e) => setEditJftForm({ ...editJftForm, correctIndex: Number(e.target.value) })} className="px-3 py-2 rounded-xl border bg-white font-bold">
                        <option value={0}>সঠিক: ১</option>
                        <option value={1}>সঠিক: ২</option>
                        <option value={2}>সঠিক: ৩</option>
                      </select>
                      <input value={editJftForm.explanation} onChange={(e) => setEditJftForm({ ...editJftForm, explanation: e.target.value })} placeholder="ব্যাখ্যা" className="flex-1 px-3 py-2 rounded-xl border bg-white" />
                      <button type="button" onClick={() => saveEditJft(q.id)} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer">সেভ</button>
                      <button type="button" onClick={() => setEditingJftId(null)} className="px-3 py-2 rounded-xl bg-slate-200 font-bold cursor-pointer">বাতিল</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-extrabold text-blue-700">{q.book || 'starter'} • L{q.lesson || 1}</span> — <span className="font-bold">{q.question}</span>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => startEditJft(q)} className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 font-bold cursor-pointer flex items-center gap-1">
                        <Edit3 className="w-3.5 h-3.5" /> ইডিট
                      </button>
                      <button
                        type="button"
                        onClick={async () => { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions', q.id)); notify('ডিলিট হয়েছে'); }}
                        className="px-3 py-1 rounded-lg bg-rose-100 text-rose-700 font-bold cursor-pointer"
                      >
                        ডিলিট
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
        <div className="bg-white rounded-3xl p-6 border space-y-5">
          <div className="grid sm:grid-cols-4 gap-2">
            <input type="number" value={viOrder} onChange={(e) => setViOrder(e.target.value)} placeholder="সিরিয়াল" className="px-3 py-2.5 rounded-xl border text-sm font-bold" />
            <input value={viCategory} onChange={(e) => setViCategory(e.target.value)} placeholder="ক্যাটাগরি" className="px-3 py-2.5 rounded-xl border text-sm" />
            <input value={viQuestion} onChange={(e) => setViQuestion(e.target.value)} placeholder="জাপানি প্রশ্ন" className="sm:col-span-2 px-3 py-2.5 rounded-xl border text-sm" />
            <input value={viBengali} onChange={(e) => setViBengali(e.target.value)} placeholder="বাংলা অর্থ" className="px-3 py-2.5 rounded-xl border text-sm" />
            <input value={viModel} onChange={(e) => setViModel(e.target.value)} placeholder="আদর্শ উত্তর" className="px-3 py-2.5 rounded-xl border text-sm" />
            <input value={viModelBengali} onChange={(e) => setViModelBengali(e.target.value)} placeholder="আদর্শ উত্তরের বাংলা" className="px-3 py-2.5 rounded-xl border text-sm" />
            <input value={viTips} onChange={(e) => setViTips(e.target.value)} placeholder="টিপস" className="px-3 py-2.5 rounded-xl border text-sm" />
          </div>
          <button type="button" onClick={handleAddInterview} className="px-5 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">
            ভাইবা প্রশ্ন যোগ করুন
          </button>

          <div className="space-y-2.5">
            {sortedInterviews.map((q) => (
              <div key={q.id} className="p-4 rounded-2xl bg-slate-50 border text-xs space-y-2">
                {editingViId === q.id ? (
                  <div className="space-y-2">
                    <div className="grid sm:grid-cols-4 gap-2">
                      <input type="number" value={editViForm.order} onChange={(e) => setEditViForm({ ...editViForm, order: e.target.value })} className="px-3 py-2 rounded-xl border bg-white font-bold" />
                      <input value={editViForm.category} onChange={(e) => setEditViForm({ ...editViForm, category: e.target.value })} className="px-3 py-2 rounded-xl border bg-white" />
                      <input value={editViForm.question} onChange={(e) => setEditViForm({ ...editViForm, question: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-xl border bg-white font-bold" />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => saveEditVi(q.id)} className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer">সেভ</button>
                      <button type="button" onClick={() => setEditingViId(null)} className="px-3 py-1.5 rounded-xl bg-slate-200 font-bold cursor-pointer">বাতিল</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-extrabold text-blue-700">#{q.order} • {q.category}</span> — <span className="font-bold">{q.question}</span> ({q.bengali})
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => startEditVi(q)} className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 font-bold cursor-pointer flex items-center gap-1">
                        <Edit3 className="w-3.5 h-3.5" /> ইডিট
                      </button>
                      <button
                        type="button"
                        onClick={async () => { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions', q.id)); notify('ডিলিট হয়েছে'); }}
                        className="px-3 py-1 rounded-lg bg-rose-100 text-rose-700 font-bold cursor-pointer"
                      >
                        ডিলিট
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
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
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-extrabold">
                    {(u.name || 'U')[0]}
                  </div>
                )}
                <div>
                  <div className="font-extrabold">{u.name} ({u.email})</div>
                  <div className="text-slate-500">আজ: {u.todayPractice || 0} • চেষ্টা: {u.totalAttempts || 0} • গড়: {u.avgScore || 0}%</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setSelectedStudent(u)} className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 font-bold cursor-pointer flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> বিস্তারিত
                </button>
                <button
                  type="button"
                  onClick={async () => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', u.id), { status: 'approved' }); notify('অনুমোদিত'); }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> অনুমোদন
                </button>
                <button
                  type="button"
                  onClick={async () => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', u.id), { status: 'blocked' }); notify('ব্লক করা হয়েছে'); }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer flex items-center gap-1"
                >
                  <Ban className="w-3.5 h-3.5" /> ব্লক
                </button>
              </div>
            </div>
          ))}

          {selectedStudent && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border">
                <div className="flex justify-between items-center border-b pb-3">
                  <div className="font-extrabold text-base">{selectedStudent.name} — দৈনন্দিন পড়া ও পরীক্ষার ইতিহাস</div>
                  <button type="button" onClick={() => setSelectedStudent(null)} className="text-rose-600 font-bold text-xs cursor-pointer flex items-center gap-1">
                    <X className="w-4 h-4" /> বন্ধ
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-3 rounded-2xl bg-orange-50 border"><div className="text-slate-500">আজকের অনুশীলন</div><div className="text-lg font-extrabold text-orange-600">{selectedStudent.todayPractice || 0}</div></div>
                  <div className="p-3 rounded-2xl bg-blue-50 border"><div className="text-slate-500">মোট চেষ্টা</div><div className="text-lg font-extrabold text-blue-700">{selectedStudent.totalAttempts || 0}</div></div>
                  <div className="p-3 rounded-2xl bg-emerald-50 border"><div className="text-slate-500">গড় স্কোর</div><div className="text-lg font-extrabold text-emerald-700">{selectedStudent.avgScore || 0}%</div></div>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
                  {(selectedStudent.recentPractice || []).length === 0 ? (
                    <div className="text-slate-500 text-center py-4">এখনও কোনো পরীক্ষার রেকর্ড নেই।</div>
                  ) : (
                    (selectedStudent.recentPractice || []).map((rp, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-slate-50 border flex justify-between">
                        <span className="font-bold">{rp.title}</span>
                        <span className="text-emerald-700 font-extrabold">{rp.score} • {rp.date}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// SETTINGS MODAL (সবার প্রোফাইল ছবি আপলোড)
// ==========================================
function SettingsModal({ user, onClose, updateUserDoc, onLogout, notify }) {
  const [name, setName] = useState(user?.name || '');
  const [photoUrl, setPhotoUrl] = useState(user?.photoUrl || '');

  const handleSave = async (e) => {
    e.preventDefault();
    await updateUserDoc({ name: name.trim() || user?.name || 'শিক্ষার্থী', photoUrl });
    notify('প্রোফাইল আপডেট হয়েছে!');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="font-extrabold text-base text-slate-900">প্রোফাইল সেটিংস</h3>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-800 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center gap-4">
            {photoUrl ? (
              <img src={photoUrl} alt="Avatar" className="w-16 h-16 rounded-full object-cover border-2 border-blue-200" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center text-2xl font-extrabold">
                {(name || 'U')[0]}
              </div>
            )}
            <label className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold cursor-pointer flex items-center gap-1.5">
              <Upload className="w-4 h-4" /> প্রোফাইল ছবি আপলোড
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setPhotoUrl(await compressImageFile(f, 360, 0.72));
                }}
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">নাম</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border text-sm font-semibold" />
          </div>

          <div className="flex gap-2 pt-2">
            <button type="submit" className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer">সংরক্ষণ করুন</button>
            <button type="button" onClick={onLogout} className="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-600 font-bold text-sm cursor-pointer">লগআউট</button>
          </div>
        </form>
      </div>
    </div>
  );
}

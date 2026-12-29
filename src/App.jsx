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
  Ban,
  Clock,
  X,
  Printer,
  Eye,
  KeyRound,
  Image as ImageIcon,
  AlertTriangle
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
const SESSION_STORAGE_KEY = 'bnl_session_email';

const BOOK_PARTS = [
  { id: 'starter', name: 'Starter (A1)', bn: 'বই/অংশ ১: Starter (A1)', desc: '১৮টি লেসন • ভোকাবুলারি ও কাঞ্জি', badge: '1', color: 'bg-blue-600' },
  { id: 'elem1', name: 'Elementary 1 (A2 পার্ট ১)', bn: 'বই/অংশ ২: Elementary 1 (A2 পার্ট ১)', desc: '১৮টি লেসন • ভোকাবুলারি ও কাঞ্জি', badge: '2', color: 'bg-indigo-600' },
  { id: 'elem2', name: 'Elementary 2 (A2)', bn: 'বই/অংশ ৩: Elementary 2 (A2)', desc: '১৮টি লেসন • ভোকাবুলারি ও কাঞ্জি', badge: '3', color: 'bg-violet-600' },
  { id: 'preint', name: 'Pre-Intermediate (A2/B1)', bn: 'বই/অংশ ৪: Pre-Intermediate (A2/B1)', desc: '১৮টি লেসন • ভোকাবুলারি ও কাঞ্জি', badge: '4', color: 'bg-sky-600' }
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

// ==========================================
// HELPER FUNCTIONS
// ==========================================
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

  const [sessionEmail, setSessionEmail] = useState(() => {
    try {
      return localStorage.getItem(SESSION_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    try {
      return Boolean(localStorage.getItem(SESSION_STORAGE_KEY));
    } catch {
      return false;
    }
  });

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
    const u1 = onSnapshot(collection(db, ...base, 'bnl_users'), (s) =>
      setUsersList(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const u2 = onSnapshot(collection(db, ...base, 'bnl_cards'), (s) =>
      setCards(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const u3 = onSnapshot(collection(db, ...base, 'bnl_conversations'), (s) =>
      setConversations(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const u4 = onSnapshot(collection(db, ...base, 'bnl_jft_questions'), (s) =>
      setJftQuestions(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const u5 = onSnapshot(collection(db, ...base, 'bnl_interview_questions'), (s) =>
      setInterviewQuestions(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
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

  const currentUserId = currentUserRecord?.id || '';
  const currentUserRef = useRef(currentUserRecord);
  useEffect(() => {
    currentUserRef.current = currentUserRecord;
  }, [currentUserRecord]);

  const isAdmin =
    currentUserRecord?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
    sessionEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const updateUserDoc = useRef(async (updates) => {
    const docId = currentUserRef.current?.id;
    if (!docId) return;
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', docId), updates);
    } catch (e) {
      console.error('Update user failed:', e);
    }
  }).current;

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const emailClean = formEmail.trim().toLowerCase();
    const passClean = formPassword.trim();
    if (!emailClean || !passClean) {
      return setAuthError('ইমেইল এবং পাসওয়ার্ড লিখুন।');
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
          avgScore: 0,
          completedLessons: [],
          learnedCardIds: [],
          wrongCardIds: [],
          recentPractice: [],
          createdAt: new Date().toISOString()
        });
        setSessionEmail(emailClean);
        setIsLoggedIn(true);
        try {
          localStorage.setItem(SESSION_STORAGE_KEY, emailClean);
        } catch {}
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
              learnedCardIds: [],
              recentPractice: [],
              createdAt: new Date().toISOString()
            });
            setSessionEmail(emailClean);
            setIsLoggedIn(true);
            try {
              localStorage.setItem(SESSION_STORAGE_KEY, emailClean);
            } catch {}
            return;
          }
          return setAuthError('এই ইমেইলে কোনো একাউন্ট পাওয়া যায়নি।');
        }
        if (existing.password !== passClean) return setAuthError('পাসওয়ার্ড ভুল হয়েছে।');
        setSessionEmail(emailClean);
        setIsLoggedIn(true);
        try {
          localStorage.setItem(SESSION_STORAGE_KEY, emailClean);
        } catch {}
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
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {}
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
          <ViewErrorBoundary fallbackTitle="JFT- Mock Test লোড হতে সমস্যা হয়েছে">
            <JftMockTestView
              jftQuestions={jftQuestions}
              user={currentUserRecord}
              updateUserDoc={updateUserDoc}
              notify={notify}
            />
          </ViewErrorBoundary>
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

function LearnView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [cardType, setCardType] = useState('vocab'); // 'vocab' | 'kanji' | 'weak'
  const [direction, setDirection] = useState('ja2bn'); // 'ja2bn' | 'bn2ja'
  const [flipped, setFlipped] = useState(false);
  const [idx, setIdx] = useState(0);

  const weakIds = useMemo(() => new Set(user?.wrongCardIds || []), [user?.wrongCardIds]);
  const learnedIds = useMemo(() => new Set(user?.learnedCardIds || []), [user?.learnedCardIds]);

  const deck = useMemo(() => {
    if (cardType === 'weak') {
      const weakList = cards.filter((c) => weakIds.has(c.id));
      return weakList.length ? weakList : cards.slice(0, 10);
    }
    const exact = cards.filter(
      (c) => (c.level || 'starter') === level && Number(c.lesson || 1) === Number(lesson) && (c.type || 'vocab') === cardType
    );
    if (exact.length) return exact;
    const byLesson = cards.filter((c) => (c.level || 'starter') === level && Number(c.lesson || 1) === Number(lesson));
    if (byLesson.length) return byLesson;
    return cards.length ? cards.slice(0, 25) : FALLBACK_QUIZ_QUESTIONS;
  }, [cards, level, lesson, cardType, weakIds]);

  useEffect(() => {
    setIdx(0);
    setFlipped(false);
  }, [level, lesson, cardType]);

  const cur = deck[idx] || deck[0];

  const markStatus = async (status) => {
    if (!cur?.id) return;
    const nextWeak = new Set(weakIds);
    const nextLearned = new Set(learnedIds);
    if (status === 'weak') {
      nextWeak.add(cur.id);
      nextLearned.delete(cur.id);
      notify('পারিনি তালিকায় যুক্ত হয়েছে');
    } else {
      nextLearned.add(cur.id);
      nextWeak.delete(cur.id);
      notify('শিখেছি হিসেবে মার্ক করা হয়েছে');
    }
    await updateUserDoc({
      wrongCardIds: Array.from(nextWeak),
      learnedCardIds: Array.from(nextLearned),
      todayPractice: (Number(user?.todayPractice) || 0) + 1,
      totalAttempts: (Number(user?.totalAttempts) || 0) + 1
    });
    setFlipped(false);
    setIdx((i) => (i + 1 < deck.length ? i + 1 : 0));
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-blue-300 text-xs font-bold bg-white"
          >
            {BOOK_PARTS.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <select
            value={lesson}
            onChange={(e) => setLesson(Number(e.target.value))}
            className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white"
          >
            {LESSONS.map((n) => (
              <option key={n} value={n}>লেসন {n}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCardType('vocab')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              cardType === 'vocab' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            ভোকাবুলারি
          </button>
          <button
            type="button"
            onClick={() => setCardType('kanji')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              cardType === 'kanji' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            কাঞ্জি
          </button>
          <button
            type="button"
            onClick={() => setCardType('weak')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              cardType === 'weak' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'
            }`}
          >
            পারিনি ({weakIds.size})
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
          <span>কার্ড {deck.length ? `${idx + 1} / ${deck.length}` : '0 / 0'}</span>
          <button
            type="button"
            onClick={() => {
              setDirection((d) => (d === 'ja2bn' ? 'bn2ja' : 'ja2bn'));
              setFlipped(false);
            }}
            className="px-3.5 py-1.5 rounded-full bg-white border border-blue-200 text-blue-700 font-extrabold cursor-pointer"
          >
            {direction === 'ja2bn' ? 'জাপানি → বাংলা' : 'বাংলা → জাপানি'}
          </button>
        </div>

        <div
          onClick={() => setFlipped((f) => !f)}
          className="bg-white rounded-3xl p-10 border-2 border-slate-200 hover:border-blue-400 shadow-sm min-h-[290px] flex flex-col items-center justify-center text-center space-y-4 cursor-pointer transition"
        >
          {!flipped ? (
            <>
              <div className="text-5xl sm:text-6xl font-extrabold text-slate-900">
                {direction === 'ja2bn' ? cur?.japanese || '-' : cur?.bengali || '-'}
              </div>
              {direction === 'ja2bn' && (
                <span className="px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                  কাঞ্জি: {cur?.kanji || '-'}
                </span>
              )}
              <div className="text-xs text-slate-400 font-semibold">
                {direction === 'ja2bn' ? 'বাংলা অর্থ দেখতে কার্ডে ক্লিক করুন' : 'জাপানি শব্দ দেখতে কার্ডে ক্লিক করুন'}
              </div>
            </>
          ) : (
            <>
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-700">
                {direction === 'ja2bn' ? cur?.bengali || '-' : cur?.japanese || '-'}
              </div>
              <div className="text-sm font-bold text-slate-600">
                রিডিং: {cur?.reading || cur?.japanese || '-'} • কাঞ্জি: {cur?.kanji || '-'}
              </div>
              {cur?.exampleSentence && (
                <div className="p-3 rounded-2xl bg-slate-50 border text-xs text-slate-700 max-w-lg">
                  {cur.exampleSentence}
                </div>
              )}
            </>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setFlipped(false);
              setIdx((i) => (i - 1 + deck.length) % deck.length);
            }}
            className="py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs cursor-pointer"
          >
            আগেরটি
          </button>
          <button
            type="button"
            onClick={() => speakTTS(cur?.japanese || '')}
            className="py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs cursor-pointer flex items-center justify-center gap-1"
          >
            <Volume2 className="w-4 h-4" /> শুনুন
          </button>
          <button
            type="button"
            onClick={() => markStatus('weak')}
            className="py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer"
          >
            পারিনি
          </button>
          <button
            type="button"
            onClick={() => markStatus('learned')}
            className="py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs cursor-pointer"
          >
            শিখেছি
          </button>
          <button
            type="button"
            onClick={() => {
              setFlipped(false);
              setIdx((i) => (i + 1 < deck.length ? i + 1 : 0));
            }}
            className="col-span-2 sm:col-span-1 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold text-xs cursor-pointer"
          >
            পরেরটি
          </button>
        </div>
      </div>
    </div>
  );
}

function ConversationView({ conversations, user, updateUserDoc, notify }) {
  const [convLevel, setConvLevel] = useState('all'); // 'all' | book id
  const [convLesson, setConvLesson] = useState('all'); // 'all' | 1..18
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState('learn'); // 'learn' | 'oral_exam'
  const [listening, setListening] = useState(false);
  const [spoken, setSpoken] = useState('');
  const [score, setScore] = useState(null);
  const [missed, setMissed] = useState([]);
  const [matchedTokens, setMatchedTokens] = useState([]);
  const [audioUrl, setAudioUrl] = useState('');
  const [recording, setRecording] = useState(false);
  const [examAttempts, setExamAttempts] = useState(0);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const mrRef = useRef(null);
  const chunksRef = useRef([]);

  const list = useMemo(() => {
    const all = conversations || [];
    const filtered = all.filter((c) => {
      const lvlOk = convLevel === 'all' || (c.level || 'starter') === convLevel;
      const lsnOk = convLesson === 'all' || Number(c.lesson || 1) === Number(convLesson);
      return lvlOk && lsnOk;
    });
    return filtered.length ? filtered : all;
  }, [conversations, convLevel, convLesson]);

  useEffect(() => {
    setIdx(0);
    setSpoken('');
    setScore(null);
    setMatchedTokens([]);
    setMissed([]);
    setExamSubmitted(false);
  }, [convLevel, convLesson]);

  const cur = list[idx] || null;

  // আদর্শ জাপানি বাক্য থেকে শব্দ/খণ্ড বের করে বলা ও বাদ পড়া অংশ আলাদা করা
  const analyzeWords = (targetText, spokenText) => {
    const tokens = String(targetText || '')
      .split(/[、。！？\s・]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanSpoken = String(spokenText || '').replace(/[\s。、！？.,!?]/g, '').toLowerCase();
    const matched = [];
    const missing = [];
    for (const tok of tokens) {
      const cleanTok = tok.replace(/[\s。、！？.,!?]/g, '').toLowerCase();
      if (cleanTok && cleanSpoken.includes(cleanTok)) {
        if (!matched.includes(tok)) matched.push(tok);
      } else if (cleanTok && !missing.includes(tok)) {
        missing.push(tok);
      }
    }
    return { matched, missing };
  };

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
      const breakdown = analyzeWords(target, text);
      setScore(sim);
      setMatchedTokens(breakdown.matched);
      setMissed(breakdown.missing.length ? breakdown.missing : getMissedTokens(target, text));
      if (mode === 'oral_exam') {
        setExamAttempts((a) => a + 1);
        setExamSubmitted(true);
      }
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

  const resetCurrent = () => {
    setSpoken('');
    setScore(null);
    setMatchedTokens([]);
    setMissed([]);
    setAudioUrl('');
    setExamSubmitted(false);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl p-3 border flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={convLevel}
            onChange={(e) => setConvLevel(e.target.value)}
            className="px-3.5 py-2 rounded-2xl border border-blue-200 text-xs font-extrabold bg-white"
          >
            <option value="all">সব বই / লেভেল</option>
            {BOOK_PARTS.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <select
            value={convLesson}
            onChange={(e) => setConvLesson(e.target.value)}
            className="px-3.5 py-2 rounded-2xl border text-xs font-extrabold bg-white"
          >
            <option value="all">সব লেসন (১–১৮)</option>
            {LESSONS.map((n) => (
              <option key={n} value={n}>লেসন {n}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              setMode('learn');
              setExamSubmitted(false);
            }}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold cursor-pointer ${
              mode === 'learn' ? 'bg-[#0b1f3f] text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            শিখি • শুনুন এবং বলুন
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('oral_exam');
              setExamSubmitted(false);
            }}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold cursor-pointer ${
              mode === 'oral_exam' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            অনুশীলন করি • মৌখিক পরীক্ষা
          </button>
        </div>
        <span className="text-xs font-bold text-slate-500 px-2">
          মডিউল {Math.floor(idx / 5) + 1} • পাঠ {list.length ? `${idx + 1} / ${list.length}` : '0 / 0'}
        </span>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* বাম কলাম: চ্যাপ্টার ও পাঠসমূহ */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-4 border space-y-2 max-h-[620px] overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b">
            <span className="text-xs font-extrabold text-slate-800">চ্যাপ্টার ও পাঠসমূহ</span>
            <span className="text-[11px] font-bold text-blue-600">{list.length}টি</span>
          </div>
          {list.length === 0 ? (
            <div className="text-xs text-slate-400 py-8 text-center">কোনো কনভারসেশন নেই।</div>
          ) : (
            list.map((item, i) => (
              <button
                key={item.id || i}
                type="button"
                onClick={() => {
                  setIdx(i);
                  resetCurrent();
                }}
                className={`w-full text-left p-3 rounded-2xl border text-xs transition cursor-pointer ${
                  i === idx
                    ? 'bg-blue-50 border-blue-500 text-slate-900 shadow-sm'
                    : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="font-extrabold text-blue-700">
                  {i + 1}। {item.topic || item.chapter || 'কনভারসেশন'}
                </div>
                <div className="truncate text-slate-600 mt-0.5">{item.bengali}</div>
              </button>
            ))
          )}
        </div>

        {/* মাঝের কলাম: শিখি / মৌখিক পরীক্ষা */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border space-y-5">
          {!cur ? (
            <div className="text-center text-slate-500 py-14">এডমিন প্যানেল থেকে কনভারসেশন যোগ করুন।</div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold text-blue-600">
                    {mode === 'learn' ? 'শিখি • শুনুন এবং বলুন' : 'অনুশীলন করি • শুনে উত্তর দিন'}
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">
                    {cur.topic || 'প্রাথমিক পরিচয় দেওয়া'}
                  </h2>
                  <div className="text-xs text-slate-500 mt-0.5">পাঠ {idx + 1} / {list.length}</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-extrabold">
                  মডিউল {Math.floor(idx / 5) + 1}
                </span>
              </div>

              {mode === 'learn' ? (
                <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-emerald-800">আদর্শ উত্তর (কান দিয়ে শুনে শিখুন)</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => playAudio(cur.japanese, cur.audioUrl, 1.0)}
                        className="px-3.5 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold cursor-pointer flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> উত্তর শুনুন
                      </button>
                      <button
                        type="button"
                        onClick={() => playAudio(cur.japanese, cur.audioUrl, 0.8)}
                        className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold cursor-pointer"
                      >
                        ধীরে (০.৮x)
                      </button>
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900">{cur.japanese}</div>
                  <div className="text-sm font-bold text-slate-700">{cur.bengali}</div>
                  <div className="text-[11px] text-slate-500">
                    অডিওটি বারবার শুনে হুবহু আসল জাপানি সুর ও উচ্চারণ নকল করে বলুন।
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
                  <div className="text-xs font-extrabold text-blue-700">মৌখিক পরীক্ষা (অডিও শুনে উত্তর দিন)</div>
                  <div className="text-lg font-extrabold text-slate-900">
                    নিচের বাটনে চাপ দিয়ে প্রশ্নটি শুনুন, তারপর নিজে জাপানিতে উত্তর দিন।
                  </div>
                  <p className="text-xs text-slate-600">
                    পরীক্ষার নিরপেক্ষতা বজায় রাখতে এখন কোনো জাপানি লেখা দেখানো হচ্ছে না। উত্তর দেওয়ার পর মূল্যায়ন কার্ডে মিল ও বাদ পড়া শব্দ দেখতে পারবেন।
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => playAudio(cur.japanese, cur.audioUrl, 1.0)}
                      className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
                    >
                      <Volume2 className="w-4 h-4" /> প্রশ্ন শুনুন
                    </button>
                    <button
                      type="button"
                      onClick={() => playAudio(cur.japanese, cur.audioUrl, 0.8)}
                      className="px-4 py-2.5 rounded-2xl bg-white border border-blue-200 text-blue-700 text-xs font-extrabold cursor-pointer"
                    >
                      ধীরে শুনুন (০.৮x)
                    </button>
                  </div>
                </div>
              )}

              <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 text-center space-y-3">
                {mode === 'oral_exam' && (
                  <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                    দৈনিক পরীক্ষা • আজকের চেষ্টা: {examAttempts} / ৩ বার
                  </span>
                )}
                <div className="text-sm font-extrabold text-slate-800">
                  {mode === 'learn' ? 'এবার জাপানি কথাটি বলুন।' : 'পরীক্ষার জন্য জাপানিতে উত্তর দিন।'}
                </div>
                <button
                  type="button"
                  onClick={listening ? () => setListening(false) : startVoice}
                  className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center text-white shadow-lg cursor-pointer ${
                    listening ? 'bg-slate-800 animate-pulse' : 'bg-rose-500 hover:bg-rose-600'
                  }`}
                >
                  {listening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                </button>
                <div className="text-xs font-bold text-slate-700">
                  {mode === 'learn' ? 'কথা বলতে এখানে চাপ দিন' : 'পরীক্ষা শুরু করতে এখানে চাপ দিন'}
                </div>
                <div className="flex justify-center gap-2 flex-wrap pt-1">
                  <button
                    type="button"
                    onClick={toggleRecord}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    {recording ? 'Stop' : 'Record'}
                  </button>
                  {audioUrl && <audio src={audioUrl} controls className="h-8" />}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={resetCurrent}
                  className="py-3 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> আবার চেষ্টা করি
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIdx((i) => (i + 1 < list.length ? i + 1 : 0));
                    resetCurrent();
                  }}
                  className="py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>{mode === 'learn' ? 'পরের কথা' : 'পরের প্রশ্ন'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* ডান কলাম: আপনার কথার মূল্যায়ন + কোন শব্দ বলেছেন/বলেননি */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-5 border space-y-3">
          <div className="text-xs font-extrabold text-slate-800">
            {mode === 'learn' ? 'আপনার কথার মূল্যায়ন' : 'পরীক্ষা জমার অবস্থা'}
          </div>
          {score === null ? (
            <div className="text-xs text-slate-500 bg-slate-50 rounded-2xl p-4 leading-relaxed">
              {mode === 'learn'
                ? 'মাইক্রোফোনে কথা বললে এখানে স্কোর, কোন শব্দ বলেছেন এবং কোন শব্দ বাদ পড়েছে তা দেখাবে।'
                : '১. প্রথমে জাপানি অডিওটি মনোযোগ দিয়ে শুনুন। ২. লাল মাইক্রোফোনে জাপানিতে উত্তর দিন। ৩. উত্তর শেষে কোন শব্দ বলেছেন ও কোনটা বাদ পড়েছে তা এখানে দেখাবে।'}
            </div>
          ) : (
            <div className="space-y-2.5 text-xs">
              <div className="p-4 rounded-2xl bg-blue-50 text-center">
                <div className="text-3xl font-extrabold text-blue-700">{score}%</div>
                <div className="text-blue-600 font-bold mt-0.5">
                  {examSubmitted ? 'পরীক্ষা মূল্যায়ন সম্পন্ন' : 'উচ্চারণ মিল'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border">
                <strong>আপনি বলেছেন:</strong> {spoken || '-'}
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <div className="font-extrabold text-emerald-800">যে শব্দগুলো বলেছেন:</div>
                <div className="flex flex-wrap gap-1.5">
                  {matchedTokens.length ? (
                    matchedTokens.map((t, i) => (
                      <span key={i} className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold">
                        {t}
                      </span>
                    ))
                  ) : (
                    <span className="text-emerald-700">মিলে যাওয়া শব্দ পাওয়া যায়নি</span>
                  )}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5">
                <div className="font-extrabold text-rose-800">যে শব্দগুলো বলেননি / বাদ পড়েছে:</div>
                <div className="flex flex-wrap gap-1.5">
                  {missed.length ? (
                    missed.map((t, i) => (
                      <span key={i} className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white font-bold">
                        {t}
                      </span>
                    ))
                  ) : (
                    <span className="text-emerald-700 font-bold">সব শব্দই বলেছেন!</span>
                  )}
                </div>
              </div>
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
          <button
            type="button"
            onClick={() => {
              setQIdx(0);
              setSelected(null);
              setScore(0);
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer"
          >
            স্মার্ট কুইজ
          </button>
          <button
            type="button"
            onClick={() => setMode(mode === 'ja2bn' ? 'bn2ja' : 'ja2bn')}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer"
          >
            {mode === 'ja2bn' ? 'জাপানি → বাংলা' : 'বাংলা → জাপানি'}
          </button>
        </div>
        <div className="flex gap-2 flex-wrap">
          <select
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              setQIdx(0);
              setSelected(null);
            }}
            className="px-3 py-2 rounded-xl border text-xs font-bold bg-white"
          >
            {BOOK_PARTS.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          <select
            value={cardType}
            onChange={(e) => {
              setCardType(e.target.value);
              setQIdx(0);
              setSelected(null);
            }}
            className="px-3 py-2 rounded-xl border text-xs font-bold bg-white"
          >
            <option value="vocab">ভোকাবুলারি</option>
            <option value="kanji">কাঞ্জি</option>
          </select>
          <select
            value={lesson}
            onChange={(e) => {
              setLesson(Number(e.target.value));
              setQIdx(0);
              setSelected(null);
            }}
            className="px-3 py-2 rounded-xl border text-xs font-bold bg-white"
          >
            {LESSONS.map((n) => (
              <option key={n} value={n}>লেসন {n}</option>
            ))}
          </select>
        </div>
      </div>

      {cur && (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border shadow-sm space-y-5 text-center">
          <div className="text-xs font-bold text-slate-400">
            প্রশ্ন {qIdx + 1} / {questions.length} • স্কোর: {score}
          </div>
          <div className="text-4xl font-extrabold text-slate-900">{mode === 'ja2bn' ? cur.japanese : cur.bengali}</div>
          <button
            type="button"
            onClick={() => speakTTS(cur.japanese)}
            className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold cursor-pointer"
          >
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
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePick(opt)}
                  className={`p-4 rounded-2xl border-2 font-bold text-sm cursor-pointer ${cls}`}
                >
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

function NavTab({ icon, label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
        active ? 'bg-white text-[#0b1f3f] shadow-sm' : 'text-blue-100 hover:text-white'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function DashboardView({ user, cards, onOpenBook }) {
  const learnedCount = (user?.learnedCardIds || []).length;
  const totalCards = cards.length || 72;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#0b1f3f] via-[#153a73] to-[#1d4ed8] text-white p-6 md:p-8 flex flex-wrap items-center justify-between gap-4 shadow-lg">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-amber-200 text-xs font-extrabold">
            <Flame className="w-3.5 h-3.5" /> Irodori ৭২ লেসন প্রোগ্রাম
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold">
            স্বাগতম, {user?.name || 'শিক্ষার্থী'}!
          </h1>
          <p className="text-xs text-blue-100">
            Starter (A1) থেকে Pre-Intermediate পর্যন্ত ভোকাবুলারি, কাঞ্জি, কনভারসেশন ও JFT- Mock Test।
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenBook('starter', 1)}
          className="px-5 py-3 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-extrabold text-sm shadow cursor-pointer flex items-center gap-2"
        >
          <Play className="w-4 h-4" /> শুরু করুন: লেসন ১
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-orange-600">
            <Flame className="w-4 h-4" /> আজকের অনুশীলন
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1.5">{user?.todayPractice || 0} টি</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-purple-600">
            <Target className="w-4 h-4" /> মোট চেষ্টা
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1.5">{user?.totalAttempts || 0} বার</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
            <Trophy className="w-4 h-4" /> গড় স্কোর
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1.5">{user?.avgScore || 0}%</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600">
            <CheckCircle2 className="w-4 h-4" /> সম্পন্ন মডিউল
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1.5">
            {learnedCount} / {totalCards}
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {BOOK_PARTS.map((book) => (
          <div
            key={book.id}
            onClick={() => onOpenBook(book.id, 1)}
            className="bg-white rounded-3xl p-6 border hover:border-blue-400 shadow-sm space-y-3 cursor-pointer transition"
          >
            <div className={`w-10 h-10 rounded-xl ${book.color} text-white flex items-center justify-center font-extrabold`}>
              {book.badge}
            </div>
            <div className="font-extrabold text-slate-900 text-base">{book.name}</div>
            <div className="text-xs text-slate-500">{book.desc}</div>
            <div className="text-xs font-extrabold text-blue-600 pt-1">লেসন খুলুন →</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// JFT- MOCK TEST (পাসওয়ার্ড লক + ফলাফল সারসংক্ষেপ + ভুল বিশ্লেষণ + সার্টিফিকেট)
// ==========================================
class ViewErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err) {
    console.error('View crash caught:', err);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-white rounded-3xl p-8 border text-center space-y-3 my-6">
          <div className="text-lg font-extrabold text-rose-700">
            {this.props.fallbackTitle || 'এই অংশে সমস্যা হয়েছে'}
          </div>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="px-5 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer"
          >
            আবার লোড করুন
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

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
  const [resultFilter, setResultFilter] = useState('all'); // 'all' | 'correct' | 'wrong'
  const [examSignature, setExamSignature] = useState('');
  const hasInitializedRef = useRef(false);
  const lockedQuestionsRef = useRef([]);
  const certificateRef = useRef(null);

  useEffect(() => {
    if (user?.name) {
      setStudentName((prev) => prev || user.name);
    }
  }, [user?.name]);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'),
      (snap) => {
        if (snap.exists()) {
          const pw = String(snap.data()?.password || '');
          setJftPassword((prev) => (prev === pw ? prev : pw));
          if (!pw) setUnlocked(true);
        } else {
          setUnlocked(true);
        }
      },
      () => setUnlocked(true)
    );
    return () => unsub();
  }, []);

  const chaptersKey = useMemo(() => [...selectedChapters].sort((a, b) => a - b).join(','), [selectedChapters]);

  const filteredPool = useMemo(() => {
    const chapSet = new Set(chaptersKey ? chaptersKey.split(',').map(Number) : []);
    return (Array.isArray(jftQuestions) ? jftQuestions : []).filter((q) => {
      if (!q) return false;
      const bookOk = (q.book || 'starter') === selectedBook;
      const chapOk = chapSet.size === 0 || chapSet.has(Number(q.lesson || 1));
      const secOk = section === 'all' || (q.section || 'vocab_script') === section;
      return bookOk && chapOk && secOk;
    });
  }, [jftQuestions, selectedBook, chaptersKey, section]);

  const filterSignature = `${selectedBook}|${chaptersKey}|${section}`;

  // ফিল্টার বদলালে বা প্রথমবার Firestore থেকে প্রশ্ন এলে নিরাপদে প্রশ্ন লোড ও লক করা হবে
  useEffect(() => {
    if (filterSignature === examSignature && hasInitializedRef.current) {
      if (lockedQuestionsRef.current.length > 0 && examQuestions.length === 0) {
        setExamQuestions(lockedQuestionsRef.current);
      }
      return;
    }

    if (filteredPool.length === 0) {
      if (hasInitializedRef.current) {
        setExamSignature(filterSignature);
        setExamQuestions([]);
        setAnswers({});
        setSubmitted(false);
        setResultFilter('all');
      }
      return;
    }

    hasInitializedRef.current = true;
    lockedQuestionsRef.current = filteredPool;
    setExamSignature(filterSignature);
    setExamQuestions(filteredPool);
    setAnswers({});
    setSubmitted(false);
    setResultFilter('all');
  }, [filterSignature, examSignature, filteredPool, examQuestions.length]);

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

  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    const wrongItems = [];

    examQuestions.forEach((q, i) => {
      const qKey = q.id ?? i;
      const picked = answers[qKey];
      const correctIdx = Number(q.correctIndex ?? 0);
      if (picked === undefined || picked === null) {
        unanswered++;
        wrongItems.push({ ...q, _index: i, _status: 'unanswered' });
      } else if (picked === correctIdx) {
        correct++;
      } else {
        wrong++;
        wrongItems.push({ ...q, _index: i, _status: 'wrong' });
      }
    });

    const total = examQuestions.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    return { correct, wrong, unanswered, total, pct, wrongItems };
  }, [examQuestions, answers]);

  const handleSubmit = async () => {
    setSubmitted(true);
    setResultFilter('all');
    const history = [
      {
        title: `JFT (${BOOK_PARTS.find((b) => b.id === selectedBook)?.name || selectedBook})`,
        score: `${stats.correct}/${stats.total} (${stats.pct}%)`,
        date: new Date().toLocaleDateString('bn-BD')
      },
      ...(user?.recentPractice || [])
    ].slice(0, 15);

    await updateUserDoc({
      todayPractice: (Number(user?.todayPractice) || 0) + 1,
      totalAttempts: (Number(user?.totalAttempts) || 0) + 1,
      avgScore: stats.pct,
      recentPractice: history
    });
    notify(`পরীক্ষা জমা হয়েছে! স্কোর: ${stats.correct}/${stats.total}`);
  };

  const scrollToCertificate = () => {
    certificateRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const bookLabel = BOOK_PARTS.find((b) => b.id === selectedBook)?.name || selectedBook;

  const displayedQuestions = useMemo(() => {
    if (!submitted || resultFilter === 'all') {
      return examQuestions.map((q, i) => ({ q, i }));
    }
    return examQuestions
      .map((q, i) => ({ q, i }))
      .filter(({ q, i }) => {
        const picked = answers[q.id ?? i];
        const correctIdx = Number(q.correctIndex ?? 0);
        const isCorrect = picked === correctIdx;
        return resultFilter === 'correct' ? isCorrect : !isCorrect;
      });
  }, [examQuestions, answers, submitted, resultFilter]);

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
            {BOOK_PARTS.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <select value={section} onChange={(e) => setSection(e.target.value)} className="px-4 py-2.5 rounded-xl border text-sm font-bold bg-white">
            {JFT_SECTIONS.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span>{bookLabel} — অধ্যায় সিলেক্ট করুন (অধ্যায় ১ থেকে ১৮):</span>
            <div className="flex gap-1.5 flex-wrap">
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
              onClick={() => {
                setExamQuestions((q) => shuffleArray(q));
                notify('প্রশ্নগুলো এলোমেলো করা হয়েছে');
              }}
              className="px-3.5 py-2 rounded-xl border font-bold bg-white cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> এলোমেলো করুন
            </button>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
                setResultFilter('all');
              }}
              className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 font-bold bg-rose-50 cursor-pointer"
            >
              রিসেট
            </button>
          </div>
        </div>
      </div>

      {/* ফলাফল সারসংক্ষেপ, ভুল বিশ্লেষণ ও ফিল্টার বার */}
      {submitted && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-slate-900">মকটেস্ট ফলাফল সারসংক্ষেপ</h2>
              <span className="px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold">
                স্কোর: {stats.pct}%
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-5">
                <div className="text-xs font-bold text-emerald-800">সঠিক উত্তর</div>
                <div className="text-3xl font-extrabold text-emerald-700 mt-1">{stats.correct}</div>
              </div>
              <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-5">
                <div className="text-xs font-bold text-rose-700">ভুল উত্তর</div>
                <div className="text-3xl font-extrabold text-rose-600 mt-1">{stats.wrong}</div>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                <div className="text-xs font-bold text-slate-600">উত্তর দেওয়া হয়নি</div>
                <div className="text-3xl font-extrabold text-slate-800 mt-1">{stats.unanswered}</div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-amber-50/70 border border-amber-300 p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-base">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <span>আজকের ভুল ও দুর্বলতা বিশ্লেষণ</span>
              </div>
              <span className="px-3.5 py-1 rounded-full bg-amber-200/80 text-amber-950 text-xs font-extrabold">
                আজকের মোট ভুল: {stats.wrong + stats.unanswered}
              </span>
            </div>

            {stats.wrongItems.length === 0 ? (
              <p className="text-xs text-amber-900">
                আজ এখনো কোনো ভুল রেকর্ড হয়নি। মকটেস্ট সম্পন্ন করলে আপনার দুর্বল অধ্যায় ও সেকশন এখানে দেখাবে।
              </p>
            ) : (
              <div className="space-y-2">
                {stats.wrongItems.slice(0, 6).map((item, idx) => (
                  <div key={item.id || idx} className="p-3 rounded-2xl bg-white border border-amber-200 text-xs flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-800">
                      #{item._index + 1} (অধ্যায় {item.lesson || 1}): {item.question}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">
                      {item._status === 'unanswered' ? 'উত্তর দেওয়া হয়নি' : 'ভুল উত্তর'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-2xl bg-white border border-amber-200 px-4 py-3 text-xs font-semibold text-amber-900">
              আজকের চর্চা: পছন্দের অধ্যায় সিলেক্ট করে নিয়মিত অনুশীলন করুন।
            </div>
          </div>

          <div className="bg-white rounded-3xl p-4 border flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setResultFilter('all')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                  resultFilter === 'all' ? 'bg-emerald-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                সকল প্রশ্ন
              </button>
              <button
                type="button"
                onClick={() => setResultFilter('correct')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                  resultFilter === 'correct' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                সঠিক
              </button>
              <button
                type="button"
                onClick={() => setResultFilter('wrong')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                  resultFilter === 'wrong' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'
                }`}
              >
                ভুল
              </button>
            </div>
            <button
              type="button"
              onClick={scrollToCertificate}
              className="px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-extrabold cursor-pointer flex items-center gap-2 shadow"
            >
              <Printer className="w-4 h-4" /> সার্টিফিকেট প্রিন্ট করুন
            </button>
          </div>
        </div>
      )}

      {examQuestions.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border text-center space-y-3 text-slate-500 text-sm">
          <div>এই বই/অধ্যায়/সেকশনে কোনো JFT প্রশ্ন পাওয়া যায়নি। এডমিন প্যানেল থেকে প্রশ্ন যোগ করুন।</div>
          {jftQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const fallbackList = filteredPool.length > 0 ? filteredPool : jftQuestions;
                lockedQuestionsRef.current = fallbackList;
                setExamQuestions(fallbackList);
                setAnswers({});
                setSubmitted(false);
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer"
            >
              প্রশ্ন পুনরায় লোড করুন
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {displayedQuestions.map(({ q, i }) => {
            const qKey = q?.id ?? i;
            const rawOpts = Array.isArray(q?.options) ? q.options.filter(Boolean) : [];
            const opts = rawOpts.length ? rawOpts : [q?.opt1 || 'A', q?.opt2 || 'B', q?.opt3 || 'C'];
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
            <div ref={certificateRef} className="space-y-4 pt-2">
              <div className="bg-white rounded-3xl p-5 border flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">সার্টিফিকেট — ビジョイ日本語ラボ</h3>
                  <p className="text-xs text-slate-500">প্রিন্ট করুন বা PDF হিসেবে সংরক্ষণ করুন</p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> প্রিন্ট / PDF সংরক্ষণ করুন
                </button>
              </div>

              <div className="rounded-3xl bg-[#0b1f3f] p-4 sm:p-6 shadow-2xl">
                <div className="bg-[#fbf7ee] border-4 border-amber-500 rounded-2xl p-6 sm:p-10 text-center space-y-5 relative">
                  <div className="space-y-1">
                    <div className="text-xs sm:text-sm font-extrabold tracking-[0.22em] text-amber-700 uppercase">
                      修了証・CERTIFICATE OF COMPLETION
                    </div>
                    <div className="text-3xl sm:text-4xl font-extrabold text-[#0b1f3f]">
                      ビジョイ日本語ラボ
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-emerald-700">
                      Bijoy Nihongo Lab — JFT-Basic &amp; Irodori Preparation
                    </div>
                    <div className="w-28 h-1 bg-amber-500 mx-auto rounded-full mt-2" />
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="text-sm text-slate-600 font-medium">এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,</div>
                    <div className="inline-block text-2xl sm:text-4xl font-extrabold text-[#0b1f3f] border-b-2 border-amber-500 pb-1 px-6">
                      {(studentName || user?.name || '').trim() || 'সম্মানিত শিক্ষার্থী'}
                    </div>
                  </div>

                  <div className="max-w-2xl mx-auto space-y-1 text-sm text-slate-700 leading-relaxed">
                    <p>
                      সফলভাবে <strong>ইরোদরি (Irodori) অধ্যায়{' '}
                      {selectedChapters.length ? selectedChapters.join(', ') : '1–18'}</strong> ভিত্তিক
                      JFT-Basic মকটেস্টে অংশগ্রহণ করেছেন এবং প্রশংসনীয় ফলাফল অর্জন করেছেন।
                    </p>
                    <p className="text-xs text-slate-500">
                      日頃の努力と優秀な成績を称え、ここに修了証を授与します。
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto pt-2">
                    <div className="bg-white rounded-2xl border border-amber-200 p-4 shadow-sm">
                      <div className="text-xs text-slate-500 font-bold">অর্জিত নম্বর</div>
                      <div className="text-xl sm:text-2xl font-extrabold text-[#0b1f3f] mt-1">
                        {stats.correct} / {stats.total}
                      </div>
                    </div>
                    <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 shadow-sm">
                      <div className="text-xs text-emerald-700 font-bold">সঠিকতার হার</div>
                      <div className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-1">
                        {stats.pct}%
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-amber-200 p-4 shadow-sm">
                      <div className="text-xs text-slate-500 font-bold">তারিখ</div>
                      <div className="text-lg sm:text-xl font-extrabold text-[#0b1f3f] mt-1">
                        {new Date().toLocaleDateString('bn-BD')}
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-amber-200/80 grid grid-cols-3 items-end gap-3 text-left">
                    <div>
                      <div className="text-[11px] text-slate-500 font-semibold">প্রদানকারী প্রতিষ্ঠান</div>
                      <div className="text-sm sm:text-base font-extrabold text-[#0b1f3f] mt-0.5">
                        ビジョイ日本語ラボ
                      </div>
                    </div>

                    <div className="flex justify-center">
                      <div className="w-16 h-16 rounded-full border-2 border-rose-600 text-rose-600 flex flex-col items-center justify-center text-[11px] font-extrabold leading-tight rotate-[-10deg]">
                        <span>ビジョ</span>
                        <span>イ印</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm sm:text-base font-extrabold text-[#0b1f3f]">
                        বিজয় (বিজয়ী)
                      </div>
                      <div className="text-[11px] text-slate-500 font-semibold">
                        পরিচালক ও প্রশিক্ষক
                      </div>
                    </div>
                  </div>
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
// VOICE INTERVIEW (সিরিয়াল অনুযায়ী সাজানো)
// ==========================================
function VoiceInterviewView({ interviewQuestions = [], notify }) {
  const sorted = useMemo(
    () => [...interviewQuestions].sort((a, b) => Number(a.order || 999) - Number(b.order || 999)),
    [interviewQuestions]
  );
  const [idx, setIdx] = useState(0);
  const [autoNext, setAutoNext] = useState(true);
  const [listening, setListening] = useState(false);
  const [spoken, setSpoken] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [recording, setRecording] = useState(false);
  const mrRef = useRef(null);
  const chunksRef = useRef([]);

  const cur = sorted[idx] || null;

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('ব্রাউজারে ভয়েস সাপোর্ট নেই।', 'error');
    const rec = new SR();
    rec.lang = 'ja-JP';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || '';
      setSpoken(text);
      if (autoNext && idx + 1 < sorted.length) {
        setTimeout(() => setIdx((i) => i + 1), 1200);
      }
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
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-6 border flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">ভাইবা প্রশ্ন চার্ট (Voice Interview)</h1>
          <p className="text-xs text-slate-500">সিরিয়াল প্রশ্ন চার্ট, ja-JP ভয়েস প্রশ্ন, মাইক্রোফোন উত্তর ও রেকর্ড প্লেব্যাক</p>
        </div>
        <label className="flex items-center gap-2 px-4 py-2 rounded-xl border bg-slate-50 text-xs font-bold cursor-pointer">
          <input type="checkbox" checked={autoNext} onChange={(e) => setAutoNext(e.target.checked)} />
          <span>অটো-নেক্সট চালু</span>
        </label>
      </div>

      {sorted.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border text-center text-slate-500 text-sm">
          এডমিন প্যানেল থেকে ভাইবা প্রশ্ন চার্ট যোগ করুন।
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 bg-white rounded-3xl p-4 border space-y-2 max-h-[540px] overflow-y-auto">
            <div className="text-xs font-extrabold pb-2 border-b">ভাইবা প্রশ্ন চার্ট ({sorted.length}টি)</div>
            {sorted.map((q, i) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setIdx(i);
                  setSpoken('');
                }}
                className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                  i === idx ? 'bg-[#0b1f3f] text-white border-[#0b1f3f]' : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold opacity-80">
                  <span>#{q.order || i + 1} • {q.category || 'ভাইবা'}</span>
                  {i === idx && <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">বর্তমান</span>}
                </div>
                <div className="font-extrabold text-sm mt-1">{q.question}</div>
                <div className="text-xs opacity-80">{q.bengali}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-white rounded-3xl p-6 border space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-extrabold">
                প্রশ্ন #{cur?.order || idx + 1} / {sorted.length} • {cur?.category || 'ভাইবা'}
              </span>
              <div className="flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => speakTTS(cur?.question || '')}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" /> প্রশ্ন শুনুন (ja-JP)
                </button>
                <button
                  type="button"
                  onClick={listening ? () => setListening(false) : startVoice}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
                >
                  <Mic className="w-4 h-4" /> {listening ? 'শুনছি...' : 'উত্তর দিন / কথা বলুন'}
                </button>
                <button
                  type="button"
                  onClick={() => setIdx((i) => (i + 1 < sorted.length ? i + 1 : 0))}
                  className="px-4 py-2 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer"
                >
                  পরের প্রশ্ন →
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
                <div className="text-[11px] font-extrabold text-blue-700">প্রশ্ন ও বাংলা অর্থ</div>
                <div className="text-lg font-extrabold text-slate-900">{cur?.question}</div>
                <div className="text-xs text-slate-700">{cur?.bengali}</div>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <div className="text-[11px] font-extrabold text-emerald-700">আদর্শ উত্তর</div>
                <div className="text-base font-extrabold text-slate-900">{cur?.modelAnswer || '-'}</div>
                <div className="text-xs text-slate-700">{cur?.modelBengali || ''}</div>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                <div className="text-[11px] font-extrabold text-amber-800">টিপস</div>
                <div className="text-xs text-slate-800">{cur?.tips || 'স্পষ্ট ও ভদ্রভাবে উত্তর দিন।'}</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-700">আপনার ভয়েস রেকর্ড ও প্লেব্যাক</span>
                <button
                  type="button"
                  onClick={toggleRecord}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  {recording ? 'রেকর্ড বন্ধ করুন' : 'ভয়েস রেকর্ড করুন'}
                </button>
              </div>
              {spoken && <div className="text-xs text-slate-700"><strong>বলেছেন:</strong> {spoken}</div>}
              {audioUrl && <audio src={audioUrl} controls className="w-full h-9" />}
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

  const source = script === 'hiragana' ? HIRAGANA_DATA : KATAKANA_DATA;
  const quizList = useMemo(() => shuffleArray(source).slice(0, 20), [source]);
  const cur = quizList[qIdx] || quizList[0];

  const options = useMemo(() => {
    if (!cur) return [];
    const dist = shuffleArray(source.filter((x) => x.ch !== cur.ch)).slice(0, 3);
    return shuffleArray([cur, ...dist]);
  }, [cur, source]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setScript('hiragana');
              setQIdx(0);
              setPicked(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              script === 'hiragana' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            হিরাগানা (あ)
          </button>
          <button
            type="button"
            onClick={() => {
              setScript('katakana');
              setQIdx(0);
              setPicked(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              script === 'katakana' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            কাতাকানা (ア)
          </button>
          <button
            type="button"
            onClick={() => {
              setDir(dir === 'ch2rm' ? 'rm2ch' : 'ch2rm');
              setPicked(null);
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer"
          >
            {dir === 'ch2rm' ? 'বর্ণ → রোমাজি' : 'রোমাজি → বর্ণ'}
          </button>
        </div>
        <span className="text-xs font-bold text-slate-500">মোট ২০টি র‍্যান্ডম বর্ণের পরীক্ষা</span>
      </div>

      {cur && (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border text-center space-y-5">
          <div className="text-xs font-bold text-slate-400">প্রশ্ন {qIdx + 1} / {quizList.length}</div>
          <div className="text-6xl font-extrabold text-slate-900">{dir === 'ch2rm' ? cur.ch : cur.rm}</div>
          <button
            type="button"
            onClick={() => speakTTS(cur.ch)}
            className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold cursor-pointer"
          >
            🔊 উচ্চারণ শুনুন
          </button>
          <div className="grid sm:grid-cols-2 gap-3">
            {options.map((opt) => {
              const isRight = opt.ch === cur.ch;
              const isSelected = picked === opt.ch;
              let cls = 'bg-slate-50 border-slate-200 hover:border-blue-400';
              if (picked) {
                if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                else if (isSelected) cls = 'bg-rose-50 border-rose-500 text-rose-900';
              }
              return (
                <button
                  key={opt.ch}
                  type="button"
                  onClick={() => setPicked(opt.ch)}
                  className={`p-4 rounded-2xl border-2 font-extrabold text-lg cursor-pointer ${cls}`}
                >
                  {dir === 'ch2rm' ? opt.rm : opt.ch}
                </button>
              );
            })}
          </div>
          {picked && (
            <button
              type="button"
              onClick={() => {
                setPicked(null);
                setQIdx((i) => (i + 1 < quizList.length ? i + 1 : 0));
              }}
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
// ADMIN PANEL
// ==========================================
function AdminPanel({ usersList, cards, conversations, jftQuestions, interviewQuestions, notify }) {
  const [tab, setTab] = useState('cards');

  // Cards filter & edit
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterLesson, setFilterLesson] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [editingCard, setEditingCard] = useState(null);

  // Vocab/Kanji Bulk Import
  const [bulkLevel, setBulkLevel] = useState('starter');
  const [bulkLesson, setBulkLesson] = useState(1);
  const [bulkType, setBulkType] = useState('vocab');
  const [bulkText, setBulkText] = useState('');

  // Conversation Bulk Import
  const [convLevel, setConvLevel] = useState('starter');
  const [convLesson, setConvLesson] = useState(1);
  const [convTopic, setConvTopic] = useState('');
  const [convText, setConvText] = useState('');

  // JFT Bulk + Multi-Image Chart Upload + Password Lock
  const [jftBook, setJftBook] = useState('starter');
  const [jftLesson, setJftLesson] = useState(1);
  const [jftSection, setJftSection] = useState('reading');
  const [jftBulkText, setJftBulkText] = useState('');
  const [jftChartImages, setJftChartImages] = useState([]);
  const [jftChartQuestion, setJftChartQuestion] = useState('');
  const [jftChartOptions, setJftChartOptions] = useState('অপশন ১, অপশন ২, অপশন ৩');
  const [jftChartCorrect, setJftChartCorrect] = useState(1);
  const [jftChartExplanation, setJftChartExplanation] = useState('');
  const [editingJft, setEditingJft] = useState(null);
  const [jftPasswordInput, setJftPasswordInput] = useState('');

  // Interview Single + Bulk + Edit
  const [viOrder, setViOrder] = useState(1);
  const [viCategory, setViCategory] = useState('পরিচয়');
  const [viQuestion, setViQuestion] = useState('');
  const [viBengali, setViBengali] = useState('');
  const [viModelAnswer, setViModelAnswer] = useState('');
  const [viModelBengali, setViModelBengali] = useState('');
  const [viTips, setViTips] = useState('');
  const [viBulkText, setViBulkText] = useState('');
  const [editingVi, setEditingVi] = useState(null);

  // Student Detail Modal
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'),
      (snap) => {
        if (snap.exists()) setJftPasswordInput(String(snap.data()?.password || ''));
      },
      (err) => console.error('JFT config listener error:', err)
    );
    return () => unsub();
  }, []);

  const filteredCards = useMemo(() => {
    return cards.filter((c) => {
      if (filterLevel !== 'all' && (c.level || 'starter') !== filterLevel) return false;
      if (filterLesson !== 'all' && Number(c.lesson) !== Number(filterLesson)) return false;
      if (filterType !== 'all' && (c.type || 'vocab') !== filterType) return false;
      return true;
    });
  }, [cards, filterLevel, filterLesson, filterType]);

  const sortedInterview = useMemo(
    () => [...interviewQuestions].sort((a, b) => Number(a.order || 999) - Number(b.order || 999)),
    [interviewQuestions]
  );

  const handleVocabBulkImport = async () => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('কমপক্ষে ১টি লাইন লিখুন।', 'error');
    try {
      for (const line of lines) {
        const parts = line.split(/[|,]/).map((p) => p.trim());
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards'), {
          level: bulkLevel,
          lesson: Number(bulkLesson),
          type: bulkType,
          japanese: parts[0] || '',
          reading: parts[1] || parts[0] || '',
          kanji: parts[2] || '',
          bengali: parts[3] || parts[1] || '',
          exampleSentence: parts[4] || '',
          createdAt: new Date().toISOString()
        });
      }
      setBulkText('');
      notify(`${lines.length}টি কার্ড ইমপোর্ট হয়েছে!`);
    } catch {
      notify('কার্ড ইমপোর্ট করতে সমস্যা হয়েছে', 'error');
    }
  };

  const handleConvBulkImport = async () => {
    const lines = convText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('কমপক্ষে ১টি লাইন লিখুন।', 'error');
    try {
      for (const line of lines) {
        const parts = line.split(/[|,]/).map((p) => p.trim());
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
          level: convLevel,
          lesson: Number(convLesson),
          topic: convTopic || 'কনভারসেশন',
          japanese: parts[0] || '',
          bengali: parts[1] || '',
          createdAt: new Date().toISOString()
        });
      }
      setConvText('');
      notify(`${lines.length}টি কনভারসেশন যোগ হয়েছে!`);
    } catch {
      notify('কনভারসেশন ইমপোর্ট করতে সমস্যা হয়েছে', 'error');
    }
  };

  const handleJftBulkImport = async () => {
    const lines = jftBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('প্রশ্ন লিখুন।', 'error');
    try {
      for (const line of lines) {
        const [qText, optsRaw, correctRaw, exp] = line.split('|').map((s) => (s || '').trim());
        const options = (optsRaw || 'A, B, C').split(',').map((s) => s.trim()).filter(Boolean);
        const correctIndex = Math.max(0, Math.min(options.length - 1, (Number(correctRaw) || 1) - 1));
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
          book: jftBook,
          lesson: Number(jftLesson),
          section: jftSection,
          question: qText || 'ছবি দেখে উত্তর দিন।',
          options,
          correctIndex,
          explanation: exp || '',
          imageUrl: '',
          createdAt: new Date().toISOString()
        });
      }
      setJftBulkText('');
      notify(`${lines.length}টি JFT প্রশ্ন যোগ হয়েছে!`);
    } catch {
      notify('JFT প্রশ্ন যোগ করতে সমস্যা হয়েছে', 'error');
    }
  };

  const handleMultiImageJftCreate = async () => {
    if (!jftChartImages.length) return notify('কমপক্ষে ১টি ছবি সিলেক্ট করুন।', 'error');
    try {
      const options = jftChartOptions.split(',').map((s) => s.trim()).filter(Boolean);
      const correctIndex = Math.max(0, Math.min(options.length - 1, (Number(jftChartCorrect) || 1) - 1));
      for (let i = 0; i < jftChartImages.length; i++) {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
          book: jftBook,
          lesson: Number(jftLesson),
          section: jftSection,
          question: jftChartQuestion || `ছবি/চার্ট #${i + 1} দেখে সঠিক উত্তর নির্বাচন করুন।`,
          options: options.length ? options : ['অপশন ১', 'অপশন ২', 'অপশন ৩'],
          correctIndex,
          explanation: jftChartExplanation || '',
          imageUrl: jftChartImages[i],
          createdAt: new Date().toISOString()
        });
      }
      setJftChartImages([]);
      setJftChartQuestion('');
      notify(`${jftChartImages.length}টি ছবির JFT প্রশ্ন তৈরি হয়েছে!`);
    } catch {
      notify('ছবির JFT প্রশ্ন তৈরি করতে সমস্যা হয়েছে', 'error');
    }
  };

  const saveJftPassword = async () => {
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'),
        { password: jftPasswordInput.trim(), updatedAt: new Date().toISOString() },
        { merge: true }
      );
      notify(jftPasswordInput.trim() ? 'JFT- Mock Test পাসওয়ার্ড সেট হয়েছে!' : 'JFT পাসওয়ার্ড লক বন্ধ করা হয়েছে।');
    } catch {
      notify('পাসওয়ার্ড সংরক্ষণে সমস্যা হয়েছে', 'error');
    }
  };

  const handleAddInterview = async (e) => {
    e.preventDefault();
    if (!viQuestion.trim()) return notify('ভাইবা প্রশ্ন লিখুন।', 'error');
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions'), {
        order: Number(viOrder) || sortedInterview.length + 1,
        category: viCategory.trim() || 'পরিচয়',
        question: viQuestion.trim(),
        bengali: viBengali.trim(),
        modelAnswer: viModelAnswer.trim(),
        modelBengali: viModelBengali.trim(),
        tips: viTips.trim(),
        createdAt: new Date().toISOString()
      });
      setViQuestion('');
      setViBengali('');
      setViModelAnswer('');
      setViModelBengali('');
      setViTips('');
      setViOrder((o) => Number(o) + 1);
      notify('ভাইবা প্রশ্ন চার্টে যুক্ত হয়েছে!');
    } catch {
      notify('ভাইবা প্রশ্ন যুক্ত করতে সমস্যা হয়েছে', 'error');
    }
  };

  const handleInterviewBulkImport = async () => {
    const lines = viBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('কমপক্ষে ১টি লাইন লিখুন।', 'error');
    try {
      let nextOrder = sortedInterview.length + 1;
      for (const line of lines) {
        const parts = line.split('|').map((s) => s.trim());
        const hasOrder = parts.length >= 6 && !Number.isNaN(Number(parts[0]));
        const orderVal = hasOrder ? Number(parts[0]) : nextOrder++;
        const catVal = hasOrder ? parts[1] : parts[0] || 'পরিচয়';
        const qVal = hasOrder ? parts[2] : parts[1] || '';
        const bnVal = hasOrder ? parts[3] : parts[2] || '';
        const ansVal = hasOrder ? parts[4] : parts[3] || '';
        const ansBnVal = hasOrder ? parts[5] : parts[4] || '';
        const tipVal = hasOrder ? parts[6] || '' : parts[5] || '';
        if (!qVal) continue;
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions'), {
          order: orderVal,
          category: catVal,
          question: qVal,
          bengali: bnVal,
          modelAnswer: ansVal,
          modelBengali: ansBnVal,
          tips: tipVal,
          createdAt: new Date().toISOString()
        });
      }
      setViBulkText('');
      notify(`${lines.length}টি ভাইবা প্রশ্ন বাল্ক ইমপোর্ট হয়েছে!`);
    } catch {
      notify('ভাইবা বাল্ক ইমপোর্টে সমস্যা হয়েছে', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#0b1f3f] text-white p-6 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Shield className="w-6 h-6 text-amber-300" /> এডমিন কন্ট্রোল প্যানেল
          </h1>
          <p className="text-xs text-blue-200 mt-1">কার্ড, বাল্ক ইমপোর্ট, JFT ছবি/চার্ট প্রশ্ন, পাসওয়ার্ড লক, ভাইবা চার্ট ও শিক্ষার্থী অনুমোদন</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ['cards', `সব কার্ডের তালিকা (${cards.length})`],
          ['vocab_bulk', 'ভোকাবুলারি/কাঞ্জি বাল্ক'],
          ['conv_bulk', 'কনভারসেশন বাল্ক'],
          ['jft_admin', `JFT- বাল্ক, ছবি ও লক (${jftQuestions.length})`],
          ['interview_admin', `ভাইবা প্রশ্ন চার্ট (${interviewQuestions.length})`],
          ['users', `শিক্ষার্থীদের অনুমোদন (${usersList.length})`]
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              tab === id ? 'bg-blue-600 text-white shadow' : 'bg-white border text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'cards' && (
        <div className="bg-white rounded-3xl p-5 border space-y-4">
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
                <option value="all">সব লেভেল</option>
                {BOOK_PARTS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <select value={filterLesson} onChange={(e) => setFilterLesson(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
                <option value="all">সব অধ্যায়</option>
                {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
              </select>
              <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
                <option value="all">সব ধরন</option>
                <option value="vocab">ভোকাবুলারি</option>
                <option value="kanji">কাঞ্জি</option>
              </select>
            </div>
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full">
              দেখাচ্ছে: {filteredCards.length} / {cards.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b text-slate-600">
                <tr>
                  <th className="p-3">লেভেল/লেসন</th>
                  <th className="p-3">জাপানি</th>
                  <th className="p-3">কাঞ্জি</th>
                  <th className="p-3">বাংলা অর্থ</th>
                  <th className="p-3 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredCards.slice(0, 60).map((c) => (
                  <tr key={c.id}>
                    <td className="p-3 font-semibold">{c.level} • L{c.lesson}</td>
                    <td className="p-3 font-extrabold">{c.japanese}</td>
                    <td className="p-3 text-indigo-700 font-bold">{c.kanji || '-'}</td>
                    <td className="p-3">{c.bengali}</td>
                    <td className="p-3 text-right space-x-2">
                      <button type="button" onClick={() => setEditingCard(c)} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold cursor-pointer">
                        ইডিট
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_cards', c.id));
                          notify('কার্ড ডিলিট হয়েছে');
                        }}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'vocab_bulk' && (
        <div className="bg-white rounded-3xl p-6 border space-y-4">
          <h3 className="font-extrabold text-base">ভোকাবুলারি / কাঞ্জি বাল্ক ইমপোর্ট</h3>
          <div className="flex gap-2 flex-wrap">
            <select value={bulkLevel} onChange={(e) => setBulkLevel(e.target.value)} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
              {BOOK_PARTS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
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
            placeholder="こんにちは | こんにちは | 今日 | নমস্কার | こんにちは、おげんきですか。"
            className="w-full p-4 rounded-2xl border text-xs font-mono"
          />
          <button type="button" onClick={handleVocabBulkImport} className="px-6 py-3 rounded-xl bg-blue-600 text-white font-extrabold text-xs cursor-pointer">
            বাল্ক ইমপোর্ট করুন
          </button>
        </div>
      )}

      {tab === 'conv_bulk' && (
        <div className="bg-white rounded-3xl p-6 border space-y-4">
          <h3 className="font-extrabold text-base">কনভারসেশন বাল্ক ইমপোর্ট</h3>
          <div className="flex gap-2 flex-wrap">
            <select value={convLevel} onChange={(e) => setConvLevel(e.target.value)} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
              {BOOK_PARTS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
            <select value={convLesson} onChange={(e) => setConvLesson(Number(e.target.value))} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
            <input value={convTopic} onChange={(e) => setConvTopic(e.target.value)} placeholder="টপিক / অধ্যায় শিরোনাম" className="px-3.5 py-2 rounded-xl border text-xs font-bold" />
          </div>
          <textarea
            rows={6}
            value={convText}
            onChange={(e) => setConvText(e.target.value)}
            placeholder="おはようございます。 | সুপ্রভাত।"
            className="w-full p-4 rounded-2xl border text-xs font-mono"
          />
          <button type="button" onClick={handleConvBulkImport} className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-extrabold text-xs cursor-pointer">
            কনভারসেশন ইমপোর্ট করুন
          </button>
        </div>
      )}

      {tab === 'jft_admin' && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl p-6 border space-y-3">
            <h3 className="font-extrabold text-sm flex items-center gap-2 text-slate-900">
              <KeyRound className="w-4 h-4 text-amber-600" /> JFT- Mock Test পাসওয়ার্ড লক সেটিংস
            </h3>
            <div className="flex gap-2 flex-wrap">
              <input
                value={jftPasswordInput}
                onChange={(e) => setJftPasswordInput(e.target.value)}
                placeholder="নতুন পাসওয়ার্ড (খালি রাখলে লক থাকবে না)"
                className="px-4 py-2.5 rounded-xl border text-sm font-semibold flex-1 min-w-[220px]"
              />
              <button type="button" onClick={saveJftPassword} className="px-5 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">
                পাসওয়ার্ড সংরক্ষণ করুন
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border space-y-4">
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-indigo-600" /> একাধিক ছবি / চার্ট আপলোড করে JFT প্রশ্ন তৈরি (রিডিং/গ্রামার)
            </h3>
            <div className="flex gap-2 flex-wrap">
              <select value={jftBook} onChange={(e) => setJftBook(e.target.value)} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
                {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <select value={jftLesson} onChange={(e) => setJftLesson(Number(e.target.value))} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
                {LESSONS.map((n) => <option key={n} value={n}>অধ্যায় {n}</option>)}
              </select>
              <select value={jftSection} onChange={(e) => setJftSection(e.target.value)} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
                {JFT_SECTIONS.filter((s) => s.id !== 'all').map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>

            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-extrabold cursor-pointer">
              <Upload className="w-4 h-4" /> একাধিক ছবি সিলেক্ট করুন ({jftChartImages.length}টি নির্বাচিত)
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  if (!files.length) return;
                  try {
                    const compressed = await Promise.all(files.map((f) => compressImageFile(f, 820, 0.7)));
                    setJftChartImages((prev) => [...prev, ...compressed]);
                  } catch {
                    notify('ছবি প্রসেস করতে সমস্যা হয়েছে', 'error');
                  }
                }}
              />
            </label>

            {jftChartImages.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {jftChartImages.map((src, i) => (
                  <img key={i} src={src} alt="preview" className="h-20 rounded-xl border object-cover" />
                ))}
              </div>
            )}

            <div className="grid md:grid-cols-3 gap-3">
              <input value={jftChartQuestion} onChange={(e) => setJftChartQuestion(e.target.value)} placeholder="প্রশ্ন" className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
              <input value={jftChartOptions} onChange={(e) => setJftChartOptions(e.target.value)} placeholder="অপশন ১, অপশন ২, অপশন ৩" className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
              <input type="number" min={1} max={4} value={jftChartCorrect} onChange={(e) => setJftChartCorrect(Number(e.target.value))} placeholder="সঠিক নম্বর (1-3)" className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
            </div>
            <input value={jftChartExplanation} onChange={(e) => setJftChartExplanation(e.target.value)} placeholder="ব্যাখ্যা" className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
            <button type="button" onClick={handleMultiImageJftCreate} className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold cursor-pointer">
              ছবিগুলো দিয়ে JFT প্রশ্ন তৈরি করুন
            </button>
          </div>

          <div className="bg-white rounded-3xl p-6 border space-y-3">
            <h3 className="font-extrabold text-sm">JFT বাল্ক ইমপোর্ট (প্রশ্ন | অপ১, অপ২, অপ৩ | সঠিক ১-৩ | ব্যাখ্যা)</h3>
            <textarea
              rows={5}
              value={jftBulkText}
              onChange={(e) => setJftBulkText(e.target.value)}
              placeholder="「えきはどこですか」の正しい意味は？ | স্টেশন কোথায়?, স্কুল কোথায়?, বাড়ি কোথায়? | 1 | অবস্থানের প্রশ্ন"
              className="w-full p-3.5 rounded-2xl border text-xs font-mono"
            />
            <button type="button" onClick={handleJftBulkImport} className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold cursor-pointer">
              JFT বাল্ক ইমপোর্ট করুন
            </button>
          </div>

          <div className="bg-white rounded-3xl p-5 border space-y-3">
            <h3 className="font-extrabold text-sm">সংরক্ষিত JFT প্রশ্নসমূহ ({jftQuestions.length})</h3>
            <div className="space-y-2">
              {jftQuestions.map((q, i) => (
                <div key={q.id} className="p-3.5 rounded-2xl border bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-extrabold text-blue-700 mr-2">#{i + 1} ({q.book} • L{q.lesson})</span>
                    <span className="font-bold text-slate-900">{q.question}</span>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setEditingJft(q)} className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold cursor-pointer">
                      ইডিট
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions', q.id));
                        notify('JFT প্রশ্ন ডিলিট হয়েছে');
                      }}
                      className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                    >
                      ডিলিট
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'interview_admin' && (
        <div className="space-y-5">
          <form onSubmit={handleAddInterview} className="bg-white rounded-3xl p-6 border space-y-3">
            <h3 className="font-extrabold text-base">নতুন ভাইবা প্রশ্ন চার্টে যোগ করুন</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <input type="number" value={viOrder} onChange={(e) => setViOrder(e.target.value)} placeholder="সিরিয়াল (order)" className="px-3.5 py-2.5 rounded-xl border text-xs font-bold" />
              <input value={viCategory} onChange={(e) => setViCategory(e.target.value)} placeholder="ক্যাটাগরি" className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
              <input value={viQuestion} onChange={(e) => setViQuestion(e.target.value)} placeholder="জাপানি প্রশ্ন" className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
              <input value={viBengali} onChange={(e) => setViBengali(e.target.value)} placeholder="বাংলা অর্থ" className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
              <input value={viModelAnswer} onChange={(e) => setViModelAnswer(e.target.value)} placeholder="আদর্শ উত্তর (ja-JP)" className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
              <input value={viTips} onChange={(e) => setViTips(e.target.value)} placeholder="টিপস" className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
            </div>
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">
              প্রশ্ন যোগ করুন
            </button>
          </form>

          <div className="bg-white rounded-3xl p-6 border space-y-3">
            <h3 className="font-extrabold text-sm">ভাইবা বাল্ক ইমপোর্ট (সিরিয়াল | ক্যাটাগরি | প্রশ্ন | বাংলা | উত্তর | উত্তর বাংলা | টিপস)</h3>
            <textarea
              rows={5}
              value={viBulkText}
              onChange={(e) => setViBulkText(e.target.value)}
              placeholder="1 | পরিচয় | お名前は何ですか？ | আপনার নাম কী? | わたしのなまえはビジョイです。 | আমার নাম বিজয়। | ভদ্রভাবে উত্তর দিন।"
              className="w-full p-3.5 rounded-2xl border text-xs font-mono"
            />
            <button type="button" onClick={handleInterviewBulkImport} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer">
              ভাইবা বাল্ক ইমপোর্ট করুন
            </button>
          </div>

          <div className="bg-white rounded-3xl p-5 border space-y-2">
            <h3 className="font-extrabold text-sm">সিরিয়াল অনুযায়ী ভাইবা প্রশ্ন চার্ট ({sortedInterview.length})</h3>
            {sortedInterview.map((q) => (
              <div key={q.id} className="p-3.5 rounded-2xl border bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="px-2 py-0.5 rounded bg-[#0b1f3f] text-white font-extrabold mr-2">#{q.order || '-'}</span>
                  <span className="font-extrabold">{q.question}</span>
                  <span className="text-slate-500 ml-2">— {q.bengali}</span>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setEditingVi(q)} className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold cursor-pointer">
                    ইডিট
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions', q.id));
                      notify('ভাইবা প্রশ্ন ডিলিট হয়েছে');
                    }}
                    className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                  >
                    ডিলিট
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white rounded-3xl p-5 border space-y-3">
          <h3 className="font-extrabold text-base">শিক্ষার্থীদের অনুমোদন ও দৈনন্দিন পড়া</h3>
          <div className="divide-y">
            {usersList.map((u) => (
              <div key={u.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  {u.photoUrl ? (
                    <img src={u.photoUrl} alt={u.name} className="w-10 h-10 rounded-full object-cover border" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-extrabold">
                      {(u.name || 'U')[0]}
                    </div>
                  )}
                  <div>
                    <div className="font-extrabold text-slate-900 text-sm">{u.name}</div>
                    <div className="text-slate-500">{u.email} • স্ট্যাটাস: <strong>{u.status}</strong></div>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(u)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> বিস্তারিত
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', u.id), { status: 'approved' });
                      notify('অনুমোদিত হয়েছে');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer"
                  >
                    অনুমোদন
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', u.id), { status: 'blocked' });
                      notify('ব্লক করা হয়েছে');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold cursor-pointer"
                  >
                    ব্লক
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit Card Modal */}
      {editingCard && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl">
            <h3 className="font-extrabold text-base">কার্ড ইডিট করুন</h3>
            <input value={editingCard.japanese || ''} onChange={(e) => setEditingCard({ ...editingCard, japanese: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border text-sm" placeholder="জাপানি" />
            <input value={editingCard.kanji || ''} onChange={(e) => setEditingCard({ ...editingCard, kanji: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border text-sm" placeholder="কাঞ্জি" />
            <input value={editingCard.bengali || ''} onChange={(e) => setEditingCard({ ...editingCard, bengali: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border text-sm" placeholder="বাংলা অর্থ" />
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={async () => {
                  await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_cards', editingCard.id), {
                    japanese: editingCard.japanese,
                    kanji: editingCard.kanji,
                    bengali: editingCard.bengali
                  });
                  setEditingCard(null);
                  notify('কার্ড আপডেট হয়েছে');
                }}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs cursor-pointer"
              >
                সংরক্ষণ
              </button>
              <button type="button" onClick={() => setEditingCard(null)} className="px-4 py-2.5 rounded-xl bg-slate-100 font-bold text-xs cursor-pointer">
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit JFT Modal */}
      {editingJft && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-3 shadow-2xl">
            <h3 className="font-extrabold text-base">JFT প্রশ্ন ইডিট করুন</h3>
            <input value={editingJft.question || ''} onChange={(e) => setEditingJft({ ...editingJft, question: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border text-sm" placeholder="প্রশ্ন" />
            <input
              value={(editingJft.options || []).join(', ')}
              onChange={(e) => setEditingJft({ ...editingJft, options: e.target.value.split(',').map((s) => s.trim()) })}
              className="w-full px-3.5 py-2 rounded-xl border text-sm"
              placeholder="অপশন ১, অপশন ২, অপশন ৩"
            />
            <input value={editingJft.explanation || ''} onChange={(e) => setEditingJft({ ...editingJft, explanation: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border text-sm" placeholder="ব্যাখ্যা" />
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={async () => {
                  await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions', editingJft.id), {
                    question: editingJft.question,
                    options: editingJft.options,
                    explanation: editingJft.explanation
                  });
                  setEditingJft(null);
                  notify('JFT প্রশ্ন আপডেট হয়েছে');
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs cursor-pointer"
              >
                সংরক্ষণ
              </button>
              <button type="button" onClick={() => setEditingJft(null)} className="px-4 py-2.5 rounded-xl bg-slate-100 font-bold text-xs cursor-pointer">
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Interview Modal */}
      {editingVi && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-3 shadow-2xl">
            <h3 className="font-extrabold text-base">ভাইবা প্রশ্ন ইডিট করুন</h3>
            <input type="number" value={editingVi.order || 1} onChange={(e) => setEditingVi({ ...editingVi, order: Number(e.target.value) })} className="w-full px-3.5 py-2 rounded-xl border text-sm" placeholder="সিরিয়াল" />
            <input value={editingVi.question || ''} onChange={(e) => setEditingVi({ ...editingVi, question: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border text-sm" placeholder="প্রশ্ন" />
            <input value={editingVi.bengali || ''} onChange={(e) => setEditingVi({ ...editingVi, bengali: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border text-sm" placeholder="বাংলা অর্থ" />
            <input value={editingVi.modelAnswer || ''} onChange={(e) => setEditingVi({ ...editingVi, modelAnswer: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border text-sm" placeholder="আদর্শ উত্তর" />
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={async () => {
                  await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions', editingVi.id), {
                    order: Number(editingVi.order) || 1,
                    question: editingVi.question,
                    bengali: editingVi.bengali,
                    modelAnswer: editingVi.modelAnswer
                  });
                  setEditingVi(null);
                  notify('ভাইবা প্রশ্ন আপডেট হয়েছে');
                }}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs cursor-pointer"
              >
                সংরক্ষণ
              </button>
              <button type="button" onClick={() => setEditingVi(null)} className="px-4 py-2.5 rounded-xl bg-slate-100 font-bold text-xs cursor-pointer">
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base">{selectedStudent.name} — বিস্তারিত ইতিহাস</h3>
              <button type="button" onClick={() => setSelectedStudent(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="p-3 rounded-2xl bg-orange-50">
                <div className="text-slate-500">আজকের অনুশীলন</div>
                <div className="text-lg font-extrabold text-orange-700">{selectedStudent.todayPractice || 0}</div>
              </div>
              <div className="p-3 rounded-2xl bg-purple-50">
                <div className="text-slate-500">মোট চেষ্টা</div>
                <div className="text-lg font-extrabold text-purple-700">{selectedStudent.totalAttempts || 0}</div>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50">
                <div className="text-slate-500">গড় স্কোর</div>
                <div className="text-lg font-extrabold text-emerald-700">{selectedStudent.avgScore || 0}%</div>
              </div>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
              <div className="font-extrabold text-slate-700">সাম্প্রতিক পরীক্ষা ও অনুশীলন</div>
              {(selectedStudent.recentPractice || []).length === 0 ? (
                <div className="text-slate-400">কোনো ইতিহাস নেই।</div>
              ) : (
                (selectedStudent.recentPractice || []).map((item, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-50 border flex justify-between">
                    <span className="font-bold">{item.title}</span>
                    <span className="text-slate-600">{item.score} • {item.date}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// SETTINGS MODAL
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

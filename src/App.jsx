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
  onSnapshot,
  query,
  where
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
  KeyRound,
  Image as ImageIcon,
  AlertTriangle,
  Pencil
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
  { id: 'preint', name: 'Pre-Intermediate (A2/B1)', bn: 'বই/অংশ ৪: Pre-Intermediate (A2/B1)', desc: '১৮টি লেসন • ভোকাবুলারি ও কাঞ্জি', badge: '4', color: 'bg-sky-600' },
  { id: 'all_kanji', name: 'ইরোদরি অল কাঞ্জি', bn: 'বই/অংশ ৫: ইরোদরি অল কাঞ্জি', desc: 'সকল কাঞ্জি একসাথে', badge: '漢', color: 'bg-amber-600' }
];

const LESSONS = Array.from({ length: 18 }, (_, i) => i + 1);

const THREE_BOOKS = [
  { id: 'starter', name: 'Starter (A1)' },
  { id: 'elem1', name: 'Elementary 1 (A2 পার্ট ১)' },
  { id: 'elem2', name: 'Elementary 2 (A2)' }
];

const JFT_SECTIONS = [
  { id: 'all', label: 'সকল সেকশন (৪টি সেকশন)' },
  { id: 'vocab_script', label: 'লিপি ও শব্দভাণ্ডার (কান্জি/ভোকাবুলারি)' },
  { id: 'conv_grammar', label: 'কথোপকথন ও ব্যাকরণ (গ্রামার)' },
  { id: 'listening', label: 'শ্রবণ দক্ষতা (লিসেনিং)' },
  { id: 'reading', label: 'পাঠ বোধগম্যতা (রিডিং)' }
];

const FALLBACK_CARDS = [
  { id: 'fc1', level: 'starter', lesson: 1, type: 'vocab', japanese: 'こんにちは', reading: 'こんにちは', kanji: '今日は', bengali: 'নমস্কার / হ্যালো', exampleSentence: 'こんにちは、おげんきですか。' },
  { id: 'fc2', level: 'starter', lesson: 1, type: 'vocab', japanese: 'ありがとう', reading: 'ありがとう', kanji: '有り難う', bengali: 'ধন্যবাদ', exampleSentence: 'ありがとうございます。' },
  { id: 'fc3', level: 'starter', lesson: 1, type: 'vocab', japanese: 'わたし', reading: 'わたし', kanji: '私', bengali: 'আমি', exampleSentence: 'わたしはがくせいです。' },
  { id: 'fc4', level: 'starter', lesson: 1, type: 'vocab', japanese: 'すみません', reading: 'すみません', kanji: '', bengali: 'দুঃখিত / ক্ষমা করবেন', exampleSentence: 'すみません、えきはどこですか。' },
  { id: 'fc5', level: 'starter', lesson: 1, type: 'kanji', japanese: '日本', reading: 'にほん', kanji: '日本', bengali: 'জাপান', exampleSentence: 'にほんへいきます。' },
  { id: 'fc6', level: 'starter', lesson: 1, type: 'kanji', japanese: '先生', reading: 'せんせい', kanji: '先生', bengali: 'শিক্ষক', exampleSentence: 'せんせいはやさしいです。' }
];

const FALLBACK_CONVERSATIONS = [
  { id: 'conv1', level: 'starter', lesson: 1, topic: 'প্রাথমিক পরিচয় দেওয়া', japanese: 'わたしはバングラデシュから来ました。', bengali: 'আমি বাংলাদেশ থেকে এসেছি।' },
  { id: 'conv2', level: 'starter', lesson: 1, topic: 'প্রাথমিক পরিচয় দেওয়া', japanese: 'はじめまして。おなまえはなんですか。', bengali: 'প্রথম সাক্ষাৎ। আপনার নাম কী?' },
  { id: 'conv3', level: 'starter', lesson: 2, topic: 'দোকানে কেনাকাটা', japanese: 'これはいくらですか。', bengali: 'এটার দাম কত?' }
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
// HELPERS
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
    const url = String(audioUrl || '').trim();
    if (url && (url.startsWith('http') || url.startsWith('/'))) {
      const audio = new Audio(url);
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
  return { matched, missing: missing.slice(0, 6) };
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
  const [interviewQuestions, setInterviewQuestions] = useState([]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedLevel, setSelectedLevel] = useState('starter');
  const [selectedLesson, setSelectedLesson] = useState(1);
  const [toast, setToast] = useState(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [furiganaEnabled, setFuriganaEnabled] = useState(true);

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
    const onErr = (label) => (err) => console.error(`Firestore ${label} error:`, err);
    const u1 = onSnapshot(collection(db, ...base, 'bnl_users'), (s) => setUsersList(s.docs.map((d) => ({ id: d.id, ...d.data() }))), onErr('bnl_users'));
    const u2 = onSnapshot(collection(db, ...base, 'bnl_cards'), (s) => setCards(s.docs.map((d) => ({ id: d.id, ...d.data() }))), onErr('bnl_cards'));
    const u3 = onSnapshot(collection(db, ...base, 'bnl_conversations'), (s) => setConversations(s.docs.map((d) => ({ id: d.id, ...d.data() }))), onErr('bnl_conversations'));
    const u4 = onSnapshot(collection(db, ...base, 'bnl_interview_questions'), (s) => setInterviewQuestions(s.docs.map((d) => ({ id: d.id, ...d.data() }))), onErr('bnl_interview_questions'));
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [firebaseUser]);

  const currentUserRecord = useMemo(() => {
    if (!isLoggedIn || !sessionEmail) return null;
    return usersList.find((u) => (u.email || '').toLowerCase() === sessionEmail.toLowerCase()) || null;
  }, [usersList, sessionEmail, isLoggedIn]);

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
    if (!emailClean || !passClean) return setAuthError('ইমেইল এবং পাসওয়ার্ড লিখুন।');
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
          learnedCardIds: [],
          wrongCardIds: [],
          recentPractice: [],
          createdAt: new Date().toISOString()
        });
        setSessionEmail(emailClean);
        setIsLoggedIn(true);
        try { localStorage.setItem(SESSION_STORAGE_KEY, emailClean); } catch {}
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
            try { localStorage.setItem(SESSION_STORAGE_KEY, emailClean); } catch {}
            return;
          }
          return setAuthError('এই ইমেইলে কোনো একাউন্ট পাওয়া যায়নি।');
        }
        if (existing.password !== passClean) return setAuthError('পাসওয়ার্ড ভুল হয়েছে।');
        setSessionEmail(emailClean);
        setIsLoggedIn(true);
        try { localStorage.setItem(SESSION_STORAGE_KEY, emailClean); } catch {}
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
    try { localStorage.removeItem(SESSION_STORAGE_KEY); } catch {}
    setFormPassword('');
    setFormConfirmPassword('');
    setShowSettingsModal(false);
    setActiveTab('dashboard');
  };

  if (authLoading) {
    return <div className="min-h-screen bg-[#0c1e3e] flex items-center justify-center text-white font-bold">লোড হচ্ছে...</div>;
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0b1b36] via-[#122b54] to-[#0f3460] flex items-center justify-center p-4">
        <div className="w-full max-w-5xl grid md:grid-cols-12 bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/20">
          <div className="md:col-span-7 bg-gradient-to-br from-[#0f2952] to-[#1d4ed8] text-white p-8 md:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-2xl font-bold border border-white/20">ビ</div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold">ビジョイ日本語ラボ</h1>
                  <p className="text-blue-200 text-sm">Bijoy Nihongo Lab • জাপানি লার্নিং প্ল্যাটফর্ম</p>
                </div>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 border border-white/15 space-y-3 text-sm">
                <h2 className="text-lg font-bold text-amber-300">ビジョイ日本語ラボ-এ স্বাগতম!</h2>
                <p>Starter (A1) থেকে Pre-Intermediate পর্যন্ত ৭২টি লেসন, লেসনভিত্তিক কনভারসেশন, JFT- Mock Test ও ভাইবা অনুশীলন।</p>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs text-blue-200">
              <Lock className="w-4 h-4 text-amber-300" />
              <span>নিরাপত্তা নীতি: এডমিন অনুমোদনের পর সকল লেসন উন্মুক্ত হবে।</span>
            </div>
          </div>

          <div className="md:col-span-5 p-8 md:p-10 flex flex-col justify-center bg-slate-50">
            <div className="flex bg-slate-200/80 p-1 rounded-xl mb-6">
              <button type="button" onClick={() => { setAuthMode('login'); setAuthError(''); }} className={`flex-1 py-2.5 text-sm font-bold rounded-lg cursor-pointer ${authMode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}>
                লগইন করুন
              </button>
              <button type="button" onClick={() => { setAuthMode('register'); setAuthError(''); }} className={`flex-1 py-2.5 text-sm font-bold rounded-lg cursor-pointer ${authMode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}>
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
                  <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="যেমন: মো: বিজয় হোসেন" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ইমেইল / জিমেইল</label>
                <input type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="example@gmail.com" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">পাসওয়ার্ড</label>
                <input type="password" value={formPassword} onChange={(e) => setFormPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
              </div>
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">পাসওয়ার্ড নিশ্চিত করুন</label>
                  <input type="password" value={formConfirmPassword} onChange={(e) => setFormConfirmPassword(e.target.value)} placeholder="পাসওয়ার্ডটি আবার লিখুন" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
                </div>
              )}
              <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg cursor-pointer">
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
    <div className="min-h-screen bg-[#f0f5fb] text-slate-800 flex flex-col">
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-semibold flex items-center gap-2 ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}>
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
            <NavTab icon={<ImageIcon className="w-4 h-4" />} label="ইরোদরি অল ইমেজ মক টেস্ট" active={activeTab === 'irodori_img'} onClick={() => setActiveTab('irodori_img')} />
            <NavTab icon={<Mic className="w-4 h-4" />} label="ভাইবা (Voice Interview)" active={activeTab === 'interview'} onClick={() => setActiveTab('interview')} />
            <NavTab icon={<Sparkles className="w-4 h-4" />} label="হিরাগানা-কাতাকানা" active={activeTab === 'kana'} onClick={() => setActiveTab('kana')} />
            {isAdmin && <NavTab icon={<Shield className="w-4 h-4" />} label="এডমিন প্যানেল" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />}
          </nav>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setShowSettingsModal(true)} className="flex items-center gap-2 bg-[#163059] hover:bg-[#1d3e72] px-3 py-1.5 rounded-full border border-white/15 text-sm cursor-pointer">
              {currentUserRecord?.photoUrl ? (
                <img src={currentUserRecord.photoUrl} alt="Profile" className="w-6 h-6 rounded-full object-cover border border-white/30" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">{(currentUserRecord?.name || 'U')[0]}</div>
              )}
              <span className="max-w-[120px] truncate hidden sm:inline font-medium">{currentUserRecord?.name || sessionEmail}</span>
              <Settings className="w-3.5 h-3.5 text-blue-200" />
            </button>
            <button type="button" onClick={handleLogout} className="flex items-center gap-1.5 bg-rose-600/90 hover:bg-rose-600 px-3 py-1.5 rounded-full text-xs font-bold text-white cursor-pointer">
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">লগআউট</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        <ViewErrorBoundary fallbackTitle="এই পেজটি লোড হতে সমস্যা হয়েছে">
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
            <JftMockTestView
              user={currentUserRecord}
              updateUserDoc={updateUserDoc}
              notify={notify}
              furiganaEnabled={furiganaEnabled}
              setFuriganaEnabled={setFuriganaEnabled}
            />
          )}
          {activeTab === 'irodori_img' && (
            <IrodoriImageMockTestView
              user={currentUserRecord}
              updateUserDoc={updateUserDoc}
              notify={notify}
              furiganaEnabled={furiganaEnabled}
              setFuriganaEnabled={setFuriganaEnabled}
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
              interviewQuestions={interviewQuestions}
              notify={notify}
            />
          )}
        </ViewErrorBoundary>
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

// ==========================================
// NAV TAB & DASHBOARD VIEW
// ==========================================
function NavTab({ icon, label, active, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${active ? 'bg-white text-[#0b1f3f] shadow-sm' : 'text-blue-100 hover:text-white'}`}>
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-amber-200 text-xs font-extrabold"><Flame className="w-3.5 h-3.5" /> Irodori ৭২ লেসন প্রোগ্রাম</div>
          <h1 className="text-2xl md:text-3xl font-extrabold">স্বাগতম, {user?.name || 'শিক্ষার্থী'}!</h1>
          <p className="text-xs text-blue-100">Starter (A1) থেকে Pre-Intermediate পর্যন্ত ভোকাবুলারি, কাঞ্জি, কনভারসেশন ও JFT- Mock Test।</p>
        </div>
        <button type="button" onClick={() => onOpenBook('starter', 1)} className="px-5 py-3 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-extrabold text-sm shadow cursor-pointer flex items-center gap-2">
          <Play className="w-4 h-4" /> শুরু করুন: লেসন ১
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-orange-600"><Flame className="w-4 h-4" /> আজকের অনুশীলন</div><div className="text-3xl font-extrabold text-slate-900 mt-1.5">{user?.todayPractice || 0} টি</div></div>
        <div className="bg-white rounded-2xl p-5 border shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-purple-600"><Target className="w-4 h-4" /> মোট চেষ্টা</div><div className="text-3xl font-extrabold text-slate-900 mt-1.5">{user?.totalAttempts || 0} বার</div></div>
        <div className="bg-white rounded-2xl p-5 border shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-emerald-600"><Trophy className="w-4 h-4" /> গড় স্কোর</div><div className="text-3xl font-extrabold text-slate-900 mt-1.5">{user?.avgScore || 0}%</div></div>
        <div className="bg-white rounded-2xl p-5 border shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-blue-600"><CheckCircle2 className="w-4 h-4" /> সম্পন্ন মডিউল</div><div className="text-3xl font-extrabold text-slate-900 mt-1.5">{learnedCount} / {totalCards}</div></div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {BOOK_PARTS.map((book) => (
          <div key={book.id} onClick={() => onOpenBook(book.id, 1)} className="bg-white rounded-3xl p-6 border hover:border-blue-400 shadow-sm space-y-3 cursor-pointer transition">
            <div className={`w-10 h-10 rounded-xl ${book.color} text-white flex items-center justify-center font-extrabold`}>{book.badge}</div>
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
// LEARN VIEW (শিখি)
// ==========================================
function LearnView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [cardType, setCardType] = useState('vocab');
  const [direction, setDirection] = useState('ja2bn');
  const [flipped, setFlipped] = useState(false);
  const [idx, setIdx] = useState(0);

  const weakIds = useMemo(() => new Set(user?.wrongCardIds || []), [user?.wrongCardIds]);
  const learnedIds = useMemo(() => new Set(user?.learnedCardIds || []), [user?.learnedCardIds]);

  const deck = useMemo(() => {
    const source = cards.length ? cards : FALLBACK_CARDS;
    if (cardType === 'weak') {
      const weakList = source.filter((c) => weakIds.has(c.id));
      return weakList.length ? weakList : source.slice(0, 10);
    }
    if (cardType === 'all_kanji') {
      const allKanji = source.filter((c) => (c.type || 'vocab') === 'kanji');
      return allKanji.length ? allKanji : source;
    }
    const exact = source.filter(
      (c) => (c.level || 'starter') === level && Number(c.lesson || 1) === Number(lesson) && (c.type || 'vocab') === cardType
    );
    if (exact.length) return exact;
    const byLesson = source.filter((c) => (c.level || 'starter') === level && Number(c.lesson || 1) === Number(lesson));
    if (byLesson.length) return byLesson;
    return source;
  }, [cards, level, lesson, cardType, weakIds]);

  useEffect(() => {
    setIdx(0);
    setFlipped(false);
  }, [level, lesson, cardType]);

  const cur = deck[idx] || deck[0];

  const displayCard = useMemo(() => {
    if (!cur) return { mainJa: '-', kanjiLabel: '-', readingLabel: '-', bnLabel: '-' };
    const isNumberedReading = /^\d+\./.test(String(cur.japanese || '').trim());
    const readingHasKanji = /[\u4e00-\u9faf]/.test(String(cur.reading || ''));
    const kanjiIsBengali = /[\u0980-\u09ff]/.test(String(cur.kanji || ''));
    if (isNumberedReading && readingHasKanji && kanjiIsBengali) {
      return {
        mainJa: cur.reading,
        kanjiLabel: cur.japanese.replace(/^\d+\.\s*/, ''),
        readingLabel: cur.japanese.replace(/^\d+\.\s*/, ''),
        bnLabel: cur.kanji
      };
    }
    return {
      mainJa: cur.japanese || '-',
      kanjiLabel: cur.kanji || '-',
      readingLabel: cur.reading || cur.japanese || '-',
      bnLabel: cur.bengali || '-'
    };
  }, [cur]);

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
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-3.5 py-2 rounded-xl border border-blue-300 text-xs font-bold bg-white">
            {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => setLesson(Number(e.target.value))} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setCardType('vocab')} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${cardType === 'vocab' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>ভোকাবুলারি</button>
          <button type="button" onClick={() => setCardType('kanji')} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${cardType === 'kanji' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>কাঞ্জি</button>
          <button type="button" onClick={() => setCardType('all_kanji')} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${cardType === 'all_kanji' ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700'}`}>ইরোদরি অল কাঞ্জি</button>
          <button type="button" onClick={() => setCardType('weak')} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${cardType === 'weak' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'}`}>পারিনি ({weakIds.size})</button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
          <span>কার্ড {deck.length ? `${idx + 1} / ${deck.length}` : '0 / 0'}</span>
          <button type="button" onClick={() => { setDirection((d) => (d === 'ja2bn' ? 'bn2ja' : 'ja2bn')); setFlipped(false); }} className="px-3.5 py-1.5 rounded-full bg-white border border-blue-200 text-blue-700 font-extrabold cursor-pointer">
            {direction === 'ja2bn' ? 'জাপানি → বাংলা' : 'বাংলা → জাপানি'}
          </button>
        </div>

        <div onClick={() => setFlipped((f) => !f)} className="bg-white rounded-3xl p-10 border-2 border-slate-200 hover:border-blue-400 shadow-sm min-h-[280px] flex flex-col items-center justify-center text-center space-y-4 cursor-pointer transition">
          {cardType === 'all_kanji' ? (
            <>
              <div className="text-5xl sm:text-6xl font-extrabold text-slate-900">{displayCard.mainJa}</div>
              {cur?.exampleSentence && (
                <div className="px-4 py-2.5 rounded-2xl bg-slate-50 border text-base font-bold text-slate-800 max-w-lg">
                  {cur.exampleSentence}
                </div>
              )}
              {flipped ? (
                <div className="text-2xl sm:text-3xl font-extrabold text-blue-700">{displayCard.bnLabel}</div>
              ) : (
                <div className="text-xs text-slate-400 font-semibold">বাংলা অর্থ দেখতে কার্ডে ক্লিক করুন</div>
              )}
            </>
          ) : !flipped ? (
            <>
              <div className="text-5xl sm:text-6xl font-extrabold text-slate-900">{direction === 'ja2bn' ? displayCard.mainJa : displayCard.bnLabel}</div>
              {direction === 'ja2bn' && <span className="px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">রিডিং / কাঞ্জি: {displayCard.kanjiLabel}</span>}
              <div className="text-xs text-slate-400 font-semibold">{direction === 'ja2bn' ? 'বাংলা অর্থ দেখতে কার্ডে ক্লিক করুন' : 'জাপানি শব্দ দেখতে কার্ডে ক্লিক করুন'}</div>
            </>
          ) : (
            <>
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-700">{direction === 'ja2bn' ? displayCard.bnLabel : displayCard.mainJa}</div>
              <div className="text-sm font-bold text-slate-600">রিডিং: {displayCard.readingLabel} • কাঞ্জি: {displayCard.mainJa}</div>
              {cur?.exampleSentence && <div className="p-3 rounded-2xl bg-slate-50 border text-xs text-slate-700 max-w-lg">{cur.exampleSentence}</div>}
            </>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <button type="button" onClick={() => { setFlipped(false); setIdx((i) => (i - 1 + deck.length) % deck.length); }} className="py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs cursor-pointer">আগেরটি</button>
          <button type="button" onClick={() => speakTTS(displayCard.mainJa)} className="py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs cursor-pointer flex items-center justify-center gap-1"><Volume2 className="w-4 h-4" /> শুনুন</button>
          <button type="button" onClick={() => markStatus('weak')} className="py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer">পারিনি</button>
          <button type="button" onClick={() => markStatus('learned')} className="py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs cursor-pointer">শিখেছি</button>
          <button type="button" onClick={() => { setFlipped(false); setIdx((i) => (i + 1 < deck.length ? i + 1 : 0)); }} className="col-span-2 sm:col-span-1 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold text-xs cursor-pointer">পরেরটি</button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// CONVERSATION VIEW
// ==========================================
function ConversationView({ conversations, user, updateUserDoc, notify }) {
  const [convLevel, setConvLevel] = useState('all');
  const [convLesson, setConvLesson] = useState('all');
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState('learn');
  const [listening, setListening] = useState(false);
  const [spoken, setSpoken] = useState('');
  const [score, setScore] = useState(null);
  const [matchedTokens, setMatchedTokens] = useState([]);
  const [missed, setMissed] = useState([]);
  const [audioUrl, setAudioUrl] = useState('');
  const [recording, setRecording] = useState(false);
  const [examAttempts, setExamAttempts] = useState(0);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const mrRef = useRef(null);
  const chunksRef = useRef([]);

  const list = useMemo(() => {
    const all = conversations && conversations.length ? conversations : FALLBACK_CONVERSATIONS;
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

  const resetCurrent = () => {
    setSpoken('');
    setScore(null);
    setMatchedTokens([]);
    setMissed([]);
    setAudioUrl('');
    setExamSubmitted(false);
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
      setMissed(breakdown.missing);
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

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl p-3 border flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <select value={convLevel} onChange={(e) => setConvLevel(e.target.value)} className="px-3.5 py-2 rounded-2xl border border-blue-200 text-xs font-extrabold bg-white">
            <option value="all">সব বই / লেভেল</option>
            {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={convLesson} onChange={(e) => setConvLesson(e.target.value)} className="px-3.5 py-2 rounded-2xl border text-xs font-extrabold bg-white">
            <option value="all">সব লেসন (১–১৮)</option>
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
          <button type="button" onClick={() => { setMode('learn'); setExamSubmitted(false); }} className={`px-4 py-2 rounded-2xl text-xs font-extrabold cursor-pointer ${mode === 'learn' ? 'bg-[#0b1f3f] text-white' : 'bg-slate-100 text-slate-700'}`}>শিখি • শুনুন এবং বলুন</button>
          <button type="button" onClick={() => { setMode('oral_exam'); setExamSubmitted(false); }} className={`px-4 py-2 rounded-2xl text-xs font-extrabold cursor-pointer ${mode === 'oral_exam' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>অনুশীলন করি • মৌখিক পরীক্ষা</button>
        </div>
        <span className="text-xs font-bold text-slate-500 px-2">মডিউল {Math.floor(idx / 5) + 1} • পাঠ {list.length ? `${idx + 1} / ${list.length}` : '0 / 0'}</span>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-3 bg-white rounded-3xl p-4 border space-y-2 max-h-[620px] overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b">
            <span className="text-xs font-extrabold text-slate-800">চ্যাপ্টার ও পাঠসমূহ</span>
            <span className="text-[11px] font-bold text-blue-600">{list.length}টি</span>
          </div>
          {list.map((item, i) => (
            <button key={item.id || i} type="button" onClick={() => { setIdx(i); resetCurrent(); }} className={`w-full text-left p-3 rounded-2xl border text-xs transition cursor-pointer ${i === idx ? 'bg-blue-50 border-blue-500 text-slate-900 shadow-sm' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'}`}>
              <div className="font-extrabold text-blue-700">{i + 1}। {item.topic || item.chapter || 'কনভারসেশন'}</div>
              <div className="truncate text-slate-600 mt-0.5">{item.bengali}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border space-y-5">
          {cur && (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold text-blue-600">{mode === 'learn' ? 'শিখি • শুনুন এবং বলুন' : 'অনুশীলন করি • শুনে উত্তর দিন'}</div>
                  <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">{cur.topic || 'প্রাথমিক পরিচয় দেওয়া'}</h2>
                  <div className="text-xs text-slate-500 mt-0.5">পাঠ {idx + 1} / {list.length}</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-extrabold">মডিউল {Math.floor(idx / 5) + 1}</span>
              </div>

              {mode === 'learn' ? (
                <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-emerald-800">আদর্শ উত্তর (কান দিয়ে শুনে শিখুন)</span>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => playAudio(cur.japanese, cur.audioUrl, 1.0)} className="px-3.5 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold cursor-pointer flex items-center gap-1"><Volume2 className="w-3.5 h-3.5" /> উত্তর শুনুন</button>
                      <button type="button" onClick={() => playAudio(cur.japanese, cur.audioUrl, 0.8)} className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold cursor-pointer">ধীরে (০.৮x)</button>
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900">{cur.japanese}</div>
                  <div className="text-sm font-bold text-slate-700">{cur.bengali}</div>
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
                  <div className="text-xs font-extrabold text-blue-700">মৌখিক পরীক্ষা (অডিও শুনে উত্তর দিন)</div>
                  <div className="text-lg font-extrabold text-slate-900">নিচের বাটনে চাপ দিয়ে প্রশ্নটি শুনুন, তারপর নিজে জাপানিতে উত্তর দিন।</div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => playAudio(cur.japanese, cur.audioUrl, 1.0)} className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer flex items-center gap-1.5"><Volume2 className="w-4 h-4" /> প্রশ্ন শুনুন</button>
                    <button type="button" onClick={() => playAudio(cur.japanese, cur.audioUrl, 0.8)} className="px-4 py-2.5 rounded-2xl bg-white border border-blue-200 text-blue-700 text-xs font-extrabold cursor-pointer">ধীরে শুনুন (০.৮x)</button>
                  </div>
                </div>
              )}

              <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 text-center space-y-3">
                {mode === 'oral_exam' && <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">দৈনিক পরীক্ষা • আজকের চেষ্টা: {examAttempts} / ৩ বার</span>}
                <div className="text-sm font-extrabold text-slate-800">{mode === 'learn' ? 'এবার জাপানি কথাটি বলুন।' : 'পরীক্ষার জন্য জাপানিতে উত্তর দিন।'}</div>
                <button type="button" onClick={listening ? () => setListening(false) : startVoice} className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center text-white shadow-lg cursor-pointer ${listening ? 'bg-slate-800 animate-pulse' : 'bg-rose-500 hover:bg-rose-600'}`}>
                  {listening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                </button>
                <div className="flex justify-center gap-2 flex-wrap pt-1">
                  <button type="button" onClick={toggleRecord} className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">{recording ? 'Stop' : 'Record'}</button>
                  {audioUrl && <audio src={audioUrl} controls className="h-8" />}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={resetCurrent} className="py-3 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5"><RotateCcw className="w-4 h-4" /> আবার চেষ্টা করি</button>
                <button type="button" onClick={() => { setIdx((i) => (i + 1 < list.length ? i + 1 : 0)); resetCurrent(); }} className="py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5"><span>{mode === 'learn' ? 'পরের কথা' : 'পরের প্রশ্ন'}</span><ChevronRight className="w-4 h-4" /></button>
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-3 bg-white rounded-3xl p-5 border space-y-3">
          <div className="text-xs font-extrabold text-slate-800">{mode === 'learn' ? 'আপনার কথার মূল্যায়ন' : 'পরীক্ষা জমার অবস্থা'}</div>
          {score === null ? (
            <div className="text-xs text-slate-500 bg-slate-50 rounded-2xl p-4 leading-relaxed">মাইক্রোফোনে কথা বললে এখানে স্কোর, কোন শব্দ বলেছেন এবং কোন শব্দ বাদ পড়েছে তা দেখাবে।</div>
          ) : (
            <div className="space-y-2.5 text-xs">
              <div className="p-4 rounded-2xl bg-blue-50 text-center">
                <div className="text-3xl font-extrabold text-blue-700">{score}%</div>
                <div className="text-blue-600 font-bold mt-0.5">{examSubmitted ? 'পরীক্ষা মূল্যায়ন সম্পন্ন' : 'উচ্চারণ মিল'}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border"><strong>আপনি বলেছেন:</strong> {spoken || '-'}</div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <div className="font-extrabold text-emerald-800">যে শব্দগুলো বলেছেন:</div>
                <div className="flex flex-wrap gap-1.5">
                  {matchedTokens.length ? matchedTokens.map((t, i) => <span key={i} className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold">{t}</span>) : <span className="text-emerald-700">মিলে যাওয়া শব্দ পাওয়া যায়নি</span>}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5">
                <div className="font-extrabold text-rose-800">যে শব্দগুলো বলেননি / বাদ পড়েছে:</div>
                <div className="flex flex-wrap gap-1.5">
                  {missed.length ? missed.map((t, i) => <span key={i} className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white font-bold">{t}</span>) : <span className="text-emerald-700 font-bold">সব শব্দই বলেছেন!</span>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// QUIZ VIEW
// ==========================================
function QuizView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [mode, setMode] = useState('ja2bn');
  const [cardType, setCardType] = useState('vocab');
  const [revisionOnly, setRevisionOnly] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);

  const wrongIds = useMemo(() => new Set(user?.wrongCardIds || []), [user?.wrongCardIds]);

  const pool = useMemo(() => {
    const source = cards.length ? cards : FALLBACK_CARDS;
    if (revisionOnly) {
      const wrongCards = source.filter((c) => wrongIds.has(c.id));
      return wrongCards.length ? wrongCards : [];
    }
    const matched = source.filter((c) => (c.level || 'starter') === level && Number(c.lesson) === Number(lesson) && (c.type || 'vocab') === cardType);
    return matched.length >= 4 ? matched : source;
  }, [cards, level, lesson, cardType, revisionOnly, wrongIds]);

  const questions = useMemo(() => shuffleArray(pool).slice(0, Math.min(25, pool.length)), [pool]);
  const cur = questions[qIdx] || questions[0];

  const getCardBn = (c) => {
    const bn = String(c?.bengali || '').trim();
    if (bn && /[\u0980-\u09ff]/.test(bn)) return bn;
    const kj = String(c?.kanji || '').trim();
    if (kj && /[\u0980-\u09ff]/.test(kj)) return kj;
    return bn || '-';
  };

  const options = useMemo(() => {
    if (!cur) return [];
    const optSource = cards.length ? cards : FALLBACK_CARDS;
    const poolForMode =
      mode === 'ja2bn'
        ? optSource.filter((x) => x.id !== cur.id && /[\u0980-\u09ff]/.test(String(x.bengali || x.kanji || '')))
        : optSource.filter((x) => x.id !== cur.id);
    const fallbackPool = optSource.filter((x) => x.id !== cur.id);
    const distractors = shuffleArray(poolForMode.length >= 3 ? poolForMode : fallbackPool).slice(0, 3);
    return shuffleArray([cur, ...distractors]);
  }, [cur, cards, mode]);

  const handlePick = async (opt) => {
    if (selected) return;
    setSelected(opt.id);
    const ok = opt.id === cur.id;
    const nextScore = ok ? score + 1 : score;
    if (ok) setScore(nextScore);

    const nextWrong = new Set(wrongIds);
    if (ok) nextWrong.delete(cur.id);
    else nextWrong.add(cur.id);

    const updates = { wrongCardIds: Array.from(nextWrong) };
    if (qIdx + 1 === questions.length) {
      const pct = Math.round((nextScore / questions.length) * 100);
      const history = [{ title: revisionOnly ? 'ভুল রিভিশন কুইজ' : `কুইজ (${level} L${lesson})`, score: `${pct}%`, date: new Date().toLocaleDateString('bn-BD') }, ...(user?.recentPractice || [])].slice(0, 15);
      Object.assign(updates, {
        todayPractice: (Number(user?.todayPractice) || 0) + 1,
        totalAttempts: (Number(user?.totalAttempts) || 0) + 1,
        avgScore: pct,
        recentPractice: history
      });
      notify(`কুইজ শেষ! স্কোর: ${pct}%`);
    }
    await updateUserDoc(updates);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => { setRevisionOnly(false); setQIdx(0); setSelected(null); setScore(0); }} className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${!revisionOnly ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>স্মার্ট কুইজ</button>
          <button type="button" onClick={() => { setRevisionOnly(true); setQIdx(0); setSelected(null); setScore(0); }} className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${revisionOnly ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'}`}>ভুল রিভিশন ({wrongIds.size})</button>
          <button type="button" onClick={() => setMode(mode === 'ja2bn' ? 'bn2ja' : 'ja2bn')} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer">{mode === 'ja2bn' ? 'জাপানি → বাংলা' : 'বাংলা → জাপানি'}</button>
        </div>
        <div className="flex gap-2 flex-wrap">
          <select value={level} onChange={(e) => { setRevisionOnly(false); setLevel(e.target.value); setQIdx(0); setSelected(null); }} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
            {BOOK_PARTS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={cardType} onChange={(e) => { setRevisionOnly(false); setCardType(e.target.value); setQIdx(0); setSelected(null); }} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
            <option value="vocab">ভোকাবুলারি</option>
            <option value="kanji">কাঞ্জি</option>
          </select>
          <select value={lesson} onChange={(e) => { setRevisionOnly(false); setLesson(Number(e.target.value)); setQIdx(0); setSelected(null); }} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
        </div>
      </div>

      {revisionOnly && questions.length === 0 ? (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border text-center space-y-3">
          <div className="text-lg font-extrabold text-emerald-700">কোনো ভুল প্রশ্ন বাকি নেই!</div>
          <p className="text-xs text-slate-500">আপনি সব ভুল প্রশ্ন সফলভাবে রিভিশন করে ফেলেছেন।</p>
        </div>
      ) : cur && (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border shadow-sm space-y-5 text-center">
          <div className="text-xs font-bold text-slate-400">
            {revisionOnly ? 'ভুল রিভিশন • ' : ''}প্রশ্ন {qIdx + 1} / {questions.length} • স্কোর: {score}
          </div>
          <div className="text-4xl font-extrabold text-slate-900">{mode === 'ja2bn' ? renderFuriganaText(cur.japanese, true) : getCardBn(cur)}</div>
          <button type="button" onClick={() => speakTTS(cur.japanese)} className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold cursor-pointer">🔊 উচ্চারণ শুনুন</button>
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
                  {mode === 'ja2bn' ? getCardBn(opt) : renderFuriganaText(opt.japanese, true)}
                </button>
              );
            })}
          </div>
          {selected && (
            <button type="button" onClick={() => { setSelected(null); setQIdx((i) => (i + 1 < questions.length ? i + 1 : 0)); }} className="px-6 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">
              পরের প্রশ্ন →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// JFT MOCK TEST VIEW (Fast Book-Based Query)
// ==========================================
function JftMockTestView({ user, updateUserDoc, notify, furiganaEnabled = true, setFuriganaEnabled }) {
  const [studentName, setStudentName] = useState(user?.name || '');
  const [selectedBook, setSelectedBook] = useState('starter');
  const [selectedChapters, setSelectedChapters] = useState([1, 2, 3, 4, 5]);
  const [section, setSection] = useState('all');

  const [jftQuestions, setJftQuestions] = useState([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);

  const [jftPassword, setJftPassword] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [configLoaded, setConfigLoaded] = useState(false);

  const [examQuestions, setExamQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [resultFilter, setResultFilter] = useState('all');
  const [examSignature, setExamSignature] = useState('');
  const hasInitializedRef = useRef(false);
  const lockedQuestionsRef = useRef([]);
  const certificateRef = useRef(null);

  useEffect(() => {
    if (user?.name) setStudentName((prev) => prev || user.name);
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
          setJftPassword('');
          setUnlocked(true);
        }
        setConfigLoaded(true);
      },
      (err) => {
        console.error('JFT config load error:', err);
        setUnlocked(true);
        setConfigLoaded(true);
      }
    );
    return () => unsub();
  }, []);

  const chaptersKey = useMemo(() => [...selectedChapters].sort((a, b) => a - b).join(','), [selectedChapters]);

  useEffect(() => {
    setQuestionsLoading(true);
    const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions');
    const q = query(colRef, where('book', '==', selectedBook));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setJftQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setQuestionsLoading(false);
      },
      (err) => {
        console.error('JFT query error:', err);
        setQuestionsLoading(false);
      }
    );
    return () => unsub();
  }, [selectedBook]);

  const filteredPool = useMemo(() => {
    const chapSet = new Set(chaptersKey ? chaptersKey.split(',').map(Number) : []);
    return (Array.isArray(jftQuestions) ? jftQuestions : []).filter((q) => {
      if (!q) return false;
      const chapOk = chapSet.size === 0 || chapSet.has(Number(q.lesson || 1));
      const secOk = section === 'all' || (q.section || 'vocab_script') === section;
      return chapOk && secOk;
    });
  }, [jftQuestions, chaptersKey, section]);

  const filterSignature = `${selectedBook}|${chaptersKey}|${section}`;

  useEffect(() => {
    if (filteredPool.length === 0) {
      if (filterSignature !== examSignature) {
        setExamSignature(filterSignature);
        setExamQuestions([]);
        setAnswers({});
        setSubmitted(false);
        setResultFilter('all');
      }
      return;
    }

    if (filterSignature !== examSignature || !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      lockedQuestionsRef.current = filteredPool;
      setExamSignature(filterSignature);
      setExamQuestions(filteredPool);
      setAnswers({});
      setSubmitted(false);
      setResultFilter('all');
      return;
    }

    if (lockedQuestionsRef.current.length !== filteredPool.length && !submitted && Object.keys(answers).length === 0) {
      lockedQuestionsRef.current = filteredPool;
      setExamQuestions(filteredPool);
    }
  }, [filterSignature, examSignature, filteredPool, submitted, answers]);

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

  const displayedQuestions = useMemo(() => {
    if (!submitted || resultFilter === 'all') return examQuestions.map((q, i) => ({ q, i }));
    return examQuestions.map((q, i) => ({ q, i })).filter(({ q, i }) => {
      const isCorrect = answers[q.id ?? i] === Number(q.correctIndex ?? 0);
      return resultFilter === 'correct' ? isCorrect : !isCorrect;
    });
  }, [examQuestions, answers, submitted, resultFilter]);

  const toggleChapter = (ch) => setSelectedChapters((prev) => (prev.includes(ch) ? prev.filter((x) => x !== ch) : [...prev, ch]));

  if (!configLoaded) {
    return (
      <div className="bg-white rounded-3xl p-10 border text-center text-slate-600 font-bold my-6">
        JFT- Mock Test কনফিগারেশন লোড হচ্ছে...
      </div>
    );
  }

  if (jftPassword && !unlocked) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border shadow-lg text-center space-y-4 my-8">
        <Lock className="w-10 h-10 text-blue-600 mx-auto" />
        <h2 className="text-xl font-extrabold">JFT- Mock Test লক করা আছে</h2>
        <input type="password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} placeholder="পাসওয়ার্ড লিখুন" className="w-full px-4 py-3 rounded-2xl border text-center font-bold text-sm" />
        <button type="button" onClick={() => { if (passwordInput.trim() === jftPassword.trim()) { setUnlocked(true); notify('আনলক হয়েছে!'); } else notify('ভুল পাসওয়ার্ড!', 'error'); }} className="w-full py-3 rounded-2xl bg-[#0b1f3f] text-white font-extrabold text-sm cursor-pointer">প্রবেশ করুন</button>
      </div>
    );
  }

  const handleSubmit = async () => {
    setSubmitted(true);
    setResultFilter('all');
    const history = [{ title: `JFT (${BOOK_PARTS.find((b) => b.id === selectedBook)?.name || selectedBook})`, score: `${stats.correct}/${stats.total} (${stats.pct}%)`, date: new Date().toLocaleDateString('bn-BD') }, ...(user?.recentPractice || [])].slice(0, 15);
    await updateUserDoc({ todayPractice: (Number(user?.todayPractice) || 0) + 1, totalAttempts: (Number(user?.totalAttempts) || 0) + 1, avgScore: stats.pct, recentPractice: history });
    notify(`পরীক্ষা জমা হয়েছে! স্কোর: ${stats.correct}/${stats.total}`);
  };

  const bookLabel = BOOK_PARTS.find((b) => b.id === selectedBook)?.name || selectedBook;
  const scaledScore = Math.round((stats.pct / 100) * 250);
  const passed = scaledScore >= 200;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-6 border space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">JFT- Mock Test ({bookLabel} • ১–১৮ অধ্যায়)</h1>
            <p className="text-xs text-slate-500">নাম লিখুন, বই, অধ্যায় ও সেকশন বেছে নিন</p>
          </div>
          <div className="flex items-center gap-2">
            {setFuriganaEnabled && (
              <button
                type="button"
                onClick={() => setFuriganaEnabled((v) => !v)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer border ${furiganaEnabled ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-100 text-slate-700 border-slate-300'}`}
              >
                ফুরিগানা: {furiganaEnabled ? 'ON' : 'OFF'}
              </button>
            )}
            <span className="px-3.5 py-1.5 rounded-full bg-slate-100 text-xs font-extrabold">উত্তর: {Object.keys(answers).length} / {examQuestions.length}</span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          <input value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="শিক্ষার্থীর নাম" className="px-4 py-2.5 rounded-xl border text-sm font-semibold" />
          <select value={selectedBook} onChange={(e) => setSelectedBook(e.target.value)} className="px-4 py-2.5 rounded-xl border text-sm font-bold bg-white">
            {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={section} onChange={(e) => setSection(e.target.value)} className="px-4 py-2.5 rounded-xl border text-sm font-bold bg-white">
            {JFT_SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
          {LESSONS.map((n) => (
            <button key={n} type="button" onClick={() => toggleChapter(n)} className={`py-2 rounded-xl text-xs font-extrabold cursor-pointer ${selectedChapters.includes(n) ? 'bg-[#0b1f3f] text-white' : 'bg-white border text-slate-700'}`}>
              {n}
            </button>
          ))}
        </div>

        <div className="flex gap-2 justify-end">
          <button type="button" onClick={() => { setExamQuestions((q) => shuffleArray(q)); notify('প্রশ্নগুলো এলোমেলো করা হয়েছে'); }} className="px-3.5 py-2 rounded-xl border font-bold text-xs bg-white cursor-pointer flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5" /> এলোমেলো করুন</button>
          <button type="button" onClick={() => { setAnswers({}); setSubmitted(false); setResultFilter('all'); }} className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 font-bold text-xs bg-rose-50 cursor-pointer">রিসেট</button>
        </div>
      </div>

      {submitted && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 border shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">মকটেস্ট ফলাফল সারসংক্ষেপ</h2>
              <span className="px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold">স্কোর: {stats.pct}% ({scaledScore}/250)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5"><div className="text-xs font-bold text-emerald-800">সঠিক উত্তর</div><div className="text-3xl font-extrabold text-emerald-700 mt-1">{stats.correct}</div></div>
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-5"><div className="text-xs font-bold text-rose-700">ভুল উত্তর</div><div className="text-3xl font-extrabold text-rose-600 mt-1">{stats.wrong}</div></div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5"><div className="text-xs font-bold text-slate-600">উত্তর দেওয়া হয়নি</div><div className="text-3xl font-extrabold text-slate-800 mt-1">{stats.unanswered}</div></div>
            </div>
          </div>

          <div className="rounded-3xl bg-amber-50/70 border border-amber-300 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-base"><AlertTriangle className="w-5 h-5 text-amber-600" /><span>আজকের ভুল ও দুর্বলতা বিশ্লেষণ</span></div>
              <span className="px-3.5 py-1 rounded-full bg-amber-200 text-amber-950 text-xs font-extrabold">মোট ভুল: {stats.wrong + stats.unanswered}</span>
            </div>
            {stats.wrongItems.slice(0, 6).map((item, idx) => (
              <div key={item.id || idx} className="p-3 rounded-2xl bg-white border border-amber-200 text-xs flex justify-between gap-2">
                <span className="font-bold text-slate-800">#{item._index + 1}: {item.question}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">{item._status === 'unanswered' ? 'উত্তর দেওয়া হয়নি' : 'ভুল উত্তর'}</span>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-3xl p-4 border flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button type="button" onClick={() => setResultFilter('all')} className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${resultFilter === 'all' ? 'bg-emerald-900 text-white' : 'bg-slate-100'}`}>সকল প্রশ্ন</button>
              <button type="button" onClick={() => setResultFilter('correct')} className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${resultFilter === 'correct' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700'}`}>সঠিক</button>
              <button type="button" onClick={() => setResultFilter('wrong')} className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${resultFilter === 'wrong' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'}`}>ভুল</button>
            </div>
            <button type="button" onClick={() => certificateRef.current?.scrollIntoView({ behavior: 'smooth' })} className="px-5 py-2.5 rounded-xl bg-amber-700 text-white text-xs font-extrabold cursor-pointer flex items-center gap-2"><Printer className="w-4 h-4" /> সার্টিফিকেট প্রিন্ট করুন</button>
          </div>
        </div>
      )}

      {questionsLoading ? (
        <div className="bg-white rounded-3xl p-10 border text-center text-slate-600 text-sm font-bold">
          প্রশ্ন লোড হচ্ছে...
        </div>
      ) : examQuestions.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border text-center text-slate-500 text-sm">এই বই/অধ্যায়/সেকশনে কোনো JFT প্রশ্ন পাওয়া যায়নি।</div>
      ) : (
        <div className="space-y-4">
          {displayedQuestions.map(({ q, i }) => {
            const qKey = q.id ?? i;
            const picked = answers[qKey];
            const correctIdx = Number(q.correctIndex ?? 0);
            const opts = Array.isArray(q.options) ? q.options : [];
            return (
              <div key={qKey} className="bg-white rounded-3xl p-6 border space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500">
                  <span>প্রশ্ন {i + 1} • অধ্যায় {q.lesson || 1} • {q.section || 'vocab_script'}</span>
                  <div className="flex items-center gap-2">
                    {(q.section === 'listening' || q.audioUrl) && (
                      <button
                        type="button"
                        onClick={() => playAudio(q.question, q.audioUrl || '')}
                        className="px-3 py-1 rounded-full bg-emerald-600 text-white cursor-pointer"
                      >
                        🔊 শুনুন
                      </button>
                    )}
                    {setFuriganaEnabled && (
                      <button
                        type="button"
                        onClick={() => setFuriganaEnabled((v) => !v)}
                        className={`px-3 py-1 rounded-full text-[11px] font-extrabold cursor-pointer border ${furiganaEnabled ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-300'}`}
                      >
                        ফুরিগানা {furiganaEnabled ? 'ON' : 'OFF'}
                      </button>
                    )}
                  </div>
                </div>
                {q.imageUrl && (
                  <img src={q.imageUrl} alt="Chart" className="max-h-72 rounded-2xl border mx-auto object-contain" />
                )}
                <div className="text-base sm:text-lg font-extrabold text-slate-900">{renderFuriganaText(q.question, furiganaEnabled)}</div>
                <div className="flex flex-col gap-2.5">
                  {opts.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isRight = optIdx === correctIdx;
                    let cls = 'bg-slate-50 border-slate-200 hover:border-blue-400';
                    if (submitted) {
                      if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                      else if (isPicked) cls = 'bg-rose-50 border-rose-500 text-rose-900';
                    } else if (isPicked) {
                      cls = 'bg-blue-50 border-blue-600 text-blue-900';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [qKey]: optIdx }))}
                        className={`w-full p-3.5 rounded-2xl border-2 text-left text-sm font-bold cursor-pointer ${cls}`}
                      >
                        {optIdx + 1}. {renderFuriganaText(opt, furiganaEnabled)}
                      </button>
                    );
                  })}
                </div>
                {submitted && q.explanation && (
                  <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
                    <strong>ব্যাখ্যা:</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {!submitted && (
            <div className="flex justify-center pt-2">
              <button type="button" onClick={handleSubmit} className="px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg cursor-pointer">
                পরীক্ষা জমা দিন ও ফলাফল দেখুন
              </button>
            </div>
          )}

          {submitted && (
            <div ref={certificateRef} className="bg-white rounded-3xl p-8 border-2 border-amber-300 shadow-lg space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
                <div>
                  <div className="text-xs font-extrabold text-blue-700">ビジョイ日本語ラボ • JFT-Basic Assessment Report</div>
                  <h3 className="text-xl font-extrabold text-slate-900">{studentName || 'শিক্ষার্থী'} — {bookLabel}</h3>
                </div>
                <span className={`px-4 py-1.5 rounded-full text-xs font-extrabold ${passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {scaledScore} / 250 • {passed ? 'A2.2 (A2) Pass' : 'আরও অনুশীলন প্রয়োজন'}
                </span>
              </div>
              <div className="text-center">
                <button type="button" onClick={() => window.print()} className="px-5 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">প্রিন্ট / PDF সংরক্ষণ</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// VOICE INTERVIEW VIEW (ভাইবা)
// ==========================================
function VoiceInterviewView({ interviewQuestions, notify }) {
  const sorted = useMemo(
    () => [...(interviewQuestions || [])].sort((a, b) => Number(a.order || 0) - Number(b.order || 0)),
    [interviewQuestions]
  );
  const [idx, setIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const [spoken, setSpoken] = useState('');
  const cur = sorted[idx] || sorted[0];

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('ব্রাউজারে ভয়েস সাপোর্ট নেই।', 'error');
    const rec = new SR();
    rec.lang = 'ja-JP';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => setSpoken(e.results?.[0]?.[0]?.transcript || '');
    rec.start();
  };

  return (
    <div className="space-y-5">
      {sorted.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border text-center text-slate-500 text-sm">এডমিন প্যানেল থেকে ভাইবা প্রশ্ন চার্ট যোগ করুন।</div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 bg-white rounded-3xl p-4 border space-y-2 max-h-[540px] overflow-y-auto">
            {sorted.map((q, i) => (
              <button key={q.id} type="button" onClick={() => { setIdx(i); setSpoken(''); }} className={`w-full text-left p-3.5 rounded-2xl border cursor-pointer ${i === idx ? 'bg-[#0b1f3f] text-white' : 'bg-slate-50'}`}>
                <div className="text-xs font-bold opacity-80">#{q.order || i + 1} • {q.category || 'ভাইবা'}</div>
                <div className="font-extrabold text-sm mt-1">{q.question}</div>
              </button>
            ))}
          </div>
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 border space-y-5">
            <div className="flex flex-wrap gap-2 justify-between items-center">
              <span className="text-xs font-extrabold text-blue-700">প্রশ্ন #{cur?.order || idx + 1}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => speakTTS(cur?.question || '')} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer">🔊 প্রশ্ন শুনুন</button>
                <button type="button" onClick={startVoice} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold cursor-pointer">{listening ? 'শুনছি...' : '🎤 উত্তর দিন'}</button>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
              <div className="text-xl font-extrabold">{cur?.question}</div>
              <div className="text-sm text-slate-700">{cur?.bengali}</div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm">
              <strong>আদর্শ উত্তর:</strong> {cur?.modelAnswer || '-'}
            </div>
            {spoken && (
              <div className="p-3 rounded-xl bg-slate-50 border text-xs">
                <strong>আপনি বলেছেন:</strong> {spoken}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// KANA QUIZ VIEW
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
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap gap-2">
        <button type="button" onClick={() => { setScript('hiragana'); setQIdx(0); setPicked(null); }} className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${script === 'hiragana' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>হিরাগানা (あ)</button>
        <button type="button" onClick={() => { setScript('katakana'); setQIdx(0); setPicked(null); }} className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${script === 'katakana' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>কাতাকানা (ア)</button>
        <button type="button" onClick={() => { setDir(dir === 'ch2rm' ? 'rm2ch' : 'ch2rm'); setPicked(null); }} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer">{dir === 'ch2rm' ? 'বর্ণ → রোমাজি' : 'রোমাজি → বর্ণ'}</button>
      </div>
      {cur && (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border text-center space-y-5">
          <div className="text-6xl font-extrabold">{dir === 'ch2rm' ? cur.ch : cur.rm}</div>
          <div className="grid sm:grid-cols-2 gap-3">
            {options.map((opt) => {
              const isRight = opt.ch === cur.ch;
              const isSelected = picked === opt.ch;
              let cls = 'bg-slate-50 border-slate-200';
              if (picked) {
                if (isRight) cls = 'bg-emerald-50 border-emerald-500';
                else if (isSelected) cls = 'bg-rose-50 border-rose-500';
              }
              return <button key={opt.ch} type="button" onClick={() => setPicked(opt.ch)} className={`p-4 rounded-2xl border-2 font-extrabold text-lg cursor-pointer ${cls}`}>{dir === 'ch2rm' ? opt.rm : opt.ch}</button>;
            })}
          </div>
          {picked && <button type="button" onClick={() => { setPicked(null); setQIdx((i) => (i + 1 < quizList.length ? i + 1 : 0)); }} className="px-6 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">পরের বর্ণ →</button>}
        </div>
      )}
    </div>
  );
}

// ==========================================
// FURIGANA HELPER & IRODORI IMAGE MOCK TEST
// ==========================================
// Helper: normalize hiragana/katakana for slash-pair matching
const SLASH_PAIR_RE = /([^\s/／]+)\s*[/／]\s*([\u3040-\u309f\u30a0-\u30ffー]+)/g;

function splitSlashFurigana(text) {
  const raw = String(text || '');
  if (!/[/／]/.test(raw) || !/[\u4e00-\u9faf]/.test(raw)) return null;
  const match = raw.match(/^(.*?)([^\s/／]+)\s*[/／]\s*([\u3040-\u309f\u30a0-\u30ffー]+)(.*)$/);
  if (!match) return null;
  const [, prefix, kanjiPart, kanaPart, suffix] = match;
  if (!/[\u4e00-\u9faf]/.test(kanjiPart)) return null;
  return { prefix, kanjiPart, kanaPart, suffix };
}

function renderFuriganaText(text, enabled = true) {
  const raw = String(text || '');
  if (!raw) return raw;

  // 1) Explicit {漢字|かな} markup (always supported, stripped when OFF)
  if (raw.includes('{') && raw.includes('|')) {
    const parts = raw.split(/(\{[^}]+\})/g);
    return parts.map((part, idx) => {
      const m = part.match(/^\{([^|]+)\|([^}]+)\}$/);
      if (!m) return <React.Fragment key={idx}>{enabled ? part : m ? m[1] : part}</React.Fragment>;
      const [, base, reading] = m;
      if (!enabled) return <React.Fragment key={idx}>{base}</React.Fragment>;
      return (
        <ruby key={idx} className="mx-0.5">
          {base}
          <rt className="text-[10px] text-blue-700 font-bold">{reading}</rt>
        </ruby>
      );
    });
  }

  if (!enabled) return raw;

  // 2) Slash-pair format uploaded in Mock Test: "北町/きたまち" or "学校/がっこう"
  // Show furigana above the kanji and hide the duplicate "/kana" suffix when ON
  if (/[/／]/.test(raw) && /[\u4e00-\u9faf]/.test(raw)) {
    const tokens = raw.split(/(\s+)/);
    let hasSlashPair = false;
    const mapped = tokens.map((tok, idx) => {
      const m = tok.match(/^([^\s/／]+)\s*[/／]\s*([\u3040-\u309f\u30a0-\u30ffー]+)$/);
      if (m && /[\u4e00-\u9faf]/.test(m[1])) {
        hasSlashPair = true;
        const [, kanjiPart, kanaPart] = m;
        return (
          <ruby key={idx} className="mx-0.5">
            {kanjiPart}
            <rt className="text-[10px] text-blue-700 font-bold">{kanaPart}</rt>
          </ruby>
        );
      }
      return <React.Fragment key={idx}>{tok}</React.Fragment>;
    });
    if (hasSlashPair) return mapped;
  }

  // 3) Parenthesis reading format like "好き(すき)" or "住む(すむ)"
  if (/[\u4e00-\u9faf]/.test(raw) && /[（(][\u3040-\u309f\u30a0-\u30ffー]+[）)]/.test(raw)) {
    const parts = raw.split(/([\u4e00-\u9faf]+[（(][\u3040-\u9faf\u30a0-\u30ffー]+[）)])/g);
    return parts.map((part, idx) => {
      const m = part.match(/^([\u4e00-\u9faf]+)[（(]([\u3040-\u9faf\u30a0-\u30ffー]+)[）)]$/);
      if (!m) return <React.Fragment key={idx}>{part}</React.Fragment>;
      return (
        <ruby key={idx} className="mx-0.5">
          {m[1]}
          <rt className="text-[10px] text-blue-700 font-bold">{m[2]}</rt>
        </ruby>
      );
    });
  }

  return raw;
}


  const raw = String(text || '');
  if (!enabled) {
    return raw.replace(/\{([^|]+)\|([^}]+)\}/g, '$1');
  }

  // First handle explicit {漢字|かな} markup
  if (raw.includes('{') && raw.includes('|')) {
    const parts = raw.split(/(\{[^}]+\})/g);
    return parts.map((part, idx) => {
      const match = part.match(/^\{([^|]+)\|([^}]+)\}$/);
      if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;
      const [, base, reading] = match;
      return (
        <ruby key={idx} className="mx-0.5">
          {base}
          <rt className="text-[10px] text-blue-700 font-bold">{reading}</rt>
        </ruby>
      );
    });
  }

  // Auto-annotate known kanji words / compounds when furigana is ON
  if (!/[\u4e00-\u9faf]/.test(raw)) return raw;
  const escapedKeys = KANJI_KEYS_SORTED.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(${escapedKeys.join('|')})`, 'g');
  const pieces = raw.split(pattern);
  return pieces.map((piece, idx) => {
    const reading = KANJI_READING_MAP[piece];
    if (!reading) return <React.Fragment key={idx}>{piece}</React.Fragment>;
    // Keep okurigana after kanji when reading is for a verb/adj phrase like 住んでいます -> 住(す)んでいます
    if (piece === '住んでいます') {
      return (
        <React.Fragment key={idx}>
          <ruby className="mx-0.5">住<rt className="text-[10px] text-blue-700 font-bold">す</rt></ruby>んでいます
        </React.Fragment>
      );
    }
    return (
      <ruby key={idx} className="mx-0.5">
        {piece}
        <rt className="text-[10px] text-blue-700 font-bold">{reading}</rt>
      </ruby>
    );
  });
}

function IrodoriImageMockTestView({ user, updateUserDoc, notify, furiganaEnabled, setFuriganaEnabled }) {
  const [selectedBook, setSelectedBook] = useState('all');
  const [selectedLesson, setSelectedLesson] = useState('all');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setLoading(true);
    const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_irodori_image_tests');
    const unsub = onSnapshot(
      colRef,
      (snap) => {
        setQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        console.error('Irodori image test load error:', err);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      const bookOk = selectedBook === 'all' || (q.book || 'starter') === selectedBook;
      const lsnOk = selectedLesson === 'all' || Number(q.lesson || 1) === Number(selectedLesson);
      return bookOk && lsnOk;
    });
  }, [questions, selectedBook, selectedLesson]);

  const stats = useMemo(() => {
    let correct = 0;
    filtered.forEach((q, i) => {
      const key = q.id ?? i;
      if (answers[key] === Number(q.correctIndex ?? 0)) correct++;
    });
    const total = filtered.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    return { correct, total, pct };
  }, [filtered, answers]);

  const handleSubmit = async () => {
    setSubmitted(true);
    const bookName = THREE_BOOKS.find((b) => b.id === selectedBook)?.name || 'সব বই';
    const history = [
      { title: `ইরোদরি ইমেজ মক টেস্ট (${bookName})`, score: `${stats.correct}/${stats.total} (${stats.pct}%)`, date: new Date().toLocaleDateString('bn-BD') },
      ...(user?.recentPractice || [])
    ].slice(0, 15);
    await updateUserDoc({
      todayPractice: (Number(user?.todayPractice) || 0) + 1,
      totalAttempts: (Number(user?.totalAttempts) || 0) + 1,
      avgScore: stats.pct,
      recentPractice: history
    });
    notify(`ইরোদরি ইমেজ মক টেস্ট জমা হয়েছে! স্কোর: ${stats.correct}/${stats.total}`);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-6 border space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">ইরোদরি অল ইমেজ মক টেস্ট</h1>
            <p className="text-xs text-slate-500">Starter (A1), Elementary 1 (A2 পার্ট ১) ও Elementary 2 (A2) — বই ও অধ্যায়ভিত্তিক পরীক্ষা দিন</p>
          </div>

        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { setSelectedBook('all'); setAnswers({}); setSubmitted(false); }}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${selectedBook === 'all' ? 'bg-[#0b1f3f] text-white' : 'bg-slate-100 text-slate-700'}`}
          >
            সব বই ({questions.length})
          </button>
          {THREE_BOOKS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => { setSelectedBook(b.id); setAnswers({}); setSubmitted(false); }}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${selectedBook === b.id ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700'}`}
            >
              {b.name}
            </button>
          ))}
          <select
            value={selectedLesson}
            onChange={(e) => { setSelectedLesson(e.target.value); setAnswers({}); setSubmitted(false); }}
            className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white"
          >
            <option value="all">সব অধ্যায়</option>
            {LESSONS.map((n) => <option key={n} value={n}>অধ্যায় {n}</option>)}
          </select>
        </div>
      </div>

      {submitted && (
        <div className="bg-white rounded-3xl p-6 border flex flex-wrap items-center justify-between gap-3">
          <div className="text-base font-extrabold text-slate-900">
            ফলাফল: {stats.correct} / {stats.total} ({stats.pct}%)
          </div>
          <button
            type="button"
            onClick={() => { setAnswers({}); setSubmitted(false); }}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold cursor-pointer"
          >
            আবার পরীক্ষা দিন
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-3xl p-10 border text-center text-sm font-bold text-slate-600">প্রশ্ন লোড হচ্ছে...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border text-center text-sm text-slate-500">
          এই বই/অধ্যায়ের জন্য এখনো কোনো ইমেজ মক টেস্ট আপলোড করা হয়নি। এডমিন প্যানেলের <strong>ইরোদরি ৩ বই আপলোড</strong> ট্যাব থেকে প্রশ্ন যোগ করুন।
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((q, i) => {
            const key = q.id ?? i;
            const picked = answers[key];
            const correctIdx = Number(q.correctIndex ?? 0);
            const opts = Array.isArray(q.options) ? q.options : [];
            const bookTitle = THREE_BOOKS.find((b) => b.id === q.book)?.name || q.book || 'Starter';
            return (
              <div key={key} className="bg-white rounded-3xl p-6 border space-y-3">
                <div className="text-xs font-bold text-slate-500">
                  প্রশ্ন {i + 1} • {bookTitle} • অধ্যায় {q.lesson || 1}
                </div>
                {q.imageUrl && (
                  <img src={q.imageUrl} alt="Irodori Test" className="max-h-72 rounded-2xl border mx-auto object-contain" />
                )}
                <div className="text-base sm:text-lg font-extrabold text-slate-900">
                  {q.question}
                </div>
                <div className="flex flex-col gap-2">
                  {opts.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isRight = optIdx === correctIdx;
                    let cls = 'bg-slate-50 border-slate-200 hover:border-blue-400';
                    if (submitted) {
                      if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                      else if (isPicked) cls = 'bg-rose-50 border-rose-500 text-rose-900';
                    } else if (isPicked) {
                      cls = 'bg-blue-50 border-blue-600 text-blue-900';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [key]: optIdx }))}
                        className={`w-full p-3.5 rounded-2xl border-2 text-left text-sm font-bold cursor-pointer ${cls}`}
                      >
                        {optIdx + 1}. {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && q.explanation && (
                  <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
                    <strong>ব্যাখ্যা:</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {!submitted && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={handleSubmit}
                className="px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg cursor-pointer"
              >
                পরীক্ষা জমা দিন ও ফলাফল দেখুন
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// ADMIN PANEL (MULTI-IMAGE LINE-BY-LINE MATCHING)
// ==========================================
function AdminPanel({ usersList, cards, conversations, interviewQuestions, notify }) {
  const [tab, setTab] = useState('cards');
  const [bulkLevel, setBulkLevel] = useState('starter');
  const [bulkLesson, setBulkLesson] = useState(1);
  const [bulkType, setBulkType] = useState('vocab');
  const [bulkText, setBulkText] = useState('');
  const [convLevel, setConvLevel] = useState('starter');
  const [convLesson, setConvLesson] = useState(1);
  const [convTopic, setConvTopic] = useState('');
  const [convText, setConvText] = useState('');
  const [jftBook, setJftBook] = useState('starter');
  const [jftLesson, setJftLesson] = useState(1);
  const [jftSection, setJftSection] = useState('reading');
  const [jftBulkText, setJftBulkText] = useState('');
  const [jftChartImages, setJftChartImages] = useState([]);
  const [jftChartQuestion, setJftChartQuestion] = useState('');
  const [jftChartOptions, setJftChartOptions] = useState('');
  const [jftChartCorrect, setJftChartCorrect] = useState(1);
  const [jftChartExp, setJftChartExp] = useState('');
  const [jftAudioUrl, setJftAudioUrl] = useState('');
  const [jftPasswordInput, setJftPasswordInput] = useState('');
  const [jftQuestions, setJftQuestions] = useState([]);

  // ৩টি বইয়ে একসাথে ইমেজ মক টেস্ট আপলোড স্টেট
  const [threeBookLesson, setThreeBookLesson] = useState(1);
  const [threeBookImages, setThreeBookImages] = useState({ starter: [], elem1: [], elem2: [] });
  const [threeBookText, setThreeBookText] = useState({ starter: '', elem1: '', elem2: '' });
  const [irodoriImageList, setIrodoriImageList] = useState([]);

  const [cardFilterLevel, setCardFilterLevel] = useState('all');
  const [cardFilterLesson, setCardFilterLesson] = useState('all');
  const [cardSearch, setCardSearch] = useState('');
  const [jftListLesson, setJftListLesson] = useState('all');
  const [jftListSection, setJftListSection] = useState('all');
  const [jftSearch, setJftSearch] = useState('');

  const [viQuestion, setViQuestion] = useState('');
  const [viBengali, setViBengali] = useState('');
  const [viModelAnswer, setViModelAnswer] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [editingCard, setEditingCard] = useState(null);
  const [editingJft, setEditingJft] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'), (snap) => {
      if (snap.exists()) setJftPasswordInput(String(snap.data()?.password || ''));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (tab !== 'jft_admin') return;
    const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions');
    const q = query(colRef, where('book', '==', jftBook));
    const unsub = onSnapshot(q, (snap) => {
      setJftQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [tab, jftBook]);

  useEffect(() => {
    if (tab !== 'irodori_3books') return;
    const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_irodori_image_tests');
    const unsub = onSnapshot(colRef, (snap) => {
      setIrodoriImageList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [tab]);

  const filteredAdminCards = useMemo(() => {
    const q = cardSearch.trim().toLowerCase();
    return cards.filter((c) => {
      const lvlOk = cardFilterLevel === 'all' || (c.level || 'starter') === cardFilterLevel;
      const lsnOk = cardFilterLesson === 'all' || Number(c.lesson || 1) === Number(cardFilterLesson);
      const qOk = !q || `${c.japanese || ''} ${c.bengali || ''} ${c.kanji || ''}`.toLowerCase().includes(q);
      return lvlOk && lsnOk && qOk;
    });
  }, [cards, cardFilterLevel, cardFilterLesson, cardSearch]);

  const filteredAdminJft = useMemo(() => {
    const q = jftSearch.trim().toLowerCase();
    return jftQuestions.filter((item) => {
      const lsnOk = jftListLesson === 'all' || Number(item.lesson || 1) === Number(jftListLesson);
      const secOk = jftListSection === 'all' || (item.section || 'vocab_script') === jftListSection;
      const qOk = !q || `${item.question || ''} ${(item.options || []).join(' ')} ${item.explanation || ''}`.toLowerCase().includes(q);
      return lsnOk && secOk && qOk;
    });
  }, [jftQuestions, jftListLesson, jftListSection, jftSearch]);

  // একাধিক ছবি ও একাধিক লাইনের প্রশ্ন আলাদাভাবে ম্যাচ করে সেভ করা
  const handleAddChartJft = async () => {
    if (!jftChartImages.length) return notify('কমপক্ষে ১টি ছবি সিলেক্ট করুন।', 'error');

    const lines = jftChartQuestion
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const fallbackOpts = jftChartOptions
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    for (let i = 0; i < jftChartImages.length; i++) {
      const img = jftChartImages[i];
      const rawLine = lines[i] || lines[0] || '';
      let qText = rawLine || 'ছবি দেখে সঠিক উত্তর দিন।';
      let opts = fallbackOpts.length ? fallbackOpts : ['অপশন ১', 'অপশন ২', 'অপশন ৩'];
      let correctIdx = Math.max(0, (Number(jftChartCorrect) || 1) - 1);
      let exp = jftChartExp.trim();

      if (rawLine.includes('|')) {
        const parts = rawLine.split('|').map((s) => s.trim());
        qText = parts[0] || qText;
        if (parts[1]) {
          const parsedOpts = parts[1].split(',').map((s) => s.trim()).filter(Boolean);
          if (parsedOpts.length) opts = parsedOpts;
        }
        if (parts[2] && !Number.isNaN(Number(parts[2]))) {
          correctIdx = Math.max(0, Number(parts[2]) - 1);
        }
        if (parts[3]) exp = parts[3];
      }

      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
        book: jftBook,
        lesson: Number(jftLesson),
        section: jftSection,
        question: qText,
        options: opts,
        correctIndex: correctIdx,
        explanation: exp,
        imageUrl: img
      });
    }

    setJftChartImages([]);
    setJftChartQuestion('');
    setJftChartOptions('');
    setJftChartCorrect(1);
    setJftChartExp('');
    notify(`${jftChartImages.length}টি ছবিসহ প্রশ্ন আলাদাভাবে যোগ হয়েছে!`);
  };

  // ৩টি বইয়ে একসাথে ইমেজ মক টেস্ট আপলোড
  const handleUploadThreeBooks = async () => {
    let totalSaved = 0;
    for (const book of THREE_BOOKS) {
      const imgs = threeBookImages[book.id] || [];
      if (!imgs.length) continue;
      const lines = (threeBookText[book.id] || '')
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      for (let i = 0; i < imgs.length; i++) {
        const rawLine = lines[i] || lines[0] || '';
        let qText = rawLine || `${book.name} — ছবি দেখে সঠিক উত্তর দিন।`;
        let opts = ['অপশন ১', 'অপশন ২', 'অপশন ৩'];
        let correctIdx = 0;
        let exp = '';

        if (rawLine.includes('|')) {
          const parts = rawLine.split('|').map((s) => s.trim());
          qText = parts[0] || qText;
          if (parts[1]) {
            const parsedOpts = parts[1].split(',').map((s) => s.trim()).filter(Boolean);
            if (parsedOpts.length) opts = parsedOpts;
          }
          if (parts[2] && !Number.isNaN(Number(parts[2]))) {
            correctIdx = Math.max(0, Number(parts[2]) - 1);
          }
          if (parts[3]) exp = parts[3];
        }

        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_irodori_image_tests'), {
          book: book.id,
          lesson: Number(threeBookLesson),
          question: qText,
          options: opts,
          correctIndex: correctIdx,
          explanation: exp,
          imageUrl: imgs[i],
          createdAt: new Date().toISOString()
        });
        totalSaved++;
      }
    }

    if (!totalSaved) return notify('কমপক্ষে ১টি বইয়ের ছবি সিলেক্ট করুন।', 'error');
    setThreeBookImages({ starter: [], elem1: [], elem2: [] });
    setThreeBookText({ starter: '', elem1: '', elem2: '' });
    notify(`৩টি বইয়ে মোট ${totalSaved}টি ইমেজ প্রশ্ন আপলোড হয়েছে!`);
  };

  const handleVocabBulkImport = async () => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('কমপক্ষে ১টি লাইন লিখুন।', 'error');
    for (const line of lines) {
      const p = line.split(/[|,]/).map((x) => x.trim());
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards'), {
        level: bulkLevel, lesson: Number(bulkLesson), type: bulkType, japanese: p[0] || '', reading: p[1] || p[0] || '', kanji: p[2] || '', bengali: p[3] || p[1] || '', exampleSentence: p[4] || ''
      });
    }
    setBulkText('');
    notify(`${lines.length}টি কার্ড ইমপোর্ট হয়েছে!`);
  };

  const handleConvBulkImport = async () => {
    const lines = convText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('কমপক্ষে ১টি লাইন লিখুন।', 'error');
    for (const line of lines) {
      const p = line.split(/[|,]/).map((x) => x.trim());
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
        level: convLevel, lesson: Number(convLesson), topic: convTopic || 'কনভারসেশন', japanese: p[0] || '', bengali: p[1] || ''
      });
    }
    setConvText('');
    notify(`${lines.length}টি কনভারসেশন যোগ হয়েছে!`);
  };

  const handleJftBulkImport = async () => {
    const lines = jftBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('প্রশ্ন লিখুন।', 'error');
    for (const line of lines) {
      const [qText, optsRaw, correctRaw, exp, audioUrl] = line.split('|').map((s) => (s || '').trim());
      const options = (optsRaw || 'A, B, C').split(',').map((s) => s.trim()).filter(Boolean);
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
        book: jftBook,
        lesson: Number(jftLesson),
        section: jftSection,
        question: qText,
        options,
        correctIndex: Math.max(0, (Number(correctRaw) || 1) - 1),
        explanation: exp || '',
        audioUrl: audioUrl || jftAudioUrl.trim() || '',
        imageUrl: ''
      });
    }
    setJftBulkText('');
    setJftAudioUrl('');
    notify(`${lines.length}টি JFT প্রশ্ন যোগ হয়েছে!`);
  };

  const handleSaveCardEdit = async () => {
    if (!editingCard?.id) return;
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_cards', editingCard.id), {
        level: editingCard.level || 'starter',
        lesson: Number(editingCard.lesson || 1),
        type: editingCard.type || 'vocab',
        japanese: editingCard.japanese || '',
        reading: editingCard.reading || '',
        kanji: editingCard.kanji || '',
        bengali: editingCard.bengali || '',
        exampleSentence: editingCard.exampleSentence || ''
      });
      setEditingCard(null);
      notify('কার্ড আপডেট হয়েছে!');
    } catch {
      notify('কার্ড আপডেট ব্যর্থ হয়েছে!', 'error');
    }
  };

  const handleSaveJftEdit = async () => {
    if (!editingJft?.id) return;
    try {
      const opts = String(editingJft.optionsText || '').split(',').map((s) => s.trim()).filter(Boolean);
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions', editingJft.id), {
        book: editingJft.book || 'starter',
        lesson: Number(editingJft.lesson || 1),
        section: editingJft.section || 'reading',
        question: editingJft.question || '',
        options: opts.length ? opts : ['A', 'B', 'C'],
        correctIndex: Math.max(0, Number(editingJft.correctIndex || 0)),
        explanation: editingJft.explanation || '',
        audioUrl: editingJft.audioUrl || '',
        imageUrl: editingJft.imageUrl || ''
      });
      setEditingJft(null);
      notify('JFT প্রশ্ন আপডেট হয়েছে!');
    } catch {
      notify('প্রশ্ন আপডেট ব্যর্থ হয়েছে!', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          ['cards', `সব কার্ড (${cards.length})`],
          ['vocab_bulk', 'ভোকাবুলারি বাল্ক'],
          ['conv_bulk', `কনভারসেশন বাল্ক (${conversations.length})`],
          ['jft_admin', `JFT- বাল্ক ও লক (${jftQuestions.length})`],
          ['irodori_3books', `ইরোদরি ৩ বই আপলোড (${irodoriImageList.length})`],
          ['interview_admin', `ভাইবা (${interviewQuestions.length})`],
          ['users', `শিক্ষার্থী (${usersList.length})`]
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer ${tab === id ? 'bg-blue-600 text-white' : 'bg-white border'}`}>{label}</button>
        ))}
      </div>

      {tab === 'irodori_3books' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">৩টি বইয়ে একসাথে ইমেজ মক টেস্ট আপলোড</h3>
                <p className="text-xs text-slate-500">Starter (A1), Elementary 1 (A2 পার্ট ১) ও Elementary 2 (A2) — একসাথে ছবি ও লাইনভিত্তিক প্রশ্ন দিন</p>
              </div>
              <select value={threeBookLesson} onChange={(e) => setThreeBookLesson(Number(e.target.value))} className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-white">
                {LESSONS.map((n) => <option key={n} value={n}>অধ্যায় {n}</option>)}
              </select>
            </div>

            <div className="grid lg:grid-cols-3 gap-4">
              {THREE_BOOKS.map((book) => {
                const imgs = threeBookImages[book.id] || [];
                return (
                  <div key={book.id} className="rounded-2xl border p-4 bg-slate-50/60 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-slate-900">{book.name}</span>
                      <span className="text-[11px] font-bold text-indigo-700">{imgs.length} ছবি</span>
                    </div>
                    <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-extrabold cursor-pointer border border-indigo-200">
                      <Upload className="w-3.5 h-3.5" /> ছবি সিলেক্ট করুন
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);
                          const compressed = await Promise.all(files.map((f) => compressImageFile(f, 820, 0.7)));
                          setThreeBookImages((prev) => ({ ...prev, [book.id]: [...(prev[book.id] || []), ...compressed] }));
                        }}
                      />
                    </label>
                    {imgs.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {imgs.map((img, i) => (
                          <div key={i} className="relative w-14 h-14 rounded-lg border overflow-hidden bg-white">
                            <img src={img} alt="preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setThreeBookImages((prev) => ({ ...prev, [book.id]: prev[book.id].filter((_, idx) => idx !== i) }))}
                              className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <textarea
                      rows={4}
                      value={threeBookText[book.id] || ''}
                      onChange={(e) => setThreeBookText((prev) => ({ ...prev, [book.id]: e.target.value }))}
                      placeholder="লাইন ১ = ছবি ১: প্রশ্ন | অপ১, অপ২, অপ৩ | 1 | ব্যাখ্যা"
                      className="w-full px-3 py-2 rounded-xl border text-xs font-mono bg-white"
                    />
                  </div>
                );
              })}
            </div>

            <button type="button" onClick={handleUploadThreeBooks} className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer">
              ৩টি বইয়ে একসাথে আপলোড করুন
            </button>
          </div>

          <div className="bg-white rounded-3xl p-5 border space-y-3 overflow-x-auto">
            <h3 className="font-extrabold text-sm">আপলোডকৃত ইরোদরি ইমেজ প্রশ্ন ({irodoriImageList.length}টি)</h3>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b"><tr><th className="p-3">বই / অধ্যায়</th><th className="p-3">প্রশ্ন</th><th className="p-3 text-right">ডিলিট</th></tr></thead>
              <tbody className="divide-y">
                {irodoriImageList.slice(0, 100).map((it) => (
                  <tr key={it.id}>
                    <td className="p-3 font-bold">{it.book} • L{it.lesson || 1}</td>
                    <td className="p-3 max-w-xs truncate">{it.question}</td>
                    <td className="p-3 text-right">
                      <button type="button" onClick={async () => { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_irodori_image_tests', it.id)); notify('ডিলিট হয়েছে'); }} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5 inline" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'cards' && (
        <div className="bg-white rounded-3xl p-5 border space-y-3 overflow-x-auto">
          <div className="flex flex-wrap gap-2 items-center">
            <select value={cardFilterLevel} onChange={(e) => setCardFilterLevel(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
              <option value="all">সব বই</option>
              {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <select value={cardFilterLesson} onChange={(e) => setCardFilterLesson(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white">
              <option value="all">সব লেসন</option>
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
            <input value={cardSearch} onChange={(e) => setCardSearch(e.target.value)} placeholder="কার্ড খুঁজুন..." className="px-3 py-2 rounded-xl border text-xs flex-1 min-w-[160px]" />
            <span className="text-xs font-bold text-slate-500">মোট: {filteredAdminCards.length}টি</span>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b"><tr><th className="p-3">লেভেল/লেসন</th><th className="p-3">জাপানি</th><th className="p-3">বাংলা</th><th className="p-3 text-right">ইডিট / ডিলিট</th></tr></thead>
            <tbody className="divide-y">
              {filteredAdminCards.slice(0, 100).map((c) => (
                <tr key={c.id}>
                  <td className="p-3">{c.level} • L{c.lesson}</td>
                  <td className="p-3 font-extrabold">{c.japanese}</td>
                  <td className="p-3">{c.bengali}</td>
                  <td className="p-3 text-right space-x-1.5">
                    <button type="button" onClick={() => setEditingCard({ ...c })} className="p-1.5 rounded-lg bg-blue-50 text-blue-600 cursor-pointer"><Pencil className="w-3.5 h-3.5 inline" /></button>
                    <button type="button" onClick={async () => { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_cards', c.id)); notify('ডিলিট হয়েছে'); }} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5 inline" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'vocab_bulk' && (
        <div className="bg-white rounded-3xl p-6 border space-y-3">
          <div className="flex gap-2 flex-wrap">
            <select value={bulkLevel} onChange={(e) => setBulkLevel(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold">{BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
            <select value={bulkLesson} onChange={(e) => setBulkLesson(Number(e.target.value))} className="px-3 py-2 rounded-xl border text-xs font-bold">{LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}</select>
            <select value={bulkType} onChange={(e) => setBulkType(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold"><option value="vocab">ভোকাবুলারি</option><option value="kanji">কাঞ্জি</option></select>
          </div>
          <textarea rows={6} value={bulkText} onChange={(e) => setBulkText(e.target.value)} placeholder="こんにちは | こんにちは | 今日 | নমস্কার" className="w-full p-3 rounded-2xl border text-xs font-mono" />
          <button type="button" onClick={handleVocabBulkImport} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer">বাল্ক ইমপোর্ট করুন</button>
        </div>
      )}

      {tab === 'conv_bulk' && (
        <div className="bg-white rounded-3xl p-6 border space-y-3">
          <div className="flex gap-2 flex-wrap">
            <select value={convLevel} onChange={(e) => setConvLevel(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold">{BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
            <select value={convLesson} onChange={(e) => setConvLesson(Number(e.target.value))} className="px-3 py-2 rounded-xl border text-xs font-bold">{LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}</select>
            <input value={convTopic} onChange={(e) => setConvTopic(e.target.value)} placeholder="টপিক" className="px-3 py-2 rounded-xl border text-xs font-bold" />
          </div>
          <textarea rows={5} value={convText} onChange={(e) => setConvText(e.target.value)} placeholder="おはようございます。 | সুপ্রভাত।" className="w-full p-3 rounded-2xl border text-xs font-mono" />
          <button type="button" onClick={handleConvBulkImport} className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer">কনভারসেশন ইমপোর্ট করুন</button>
        </div>
      )}

      {tab === 'jft_admin' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 border space-y-3">
            <h3 className="font-extrabold text-sm flex items-center gap-2"><KeyRound className="w-4 h-4 text-amber-600" /> JFT পাসওয়ার্ড লক</h3>
            <div className="flex gap-2">
              <input value={jftPasswordInput} onChange={(e) => setJftPasswordInput(e.target.value)} placeholder="পাসওয়ার্ড" className="px-4 py-2 rounded-xl border text-sm flex-1" />
              <button type="button" onClick={async () => { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_settings', 'jft_config'), { password: jftPasswordInput.trim() }, { merge: true }); notify('পাসওয়ার্ড সেভ হয়েছে'); }} className="px-4 py-2 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">সেভ</button>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border space-y-3">
            <h3 className="font-extrabold text-sm flex items-center gap-2"><ImageIcon className="w-4 h-4 text-indigo-600" /> ছবি আপলোড করে JFT প্রশ্ন</h3>
            <div className="flex gap-2 flex-wrap">
              <select value={jftBook} onChange={(e) => setJftBook(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold">{BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
              <select value={jftLesson} onChange={(e) => setJftLesson(Number(e.target.value))} className="px-3 py-2 rounded-xl border text-xs font-bold">{LESSONS.map((n) => <option key={n} value={n}>অধ্যায় {n}</option>)}</select>
              <select value={jftSection} onChange={(e) => setJftSection(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold">{JFT_SECTIONS.filter((s) => s.id !== 'all').map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
            </div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-extrabold cursor-pointer">
              <Upload className="w-4 h-4" /> ছবি সিলেক্ট করুন ({jftChartImages.length})
              <input type="file" accept="image/*" multiple className="hidden" onChange={async (e) => {
                const files = Array.from(e.target.files || []);
                const compressed = await Promise.all(files.map((f) => compressImageFile(f, 820, 0.7)));
                setJftChartImages((prev) => [...prev, ...compressed]);
              }} />
            </label>

            {jftChartImages.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {jftChartImages.map((img, i) => (
                  <div key={i} className="relative w-20 h-20 rounded-xl border overflow-hidden bg-slate-50">
                    <img src={img} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-bold">{i + 1}</span>
                    <button type="button" onClick={() => setJftChartImages((prev) => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold cursor-pointer">×</button>
                  </div>
                ))}
              </div>
            )}

            <textarea
              rows={4}
              value={jftChartQuestion}
              onChange={(e) => setJftChartQuestion(e.target.value)}
              placeholder={"প্রতি ছবির জন্য ১টি করে লাইন লিখুন (লাইন ১ = ছবি ১, লাইন ২ = ছবি ২):\n১. নিচের ছবি দেখ এবং সঠিক শব্দ বাছাই কর। (a) | げんかん, おふろ, トイレ | 1 | ব্যাখ্যা\n২. নিচের ছবি দেখ এবং সঠিক শব্দ বাছাই কর। (b) | おふろ, トイレ, かいだん | 1 | ব্যাখ্যা"}
              className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
            />
            <div className="grid sm:grid-cols-3 gap-2">
              <input
                value={jftChartOptions}
                onChange={(e) => setJftChartOptions(e.target.value)}
                placeholder="একই অপশন সবার জন্য হলে এখানে দিন (ঐচ্ছিক)"
                className="sm:col-span-2 px-3 py-2 rounded-xl border text-xs"
              />
              <select
                value={jftChartCorrect}
                onChange={(e) => setJftChartCorrect(Number(e.target.value))}
                className="px-3 py-2 rounded-xl border text-xs font-bold bg-white"
              >
                <option value={1}>সঠিক উত্তর: ১ম অপশন</option>
                <option value={2}>সঠিক উত্তর: ২য় অপশন</option>
                <option value={3}>সঠিক উত্তর: ৩য় অপশন</option>
              </select>
            </div>
            <input
              value={jftChartExp}
              onChange={(e) => setJftChartExp(e.target.value)}
              placeholder="ব্যাখ্যা (ঐচ্ছিক)"
              className="w-full px-3 py-2 rounded-xl border text-xs"
            />
            <button type="button" onClick={handleAddChartJft} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold cursor-pointer">যোগ করুন</button>
          </div>

          <div className="bg-white rounded-3xl p-6 border space-y-3">
            <h3 className="font-extrabold text-sm">লিসেনিং ও JFT বাল্ক ইমপোর্ট</h3>
            <input
              value={jftAudioUrl}
              onChange={(e) => setJftAudioUrl(e.target.value)}
              placeholder="অডিও লিংক (/audio/GWS_X_L03_1.mp3 অথবা MP3 / Google Drive লিংক — লিসেনিং হলে এখানে দিন)"
              className="w-full px-3 py-2 rounded-xl border text-xs"
            />
            <textarea
              rows={4}
              value={jftBulkText}
              onChange={(e) => setJftBulkText(e.target.value)}
              placeholder="প্রশ্ন | অপ১, অপ২, অপ৩ | 1 | ব্যাখ্যা | অডিও_লিংক(ঐচ্ছিক)"
              className="w-full p-3 rounded-2xl border text-xs font-mono"
            />
            <button type="button" onClick={handleJftBulkImport} className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold cursor-pointer">JFT বাল্ক ইমপোর্ট</button>
          </div>

          <div className="bg-white rounded-3xl p-5 border space-y-3 overflow-x-auto">
            <div className="flex flex-wrap gap-2 items-center justify-between">
              <h3 className="font-extrabold text-sm">প্রশ্ন তালিকা ({jftBook} • {filteredAdminJft.length}টি)</h3>
              <div className="flex flex-wrap gap-2">
                <select value={jftListLesson} onChange={(e) => setJftListLesson(e.target.value)} className="px-3 py-1.5 rounded-xl border text-xs font-bold bg-white">
                  <option value="all">সব অধ্যায়</option>
                  {LESSONS.map((n) => <option key={n} value={n}>অধ্যায় {n}</option>)}
                </select>
                <select value={jftListSection} onChange={(e) => setJftListSection(e.target.value)} className="px-3 py-1.5 rounded-xl border text-xs font-bold bg-white">
                  {JFT_SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
                <input value={jftSearch} onChange={(e) => setJftSearch(e.target.value)} placeholder="প্রশ্ন খুঁজুন..." className="px-3 py-1.5 rounded-xl border text-xs min-w-[150px]" />
              </div>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b"><tr><th className="p-3">অধ্যায়</th><th className="p-3">প্রশ্ন</th><th className="p-3">সেকশন</th><th className="p-3 text-right">ইডিট / ডিলিট</th></tr></thead>
              <tbody className="divide-y">
                {filteredAdminJft.slice(0, 100).map((q) => (
                  <tr key={q.id}>
                    <td className="p-3 font-bold">L{q.lesson || 1}</td>
                    <td className="p-3 max-w-xs truncate font-semibold">{q.question}</td>
                    <td className="p-3">{q.section}</td>
                    <td className="p-3 text-right space-x-1.5">
                      <button type="button" onClick={() => setEditingJft({ ...q, optionsText: (q.options || []).join(', ') })} className="p-1.5 rounded-lg bg-blue-50 text-blue-600 cursor-pointer"><Pencil className="w-3.5 h-3.5 inline" /></button>
                      <button type="button" onClick={async () => { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions', q.id)); notify('প্রশ্ন ডিলিট হয়েছে'); }} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5 inline" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'interview_admin' && (
        <div className="bg-white rounded-3xl p-6 border space-y-3">
          <input value={viQuestion} onChange={(e) => setViQuestion(e.target.value)} placeholder="জাপানি প্রশ্ন" className="w-full px-3 py-2 rounded-xl border text-xs" />
          <input value={viBengali} onChange={(e) => setViBengali(e.target.value)} placeholder="বাংলা অর্থ" className="w-full px-3 py-2 rounded-xl border text-xs" />
          <input value={viModelAnswer} onChange={(e) => setViModelAnswer(e.target.value)} placeholder="আদর্শ উত্তর" className="w-full px-3 py-2 rounded-xl border text-xs" />
          <button type="button" onClick={async () => {
            if (!viQuestion.trim()) return;
            await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_interview_questions'), {
              order: interviewQuestions.length + 1, question: viQuestion.trim(), bengali: viBengali.trim(), modelAnswer: viModelAnswer.trim()
            });
            setViQuestion(''); setViBengali(''); setViModelAnswer('');
            notify('ভাইবা প্রশ্ন যোগ হয়েছে');
          }} className="px-5 py-2.5 rounded-xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer">ভাইবা প্রশ্ন যোগ করুন</button>
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white rounded-3xl p-5 border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b"><tr><th className="p-3">নাম</th><th className="p-3">ইমেইল</th><th className="p-3">অবস্থা</th><th className="p-3 text-right">অ্যাকশন</th></tr></thead>
            <tbody className="divide-y">
              {usersList.map((u) => (
                <tr key={u.id}>
                  <td className="p-3 font-bold">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3 font-bold">{u.status}</td>
                  <td className="p-3 text-right space-x-1">
                    <button type="button" onClick={async () => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', u.id), { status: 'approved' }); notify('অনুমোদিত'); }} className="px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer">Approve</button>
                    <button type="button" onClick={async () => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', u.id), { status: 'blocked' }); notify('ব্লক'); }} className="px-2.5 py-1 rounded bg-rose-600 text-white cursor-pointer">Block</button>
                    <button type="button" onClick={() => setSelectedStudent(u)} className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 cursor-pointer">দেখুন</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center"><h3 className="font-extrabold">{selectedStudent.name}</h3><button type="button" onClick={() => setSelectedStudent(null)} className="cursor-pointer"><X className="w-5 h-5" /></button></div>
            <div className="text-xs space-y-1">
              <div>আজকের অনুশীলন: <strong>{selectedStudent.todayPractice || 0}</strong></div>
              <div>মোট চেষ্টা: <strong>{selectedStudent.totalAttempts || 0}</strong></div>
              <div>গড় স্কোর: <strong>{selectedStudent.avgScore || 0}%</strong></div>
            </div>
          </div>
        </div>
      )}

      {editingCard && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center border-b pb-2"><h3 className="font-extrabold">কার্ড ইডিট করুন</h3><button type="button" onClick={() => setEditingCard(null)} className="cursor-pointer"><X className="w-5 h-5" /></button></div>
            <div className="grid grid-cols-2 gap-2">
              <select value={editingCard.level} onChange={(e) => setEditingCard({ ...editingCard, level: e.target.value })} className="px-3 py-2 rounded-xl border text-xs font-bold">{BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
              <select value={editingCard.lesson} onChange={(e) => setEditingCard({ ...editingCard, lesson: Number(e.target.value) })} className="px-3 py-2 rounded-xl border text-xs font-bold">{LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}</select>
            </div>
            <input value={editingCard.japanese || ''} onChange={(e) => setEditingCard({ ...editingCard, japanese: e.target.value })} placeholder="জাপানি" className="w-full px-3 py-2 rounded-xl border text-xs" />
            <input value={editingCard.reading || ''} onChange={(e) => setEditingCard({ ...editingCard, reading: e.target.value })} placeholder="রিডিং" className="w-full px-3 py-2 rounded-xl border text-xs" />
            <input value={editingCard.kanji || ''} onChange={(e) => setEditingCard({ ...editingCard, kanji: e.target.value })} placeholder="কাঞ্জি" className="w-full px-3 py-2 rounded-xl border text-xs" />
            <input value={editingCard.bengali || ''} onChange={(e) => setEditingCard({ ...editingCard, bengali: e.target.value })} placeholder="বাংলা অর্থ" className="w-full px-3 py-2 rounded-xl border text-xs" />
            <input value={editingCard.exampleSentence || ''} onChange={(e) => setEditingCard({ ...editingCard, exampleSentence: e.target.value })} placeholder="উদাহরণ বাক্য" className="w-full px-3 py-2 rounded-xl border text-xs" />
            <button type="button" onClick={handleSaveCardEdit} className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-extrabold text-xs cursor-pointer">আপডেট সেভ করুন</button>
          </div>
        </div>
      )}

      {editingJft && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-2"><h3 className="font-extrabold">JFT প্রশ্ন ইডিট করুন</h3><button type="button" onClick={() => setEditingJft(null)} className="cursor-pointer"><X className="w-5 h-5" /></button></div>
            <div className="grid grid-cols-2 gap-2">
              <select value={editingJft.book} onChange={(e) => setEditingJft({ ...editingJft, book: e.target.value })} className="px-3 py-2 rounded-xl border text-xs font-bold">{BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
              <select value={editingJft.lesson} onChange={(e) => setEditingJft({ ...editingJft, lesson: Number(e.target.value) })} className="px-3 py-2 rounded-xl border text-xs font-bold">{LESSONS.map((n) => <option key={n} value={n}>অধ্যায় {n}</option>)}</select>
            </div>
            {editingJft.imageUrl && (
              <div className="space-y-2">
                <img src={editingJft.imageUrl} alt="Preview" className="max-h-40 rounded-2xl border mx-auto object-contain" />
                <button type="button" onClick={() => setEditingJft({ ...editingJft, imageUrl: '' })} className="text-[11px] font-bold text-rose-600 cursor-pointer block mx-auto">ছবি মুছে ফেলুন</button>
              </div>
            )}
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-extrabold cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> {editingJft.imageUrl ? 'ছবি পরিবর্তন করুন' : 'নতুন ছবি যোগ করুন'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const compressed = await compressImageFile(file, 820, 0.7);
                    setEditingJft({ ...editingJft, imageUrl: compressed });
                  }
                }}
              />
            </label>
            <textarea rows={2} value={editingJft.question || ''} onChange={(e) => setEditingJft({ ...editingJft, question: e.target.value })} placeholder="প্রশ্ন" className="w-full px-3 py-2 rounded-xl border text-xs" />
            <input value={editingJft.optionsText || ''} onChange={(e) => setEditingJft({ ...editingJft, optionsText: e.target.value })} placeholder="অপশনগুলো কমা দিয়ে লিখুন (অপ১, অপ২, অপ৩)" className="w-full px-3 py-2 rounded-xl border text-xs" />
            <div className="flex items-center gap-2 text-xs font-bold">
              <span>সঠিক অপশন ইনডেক্স (0=১ম, 1=২য়, 2=৩য়):</span>
              <input type="number" min={0} max={3} value={editingJft.correctIndex ?? 0} onChange={(e) => setEditingJft({ ...editingJft, correctIndex: Number(e.target.value) })} className="w-16 px-2 py-1 rounded-lg border" />
            </div>
            <input value={editingJft.explanation || ''} onChange={(e) => setEditingJft({ ...editingJft, explanation: e.target.value })} placeholder="ব্যাখ্যা" className="w-full px-3 py-2 rounded-xl border text-xs" />
            <input value={editingJft.audioUrl || ''} onChange={(e) => setEditingJft({ ...editingJft, audioUrl: e.target.value })} placeholder="অডিও লিংক (/audio/GWS_X_L03_1.mp3 অথবা URL)" className="w-full px-3 py-2 rounded-xl border text-xs" />
            <button type="button" onClick={handleSaveJftEdit} className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-xs cursor-pointer">আপডেট সেভ করুন</button>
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
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
        <div className="flex justify-between items-center border-b pb-2"><h3 className="font-extrabold">প্রোফাইল সেটিংস</h3><button type="button" onClick={onClose} className="cursor-pointer"><X className="w-5 h-5" /></button></div>
        <div className="flex items-center gap-3">
          {photoUrl ? <img src={photoUrl} alt="Avatar" className="w-14 h-14 rounded-full object-cover" /> : <div className="w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center font-extrabold text-xl">{(name || 'U')[0]}</div>}
          <label className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer">
            ছবি আপলোড
            <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPhotoUrl(await compressImageFile(f, 360, 0.72)); }} />
          </label>
        </div>
        <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
        <div className="flex gap-2">
          <button type="button" onClick={async () => { await updateUserDoc({ name: name.trim() || 'শিক্ষার্থী', photoUrl }); notify('আপডেট হয়েছে!'); onClose(); }} className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer">সংরক্ষণ</button>
          <button type="button" onClick={onLogout} className="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-600 font-bold text-sm cursor-pointer">লগআউট</button>
        </div>
      </div>
    </div>
  );
}

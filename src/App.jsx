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
  Ban,
  Clock,
  X
} from 'lucide-react';

// ==========================================
// FIREBASE INITIALIZATION
// ==========================================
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
  { id: 'starter', name: 'Starter (A1)', bn: 'স্টার্টার (A1)', color: 'bg-blue-600' },
  { id: 'elem1', name: 'Elementary 1 (A2 পার্ট ১)', bn: 'এলিমেন্টারি ১ (A2)', color: 'bg-indigo-600' },
  { id: 'elem2', name: 'Elementary 2 (A2)', bn: 'এলিমেন্টারি ২ (A2)', color: 'bg-violet-600' },
  { id: 'preint', name: 'Pre-Intermediate (A2/B1)', bn: 'প্রি-ইন্টারমিডিয়েট (A2/B1)', color: 'bg-sky-600' },
  { id: 'irodori_kanji', name: 'ইরোদরি সকল কাঞ্জি', bn: 'ইরোদরি সকল কাঞ্জি', color: 'bg-emerald-600' },
  { id: 'hiragana_katakana', name: 'হিরাগানা ও কাতাকানা', bn: 'হিরাগানা ও কাতাকানা', color: 'bg-amber-600' },
  { id: 'script_test', name: 'স্ক্রিপ্ট টেস্ট', bn: 'স্ক্রিপ্ট টেস্ট', color: 'bg-rose-600' }
];

const LESSONS = Array.from({ length: 18 }, (_, i) => i + 1);

const FALLBACK_QUIZ_QUESTIONS = [
  { id: 'fq1', level: 'starter', lesson: 1, japanese: 'こんにちは', reading: 'こんにちは', bengali: 'নমস্কার / হ্যালো' },
  { id: 'fq2', level: 'starter', lesson: 1, japanese: 'ありがとう', reading: 'ありがとう', bengali: 'ধন্যবাদ' },
  { id: 'fq3', level: 'starter', lesson: 1, japanese: 'わたし', reading: 'わたし', bengali: 'আমি' },
  { id: 'fq4', level: 'starter', lesson: 1, japanese: 'すみません', reading: 'すみません', bengali: 'দুঃখিত / ক্ষমা করবেন' },
  { id: 'fq5', level: 'starter', lesson: 1, japanese: 'はい', reading: 'はい', bengali: 'হ্যাঁ' },
  { id: 'fq6', level: 'starter', lesson: 1, japanese: 'いいえ', reading: 'いいえ', bengali: 'না' }
];

const HIRAGANA_DATA = [
  { ch: 'あ', rm: 'a' }, { ch: 'い', rm: 'i' }, { ch: 'う', rm: 'u' }, { ch: 'え', rm: 'e' }, { ch: 'お', rm: 'o' },
  { ch: 'か', rm: 'ka' }, { ch: 'き', rm: 'ki' }, { ch: 'く', rm: 'ku' }, { ch: 'け', rm: 'ke' }, { ch: 'こ', rm: 'ko' },
  { ch: 'さ', rm: 'sa' }, { ch: 'し', rm: 'shi' }, { ch: 'す', rm: 'su' }, { ch: 'せ', rm: 'se' }, { ch: 'そ', rm: 'so' },
  { ch: 'た', rm: 'ta' }, { ch: 'ち', rm: 'chi' }, { ch: 'つ', rm: 'tsu' }, { ch: 'て', rm: 'te' }, { ch: 'と', rm: 'to' },
  { ch: 'な', rm: 'na' }, { ch: 'に', rm: 'ni' }, { ch: 'ぬ', rm: 'nu' }, { ch: 'ね', rm: 'ne' }, { ch: 'の', rm: 'no' },
  { ch: 'は', rm: 'ha' }, { ch: 'ひ', rm: 'hi' }, { ch: 'ふ', rm: 'fu' }, { ch: 'へ', rm: 'he' }, { ch: 'ほ', rm: 'ho' },
  { ch: 'ま', rm: 'ma' }, { ch: 'み', rm: 'mi' }, { ch: 'む', rm: 'mu' }, { ch: 'め', rm: 'me' }, { ch: 'も', rm: 'mo' },
  { ch: 'や', rm: 'ya' }, { ch: 'ゆ', rm: 'yu' }, { ch: 'よ', rm: 'yo' },
  { ch: 'ら', rm: 'ra' }, { ch: 'り', rm: 'ri' }, { ch: 'る', rm: 'ru' }, { ch: 'れ', rm: 're' }, { ch: 'ろ', rm: 'ro' },
  { ch: 'わ', rm: 'wa' }, { ch: 'を', rm: 'wo' }, { ch: 'ん', rm: 'n' }
];

const KATAKANA_DATA = [
  { ch: 'ア', rm: 'a' }, { ch: 'イ', rm: 'i' }, { ch: 'ウ', rm: 'u' }, { ch: 'エ', rm: 'e' }, { ch: 'オ', rm: 'o' },
  { ch: 'カ', rm: 'ka' }, { ch: 'キ', rm: 'ki' }, { ch: 'ク', rm: 'ku' }, { ch: 'ケ', rm: 'ke' }, { ch: 'コ', rm: 'ko' },
  { ch: 'サ', rm: 'sa' }, { ch: 'シ', rm: 'shi' }, { ch: 'ス', rm: 'su' }, { ch: 'セ', rm: 'se' }, { ch: 'ソ', rm: 'so' },
  { ch: 'タ', rm: 'ta' }, { ch: 'チ', rm: 'chi' }, { ch: 'ツ', rm: 'tsu' }, { ch: 'テ', rm: 'te' }, { ch: 'ト', rm: 'to' },
  { ch: 'ナ', rm: 'na' }, { ch: 'ニ', rm: 'ni' }, { ch: 'ヌ', rm: 'nu' }, { ch: 'ネ', rm: 'ne' }, { ch: 'ノ', rm: 'no' },
  { ch: 'ハ', rm: 'ha' }, { ch: 'ヒ', rm: 'hi' }, { ch: 'フ', rm: 'fu' }, { ch: 'ヘ', rm: 'he' }, { ch: 'ホ', rm: 'ho' },
  { ch: 'マ', rm: 'ma' }, { ch: 'ミ', rm: 'mi' }, { ch: 'ム', rm: 'mu' }, { ch: 'メ', rm: 'me' }, { ch: 'モ', rm: 'mo' },
  { ch: 'ヤ', rm: 'ya' }, { ch: 'ユ', rm: 'yu' }, { ch: 'ヨ', rm: 'yo' },
  { ch: 'ラ', rm: 'ra' }, { ch: 'リ', rm: 'ri' }, { ch: 'ル', rm: 'ru' }, { ch: 'レ', rm: 're' }, { ch: 'ロ', rm: 'ro' },
  { ch: 'ワ', rm: 'wa' }, { ch: 'ヲ', rm: 'wo' }, { ch: 'ン', rm: 'n' }
];

// Utility: Speak Japanese using Web Speech API or custom MP3 URL
const playAudio = (text, audioUrl = '', rate = 1.0) => {
  try {
    if (audioUrl && audioUrl.trim().startsWith('http')) {
      const audio = new Audio(audioUrl);
      audio.playbackRate = rate;
      audio.play().catch(() => speakTTS(text, rate));
      return;
    }
    speakTTS(text, rate);
  } catch (e) {
    speakTTS(text, rate);
  }
};

const speakTTS = (text, rate = 1.0) => {
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = rate;
    window.speechSynthesis.speak(utter);
  } catch (e) {
    console.error('TTS error:', e);
  }
};

// Utility: Simple similarity score between spoken & target Japanese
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

// ==========================================
// MAIN APP COMPONENT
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
    const unsubUsers = onSnapshot(
      usersRef,
      (snap) => setUsersList(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Users listener error:', err)
    );

    const cardsRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards');
    const unsubCards = onSnapshot(
      cardsRef,
      (snap) => setCards(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Cards listener error:', err)
    );

    const convRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations');
    const unsubConv = onSnapshot(
      convRef,
      (snap) => setConversations(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Conversations listener error:', err)
    );

    const scriptRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_scripts');
    const unsubScript = onSnapshot(
      scriptRef,
      (snap) => setScriptItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Scripts listener error:', err)
    );

    return () => {
      unsubUsers();
      unsubCards();
      unsubConv();
      unsubScript();
    };
  }, [firebaseUser]);

  const currentUserRecord = useMemo(() => {
    if (!isLoggedIn || !sessionEmail) return null;
    return usersList.find((u) => (u.email || '').toLowerCase() === sessionEmail.toLowerCase()) || null;
  }, [usersList, sessionEmail, isLoggedIn]);

  const isAdmin =
    currentUserRecord?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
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
        { level: 'starter', lesson: 1, convNo: 1, topic: 'প্রাথমিক পরিচয় দেওয়া', chapter: '১। প্রাথমিক পরিচয় দেওয়া', japanese: 'わたしのなまえはビジョイです。', bengali: 'আমার নাম বিজয়।', audioUrl: '' },
        { level: 'starter', lesson: 1, convNo: 1, topic: 'প্রাথমিক পরিচয় দেওয়া', chapter: '১। প্রাথমিক পরিচয় দেওয়া', japanese: 'バングラデシュからきました。', bengali: 'আমি বাংলাদেশ থেকে এসেছি।', audioUrl: '' }
      ];
      for (const s of starterConvs) {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
          ...s,
          createdAt: new Date().toISOString(),
          createdBy: ADMIN_EMAIL
        });
      }
      notify('প্রাথমিক নমুনা লেসন ও কনভারসেশন যোগ হয়েছে!');
    } catch (e) {
      console.error(e);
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
        if (!formName.trim()) {
          setAuthError('আপনার পুরো নাম লিখুন।');
          return;
        }
        if (passClean.length < 4) {
          setAuthError('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
          return;
        }
        if (passClean !== formConfirmPassword.trim()) {
          setAuthError('দুটি পাসওয়ার্ড মেলেনি। আবার সঠিকভাবে লিখুন।');
          return;
        }
        if (existing) {
          setAuthError('এই ইমেইল দিয়ে আগেই একাউন্ট খোলা হয়েছে। লগইন করুন।');
          return;
        }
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
        notify(isFirstAdmin ? 'এডমিন একাউন্ট তৈরি হয়েছে! স্বাগতম।' : 'রেজিস্ট্রেশন সম্পন্ন! এডমিন অনুমোদনের অপেক্ষায় আছে।');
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
            notify('এডমিন প্যানেলে স্বাগতম!');
            return;
          }
          setAuthError('এই ইমেইলে কোনো একাউন্ট পাওয়া যায়নি। রেজিস্ট্রেশন করুন।');
          return;
        }
        if (existing.password !== passClean) {
          setAuthError('পাসওয়ার্ড ভুল হয়েছে। আবার চেষ্টা করুন।');
          return;
        }
        setSessionEmail(emailClean);
        setIsLoggedIn(true);
        setActiveTab('dashboard');
        notify('সফলভাবে লগইন হয়েছে!');
      }
    } catch (err) {
      console.error(err);
      setAuthError('সার্ভার সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    }
  };

  const handleLogout = () => {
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
                <h2 className="text-lg font-bold text-amber-300">ビジョイ日本語ラボ (Bijoy Nihongo Lab)-এ স্বাগতম!</h2>
                <ul className="space-y-3 text-sm leading-relaxed text-white/95">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span><strong>Irodori ভিত্তিক ৪টি লেভেল:</strong> Starter (A1) থেকে Pre-Intermediate পর্যন্ত ৭২টি লেসন।</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span><strong>পার্ট-বাই-পার্ট কাঞ্জি ও অডিও ফ্ল্যাশকার্ড:</strong> প্রতিটি শব্দের জাপানি উচ্চারণ ও উদাহরণ বাক্য।</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span><strong>স্মার্ট কুইজ ও ভুলের তালিকা:</strong> কুইজে না পারা প্রশ্নগুলো আলাদাভাবে রিভিউ করার সুবিধা।</span>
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
              <button onClick={() => { setAuthMode('login'); setAuthError(''); }} className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition cursor-pointer ${authMode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}>
                লগইন করুন
              </button>
              <button onClick={() => { setAuthMode('register'); setAuthError(''); }} className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition cursor-pointer ${authMode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}>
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
                  <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="যেমন: মো: বিজয় হোসেন" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm" />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ইমেইল / জিমেইল</label>
                <input type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="example@gmail.com" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm" />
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
    const isBlocked = currentUserRecord.status === 'blocked';
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl text-center border border-slate-200 space-y-5">
          <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${isBlocked ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
            {isBlocked ? <Ban className="w-8 h-8" /> : <Clock className="w-8 h-8" />}
          </div>
          <h2 className="text-2xl font-bold text-slate-800">{isBlocked ? 'একাউন্ট স্থগিত করা হয়েছে' : 'অনুমোদনের অপেক্ষায় আছে'}</h2>
          <p className="text-sm text-slate-600">
            {isBlocked ? 'আপনার একাউন্টটি এডমিন কর্তৃক ব্লক করা হয়েছে।' : 'এডমিন অনুমোদন দেওয়া মাত্রই আপনি সকল লেসন দেখতে পাবেন।'}
          </p>
          <button onClick={handleLogout} className="w-full py-2.5 rounded-xl bg-slate-800 text-white font-semibold text-sm">লগআউট করুন</button>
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
            <NavTab icon={<Sparkles className="w-4 h-4" />} label="হিরাগানা-কাতাকানা" active={activeTab === 'kana'} onClick={() => setActiveTab('kana')} />
            {isAdmin && (
              <NavTab icon={<Shield className="w-4 h-4" />} label="এডমিন প্যানেল" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={() => setShowSettingsModal(true)} className="flex items-center gap-2 bg-[#163059] hover:bg-[#1d3e72] px-3 py-1.5 rounded-full border border-white/15 text-sm cursor-pointer">
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">
                {(currentUserRecord?.name || 'U')[0]}
              </div>
              <span className="max-w-[120px] truncate hidden sm:inline font-medium">{currentUserRecord?.name || sessionEmail}</span>
              <Settings className="w-3.5 h-3.5 text-blue-200" />
            </button>
            <button onClick={handleLogout} className="flex items-center gap-1.5 bg-rose-600/90 hover:bg-rose-600 px-3 py-1.5 rounded-full text-xs font-bold text-white cursor-pointer">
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
        {activeTab === 'kana' && (
          <KanaQuizView
            user={currentUserRecord}
            updateUserDoc={updateUserDoc}
            notify={notify}
            scriptItems={scriptItems}
            level={selectedLevel}
            lesson={selectedLesson}
          />
        )}
        {activeTab === 'admin' && isAdmin && (
          <AdminPanel
            usersList={usersList}
            cards={cards}
            conversations={conversations}
            scriptItems={scriptItems}
            notify={notify}
            onSeed={seedAdminDemoContent}
          />
        )}
      </main>

      {showSettingsModal && (
        <SettingsModal user={currentUserRecord} onClose={() => setShowSettingsModal(false)} updateUserDoc={updateUserDoc} onLogout={handleLogout} notify={notify} />
      )}
    </div>
  );
}

function NavTab({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs md:text-sm font-bold transition whitespace-nowrap cursor-pointer ${active ? 'bg-white text-[#0b1f3f] shadow-sm' : 'text-blue-100 hover:text-white'}`}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

// ==========================================
// 1. STUDENT DASHBOARD VIEW
// ==========================================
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
              <div className="h-full bg-gradient-to-r from-amber-300 to-emerald-400 rounded-full" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {isAdmin && cards.length === 0 && (
            <button onClick={onSeed} className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-sm">নমুনা লেসন লোড করুন</button>
          )}
          <button onClick={() => onStartLesson('starter', 1)} className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm cursor-pointer">
            <Play className="w-4 h-4 fill-current" />
            <span>শুরু করুন: লেসন ১</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBox title="আজকের অনুশীলন" value={`${todayPractice} টি`} sub="আজ শেখা শব্দ ও কাঞ্জি" icon={<Flame className="w-5 h-5 text-blue-600" />} accent="text-blue-700" />
        <StatBox title="মোট চেষ্টা" value={`${totalAttempts} বার`} sub="ফ্ল্যাশকার্ড ও কুইজ" icon={<Sparkles className="w-5 h-5 text-purple-600" />} accent="text-purple-700" />
        <StatBox title="গড় স্কোর" value={`${avgScore}%`} sub="সব কুইজের গড় নম্বর" icon={<Trophy className="w-5 h-5 text-emerald-600" />} accent="text-emerald-700" />
        <StatBox title="সম্পন্ন মডিউল" value={`${completedCount} / 72`} sub="Irodori মোট লেসন" icon={<Target className="w-5 h-5 text-indigo-600" />} accent="text-indigo-700" />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
          <h3 className="text-lg font-extrabold text-slate-800">কোর্স চ্যাপ্টার ও লেসন সিলেক্টর</h3>
          <div className="space-y-3">
            {LEVELS.map((lvl) => {
              const lvlCards = cards.filter((c) => c.level === lvl.id);
              const selectedLsn = dropdownLessons[lvl.id] || 1;
              const isOpen = expandedLevel === lvl.id;
              return (
                <div key={lvl.id} className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/50">
                  <button onClick={() => setExpandedLevel(isOpen ? '' : lvl.id)} className="w-full p-4 flex items-center justify-between hover:bg-blue-50/50 text-left">
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-lg text-white text-xs font-bold ${lvl.color}`}>{lvl.name}</span>
                      <span className="text-xs text-slate-500">মোট {lvlCards.length} টি কার্ড</span>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="p-4 bg-white border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                      <select
                        value={selectedLsn}
                        onChange={(e) => setDropdownLessons((prev) => ({ ...prev, [lvl.id]: Number(e.target.value) }))}
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-slate-50"
                      >
                        {LESSONS.map((n) => (
                          <option key={n} value={n}>লেসন {n} — ভোকাবুলারি + কাঞ্জি</option>
                        ))}
                      </select>
                      <button onClick={() => onStartLesson(lvl.id, selectedLsn)} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer">
                        <BookOpen className="w-4 h-4" />
                        <span>শুরু করুন</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-extrabold text-slate-800">সাম্প্রতিক অনুশীলন</h3>
          </div>
          {recent.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm">এখনও কোনো অনুশীলন রেকর্ড নেই।</div>
          ) : (
            <div className="space-y-3 max-h-[360px] overflow-y-auto">
              {recent.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm truncate">{item.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">{item.score}</span>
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

function StatBox({ title, value, sub, icon, accent }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 flex flex-col justify-between space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500">{title}</span>
        <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">{icon}</div>
      </div>
      <div className={`text-2xl md:text-3xl font-extrabold ${accent}`}>{value}</div>
      <div className="text-[11px] text-slate-400">{sub}</div>
    </div>
  );
}

// ==========================================
// 2. LEARN SECTION
// ==========================================
function LearnView({ level, lesson, setLevel, setLesson, cards = [], user, updateUserDoc, notify }) {
  const [cardType, setCardType] = useState('vocab');
  const [studyDir, setStudyDir] = useState('jp-bn');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const safeCards = Array.isArray(cards) ? cards : [];
  const learnedIds = Array.isArray(user?.learnedCardIds) ? user.learnedCardIds : [];
  const hardCardIds = Array.isArray(user?.hardCardIds) ? user.hardCardIds : [];

  const lessonCards = useMemo(() => {
    return safeCards.filter((c) => c && c.level === level && Number(c.lesson) === Number(lesson) && c.type === cardType);
  }, [safeCards, level, lesson, cardType]);

  const filteredCards = useMemo(() => {
    if (cardType === 'hard') {
      return safeCards.filter((c) => c && hardCardIds.includes(c.id));
    }
    return lessonCards;
  }, [safeCards, lessonCards, cardType, hardCardIds]);

  useEffect(() => {
    setCurrentIndex(0);
    setFlipped(false);
  }, [level, lesson, cardType]);

  const safeIndex = filteredCards.length > 0 ? Math.min(currentIndex, filteredCards.length - 1) : 0;
  const currentCard = filteredCards[safeIndex] || null;
  const totalCount = filteredCards.length;
  const readCount = filteredCards.filter((c) => c && learnedIds.includes(c.id)).length;
  const remainingCount = Math.max(0, totalCount - readCount);

  const handlePrev = () => {
    if (filteredCards.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
    setFlipped(false);
  };

  const handleNext = () => {
    if (filteredCards.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
    setFlipped(false);
  };

  const handleMarkHard = async () => {
    if (!currentCard || !currentCard.id) return;
    const isAlreadyHard = hardCardIds.includes(currentCard.id);
    const nextHard = isAlreadyHard ? hardCardIds : [...hardCardIds, currentCard.id];
    await updateUserDoc({
      hardCardIds: nextHard,
      totalAttempts: (user?.totalAttempts || 0) + 1
    });
    notify('কার্ডটি "পারিনি (রিভিশন)" তালিকায় যুক্ত হয়েছে!');
    if (cardType !== 'hard' && safeIndex < filteredCards.length - 1) {
      setCurrentIndex(safeIndex + 1);
      setFlipped(false);
    } else if (cardType === 'hard' && filteredCards.length > 1) {
      setCurrentIndex((safeIndex + 1) % filteredCards.length);
      setFlipped(false);
    }
  };

  const handleMarkLearned = async () => {
    if (!currentCard || !currentCard.id) return;
    const isNew = !learnedIds.includes(currentCard.id);
    const nextLearned = isNew ? [...learnedIds, currentCard.id] : learnedIds;
    const nextHard = hardCardIds.filter((id) => id !== currentCard.id);
    const lessonKey = `${level}-${lesson}`;
    const completedLessons = Array.isArray(user?.completedLessons) ? user.completedLessons : [];
    const nextCompleted = completedLessons.includes(lessonKey) ? completedLessons : [...completedLessons, lessonKey];

    await updateUserDoc({
      learnedCardIds: nextLearned,
      hardCardIds: nextHard,
      completedLessons: nextCompleted,
      todayPractice: (user?.todayPractice || 0) + (isNew ? 1 : 0),
      totalAttempts: (user?.totalAttempts || 0) + 1,
      recentPractice: [
        ...(Array.isArray(user?.recentPractice) ? user.recentPractice : []),
        { title: `${currentCard.japanese || ''} (${currentCard.bengali || ''})`, score: 'শিখেছি', date: new Date().toLocaleTimeString('bn-BD') }
      ]
    });
    notify(cardType === 'hard' ? 'কার্ডটি রিভিশন তালিকা থেকে সম্পন্ন হিসেবে সরে গেছে!' : 'কার্ডটি শেখা হিসেবে সংরক্ষিত হয়েছে!');
    if (cardType !== 'hard' && safeIndex < filteredCards.length - 1) {
      setCurrentIndex(safeIndex + 1);
      setFlipped(false);
    } else {
      setFlipped(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold bg-slate-50">
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => setLesson(Number(e.target.value))} className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold bg-slate-50">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl gap-1">
          <button onClick={() => setCardType('vocab')} className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${cardType === 'vocab' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>ভোকাবুলারি</button>
          <button onClick={() => setCardType('kanji')} className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${cardType === 'kanji' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}>পার্ট-বাই-পার্ট কাঞ্জি</button>
          <button onClick={() => setCardType('hard')} className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${cardType === 'hard' ? 'bg-rose-600 text-white' : 'text-rose-600'}`}>পারিনি ({hardCardIds.length})</button>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
          <button
            onClick={() => { setStudyDir('jp-bn'); setFlipped(false); }}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${studyDir === 'jp-bn' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}
          >
            জাপানি → বাংলা
          </button>
          <button
            onClick={() => { setStudyDir('bn-jp'); setFlipped(false); }}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${studyDir === 'bn-jp' ? 'bg-amber-600 text-white' : 'text-slate-600'}`}
          >
            বাংলা → জাপানি
          </button>
        </div>
      </div>

      {filteredCards.length === 0 || !currentCard ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500">
          {cardType === 'hard' ? '"পারিনি" তালিকায় এখনও কোনো কার্ড নেই।' : 'এই লেসনে এখনও কোনো কার্ড আপলোড করা হয়নি।'}
        </div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white border border-slate-200 rounded-2xl py-2 px-3">
              <div className="text-[11px] font-bold text-slate-500">মোট কার্ড</div>
              <div className="text-lg font-extrabold text-slate-800">{totalCount}</div>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl py-2 px-3">
              <div className="text-[11px] font-bold text-emerald-700">পড়া হয়েছে</div>
              <div className="text-lg font-extrabold text-emerald-700">{readCount}</div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl py-2 px-3">
              <div className="text-[11px] font-bold text-amber-700">বাকি আছে</div>
              <div className="text-lg font-extrabold text-amber-700">{remainingCount}</div>
            </div>
          </div>

          <div className="flex justify-between text-sm font-bold text-slate-600 px-2">
            <span>কার্ড {safeIndex + 1} / {filteredCards.length}</span>
            <span className={learnedIds.includes(currentCard.id) ? 'text-emerald-600' : hardCardIds.includes(currentCard.id) ? 'text-rose-600' : 'text-blue-600'}>
              {learnedIds.includes(currentCard.id) ? '✓ শেখা হয়েছে' : hardCardIds.includes(currentCard.id) ? '↻ রিভিশন দরকার' : 'নতুন কার্ড'}
            </span>
          </div>
          <div onClick={() => setFlipped(!flipped)} className="min-h-[300px] bg-white rounded-3xl p-8 shadow-lg border-2 border-blue-100 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-400 transition">
            {studyDir === 'jp-bn' ? (
              !flipped ? (
                <div className="space-y-4">
                  <div className="text-4xl md:text-6xl font-extrabold text-slate-900">{currentCard.reading || currentCard.japanese || ''}</div>
                  {currentCard.kanji && (
                    <div className="inline-block px-5 py-2 rounded-2xl bg-indigo-50 border border-indigo-200 text-2xl font-bold text-indigo-700">কাঞ্জি: {currentCard.kanji}</div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-3xl md:text-4xl font-extrabold text-emerald-700">{currentCard.bengali || ''}</div>
                  {currentCard.exampleSentence && (
                    <div className="bg-slate-50 border rounded-2xl p-4 text-sm font-bold text-slate-800">{currentCard.exampleSentence}</div>
                  )}
                </div>
              )
            ) : (
              !flipped ? (
                <div className="space-y-4">
                  <div className="text-3xl md:text-5xl font-extrabold text-emerald-700">{currentCard.bengali || ''}</div>
                  <div className="text-xs font-semibold text-slate-400">জাপানি অর্থ দেখতে কার্ডে ক্লিক করুন</div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-4xl md:text-6xl font-extrabold text-slate-900">{currentCard.reading || currentCard.japanese || ''}</div>
                  {currentCard.kanji && (
                    <div className="inline-block px-5 py-2 rounded-2xl bg-indigo-50 border border-indigo-200 text-2xl font-bold text-indigo-700">কাঞ্জি: {currentCard.kanji}</div>
                  )}
                  {currentCard.exampleSentence && (
                    <div className="bg-slate-50 border rounded-2xl p-4 text-sm font-bold text-slate-800">{currentCard.exampleSentence}</div>
                  )}
                </div>
              )
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button onClick={handlePrev} className="px-4 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-sm flex items-center gap-1 cursor-pointer">
              <RotateCcw className="w-4 h-4" /> আগেরটি
            </button>
            <button onClick={() => playAudio(currentCard.reading || currentCard.japanese || '', currentCard.audioUrl, 1.0)} className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
              <Volume2 className="w-4 h-4" /> শুনুন
            </button>
            <button onClick={handleMarkHard} className="px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer">
              <AlertCircle className="w-4 h-4" /> পারিনি
            </button>
            <button onClick={handleMarkLearned} className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
              <Check className="w-4 h-4" /> শিখেছি
            </button>
            <button onClick={handleNext} className="px-5 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-sm flex items-center gap-1 cursor-pointer">
              পরেরটি <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
function KanaQuizView({ user, updateUserDoc, notify, scriptItems = [], level = 'hiragana_katakana', lesson = 1 }) {
  const [scriptType, setScriptType] = useState('hiragana');
  const [dir, setDir] = useState('jp-rm');
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [finished, setFinished] = useState(false);

  const [practiceScript, setPracticeScript] = useState('hiragana');
  const [activeScriptIdx, setActiveScriptIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState(null);
  const recognitionRef = useRef(null);

  const lessonConvs = useMemo(() => {
    return (conversations || []).filter(
      (item) => (item.level || 'starter') === level && Number(item.lesson || 1) === Number(lesson)
    );
  }, [conversations, level, lesson]);

  const availableConvNos = useMemo(() => {
    const nums = [...new Set(lessonConvs.map((c) => Number(c.convNo || 1)))].sort((a, b) => a - b);
    return nums.length > 0 ? nums : [1];
  }, [lessonConvs]);

  useEffect(() => {
    if (!availableConvNos.includes(Number(selectedConvNo))) {
      setSelectedConvNo(availableConvNos[0] || 1);
    }
  }, [availableConvNos, selectedConvNo]);

  const filteredConvs = useMemo(() => {
    return lessonConvs.filter((c) => Number(c.convNo || 1) === Number(selectedConvNo));
  }, [lessonConvs, selectedConvNo]);

  const groupedTopics = useMemo(() => {
    const map = {};
    filteredConvs.forEach((item) => {
      const topicName = (item.topic || item.chapter || 'সাধারণ কথোপকথন').trim();
      if (!map[topicName]) map[topicName] = [];
      map[topicName].push(item);
    });
    return Object.entries(map).map(([name, items], idx) => ({
      name,
      moduleNum: idx + 1,
      items
    }));
  }, [filteredConvs]);

  useEffect(() => {
    if (groupedTopics.length === 0) {
      setSelectedId('');
      setOpenGroup('');
      return;
    }
    if (!openGroup || !groupedTopics.some((g) => g.name === openGroup)) {
      setOpenGroup(groupedTopics[0].name);
    }
    if (!selectedId || !filteredConvs.some((it) => it.id === selectedId)) {
      setSelectedId(groupedTopics[0].items[0]?.id || '');
    }
  }, [groupedTopics, filteredConvs, openGroup, selectedId]);

  const currentTopicObj = useMemo(() => {
    return (
      groupedTopics.find((g) => g.items.some((it) => it.id === selectedId)) ||
      groupedTopics[0] ||
      null
    );
  }, [groupedTopics, selectedId]);

  const currentItem = useMemo(() => {
    if (!currentTopicObj) return null;
    return currentTopicObj.items.find((it) => it.id === selectedId) || currentTopicObj.items[0] || null;
  }, [currentTopicObj, selectedId]);

  const currentItemIdx = currentTopicObj && currentItem
    ? currentTopicObj.items.findIndex((it) => it.id === currentItem.id)
    : 0;

  const handleToggleMic = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      notify('আপনার ব্রাউজার স্পিচ রিকগনিশন সাপোর্ট করে না', 'error');
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = 'ja-JP';
    recognitionRef.current = rec;
    setIsRecording(true);
    setEvalResult(null);
    rec.onresult = async (event) => {
      const transcript = event.results[0][0].transcript;
      const score = calculateSimilarity(currentItem?.japanese || '', transcript);
      const feedback =
        score >= 80
          ? 'চমৎকার উচ্চারণ! হুবহু আসল জাপানি সুরের কাছাকাছি হয়েছে।'
          : score >= 50
            ? 'ভালো চেষ্টা! ধীরে (০.৮×) অডিও শুনে আরেকবার বলুন।'
            : 'আরেকবার চেষ্টা করুন। আগে অডিওটি মনোযোগ দিয়ে শুনুন।';
      setEvalResult({ score, spoken: transcript, feedback });
      await updateUserDoc({
        totalAttempts: (user?.totalAttempts || 0) + 1,
        todayPractice: (user?.todayPractice || 0) + 1
      });
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    rec.start();
  };

  const handleNextSentence = () => {
    if (filteredConvs.length === 0) return;
    const flatIdx = filteredConvs.findIndex((c) => c.id === currentItem?.id);
    const nextItem = filteredConvs[(flatIdx + 1) % filteredConvs.length];
    if (nextItem) {
      setSelectedId(nextItem.id);
      setOpenGroup((nextItem.topic || nextItem.chapter || 'সাধারণ কথোপকথন').trim());
      setEvalResult(null);
    }
  };

  const progressPct = currentTopicObj && currentTopicObj.items.length > 0
    ? Math.round(((currentItemIdx + 1) / currentTopicObj.items.length) * 100)
    : 0;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select value={level} onChange={(e) => { setLevel(e.target.value); setEvalResult(null); }} className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold bg-slate-50">
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => { setLesson(Number(e.target.value)); setEvalResult(null); }} className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold bg-slate-50">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
          <select value={selectedConvNo} onChange={(e) => { setSelectedConvNo(Number(e.target.value)); setEvalResult(null); }} className="px-4 py-2.5 rounded-xl border border-indigo-300 text-sm font-bold bg-indigo-50 text-indigo-800">
            {availableConvNos.map((num) => (
              <option key={num} value={num}>কনভারসেশন {num}</option>
            ))}
          </select>
        </div>
        {currentTopicObj && (
          <div className="px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs font-extrabold text-blue-800">
            বিষয়: {currentTopicObj.name}
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-3 bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3 max-h-[640px] overflow-y-auto">
          <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-slate-800">বিষয় ও বাক্যসমূহ</h3>
            <span className="text-[11px] font-bold text-blue-600">{filteredConvs.length} টি বাক্য</span>
          </div>

          {groupedTopics.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">এই লেসন ও কনভারসেশনে এখনও কোনো বাক্য যোগ করা হয়নি।</div>
          ) : (
            <div className="space-y-2.5">
              {groupedTopics.map((group) => {
                const isOpen = openGroup === group.name;
                const activeInGroup = group.items.some((it) => it.id === selectedId);
                return (
                  <div
                    key={group.name}
                    className={`rounded-2xl border transition overflow-hidden ${isOpen ? 'border-blue-300 bg-blue-50/30' : 'border-slate-200 bg-white'}`}
                  >
                    <button
                      onClick={() => setOpenGroup(isOpen ? '' : group.name)}
                      className="w-full p-3 text-left flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <div className={`text-xs font-extrabold truncate ${activeInGroup ? 'text-blue-700' : 'text-slate-800'}`}>
                          {group.name}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          মোট {group.items.length} টি বাক্য
                        </div>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
                    </button>

                    {isOpen && (
                      <div className="px-2 pb-2 space-y-1.5">
                        {group.items.map((item, idx) => {
                          const isSelected = item.id === currentItem?.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => { setSelectedId(item.id); setEvalResult(null); }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                isSelected
                                  ? 'bg-blue-600 text-white shadow-sm'
                                  : 'bg-white hover:bg-blue-50 text-slate-700 border border-slate-100'
                              }`}
                            >
                              {idx + 1}। {item.bengali}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
          {currentItem && currentTopicObj ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold text-blue-600">
                    {LEVELS.find((l) => l.id === level)?.name} • লেসন {lesson} • কনভারসেশন {selectedConvNo}
                  </div>
                  <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-0.5">{currentTopicObj.name}</h2>
                  <div className="text-xs font-semibold text-slate-500 mt-1">
                    বাক্য {currentItemIdx + 1} / {currentTopicObj.items.length}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold whitespace-nowrap">
                  কনভারসেশন {selectedConvNo}
                </span>
              </div>

              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${progressPct}%` }} />
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-emerald-800">আদর্শ উত্তর (কান দিয়ে শুনে শিখুন)</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => playAudio(currentItem.japanese, currentItem.audioUrl, 1.0)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> উত্তর শুনুন
                    </button>
                    <button
                      onClick={() => playAudio(currentItem.japanese, currentItem.audioUrl, 0.8)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold cursor-pointer"
                    >
                      ধীরে (০.৮×)
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-2xl font-extrabold text-slate-900">{currentItem.japanese}</div>
                  <div className="text-xs font-bold text-emerald-700 pt-1">উত্তরের বাংলা অর্থ:</div>
                  <div className="text-base font-extrabold text-slate-800">{currentItem.bengali}</div>
                </div>
                <div className="text-[11px] text-emerald-800/80">
                  অডিওটি বারবার শুনে হুবহু আসল জাপানি সুর ও উচ্চারণ নকল করে বলুন।
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 text-center space-y-3">
                <div className="text-sm font-extrabold text-slate-800">এবার জাপানি কথাটি বলুন।</div>
                <button
                  onClick={handleToggleMic}
                  className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center text-white shadow-xl transition cursor-pointer ${
                    isRecording ? 'bg-red-600 animate-pulse scale-105' : 'bg-rose-500 hover:bg-rose-600'
                  }`}
                >
                  {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
                </button>
                <div className="text-xs font-bold text-slate-700">
                  {isRecording ? 'শুনছি... কথা শেষ হলে আবার চাপুন' : 'কথা বলতে এখানে চাপ দিন'}
                </div>
                <div className="text-[11px] text-slate-400">কথা বলা শুরু ও শেষ করতে একই বোতাম চাপুন।</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setEvalResult(null)}
                  className="py-3 px-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> আবার চেষ্টা করি
                </button>
                <button
                  onClick={handleNextSentence}
                  className="py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  পরের কথা <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="py-16 text-center text-slate-400 text-sm">কোনো কনভারসেশন নির্বাচিত নেই।</div>
          )}
        </div>

        <div className="lg:col-span-3 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-extrabold text-sm text-slate-800">আপনার কথার মূল্যায়ন</h3>
          {evalResult ? (
            <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 space-y-2.5">
              <div className="text-center">
                <div className="text-3xl font-extrabold text-blue-700">{evalResult.score}%</div>
                <div className="text-[11px] font-bold text-blue-600">উচ্চারণ মিল</div>
              </div>
              <div className="text-xs bg-white rounded-xl p-2.5 border border-blue-100">
                <span className="font-bold text-slate-500">আপনি বলেছেন:</span>
                <div className="font-bold text-slate-800 mt-0.5">{evalResult.spoken}</div>
              </div>
              <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                {evalResult.feedback}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 space-y-2 text-xs text-slate-600 leading-relaxed">
              <div className="font-extrabold text-slate-800">আপনার উত্তর এখানে দেখা যাবে।</div>
              <p>জাপানিতে বলুন। আপনার উচ্চারণের মিল ও সঠিক ফিডব্যাক এখানে সাথে সাথে দেখাবে।</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. QUIZ VIEW
// ==========================================
function QuizView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [mode, setMode] = useState('quiz');
  const [quizDir, setQuizDir] = useState('jp-bn');
  const [quizCategory, setQuizCategory] = useState('vocab');
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [finished, setFinished] = useState(false);

  const getQuestionWord = (q) => q.reading || q.japanese || '';
  const getMeaning = (q) => {
    if (quizCategory === 'kanji') {
      const readingBn = (q.bengali || '').trim();
      const bnMeaning = (q.exampleSentence || '').trim();
      if (readingBn && bnMeaning) return `${readingBn} — ${bnMeaning}`;
      return bnMeaning || readingBn || '';
    }
    return q.bengali || '';
  };

  const optionSource = useMemo(() => {
    if (quizCategory === 'kanji') {
      const kanjiCards = cards.filter((c) => c.type === 'kanji');
      return kanjiCards.length >= 4 ? kanjiCards : [...kanjiCards, ...FALLBACK_QUIZ_QUESTIONS];
    }
    const vocabCards = cards.filter((c) => c.type !== 'kanji');
    return vocabCards.length >= 4 ? vocabCards : [...vocabCards, ...FALLBACK_QUIZ_QUESTIONS];
  }, [cards, quizCategory]);

  const pool = useMemo(() => {
    if (mode === 'review') return user?.wrongQuestions || [];

    const targetTypeFilter = (c) => (quizCategory === 'kanji' ? c.type === 'kanji' : c.type !== 'kanji');

    const lessonFiltered = cards.filter(
      (c) => c.level === level && Number(c.lesson) === Number(lesson) && targetTypeFilter(c)
    );
    if (lessonFiltered.length > 0) return lessonFiltered;

    const levelFiltered = cards.filter((c) => c.level === level && targetTypeFilter(c));
    if (levelFiltered.length > 0) return levelFiltered;

    if (quizCategory === 'kanji') {
      const anyKanji = cards.filter((c) => c.type === 'kanji');
      if (anyKanji.length > 0) return anyKanji;
    }

    return FALLBACK_QUIZ_QUESTIONS;
  }, [mode, quizCategory, cards, level, lesson, user]);

  const currentQ = pool[qIdx];
  const getCorrectValue = (q) => (quizDir === 'jp-bn' ? getMeaning(q) : getQuestionWord(q));

  const options = useMemo(() => {
    if (!currentQ) return [];
    const correctVal = (getCorrectValue(currentQ) || '').trim();
    const candidates = optionSource
      .map((c) => ((quizDir === 'jp-bn' ? getMeaning(c) : getQuestionWord(c)) || '').trim())
      .filter((val) => val && val !== correctVal);
    const others = [...new Set(candidates)]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const fallbackDistractors = (quizDir === 'jp-bn'
      ? ['শুভ সকাল', 'বিদায়', 'দয়া করে']
      : ['おはよう', 'さようなら', 'おねがいします']
    ).filter((v) => v !== correctVal && !others.includes(v));
    while (others.length < 3 && fallbackDistractors.length > 0) {
      others.push(fallbackDistractors.shift());
    }
    const finalOptions = correctVal ? [correctVal, ...others] : [...others];
    return finalOptions.sort(() => Math.random() - 0.5);
  }, [currentQ, optionSource, quizDir, quizCategory]);

  const handleAnswer = async (opt) => {
    if (answered !== null || !currentQ) return;
    setAnswered(opt);
    const correctVal = getCorrectValue(currentQ);
    if (opt === correctVal) {
      setScore((s) => s + 1);
    } else {
      const existingWrong = user?.wrongQuestions || [];
      if (!existingWrong.some((w) => w.japanese === currentQ.japanese)) {
        await updateUserDoc({ wrongQuestions: [...existingWrong, { japanese: currentQ.japanese, bengali: currentQ.bengali, reading: currentQ.reading || '', kanji: currentQ.kanji || '' }] });
      }
    }
  };

  const handleNext = async () => {
    if (qIdx + 1 >= pool.length) {
      setFinished(true);
      const pct = pool.length > 0 ? Math.round((score / pool.length) * 100) : 0;
      const nextScores = [...(user?.quizScores || []), pct];
      await updateUserDoc({
        quizScores: nextScores,
        avgScore: Math.round(nextScores.reduce((a, b) => a + b, 0) / nextScores.length),
        totalAttempts: (user?.totalAttempts || 0) + 1
      });
      notify(`কুইজ শেষ! স্কোর: ${pct}%`);
    } else {
      setQIdx(qIdx + 1);
      setAnswered(null);
    }
  };

  const resetQuizState = () => {
    setQIdx(0);
    setScore(0);
    setAnswered(null);
    setFinished(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button onClick={() => { setMode('quiz'); resetQuizState(); }} className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${mode === 'quiz' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>স্মার্ট কুইজ</button>
            <button onClick={() => { setMode('review'); resetQuizState(); }} className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${mode === 'review' ? 'bg-rose-600 text-white' : 'text-slate-600'}`}>রিভিউ বক্স ({(user?.wrongQuestions || []).length})</button>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
            <button
              onClick={() => { setQuizDir('jp-bn'); resetQuizState(); }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${quizDir === 'jp-bn' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}
            >
              জাপানি → বাংলা
            </button>
            <button
              onClick={() => { setQuizDir('bn-jp'); resetQuizState(); }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${quizDir === 'bn-jp' ? 'bg-amber-600 text-white' : 'text-slate-600'}`}
            >
              বাংলা → জাপানি
            </button>
          </div>
        </div>
        {mode === 'quiz' && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={level}
              onChange={(e) => { setLevel(e.target.value); resetQuizState(); }}
              className="px-3 py-2 rounded-xl border text-sm font-bold"
            >
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
            <select
              value={quizCategory}
              onChange={(e) => { setQuizCategory(e.target.value); resetQuizState(); }}
              className="px-3 py-2 rounded-xl border border-indigo-300 bg-indigo-50 text-indigo-900 text-sm font-bold"
            >
              <option value="vocab">ভোকাবুলারি</option>
              <option value="kanji">কাঞ্জি</option>
            </select>
            <select value={lesson} onChange={(e) => { setLesson(Number(e.target.value)); resetQuizState(); }} className="px-3 py-2 rounded-xl border text-sm font-bold">
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
          </div>
        )}
      </div>

      {pool.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border text-slate-500">
          {mode === 'review' ? 'রিভিউ বক্সে এখনও কোনো ভুল প্রশ্ন জমা হয়নি।' : 'কোনো প্রশ্ন পাওয়া যায়নি।'}
        </div>
      ) : finished ? (
        <div className="max-w-lg mx-auto bg-white rounded-3xl p-10 text-center border space-y-4">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <div className="text-3xl font-extrabold text-blue-600">{score} / {pool.length}</div>
          <button onClick={resetQuizState} className="px-6 py-3 rounded-2xl bg-blue-600 text-white font-bold text-sm cursor-pointer">আবার পরীক্ষা দিন</button>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border space-y-6">
          <div className="text-center space-y-2">
            <div className="text-xs font-bold text-slate-400">
              প্রশ্ন {qIdx + 1} / {pool.length} • {quizDir === 'jp-bn' ? 'জাপানি → বাংলা' : 'বাংলা → জাপানি'} • {quizCategory === 'kanji' ? 'কাঞ্জি' : 'ভোকাবুলারি'}
            </div>
            <div className="text-4xl font-extrabold text-slate-900">
              {quizDir === 'jp-bn' ? getQuestionWord(currentQ) : getMeaning(currentQ)}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {options.map((opt, i) => {
              const correctVal = getCorrectValue(currentQ);
              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(opt)}
                  className={`p-4 rounded-2xl border-2 font-bold text-sm cursor-pointer ${
                    answered !== null
                      ? opt === correctVal
                        ? 'bg-emerald-100 border-emerald-500'
                        : opt === answered
                          ? 'bg-red-100 border-red-500'
                          : 'bg-slate-50'
                      : 'bg-slate-50 hover:bg-blue-50'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {answered !== null && (
            <button onClick={handleNext} className="w-full py-3 rounded-2xl bg-blue-600 text-white font-bold text-sm cursor-pointer">পরের প্রশ্ন</button>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// 4B. HIRAGANA & KATAKANA QUIZ + SCRIPT PRACTICE
// ==========================================
function KanaQuizView({ user, updateUserDoc, notify, scriptItems = [] }) {
  const [scriptType, setScriptType] = useState('hiragana');
  const [dir, setDir] = useState('jp-rm');
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [finished, setFinished] = useState(false);

  const [practiceScript, setPracticeScript] = useState('hiragana');
  const [activeScriptIdx, setActiveScriptIdx] = useState(0);

  const pool = useMemo(() => {
    const base = scriptType === 'hiragana' ? HIRAGANA_DATA : KATAKANA_DATA;
    return [...base].sort(() => Math.random() - 0.5).slice(0, 20);
  }, [scriptType, finished]);

  const currentQ = pool[qIdx];

  const options = useMemo(() => {
    if (!currentQ) return [];
    const base = scriptType === 'hiragana' ? HIRAGANA_DATA : KATAKANA_DATA;
    const correctVal = dir === 'jp-rm' ? currentQ.rm : currentQ.ch;
    const others = [...new Set(base.map((it) => (dir === 'jp-rm' ? it.rm : it.ch)).filter((v) => v !== correctVal))]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [correctVal, ...others].sort(() => Math.random() - 0.5);
  }, [currentQ, scriptType, dir]);

  const practiceList = useMemo(() => {
    const custom = (scriptItems || []).filter((s) => {
      const matchScript = (s.script || 'hiragana') === practiceScript;
      const matchLevel = !s.level || s.level === level || level === 'hiragana_katakana' || level === 'script_test';
      return matchScript && matchLevel;
    });
    if (custom.length > 0) {
      return custom.map((s) => ({
        ch: s.char || s.japanese || '',
        rm: s.romaji || s.reading || '',
        bn: s.bengali || s.meaning || '',
        speaker: s.speaker || '',
        lesson: s.lesson || lesson
      }));
    }
    const base = practiceScript === 'hiragana' ? HIRAGANA_DATA : KATAKANA_DATA;
    return base.map((b) => ({ ch: b.ch, rm: b.rm, bn: '', speaker: '', lesson }));
  }, [scriptItems, practiceScript, level, lesson]);

  const activePracticeItem = practiceList[activeScriptIdx % practiceList.length] || practiceList[0];

  const handleVoiceCheck = () => {
    if (!activePracticeItem) return;
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      notify('আপনার ব্রাউজার স্পিচ রিকগনিশন সাপোর্ট করে না', 'error');
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = 'ja-JP';
    recognitionRef.current = rec;
    setIsRecording(true);
    setVoiceFeedback(null);
    rec.onresult = async (event) => {
      const transcript = event.results[0][0].transcript;
      const sim = calculateSimilarity(activePracticeItem.ch, transcript);
      setVoiceFeedback({ spoken: transcript, score: sim });
      await updateUserDoc({
        totalAttempts: (user?.totalAttempts || 0) + 1,
        todayPractice: (user?.todayPractice || 0) + 1
      });
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    rec.start();
  };

  const handleAnswer = (opt) => {
    if (answered !== null || !currentQ) return;
    setAnswered(opt);
    const correctVal = dir === 'jp-rm' ? currentQ.rm : currentQ.ch;
    if (opt === correctVal) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = async () => {
    if (qIdx + 1 >= pool.length) {
      setFinished(true);
      const pct = Math.round((score / pool.length) * 100);
      await updateUserDoc({
        totalAttempts: (user?.totalAttempts || 0) + 1,
        todayPractice: (user?.todayPractice || 0) + pool.length
      });
      notify(`${scriptType === 'hiragana' ? 'হিরাগানা' : 'কাতাকানা'} পরীক্ষা শেষ! স্কোর: ${pct}%`);
    } else {
      setQIdx(qIdx + 1);
      setAnswered(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => { setScriptType('hiragana'); resetKanaQuiz(); }}
              className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${scriptType === 'hiragana' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
            >
              হিরাগানা (あ)
            </button>
            <button
              onClick={() => { setScriptType('katakana'); resetKanaQuiz(); }}
              className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${scriptType === 'katakana' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
            >
              কাতাকানা (ア)
            </button>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
            <button
              onClick={() => { setDir('jp-rm'); resetKanaQuiz(); }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${dir === 'jp-rm' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}
            >
              বর্ণ → রোমাজি
            </button>
            <button
              onClick={() => { setDir('rm-jp'); resetKanaQuiz(); }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${dir === 'rm-jp' ? 'bg-amber-600 text-white' : 'text-slate-600'}`}
            >
              রোমাজি → বর্ণ
            </button>
          </div>
        </div>
        <div className="text-xs font-bold text-slate-500">
          মোট ২০টি র‍্যান্ডম বর্ণের পরীক্ষা
        </div>
      </div>

      {finished ? (
        <div className="max-w-lg mx-auto bg-white rounded-3xl p-10 text-center border space-y-4">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <div className="text-3xl font-extrabold text-blue-600">{score} / {pool.length}</div>
          <p className="text-sm text-slate-600">
            {scriptType === 'hiragana' ? 'হিরাগানা' : 'কাতাকানা'} পরীক্ষা সম্পন্ন হয়েছে!
          </p>
          <button onClick={resetKanaQuiz} className="px-6 py-3 rounded-2xl bg-blue-600 text-white font-bold text-sm cursor-pointer">
            আবার পরীক্ষা দিন
          </button>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border space-y-6">
          <div className="text-center space-y-3">
            <div className="text-xs font-bold text-slate-400">
              প্রশ্ন {qIdx + 1} / {pool.length} • {scriptType === 'hiragana' ? 'হিরাগানা' : 'কাতাকানা'}
            </div>
            <div className="text-6xl font-extrabold text-slate-900">
              {dir === 'jp-rm' ? currentQ?.ch : currentQ?.rm}
            </div>
            <button
              onClick={() => currentQ && playAudio(currentQ.ch, '', 0.9)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold cursor-pointer hover:bg-emerald-100"
            >
              <Volume2 className="w-3.5 h-3.5" /> উচ্চারণ শুনুন
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {options.map((opt, i) => {
              const correctVal = dir === 'jp-rm' ? currentQ?.rm : currentQ?.ch;
              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(opt)}
                  className={`p-4 rounded-2xl border-2 font-bold text-lg cursor-pointer ${
                    answered !== null
                      ? opt === correctVal
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                        : opt === answered
                          ? 'bg-red-100 border-red-500 text-red-800'
                          : 'bg-slate-50 text-slate-400'
                      : 'bg-slate-50 hover:bg-blue-50 text-slate-800'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {answered !== null && (
            <button onClick={handleNext} className="w-full py-3 rounded-2xl bg-blue-600 text-white font-bold text-sm cursor-pointer">
              পরের প্রশ্ন
            </button>
          )}
        </div>
      )}

      {/* স্ক্রিপ্ট চর্চা সেকশন */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">স্ক্রিপ্ট চর্চা</h3>
            <p className="text-xs text-slate-500">বর্ণে ক্লিক করে উচ্চারণ শুনুন ও রোমাজি/অর্থ অনুশীলন করুন</p>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
            <button
              onClick={() => { setPracticeScript('hiragana'); setActiveScriptIdx(0); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${practiceScript === 'hiragana' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
            >
              হিরাগানা
            </button>
            <button
              onClick={() => { setPracticeScript('katakana'); setActiveScriptIdx(0); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${practiceScript === 'katakana' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
            >
              কাতাকানা
            </button>
          </div>
        </div>

        {activePracticeItem && (
          <div className="rounded-2xl bg-slate-50 border p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="min-w-16 h-16 px-4 rounded-2xl bg-white border flex items-center justify-center text-2xl md:text-3xl font-extrabold text-slate-900">
                  {activePracticeItem.speaker ? `${activePracticeItem.speaker} : ` : ''}{activePracticeItem.ch}
                </div>
                <div>
                  <div className="text-lg font-extrabold text-blue-700">{activePracticeItem.rm}</div>
                  {activePracticeItem.bn && <div className="text-sm font-bold text-emerald-700">বাংলা অর্থ: {activePracticeItem.bn}</div>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => playAudio(activePracticeItem.ch, '', 0.9)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" /> উচ্চারণ শুনুন
                </button>
                <button
                  onClick={handleVoiceCheck}
                  className={`px-4 py-2.5 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${isRecording ? 'bg-red-600 animate-pulse' : 'bg-rose-500 hover:bg-rose-600'}`}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  {isRecording ? 'শুনছি...' : 'ভয়েজে বলুন'}
                </button>
              </div>
            </div>
            {voiceFeedback && (
              <div className="rounded-xl bg-white border border-blue-200 p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                <span><strong>আপনি বলেছেন:</strong> {voiceFeedback.spoken}</span>
                <span className="font-extrabold text-blue-700">মিল: {voiceFeedback.score}%</span>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
          {practiceList.map((item, idx) => {
            const isSelected = idx === (activeScriptIdx % practiceList.length);
            return (
              <button
                key={`${item.ch}-${idx}`}
                onClick={() => { setActiveScriptIdx(idx); playAudio(item.ch, '', 0.9); }}
                className={`p-2.5 rounded-2xl border text-center transition cursor-pointer ${
                  isSelected ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white hover:bg-blue-50 border-slate-200 text-slate-800'
                }`}
              >
                <div className="text-2xl font-extrabold leading-tight">{item.ch}</div>
                <div className={`text-[11px] font-bold ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>{item.rm}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. ADMIN PANEL
// ==========================================
function AdminPanel({ usersList = [], cards = [], conversations = [], scriptItems = [], notify, onSeed }) {
  const [subTab, setSubTab] = useState('manage');
  const [bulkLevel, setBulkLevel] = useState('starter');
  const [bulkLesson, setBulkLesson] = useState(1);
  const [bulkType, setBulkType] = useState('vocab');
  const [bulkText, setBulkText] = useState('');
  const [convBulkText, setConvBulkText] = useState('');
  const [scriptTarget, setScriptTarget] = useState('hiragana');
  const [scriptLevel, setScriptLevel] = useState('script_test');
  const [scriptLesson, setScriptLesson] = useState(1);
  const [scriptBulkText, setScriptBulkText] = useState('');

  const [filterLevel, setFilterLevel] = useState('all');
  const [filterLesson, setFilterLesson] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [editingCardId, setEditingCardId] = useState(null);
  const [editForm, setEditForm] = useState({
    level: 'starter',
    lesson: 1,
    type: 'vocab',
    reading: '',
    kanji: '',
    bengali: '',
    exampleSentence: ''
  });

  const [cLevel, setCLevel] = useState('starter');
  const [cLesson, setCLesson] = useState(1);
  const [cConvNo, setCConvNo] = useState(1);
  const [cTopic, setCTopic] = useState('প্রাথমিক পরিচয় দেওয়া');
  const [cChap, setCChap] = useState('১। প্রাথমিক পরিচয়');
  const [cJp, setCJp] = useState('');
  const [cBn, setCBn] = useState('');
  const [cAudio, setCAudio] = useState('');

  const studentsOnly = (usersList || []).filter((u) => (u?.email || '').toLowerCase() !== ADMIN_EMAIL.toLowerCase());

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

  const handleConversationBulkImport = async () => {
    const lines = convBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return;
    let count = 0;
    for (const line of lines) {
      const parts = line.includes('\t') ? line.split('\t') : line.split(',');
      const jp = (parts[0] || '').trim();
      const bn = (parts[1] || '').trim();
      const extra = (parts[2] || '').trim();
      const isUrl = extra.startsWith('http');
      if (!jp || !bn) continue;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
        level: cLevel,
        lesson: Number(cLesson),
        convNo: Number(cConvNo),
        topic: cTopic.trim() || 'সাধারণ কথোপকথন',
        chapter: cTopic.trim() || 'সাধারণ কথোপকথন',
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
    notify(`${count} টি কনভারসেশন বাক্য আপলোড হয়েছে!`);
  };

  const handleScriptBulkImport = async () => {
    const lines = scriptBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return notify('স্ক্রিপ্ট বাল্ক টেক্সট দিন', 'error');
    let count = 0;
    for (const line of lines) {
      let speaker = '';
      let content = line;
      const speakerMatch = line.match(/^([A-Za-z0-9]+)\s*[:：]\s*(.+)$/);
      if (speakerMatch) {
        speaker = speakerMatch[1].trim();
        content = speakerMatch[2].trim();
      }
      const hasDelimiter = content.includes('\t') || content.includes('|');
      const parts = content.includes('\t')
        ? content.split('\t')
        : content.includes('|')
          ? content.split('|')
          : [content];
      const char = hasDelimiter ? (parts[0] || '').trim() : content;
      const romaji = hasDelimiter ? (parts[1] || '').trim() : (speaker ? `${speaker} এর লাইন` : 'স্ক্রিপ্ট লাইন');
      const bengali = hasDelimiter ? (parts[2] || '').trim() : '';
      if (!char) continue;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_scripts'), {
        script: scriptTarget,
        level: scriptLevel,
        lesson: Number(scriptLesson),
        speaker,
        char,
        romaji,
        bengali,
        createdAt: new Date().toISOString()
      });
      count++;
    }
    setScriptBulkText('');
    notify(`${count} টি স্ক্রিপ্ট লাইন বাল্ক ইমপোর্ট হয়েছে!`);
  };

  const handleToggleStudentStatus = async (student, newStatus) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', student.id), { status: newStatus });
    notify(`${student.name}-এর স্ট্যাটাস এখন: ${newStatus}`);
  };

  const handleDeleteStudent = async (student) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', student.id));
    notify(`${student.name}-এর একাউন্ট ডিলিট করা হয়েছে`);
  };

  const handleDeleteCard = async (id) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_cards', id));
    notify('কার্ড ডিলিট করা হয়েছে');
  };

  const handleStartEditCard = (card) => {
    setEditingCardId(card.id);
    setEditForm({
      level: card.level || 'starter',
      lesson: Number(card.lesson) || 1,
      type: card.type || 'vocab',
      reading: card.reading || card.japanese || '',
      kanji: card.kanji || '',
      bengali: card.bengali || '',
      exampleSentence: card.exampleSentence || ''
    });
  };

  const handleSaveEditCard = async (id) => {
    if (!editForm.reading.trim() || !editForm.bengali.trim()) {
      return notify('হিরাগানা ও বাংলা অর্থ খালি রাখা যাবে না', 'error');
    }
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_cards', id), {
      level: editForm.level,
      lesson: Number(editForm.lesson),
      type: editForm.type,
      japanese: editForm.reading.trim(),
      reading: editForm.reading.trim(),
      kanji: editForm.kanji.trim(),
      bengali: editForm.bengali.trim(),
      exampleSentence: editForm.exampleSentence.trim()
    });
    setEditingCardId(null);
    notify('কার্ড সফলভাবে আপডেট হয়েছে!');
  };

  const handleAddConv = async (e) => {
    e.preventDefault();
    if (!cJp.trim() || !cBn.trim()) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
      level: cLevel,
      lesson: Number(cLesson),
      convNo: Number(cConvNo),
      topic: cTopic.trim() || cChap.trim() || 'সাধারণ কথোপকথন',
      chapter: cTopic.trim() || cChap.trim() || 'সাধারণ কথোপকথন',
      japanese: cJp.trim(),
      bengali: cBn.trim(),
      audioUrl: cAudio.trim(),
      createdAt: new Date().toISOString(),
      createdBy: ADMIN_EMAIL
    });
    setCJp(''); setCBn(''); setCAudio('');
    notify('নতুন কনভারসেশন যোগ হয়েছে!');
  };

  const filteredManageCards = cards.filter((c) => {
    if (filterLevel !== 'all' && c.level !== filterLevel) return false;
    if (filterLesson !== 'all' && Number(c.lesson) !== Number(filterLesson)) return false;
    if (filterType !== 'all' && c.type !== filterType) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="bg-[#0b1f3f] text-white rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <Shield className="w-6 h-6 text-amber-300" /> এডমিন কন্ট্রোল প্যানেল
          </h2>
          <p className="text-xs text-blue-200 mt-1">অধ্যায়ভিত্তিক কার্ড ফিল্টার, এক ক্লিকে ইডিট/ডিলিট, বাল্ক ইমপোর্ট ও শিক্ষার্থী অনুমোদন</p>
        </div>
        <button onClick={onSeed} className="px-4 py-2 rounded-xl bg-amber-400 text-slate-900 font-bold text-xs cursor-pointer">
          নমুনা ডেটা লোড করুন
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setSubTab('manage')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'manage' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>
          সব কার্ডের তালিকা ({cards.length})
        </button>
        <button onClick={() => setSubTab('bulk')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'bulk' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>
          ভোকাবুলারি/কাঞ্জি বাল্ক ইমপোর্ট
        </button>
        <button onClick={() => setSubTab('convBulk')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'convBulk' ? 'bg-indigo-600 text-white' : 'bg-white border text-slate-700'}`}>
          কনভারসেশন বাল্ক ইমপোর্ট
        </button>
        <button onClick={() => setSubTab('scriptBulk')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'scriptBulk' ? 'bg-amber-600 text-white' : 'bg-white border text-slate-700'}`}>
          স্ক্রিপ্ট বাল্ক ইমপোর্ট ({scriptItems.length})
        </button>
        <button onClick={() => setSubTab('conv')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'conv' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>
          কনভারসেশন ম্যানেজ ({conversations.length})
        </button>
        <button onClick={() => setSubTab('students')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'students' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'}`}>
          শিক্ষার্থীদের অনুমোদন ({studentsOnly.length})
        </button>
      </div>

      {subTab === 'manage' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="flex flex-wrap items-center gap-2">
              <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)} className="px-3 py-2 rounded-xl border bg-white text-sm font-bold">
                <option value="all">সব লেভেল</option>
                {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <select value={filterLesson} onChange={(e) => setFilterLesson(e.target.value)} className="px-3 py-2 rounded-xl border bg-white text-sm font-bold">
                <option value="all">সব অধ্যায় / লেসন</option>
                {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
              </select>
              <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 rounded-xl border bg-white text-sm font-bold">
                <option value="all">সব ধরন</option>
                <option value="vocab">ভোকাবুলারি</option>
                <option value="kanji">কাঞ্জি</option>
              </select>
            </div>
            <div className="text-xs font-extrabold text-blue-700 bg-blue-100 px-3 py-1.5 rounded-full">
              দেখাচ্ছে: {filteredManageCards.length} / {cards.length} টি কার্ড
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-slate-600 text-xs">
                <tr>
                  <th className="p-3">লেভেল/লেসন</th>
                  <th className="p-3">হিরাগানা</th>
                  <th className="p-3">কাঞ্জি</th>
                  <th className="p-3">বাংলা অর্থ</th>
                  <th className="p-3">উদাহরণ বাক্য</th>
                  <th className="p-3 text-right">ইডিট / ডিলিট</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredManageCards.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">এই অধ্যায়ে কোনো কার্ড পাওয়া যায়নি।</td>
                  </tr>
                ) : (
                  filteredManageCards.map((c) => {
                    const isEditing = editingCardId === c.id;
                    return (
                      <tr key={c.id} className={isEditing ? 'bg-blue-50/60' : ''}>
                        <td className="p-3 font-semibold whitespace-nowrap">
                          {isEditing ? (
                            <div className="flex flex-col gap-1">
                              <select value={editForm.level} onChange={(e) => setEditForm((f) => ({ ...f, level: e.target.value }))} className="px-2 py-1 rounded-lg border text-xs bg-white">
                                {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.id}</option>)}
                              </select>
                              <select value={editForm.lesson} onChange={(e) => setEditForm((f) => ({ ...f, lesson: Number(e.target.value) }))} className="px-2 py-1 rounded-lg border text-xs bg-white">
                                {LESSONS.map((n) => <option key={n} value={n}>L{n}</option>)}
                              </select>
                            </div>
                          ) : (
                            <span>{c.level} • L{c.lesson}</span>
                          )}
                        </td>
                        <td className="p-3 font-bold">
                          {isEditing ? (
                            <input value={editForm.reading} onChange={(e) => setEditForm((f) => ({ ...f, reading: e.target.value }))} className="w-full min-w-[110px] px-2 py-1 rounded-lg border text-xs bg-white" />
                          ) : (
                            c.reading || c.japanese
                          )}
                        </td>
                        <td className="p-3 text-indigo-700 font-semibold">
                          {isEditing ? (
                            <input value={editForm.kanji} onChange={(e) => setEditForm((f) => ({ ...f, kanji: e.target.value }))} className="w-full min-w-[90px] px-2 py-1 rounded-lg border text-xs bg-white" />
                          ) : (
                            c.kanji || '-'
                          )}
                        </td>
                        <td className="p-3">
                          {isEditing ? (
                            <input value={editForm.bengali} onChange={(e) => setEditForm((f) => ({ ...f, bengali: e.target.value }))} className="w-full min-w-[120px] px-2 py-1 rounded-lg border text-xs bg-white" />
                          ) : (
                            c.bengali
                          )}
                        </td>
                        <td className="p-3 text-xs text-slate-600 max-w-xs">
                          {isEditing ? (
                            <input value={editForm.exampleSentence} onChange={(e) => setEditForm((f) => ({ ...f, exampleSentence: e.target.value }))} className="w-full min-w-[160px] px-2 py-1 rounded-lg border text-xs bg-white" />
                          ) : (
                            <span className="line-clamp-2">{c.exampleSentence || '-'}</span>
                          )}
                        </td>
                        <td className="p-3 whitespace-nowrap text-right">
                          {isEditing ? (
                            <div className="inline-flex gap-1.5">
                              <button onClick={() => handleSaveEditCard(c.id)} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer">সেভ</button>
                              <button onClick={() => setEditingCardId(null)} className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">বাতিল</button>
                            </div>
                          ) : (
                            <div className="inline-flex gap-1.5">
                              <button onClick={() => handleStartEditCard(c)} className="px-2.5 py-1 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-700 text-xs font-bold cursor-pointer">ইডিট</button>
                              <button onClick={() => handleDeleteCard(c.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer" title="ডিলিট">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'bulk' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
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
          <p className="text-xs text-slate-500">ফরম্যাট: <span className="font-mono text-blue-700">হিরাগানা, কাঞ্জি, বাংলা অর্থ, উদাহরণ বাক্য</span></p>
          <textarea rows={7} value={bulkText} onChange={(e) => setBulkText(e.target.value)} className="w-full p-4 rounded-2xl border border-slate-300 text-sm font-mono bg-slate-50" placeholder="こんにちは, 今日は, হ্যালো, こんにちは、おげんきですか。" />
          <button onClick={handleBulkImport} className="px-6 py-3 rounded-2xl bg-blue-600 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /> এক ক্লিকে সব কার্ড যোগ করুন
          </button>
        </div>
      )}

      {subTab === 'convBulk' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select value={cLevel} onChange={(e) => setCLevel(e.target.value)} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
              {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
            <select value={cLesson} onChange={(e) => setCLesson(Number(e.target.value))} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
            <select value={cConvNo} onChange={(e) => setCConvNo(Number(e.target.value))} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>কনভারসেশন {n}</option>)}
            </select>
            <input value={cTopic} onChange={(e) => setCTopic(e.target.value)} placeholder="কী বিষয়ের কনভারসেশন (Topic)" className="px-3 py-2.5 rounded-xl border text-sm font-bold" />
          </div>
          <p className="text-xs text-slate-500">ফরম্যাট: <span className="font-mono text-indigo-700">জাপানি বাক্য, বাংলা অর্থ, রোমাজি/MP3 লিংক (ঐচ্ছিক)</span></p>
          <textarea rows={8} value={convBulkText} onChange={(e) => setConvBulkText(e.target.value)} className="w-full p-4 rounded-2xl border border-indigo-200 text-sm font-mono bg-indigo-50/40" placeholder="わたしのなまえはビジョイです。, আমার নাম বিজয়।" />
          <button onClick={handleConversationBulkImport} className="px-6 py-3 rounded-2xl bg-indigo-600 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /> এক ক্লিকে সব কনভারসেশন আপলোড করুন
          </button>
        </div>
      )}

      {subTab === 'scriptBulk' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <select value={scriptTarget} onChange={(e) => setScriptTarget(e.target.value)} className="px-3.5 py-2.5 rounded-xl border text-sm font-bold">
              <option value="hiragana">হিরাগানা (あ)</option>
              <option value="katakana">কাতাকানা (ア)</option>
            </select>
            <select value={scriptLevel} onChange={(e) => setScriptLevel(e.target.value)} className="px-3.5 py-2.5 rounded-xl border text-sm font-bold">
              {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
            <select value={scriptLesson} onChange={(e) => setScriptLesson(Number(e.target.value))} className="px-3.5 py-2.5 rounded-xl border text-sm font-bold">
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
          </div>
          <p className="text-xs text-slate-500">
            পুরো লাইন সরাসরি পেস্ট করুন (যেমন: <span className="font-mono text-amber-700">A : ヘンドラさん、休みは、何をしましたか？</span>) অথবা <span className="font-mono text-amber-700">A : লাইন | রোমাজি | বাংলা অর্থ</span>
          </p>
          <textarea
            rows={7}
            value={scriptBulkText}
            onChange={(e) => setScriptBulkText(e.target.value)}
            className="w-full p-4 rounded-2xl border border-amber-200 text-sm font-mono bg-amber-50/40"
            placeholder={'A : ヘンドラさん、休みは、何をしましたか？\nB : えーと、お風呂と台所を掃除しました。\nA : そうですか。'}
          />
          <button onClick={handleScriptBulkImport} className="px-6 py-3 rounded-2xl bg-amber-600 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /> এক ক্লিকে সব স্ক্রিপ্ট ইমপোর্ট করুন
          </button>
          <div className="space-y-2 pt-2">
            {scriptItems.map((s) => (
              <div key={s.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border text-sm">
                <div>
                  <span className="text-xs font-bold text-amber-700 mr-2">[{s.script} • L{s.lesson || 1}]</span>
                  {s.speaker && <span className="font-bold text-indigo-700 mr-1">{s.speaker} :</span>}
                  <span className="font-extrabold text-base">{s.char}</span> — <span className="font-bold">{s.romaji}</span>
                  {s.bengali && <span className="text-slate-600"> ({s.bengali})</span>}
                </div>
                <button onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_scripts', s.id))} className="text-red-600 p-1.5 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'conv' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-5">
          <form onSubmit={handleAddConv} className="grid md:grid-cols-4 gap-3">
            <select value={cLevel} onChange={(e) => setCLevel(e.target.value)} className="px-3 py-2 rounded-xl border text-sm font-bold">
              {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
            <select value={cLesson} onChange={(e) => setCLesson(Number(e.target.value))} className="px-3 py-2 rounded-xl border text-sm font-bold">
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
            <select value={cConvNo} onChange={(e) => setCConvNo(Number(e.target.value))} className="px-3 py-2 rounded-xl border text-sm font-bold">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>কনভারসেশন {n}</option>)}
            </select>
            <input value={cTopic} onChange={(e) => setCTopic(e.target.value)} placeholder="কী বিষয়ের কনভারসেশন" className="px-3 py-2 rounded-xl border text-sm font-bold" />
            <input value={cJp} onChange={(e) => setCJp(e.target.value)} placeholder="জাপানি বাক্য" className="px-3 py-2 rounded-xl border text-sm md:col-span-2" />
            <input value={cBn} onChange={(e) => setCBn(e.target.value)} placeholder="বাংলা অর্থ" className="px-3 py-2 rounded-xl border text-sm" />
            <input value={cAudio} onChange={(e) => setCAudio(e.target.value)} placeholder="MP3 URL (ঐচ্ছিক)" className="px-3 py-2 rounded-xl border text-sm" />
            <button type="submit" className="md:col-span-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer">কনভারসেশন যোগ করুন</button>
          </form>
          <div className="space-y-2">
            {conversations.map((s) => (
              <div key={s.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border text-sm">
                <div>
                  <div className="text-[11px] font-bold text-indigo-700">
                    {(s.level || 'starter')} • L{s.lesson || 1} • কনভারসেশন {s.convNo || 1} — {s.topic || s.chapter || 'সাধারণ'}
                  </div>
                  <span className="font-bold">{s.japanese}</span> — <span className="text-slate-600">{s.bengali}</span>
                </div>
                <button onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations', s.id))} className="text-red-600 p-1.5 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'students' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-600 text-xs">
              <tr>
                <th className="p-3">নাম ও ইমেইল</th>
                <th className="p-3">আজকের অনুশীলন</th>
                <th className="p-3">গড় স্কোর</th>
                <th className="p-3">স্ট্যাটাস</th>
                <th className="p-3">কন্ট্রোল</th>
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
                  <td className="p-3 font-bold text-emerald-600">{st.avgScore || 0}%</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${st.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : st.status === 'blocked' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {st.status}
                    </span>
                  </td>
                  <td className="p-3 flex gap-2">
                    <button onClick={() => handleToggleStudentStatus(st, 'approved')} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer">Approve</button>
                    <button onClick={() => handleToggleStudentStatus(st, 'blocked')} className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer">Block</button>
                    <button onClick={() => handleDeleteStudent(st)} className="px-2 py-1 rounded-lg bg-slate-200 text-red-600 text-xs font-bold cursor-pointer">Delete</button>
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
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100"><X className="w-5 h-5" /></button>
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
          <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm">সেভ করুন</button>
        </form>
        <button onClick={onLogout} className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-100">
          <LogOut className="w-4 h-4" /> লগআউট করুন
        </button>
      </div>
    </div>
  );
}

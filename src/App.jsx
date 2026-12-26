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
  X,
  GraduationCap,
  PenTool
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
  { id: 'hiragana_katakana', name: 'হিরাগানা ও কাতাকানা', bn: 'হিরাগানা ও কাতাকানা', color: 'bg-amber-600' }
];

const LESSONS = Array.from({ length: 18 }, (_, i) => i + 1);

const FALLBACK_QUIZ_QUESTIONS = [
  { id: 'fq1', level: 'starter', lesson: 1, type: 'vocab', japanese: 'こんにちは', reading: 'こんにちは', kanji: '今日は', bengali: 'নমস্কার / হ্যালো', exampleSentence: 'こんにちは、おげんきですか。' },
  { id: 'fq2', level: 'starter', lesson: 1, type: 'vocab', japanese: 'ありがとう', reading: 'ありがとう', kanji: '有難う', bengali: 'ধন্যবাদ', exampleSentence: 'てつだってくれてありがとう。' },
  { id: 'fq3', level: 'starter', lesson: 1, type: 'kanji', japanese: 'わたし', reading: 'わたし', kanji: '私', bengali: 'আমি', exampleSentence: 'わたしはがくせいです。' },
  { id: 'fq4', level: 'starter', lesson: 1, type: 'vocab', japanese: 'すみません', reading: 'すみません', kanji: '', bengali: 'দুঃখিত / ক্ষমা করবেন', exampleSentence: 'すみません、トイレはどこですか。' },
  { id: 'fq5', level: 'starter', lesson: 1, type: 'vocab', japanese: 'はい', reading: 'はい', kanji: '', bengali: 'হ্যাঁ', exampleSentence: 'はい、わかりました。' },
  { id: 'fq6', level: 'starter', lesson: 1, type: 'vocab', japanese: 'いいえ', reading: 'いいえ', kanji: '', bengali: 'না', exampleSentence: 'いいえ、ちがいます。' }
];

const GRAMMAR_PATTERNS = [
  {
    id: 'wa_desu',
    title: 'A は B です (পরিচয় ও অবস্থা)',
    rule: 'は (wa) টপিক নির্ধারণ করে এবং です (desu) বাক্যকে ভদ্র করে।',
    templates: [
      { jp: 'わたしはがくせいです。', bn: 'আমি একজন ছাত্র।', parts: [{ t: 'わたし', role: 'সর্বনাম (আমি)' }, { t: 'は', role: 'টপিক পার্টিকেল (wa)' }, { t: 'がくせい', role: 'বিশেষ্য (ছাত্র)' }, { t: 'です', role: 'ভদ্র সমাপ্তি' }] },
      { jp: 'にほんごはたのしいです。', bn: 'জাপানি ভাষা মজার।', parts: [{ t: 'にほんご', role: 'বিষয় (জাপানি)' }, { t: 'は', role: 'টপিক পার্টিকেল' }, { t: 'たのしい', role: 'い-বিশেষণ (মজার)' }, { t: 'です', role: 'ভদ্র সমাপ্তি' }] },
      { jp: 'きょうはげつようびです。', bn: 'আজ সোমবার।', parts: [{ t: 'きょう', role: 'সময় (আজ)' }, { t: 'は', role: 'টপিক পার্টিকেল' }, { t: 'げつようび', role: 'বার (সোমবার)' }, { t: 'です', role: 'ভদ্র সমাপ্তি' }] },
      { jp: 'これはほんではありません。', bn: 'এটি বই নয়।', parts: [{ t: 'これ', role: 'নির্দেশক (এটি)' }, { t: 'は', role: 'টপিক পার্টিকেল' }, { t: 'ほん', role: 'বিশেষ্য (বই)' }, { t: 'ではありません', role: 'নেতিবাচক সমাপ্তি' }] },
      { jp: 'せんせいはやさしいです。', bn: 'শিক্ষক দয়ালু।', parts: [{ t: 'せんせい', role: 'ব্যক্তি (শিক্ষক)' }, { t: 'は', role: 'টপিক পার্টিকেল' }, { t: 'やさしい', role: 'বিশেষণ (দয়ালু)' }, { t: 'です', role: 'ভদ্র সমাপ্তি' }] }
    ]
  },
  {
    id: 'e_ikimasu',
    title: '場所 へ 行きます (গন্তব্যে যাওয়া)',
    rule: 'へ (e) গন্তব্য বোঝায় এবং 行きます (ikimasu) যাওয়া অর্থে বসে।',
    templates: [
      { jp: 'がっこうへいきます。', bn: 'স্কুলে যাই।', parts: [{ t: 'がっこう', role: 'স্থান (স্কুল)' }, { t: 'へ', role: 'গন্তব্য পার্টিকেল (e)' }, { t: 'いきます', role: 'ক্রিয়া (যাই)' }] },
      { jp: 'にほんへいきたいです。', bn: 'জাপানে যেতে চাই।', parts: [{ t: 'にほん', role: 'দেশ (জাপান)' }, { t: 'へ', role: 'গন্তব্য পার্টিকেল' }, { t: 'いきたいです', role: 'ইচ্ছা প্রকাশ (যেতে চাই)' }] },
      { jp: 'スーパーへかえります。', bn: 'সুপারমার্কেট থেকে ফিরি।', parts: [{ t: 'スーパー', role: 'স্থান' }, { t: 'へ', role: 'পার্টিকেল' }, { t: 'かえります', role: 'ক্রিয়া (ফেরা)' }] },
      { jp: 'ともだちといきます。', bn: 'বন্ধুর সাথে যাই।', parts: [{ t: 'ともだち', role: 'ব্যক্তি' }, { t: 'と', role: 'সহচর (সাথে)' }, { t: 'いきます', role: 'ক্রিয়া' }] },
      { jp: 'あしたえきへきます。', bn: 'আগামীকাল স্টেশনে আসব।', parts: [{ t: 'あした', role: 'সময়' }, { t: 'えき', role: 'স্থান' }, { t: 'へ', role: 'পার্টিকেল' }, { t: 'きます', role: 'ক্রিয়া (আসা)' }] }
    ]
  },
  {
    id: 'o_tabemasu',
    title: '名詞 を 食べます / 飲みます (কর্ম ও ক্রিয়া)',
    rule: 'を (o) ক্রিয়ার কর্ম (Object) নির্দেশ করে।',
    templates: [
      { jp: 'ごはんをたべます。', bn: 'ভাত খাই।', parts: [{ t: 'ごはん', role: 'কর্ম (ভাত)' }, { t: 'を', role: 'অবজেক্ট পার্টিকেল (o)' }, { t: 'たべます', role: 'ক্রিয়া (খাই)' }] },
      { jp: 'みずをのみます。', bn: 'পানি পান করি।', parts: [{ t: 'みず', role: 'কর্ম (পানি)' }, { t: 'を', role: 'অবজেক্ট পার্টিকেল' }, { t: 'のみます', role: 'ক্রিয়া (পান করি)' }] },
      { jp: 'ほんをよみます。', bn: 'বই পড়ি।', parts: [{ t: 'ほん', role: 'কর্ম (বই)' }, { t: 'を', role: 'পার্টিকেল' }, { t: 'よみます', role: 'ক্রিয়া (পড়ি)' }] },
      { jp: 'にほんごをべんきょうします。', bn: 'জাপানি ভাষা পড়ি।', parts: [{ t: 'にほんご', role: 'বিষয়' }, { t: 'を', role: 'পার্টিকেল' }, { t: 'べんきょうします', role: 'অধ্যয়ন করি' }] },
      { jp: 'しゃしんをとります。', bn: 'ছবি তুলি।', parts: [{ t: 'しゃしん', role: 'কর্ম' }, { t: 'を', role: 'পার্টিকেল' }, { t: 'とります', role: 'ক্রিয়া (তোলা)' }] }
    ]
  }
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

const analyzeJapaneseGrammar = (sentence) => {
  const raw = (sentence || '').trim();
  if (!raw) return { tokens: [], tips: [] };
  const particles = [
    { token: 'は', desc: 'টপিক পার্টিকেল (wa) — বাক্যের মূল বিষয় নির্দেশ করে' },
    { token: 'が', desc: 'সাবজেক্ট পার্টিকেল (ga) — কর্তা বা নতুন তথ্য নির্দেশ করে' },
    { token: 'を', desc: 'অবজেক্ট পার্টিকেল (o) — ক্রিয়ার কর্ম নির্দেশ করে' },
    { token: 'に', desc: 'সময়/স্থান/লক্ষ্য পার্টিকেল (ni)' },
    { token: 'へ', desc: 'গন্তব্য পার্টিকেল (e) — কোন দিকে যাওয়া হচ্ছে' },
    { token: 'で', desc: 'মাধ্যম বা কাজের স্থান পার্টিকেল (de)' },
    { token: 'の', desc: 'মালিকানা বা সম্বন্ধ পার্টিকেল (no) — এর/র' },
    { token: 'と', desc: 'সহচর পার্টিকেল (to) — সাথে/এবং' },
    { token: 'も', desc: 'অন্তর্ভুক্তি পার্টিকেল (mo) — ও/এছাড়াও' },
    { token: 'か', desc: 'প্রশ্নবোধক পার্টিকেল (ka)' }
  ];
  const found = [];
  particles.forEach((p) => {
    if (raw.includes(p.token)) found.push(p);
  });
  const endsPolite = raw.endsWith('です') || raw.endsWith('ます') || raw.endsWith('です。') || raw.endsWith('ます。');
  const endsNegative = raw.includes('ません') || raw.includes('じゃない') || raw.includes('ではありません');
  const tips = [];
  if (found.length > 0) {
    tips.push(`শনাক্তকৃত পার্টিকেল: ${found.map((f) => `${f.token} (${f.desc})`).join(' • ')}`);
  } else {
    tips.push('বাক্যে স্পষ্ট পার্টিকেল (は, を, に, で) পাওয়া যায়নি—বাক্যটি ঠিক আছে কি না যাচাই করুন।');
  }
  tips.push(endsPolite ? 'বাক্যের শেষ অংশ ভদ্র (Polite) রূপে আছে।' : 'বাক্যের শেষে です বা ます যোগ করলে ভদ্র রূপ হবে।');
  if (endsNegative) tips.push('নেতিবাচক (Negative) ফর্ম ব্যবহৃত হয়েছে।');
  return { found, tips };
};

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [sessionEmail, setSessionEmail] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [usersList, setUsersList] = useState([]);
  const [cards, setCards] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [customGrammars, setCustomGrammars] = useState([]);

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
    const unsubUsers = onSnapshot(usersRef, (snap) => setUsersList(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const cardsRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards');
    const unsubCards = onSnapshot(cardsRef, (snap) => setCards(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const convRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations');
    const unsubConv = onSnapshot(convRef, (snap) => setConversations(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const gramRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_grammar');
    const unsubGram = onSnapshot(gramRef, (snap) => setCustomGrammars(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return () => { unsubUsers(); unsubCards(); unsubConv(); unsubGram(); };
  }, [firebaseUser]);

  const currentUserRecord = useMemo(() => {
    if (!isLoggedIn || !sessionEmail) return null;
    return usersList.find((u) => (u.email || '').toLowerCase() === sessionEmail.toLowerCase()) || null;
  }, [usersList, sessionEmail, isLoggedIn]);

  const isAdmin =
    currentUserRecord?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
    sessionEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase();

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
        notify('একাউন্ট তৈরি হয়েছে!');
      } else {
        if (!existing) {
          if (emailClean === ADMIN_EMAIL.toLowerCase()) {
            const docId = emailClean.replace(/[^a-z0-9]/g, '_');
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', docId), {
              name: 'Md. Bijoy (Admin)',
              email: emailClean,
              password: passClean,
              role: 'admin',
              status: 'approved',
              todayPractice: 0,
              totalAttempts: 0,
              quizScores: [],
              avgScore: 0,
              completedLessons: [],
              learnedCardIds: [],
              wrongQuestions: [],
              recentPractice: []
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
    setActiveTab('dashboard');
  };

  const updateUserDoc = async (updates) => {
    if (!currentUserRecord?.id) return;
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', currentUserRecord.id), updates);
    } catch (e) {
      console.error(e);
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
        <div className="w-full max-w-5xl grid md:grid-cols-12 bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="md:col-span-7 bg-gradient-to-br from-[#0f2952] to-[#1d4ed8] text-white p-8 md:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-2xl font-bold">ビ</div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold">ビジョイ日本語ラボ</h1>
                  <p className="text-blue-200 text-sm">Bijoy Nihongo Lab • জাপানি লার্নিং প্ল্যাটফর্ম</p>
                </div>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 space-y-3 text-sm">
                <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-300" /><span>অধ্যায়ভিত্তিক ভোকাবুলারি ও কাঞ্জি ভয়েস কুইজ</span></div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-300" /><span>৫টি বাক্যের অটো গ্রামার ব্যাখ্যা ও নিজে বাক্য তৈরি</span></div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-300" /><span>কনভারসেশন ও হিরাগানা-কাতাকানা অনুশীলন</span></div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs text-blue-200">
              <Lock className="w-4 h-4 text-amber-300" />
              <span>নিরাপত্তা নীতি: এডমিন অনুমোদনের পর সকল লেসন উন্মুক্ত হবে।</span>
            </div>
          </div>

          <div className="md:col-span-5 p-8 md:p-10 flex flex-col justify-center bg-slate-50">
            <div className="flex bg-slate-200/80 p-1 rounded-xl mb-6">
              <button onClick={() => { setAuthMode('login'); setAuthError(''); }} className={`flex-1 py-2.5 text-sm font-bold rounded-lg cursor-pointer ${authMode === 'login' ? 'bg-white text-blue-700' : 'text-slate-600'}`}>লগইন</button>
              <button onClick={() => { setAuthMode('register'); setAuthError(''); }} className={`flex-1 py-2.5 text-sm font-bold rounded-lg cursor-pointer ${authMode === 'register' ? 'bg-white text-blue-700' : 'text-slate-600'}`}>রেজিস্ট্রেশন</button>
            </div>
            {authError && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{authError}</div>}
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="পূর্ণ নাম" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
              )}
              <input type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="ইমেইল / জিমেইল" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
              <input type="password" value={formPassword} onChange={(e) => setFormPassword(e.target.value)} placeholder="পাসওয়ার্ড" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
              {authMode === 'register' && (
                <input type="password" value={formConfirmPassword} onChange={(e) => setFormConfirmPassword(e.target.value)} placeholder="পাসওয়ার্ড নিশ্চিত করুন" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
              )}
              <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer">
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
          <h2 className="text-2xl font-bold text-slate-800">{isBlocked ? 'একাউন্ট স্থগিত' : 'অনুমোদনের অপেক্ষায়'}</h2>
          <button onClick={handleLogout} className="w-full py-2.5 rounded-xl bg-slate-800 text-white font-semibold text-sm">লগআউট করুন</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f5fb] text-slate-800 flex flex-col">
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-semibold flex items-center gap-2 ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}>
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast.message}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0b1f3f] text-white shadow-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-extrabold text-lg">ビ</div>
            <div className="leading-tight">
              <div className="font-extrabold text-base md:text-lg">ビジョイ日本語ラボ</div>
              <div className="text-[11px] text-amber-200 hidden sm:block">ভয়েস কুইজ • গ্রামার ল্যাব • বাক্য নির্মাতা</div>
            </div>
          </div>

          <nav className="flex items-center bg-[#152d54] p-1 rounded-full border border-white/10 overflow-x-auto max-w-full">
            <NavTab icon={<LayoutDashboard className="w-4 h-4" />} label="ড্যাশবোর্ড" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <NavTab icon={<BookOpen className="w-4 h-4" />} label="শিখি" active={activeTab === 'learn'} onClick={() => setActiveTab('learn')} />
            <NavTab icon={<Mic className="w-4 h-4" />} label="ভয়েস কুইজ" active={activeTab === 'voice_quiz'} onClick={() => setActiveTab('voice_quiz')} />
            <NavTab icon={<GraduationCap className="w-4 h-4" />} label="গ্রামার ও বাক্য" active={activeTab === 'grammar'} onClick={() => setActiveTab('grammar')} />
            <NavTab icon={<HelpCircle className="w-4 h-4" />} label="কনভারসেশন" active={activeTab === 'conversation'} onClick={() => setActiveTab('conversation')} />
            <NavTab icon={<Sparkles className="w-4 h-4" />} label="হিরাগানা-কাতাকানা" active={activeTab === 'kana'} onClick={() => setActiveTab('kana')} />
            {isAdmin && <NavTab icon={<Shield className="w-4 h-4" />} label="এডমিন" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />}
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={() => setShowSettingsModal(true)} className="flex items-center gap-2 bg-[#163059] px-3 py-1.5 rounded-full text-sm cursor-pointer">
              <Settings className="w-3.5 h-3.5 text-blue-200" />
              <span className="hidden sm:inline">{currentUserRecord?.name || sessionEmail}</span>
            </button>
            <button onClick={handleLogout} className="bg-rose-600 px-3 py-1.5 rounded-full text-xs font-bold text-white cursor-pointer">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            user={currentUserRecord}
            cards={cards}
            onStartLesson={(lvl, lsn) => { setSelectedLevel(lvl); setSelectedLesson(lsn); setActiveTab('learn'); }}
            onGoTab={(t) => setActiveTab(t)}
          />
        )}
        {activeTab === 'learn' && (
          <LearnView level={selectedLevel} lesson={selectedLesson} setLevel={setSelectedLevel} setLesson={setSelectedLesson} cards={cards} user={currentUserRecord} updateUserDoc={updateUserDoc} notify={notify} />
        )}
        {activeTab === 'voice_quiz' && (
          <VoiceVocabKanjiQuizView level={selectedLevel} lesson={selectedLesson} setLevel={setSelectedLevel} setLesson={setSelectedLesson} cards={cards} user={currentUserRecord} updateUserDoc={updateUserDoc} notify={notify} />
        )}
        {activeTab === 'grammar' && (
          <GrammarAndSentenceLabView
            level={selectedLevel}
            lesson={selectedLesson}
            setLevel={setSelectedLevel}
            setLesson={setSelectedLesson}
            customGrammars={customGrammars}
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
        {activeTab === 'kana' && (
          <KanaQuizView user={currentUserRecord} updateUserDoc={updateUserDoc} notify={notify} />
        )}
        {activeTab === 'admin' && isAdmin && (
          <AdminPanel
            usersList={usersList}
            cards={cards}
            conversations={conversations}
            customGrammars={customGrammars}
            notify={notify}
          />
        )}
      </main>

      {showSettingsModal && <SettingsModal user={currentUserRecord} onClose={() => setShowSettingsModal(false)} updateUserDoc={updateUserDoc} onLogout={handleLogout} notify={notify} />}
    </div>
  );
}

function NavTab({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs md:text-sm font-bold transition whitespace-nowrap cursor-pointer ${active ? 'bg-white text-[#0b1f3f] shadow-sm' : 'text-blue-100 hover:text-white'}`}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

function DashboardView({ user, cards, onStartLesson, onGoTab }) {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#0d2b5c] via-[#173f7e] to-[#1e54a6] text-white p-6 md:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/40 text-amber-200 px-3 py-1 rounded-full text-xs font-bold">
            <Flame className="w-3.5 h-3.5" /> নতুন যুক্ত হয়েছে: ভয়েস কুইজ ও গ্রামার ল্যাব
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold">স্বাগতম, {user?.name || 'শিক্ষার্থী'}!</h2>
          <p className="text-sm text-blue-100">অধ্যায়ভিত্তিক ভোকাবুলারি/কাঞ্জির উত্তর ভয়েজে বলুন এবং ৫টি বাক্যের অটো গ্রামার ব্যাখ্যা দেখুন।</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => onGoTab('voice_quiz')} className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm flex items-center gap-2 cursor-pointer">
            <Mic className="w-4 h-4" /> ভয়েস কুইজ শুরু করুন
          </button>
          <button onClick={() => onGoTab('grammar')} className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm flex items-center gap-2 cursor-pointer">
            <PenTool className="w-4 h-4" /> গ্রামার ও বাক্য ল্যাব
          </button>
          <button onClick={() => onStartLesson('starter', 1)} className="px-5 py-3 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
            <Play className="w-4 h-4" /> লেসন ১
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBox title="আজকের অনুশীলন" value={`${user?.todayPractice || 0} টি`} icon={<Flame className="w-5 h-5 text-blue-600" />} />
        <StatBox title="মোট চেষ্টা" value={`${user?.totalAttempts || 0} বার`} icon={<Sparkles className="w-5 h-5 text-purple-600" />} />
        <StatBox title="গড় স্কোর" value={`${user?.avgScore || 0}%`} icon={<Trophy className="w-5 h-5 text-emerald-600" />} />
        <StatBox title="মোট কার্ড" value={`${cards.length} টি`} icon={<Target className="w-5 h-5 text-indigo-600" />} />
      </div>
    </div>
  );
}

function StatBox({ title, value, icon }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500">{title}</span>
        {icon}
      </div>
      <div className="text-2xl font-extrabold text-slate-900">{value}</div>
    </div>
  );
}

// ==========================================
// NEW: 5-SENTENCE AUTO GRAMMAR BREAKDOWN + SELF SENTENCE BUILDER + DIRECT SUBMIT
// ==========================================
function GrammarAndSentenceLabView({ level, lesson, setLevel, setLesson, customGrammars, user, updateUserDoc, notify }) {
  const [patternId, setPatternId] = useState(GRAMMAR_PATTERNS[0].id);
  const [customSentence, setCustomSentence] = useState('');
  const [customMeaning, setCustomMeaning] = useState('');
  const [grammarTitle, setGrammarTitle] = useState('');
  const [grammarRule, setGrammarRule] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState(null);
  const recognitionRef = useRef(null);

  const selectedPattern = GRAMMAR_PATTERNS.find((p) => p.id === patternId) || GRAMMAR_PATTERNS[0];
  const customAnalysis = useMemo(() => analyzeJapaneseGrammar(customSentence), [customSentence]);

  const savedGrammarsForLesson = useMemo(
    () => customGrammars.filter((g) => (g.level || 'starter') === level && Number(g.lesson || 1) === Number(lesson)),
    [customGrammars, level, lesson]
  );

  const handleVoiceSentence = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      notify('ভয়েস রিকগনিশন সাপোর্ট করে না', 'error');
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = 'ja-JP';
    recognitionRef.current = rec;
    setIsRecording(true);
    rec.onresult = async (e) => {
      const spoken = e.results[0][0].transcript;
      setCustomSentence(spoken);
      const analysis = analyzeJapaneseGrammar(spoken);
      setVoiceFeedback({ spoken, analysis });
      await updateUserDoc({ totalAttempts: (user?.totalAttempts || 0) + 1 });
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    rec.start();
  };

  const handleSubmitGrammarAndSentence = async (e) => {
    e.preventDefault();
    if (!customSentence.trim() && !grammarTitle.trim()) {
      notify('বাক্য অথবা গ্রামারের শিরোনাম লিখুন', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const parts = (customAnalysis.found || []).map((f) => ({ t: f.token, role: f.desc }));
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_grammar'), {
        level,
        lesson: Number(lesson),
        patternTitle: grammarTitle.trim() || selectedPattern.title,
        rule: grammarRule.trim() || (customAnalysis.tips[0] || selectedPattern.rule),
        sentence: customSentence.trim(),
        meaning: customMeaning.trim(),
        parts,
        createdBy: user?.email || 'admin',
        createdAt: new Date().toISOString()
      });
      setGrammarTitle('');
      setGrammarRule('');
      setCustomSentence('');
      setCustomMeaning('');
      setVoiceFeedback(null);
      notify('গ্রামার ও বাক্য সফলভাবে সাবমিট হয়েছে!');
    } catch {
      notify('সাবমিট করতে সমস্যা হয়েছে', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-4 py-2 rounded-xl border text-sm font-bold">
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => setLesson(Number(e.target.value))} className="px-4 py-2 rounded-xl border text-sm font-bold">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
          {GRAMMAR_PATTERNS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPatternId(p.id)}
              className={`px-4 py-2 rounded-xl text-xs md:text-sm font-bold cursor-pointer ${
                patternId === p.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border space-y-4">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">৫টি বাক্যের অটো গ্রামার ব্যাখ্যা</h3>
          <p className="text-xs text-slate-600 mt-1">{selectedPattern.rule}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {selectedPattern.templates.slice(0, 5).map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-indigo-600">বাক্য #{idx + 1}</div>
                  <div className="text-base font-extrabold text-slate-900">{item.jp}</div>
                  <div className="text-xs text-slate-600">{item.bn}</div>
                </div>
                <button onClick={() => playAudio(item.jp)} className="p-2 rounded-xl bg-white border hover:bg-indigo-50 cursor-pointer">
                  <Volume2 className="w-4 h-4 text-indigo-600" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.parts.map((pt, i) => (
                  <span key={i} className="px-2 py-1 rounded-lg bg-white border text-[11px]">
                    <strong className="text-blue-700">{pt.t}</strong> <span className="text-slate-500">({pt.role})</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmitGrammarAndSentence} className="bg-white rounded-3xl p-6 border space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">নিজে বাক্য তৈরি করুন ও সরাসরি সাবমিট দিন</h3>
            <p className="text-xs text-slate-500">যেকোনো জাপানি বাক্য, গ্রামার নিয়ম ও অর্থ লিখে/বলে সরাসরি এই লেসনে সেভ করুন।</p>
          </div>
          <button
            type="button"
            onClick={handleVoiceSentence}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 cursor-pointer ${
              isRecording ? 'bg-red-600 animate-pulse' : 'bg-rose-500 hover:bg-rose-600'
            }`}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isRecording ? 'শুনছি... থামুন' : 'ভয়েজে বাক্য বলুন'}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          <input
            value={grammarTitle}
            onChange={(e) => setGrammarTitle(e.target.value)}
            placeholder="গ্রামারের শিরোনাম (যেমন: 〜てもいいですか)"
            className="px-4 py-3 rounded-2xl border text-sm font-semibold"
          />
          <input
            value={grammarRule}
            onChange={(e) => setGrammarRule(e.target.value)}
            placeholder="গ্রামারের ব্যাখ্যা / নিয়ম (ঐচ্ছিক)"
            className="px-4 py-3 rounded-2xl border text-sm"
          />
          <input
            value={customSentence}
            onChange={(e) => setCustomSentence(e.target.value)}
            placeholder="জাপানি বাক্য (যেমন: わたしはまいにちにほんごをべんきょうします。)"
            className="px-4 py-3 rounded-2xl border text-sm font-semibold"
          />
          <input
            value={customMeaning}
            onChange={(e) => setCustomMeaning(e.target.value)}
            placeholder="বাংলা অর্থ"
            className="px-4 py-3 rounded-2xl border text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => customSentence && playAudio(customSentence)} className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Volume2 className="w-4 h-4" /> বাক্যটি শুনুন
          </button>
          <button type="submit" disabled={submitting} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-60">
            <Upload className="w-4 h-4" /> {submitting ? 'সাবমিট হচ্ছে...' : 'গ্রামার ও বাক্য সাবমিট করুন'}
          </button>
        </div>

        {customSentence.trim() && (
          <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 space-y-2 text-xs text-indigo-950">
            <div className="font-extrabold">অটো গ্রামার বিশ্লেষণ:</div>
            {customAnalysis.tips.map((t, i) => (
              <div key={i}>• {t}</div>
            ))}
            {voiceFeedback && <div className="text-emerald-800 font-bold">ভয়েস ইনপুট: {voiceFeedback.spoken}</div>}
          </div>
        )}

        {savedGrammarsForLesson.length > 0 && (
          <div className="pt-3 border-t space-y-2">
            <div className="text-sm font-extrabold text-slate-800">এই লেসনে আপনার সাবমিট করা গ্রামার ও বাক্য ({savedGrammarsForLesson.length})</div>
            <div className="grid md:grid-cols-2 gap-3">
              {savedGrammarsForLesson.map((g) => (
                <div key={g.id} className="p-4 rounded-2xl border bg-slate-50 space-y-1">
                  <div className="text-xs font-bold text-indigo-600">{g.patternTitle}</div>
                  {g.sentence && <div className="text-base font-extrabold text-slate-900">{g.sentence}</div>}
                  {g.meaning && <div className="text-xs text-slate-600">{g.meaning}</div>}
                  {g.rule && <div className="text-[11px] text-slate-500">{g.rule}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

// ==========================================
// NEW: 5-SENTENCE AUTO GRAMMAR BREAKDOWN + SELF SENTENCE BUILDER
// ==========================================
function GrammarAndSentenceLabView({ user, updateUserDoc, notify }) {
  const [patternId, setPatternId] = useState(GRAMMAR_PATTERNS[0].id);
  const [customSentence, setCustomSentence] = useState('');
  const [customMeaning, setCustomMeaning] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState(null);
  const recognitionRef = useRef(null);

  const selectedPattern = GRAMMAR_PATTERNS.find((p) => p.id === patternId) || GRAMMAR_PATTERNS[0];
  const customAnalysis = useMemo(() => analyzeJapaneseGrammar(customSentence), [customSentence]);

  const handleVoiceSentence = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      notify('ভয়েস রিকগনিশন সাপোর্ট করে না', 'error');
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = 'ja-JP';
    recognitionRef.current = rec;
    setIsRecording(true);
    rec.onresult = async (e) => {
      const spoken = e.results[0][0].transcript;
      setCustomSentence(spoken);
      const analysis = analyzeJapaneseGrammar(spoken);
      setVoiceFeedback({ spoken, analysis });
      await updateUserDoc({ totalAttempts: (user?.totalAttempts || 0) + 1 });
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    rec.start();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {GRAMMAR_PATTERNS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPatternId(p.id)}
              className={`px-4 py-2 rounded-xl text-xs md:text-sm font-bold cursor-pointer ${
                patternId === p.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border space-y-4">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">৫টি বাক্যের অটো গ্রামার ব্যাখ্যা</h3>
          <p className="text-xs text-slate-600 mt-1">{selectedPattern.rule}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {selectedPattern.templates.slice(0, 5).map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-indigo-600">বাক্য #{idx + 1}</div>
                  <div className="text-base font-extrabold text-slate-900">{item.jp}</div>
                  <div className="text-xs text-slate-600">{item.bn}</div>
                </div>
                <button onClick={() => playAudio(item.jp)} className="p-2 rounded-xl bg-white border hover:bg-indigo-50 cursor-pointer">
                  <Volume2 className="w-4 h-4 text-indigo-600" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.parts.map((pt, i) => (
                  <span key={i} className="px-2 py-1 rounded-lg bg-white border text-[11px]">
                    <strong className="text-blue-700">{pt.t}</strong> <span className="text-slate-500">({pt.role})</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">নিজে নিজে বাক্য তৈরি ও ভয়েজে বলুন</h3>
            <p className="text-xs text-slate-500">জাপানি বাক্য লিখুন বা মাইকে বলুন—অটোমেটিক পার্টিকেল ও গ্রামার বিশ্লেষণ দেখাবে।</p>
          </div>
          <button
            onClick={handleVoiceSentence}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 cursor-pointer ${
              isRecording ? 'bg-red-600 animate-pulse' : 'bg-rose-500 hover:bg-rose-600'
            }`}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isRecording ? 'শুনছি... থামুন' : 'ভয়েজে বাক্য বলুন'}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          <input
            value={customSentence}
            onChange={(e) => setCustomSentence(e.target.value)}
            placeholder="যেমন: わたしはまいにちにほんごをべんきょうします。"
            className="px-4 py-3 rounded-2xl border text-sm font-semibold"
          />
          <input
            value={customMeaning}
            onChange={(e) => setCustomMeaning(e.target.value)}
            placeholder="বাংলা অর্থ (ঐচ্ছিক)"
            className="px-4 py-3 rounded-2xl border text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => customSentence && playAudio(customSentence)} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Volume2 className="w-4 h-4" /> বাক্যটি শুনুন
          </button>
        </div>

        {customSentence.trim() && (
          <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 space-y-2 text-xs text-indigo-950">
            <div className="font-extrabold">অটো গ্রামার বিশ্লেষণ:</div>
            {customAnalysis.tips.map((t, i) => (
              <div key={i}>• {t}</div>
            ))}
            {voiceFeedback && <div className="text-emerald-800 font-bold">ভয়েস ইনপুট: {voiceFeedback.spoken}</div>}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// EXISTING LEARN, CONVERSATION, KANA, ADMIN, SETTINGS
// ==========================================
function LearnView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [cardType, setCardType] = useState('vocab');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const list = useMemo(
    () => cards.filter((c) => c.level === level && Number(c.lesson) === Number(lesson) && c.type === cardType),
    [cards, level, lesson, cardType]
  );
  const current = list[idx % Math.max(1, list.length)] || null;

function ConversationView({ level, lesson, setLevel, setLesson, conversations, user, updateUserDoc, notify }) {
  const [speaker, setSpeaker] = useState('A');
  const [japanese, setJapanese] = useState('');
  const [bengali, setBengali] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const list = conversations.filter((c) => (c.level || 'starter') === level && Number(c.lesson || 1) === Number(lesson));

  const handleAddConversation = async (e) => {
    e.preventDefault();
    if (!japanese.trim() || !bengali.trim()) {
      notify('জাপানি বাক্য ও বাংলা অর্থ দিন', 'error');
      return;
    }
    setSaving(true);
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
        level,
        lesson: Number(lesson),
        speaker,
        japanese: japanese.trim(),
        bengali: bengali.trim(),
        audioUrl: audioUrl.trim(),
        createdBy: user?.email || 'admin',
        createdAt: new Date().toISOString()
      });
      setJapanese('');
      setBengali('');
      setAudioUrl('');
      await updateUserDoc({ totalAttempts: (user?.totalAttempts || 0) + 1 });
      notify('কথা বলার বাক্য সাবমিট হয়েছে!');
    } catch {
      notify('সাবমিট করতে সমস্যা হয়েছে', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap gap-2">
        <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-4 py-2 rounded-xl border text-sm font-bold">
          {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <select value={lesson} onChange={(e) => setLesson(Number(e.target.value))} className="px-4 py-2 rounded-xl border text-sm font-bold">
          {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
        </select>
      </div>

      <form onSubmit={handleAddConversation} className="bg-white rounded-3xl p-5 border space-y-3">
        <div className="font-extrabold text-sm text-slate-900">নতুন কথা বলার বাক্য (Conversation) সাবমিট করুন</div>
        <div className="grid md:grid-cols-4 gap-2">
          <select value={speaker} onChange={(e) => setSpeaker(e.target.value)} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
            <option value="A">বক্তা A</option>
            <option value="B">বক্তা B</option>
          </select>
          <input value={japanese} onChange={(e) => setJapanese(e.target.value)} placeholder="জাপানি বাক্য" className="px-3 py-2.5 rounded-xl border text-sm font-semibold" />
          <input value={bengali} onChange={(e) => setBengali(e.target.value)} placeholder="বাংলা অর্থ" className="px-3 py-2.5 rounded-xl border text-sm" />
          <input value={audioUrl} onChange={(e) => setAudioUrl(e.target.value)} placeholder="অডিও লিংক (ঐচ্ছিক)" className="px-3 py-2.5 rounded-xl border text-sm" />
        </div>
        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60">
          {saving ? 'সাবমিট হচ্ছে...' : 'কনভারসেশন বাক্য সাবমিট করুন'}
        </button>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        {list.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl p-5 border flex items-center justify-between gap-3">
            <div>
              {c.speaker && <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 mr-2">বক্তা {c.speaker}</span>}
              <div className="text-lg font-extrabold">{c.japanese}</div>
              <div className="text-sm text-slate-600">{c.bengali}</div>
            </div>
            <button onClick={() => playAudio(c.japanese, c.audioUrl)} className="p-3 rounded-xl bg-emerald-600 text-white cursor-pointer">
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
function AdminPanel({ usersList, cards, conversations, customGrammars, notify }) {
  const [bulkLevel, setBulkLevel] = useState('starter');
  const [bulkLesson, setBulkLesson] = useState(1);
  const [bulkType, setBulkType] = useState('vocab');
  const [bulkText, setBulkText] = useState('');

  const [convSpeaker, setConvSpeaker] = useState('A');
  const [convJp, setConvJp] = useState('');
  const [convBn, setConvBn] = useState('');
  const [convAudio, setConvAudio] = useState('');

  const [gramTitle, setGramTitle] = useState('');
  const [gramRule, setGramRule] = useState('');
  const [gramSentence, setGramSentence] = useState('');
  const [gramMeaning, setGramMeaning] = useState('');

  const importCards = async () => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    let count = 0;
    for (const line of lines) {
      const p = line.includes('\t') ? line.split('\t') : line.split(',');
      if (!p[0] || !p[2]) continue;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards'), {
        level: bulkLevel,
        lesson: Number(bulkLesson),
        type: bulkType,
        japanese: p[0].trim(),
        reading: p[0].trim(),
        kanji: (p[1] || '').trim(),
        bengali: p[2].trim(),
        exampleSentence: (p[3] || '').trim()
      });
      count++;
    }
    setBulkText('');
    notify(`${count} টি কার্ড যোগ হয়েছে!`);
  };

  const addConversationItem = async (e) => {
    e.preventDefault();
    if (!convJp.trim() || !convBn.trim()) return notify('কনভারসেশনের জাপানি ও বাংলা দিন', 'error');
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
      level: bulkLevel,
      lesson: Number(bulkLesson),
      speaker: convSpeaker,
      japanese: convJp.trim(),
      bengali: convBn.trim(),
      audioUrl: convAudio.trim(),
      createdAt: new Date().toISOString()
    });
    setConvJp('');
    setConvBn('');
    setConvAudio('');
    notify('কনভারসেশন বাক্য সাবমিট হয়েছে!');
  };

  const addGrammarItem = async (e) => {
    e.preventDefault();
    if (!gramTitle.trim() && !gramSentence.trim()) return notify('গ্রামার শিরোনাম বা বাক্য দিন', 'error');
    const analysis = analyzeJapaneseGrammar(gramSentence);
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_grammar'), {
      level: bulkLevel,
      lesson: Number(bulkLesson),
      patternTitle: gramTitle.trim() || 'কাস্টম গ্রামার',
      rule: gramRule.trim() || (analysis.tips[0] || ''),
      sentence: gramSentence.trim(),
      meaning: gramMeaning.trim(),
      parts: (analysis.found || []).map((f) => ({ t: f.token, role: f.desc })),
      createdAt: new Date().toISOString()
    });
    setGramTitle('');
    setGramRule('');
    setGramSentence('');
    setGramMeaning('');
    notify('গ্রামার সাবমিট হয়েছে!');
  };

  const students = usersList.filter((u) => (u.email || '').toLowerCase() !== ADMIN_EMAIL.toLowerCase());

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 border space-y-3">
        <h3 className="font-extrabold">বাল্ক কার্ড ইমপোর্ট ({cards.length} টি কার্ড) • কনভারসেশন ({conversations.length}) • গ্রামার ({customGrammars.length})</h3>
        <div className="flex flex-wrap gap-2">
          <select value={bulkLevel} onChange={(e) => setBulkLevel(e.target.value)} className="px-3 py-2 rounded-xl border text-sm font-bold">
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={bulkLesson} onChange={(e) => setBulkLesson(Number(e.target.value))} className="px-3 py-2 rounded-xl border text-sm font-bold">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
          <select value={bulkType} onChange={(e) => setBulkType(e.target.value)} className="px-3 py-2 rounded-xl border text-sm font-bold">
            <option value="vocab">ভোকাবুলারি</option>
            <option value="kanji">কাঞ্জি</option>
          </select>
        </div>
        <textarea rows={4} value={bulkText} onChange={(e) => setBulkText(e.target.value)} placeholder="こんにちは, 今日は, হ্যালো, こんにちは、おげんきですか。" className="w-full p-3 rounded-xl border text-sm font-mono" />
        <button onClick={importCards} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
          <Upload className="w-4 h-4" /> আপলোড করুন
        </button>
      </div>

      <form onSubmit={addConversationItem} className="bg-white rounded-3xl p-6 border space-y-3">
        <h3 className="font-extrabold">এডমিন থেকে কথা বলার বাক্য (Conversation) সাবমিট</h3>
        <div className="grid md:grid-cols-4 gap-2">
          <select value={convSpeaker} onChange={(e) => setConvSpeaker(e.target.value)} className="px-3 py-2 rounded-xl border text-sm font-bold">
            <option value="A">বক্তা A</option>
            <option value="B">বক্তা B</option>
          </select>
          <input value={convJp} onChange={(e) => setConvJp(e.target.value)} placeholder="জাপানি বাক্য" className="px-3 py-2 rounded-xl border text-sm" />
          <input value={convBn} onChange={(e) => setConvBn(e.target.value)} placeholder="বাংলা অর্থ" className="px-3 py-2 rounded-xl border text-sm" />
          <input value={convAudio} onChange={(e) => setConvAudio(e.target.value)} placeholder="অডিও URL (ঐচ্ছিক)" className="px-3 py-2 rounded-xl border text-sm" />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm cursor-pointer">কনভারসেশন সেভ করুন</button>
      </form>

      <form onSubmit={addGrammarItem} className="bg-white rounded-3xl p-6 border space-y-3">
        <h3 className="font-extrabold">এডমিন থেকে গ্রামার ও উদাহরণ বাক্য সাবমিট</h3>
        <div className="grid md:grid-cols-2 gap-2">
          <input value={gramTitle} onChange={(e) => setGramTitle(e.target.value)} placeholder="গ্রামার প্যাটার্ন / শিরোনাম" className="px-3 py-2 rounded-xl border text-sm" />
          <input value={gramRule} onChange={(e) => setGramRule(e.target.value)} placeholder="গ্রামার নিয়ম / ব্যাখ্যা" className="px-3 py-2 rounded-xl border text-sm" />
          <input value={gramSentence} onChange={(e) => setGramSentence(e.target.value)} placeholder="উদাহরণ জাপানি বাক্য" className="px-3 py-2 rounded-xl border text-sm" />
          <input value={gramMeaning} onChange={(e) => setGramMeaning(e.target.value)} placeholder="বাংলা অর্থ" className="px-3 py-2 rounded-xl border text-sm" />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm cursor-pointer">গ্রামার সেভ করুন</button>
      </form>

      <div className="bg-white rounded-3xl p-6 border space-y-3">
        <h3 className="font-extrabold">শিক্ষার্থী অনুমোদন ({students.length})</h3>
        {students.map((st) => (
          <div key={st.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border text-sm">
            <div><strong>{st.name}</strong> • {st.email} • <span className="text-blue-600 font-bold">{st.status}</span></div>
            <div className="flex gap-2">
              <button onClick={() => updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', st.id), { status: 'approved' })} className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer">Approve</button>
              <button onClick={() => updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', st.id), { status: 'blocked' })} className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer">Block</button>
              <button onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', st.id))} className="p-1.5 text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsModal({ user, onClose, updateUserDoc, onLogout, notify }) {
  const [name, setName] = useState(user?.name || '');
  const save = async (e) => {
    e.preventDefault();
    await updateUserDoc({ name: name.trim() });
    notify('প্রোফাইল আপডেট হয়েছে!');
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-extrabold">সেটিংস</h3>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={save} className="space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm">সেভ করুন</button>
        </form>
        <button onClick={onLogout} className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 font-bold text-sm">লগআউট</button>
      </div>
    </div>
  );
}

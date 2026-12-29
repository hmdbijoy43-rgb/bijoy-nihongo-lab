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
  { ch: 'わ', rm: 'wa', bn: 'ওয়া' }, { ch: 'を', rm: 'wo', bn: 'ও' }, { ch: 'ん', rm: 'n', bn: 'ন' },
  // ডাকুতেন / হান্দাকুতেন
  { ch: 'が', rm: 'ga', bn: 'গা' }, { ch: 'ぎ', rm: 'gi', bn: 'গি' }, { ch: 'ぐ', rm: 'gu', bn: 'গু' }, { ch: 'げ', rm: 'ge', bn: 'গে' }, { ch: 'ご', rm: 'go', bn: 'গো' },
  { ch: 'ざ', rm: 'za', bn: 'জা' }, { ch: 'じ', rm: 'ji', bn: 'জি' }, { ch: 'ず', rm: 'zu', bn: 'জু' }, { ch: 'ぜ', rm: 'ze', bn: 'জে' }, { ch: 'ぞ', rm: 'zo', bn: 'জো' },
  { ch: 'だ', rm: 'da', bn: 'দা' }, { ch: 'ぢ', rm: 'ji', bn: 'জি' }, { ch: 'づ', rm: 'zu', bn: 'জু' }, { ch: 'で', rm: 'de', bn: 'দে' }, { ch: 'ど', rm: 'do', bn: 'দো' },
  { ch: 'ば', rm: 'ba', bn: 'বা' }, { ch: 'び', rm: 'bi', bn: 'বি' }, { ch: 'ぶ', rm: 'bu', bn: 'বু' }, { ch: 'べ', rm: 'be', bn: 'বে' }, { ch: 'ぼ', rm: 'bo', bn: 'বো' },
  { ch: 'ぱ', rm: 'pa', bn: 'পা' }, { ch: 'ぴ', rm: 'pi', bn: 'পি' }, { ch: 'ぷ', rm: 'pu', bn: 'পু' }, { ch: 'ぺ', rm: 'pe', bn: 'পে' }, { ch: 'ぽ', rm: 'po', bn: 'পো' },
  // যুক্তবর্ণ (ইয়ো-বর্ণ)
  { ch: 'きゃ', rm: 'kya', bn: 'কিয়া' }, { ch: 'きゅ', rm: 'kyu', bn: 'কিউ' }, { ch: 'きょ', rm: 'kyo', bn: 'কিয়ো' },
  { ch: 'しゃ', rm: 'sha', bn: 'শা' }, { ch: 'しゅ', rm: 'shu', bn: 'শু' }, { ch: 'しょ', rm: 'sho', bn: 'শো' },
  { ch: 'ちゃ', rm: 'cha', bn: 'চা' }, { ch: 'ちゅ', rm: 'chu', bn: 'চু' }, { ch: 'ちょ', rm: 'cho', bn: 'চো' },
  { ch: 'にゃ', rm: 'nya', bn: 'নিয়া' }, { ch: 'にゅ', rm: 'nyu', bn: 'নিউ' }, { ch: 'にょ', rm: 'nyo', bn: 'নিয়ো' },
  { ch: 'ひゃ', rm: 'hya', bn: 'হিয়া' }, { ch: 'ひゅ', rm: 'hyu', bn: 'হিউ' }, { ch: 'ひょ', rm: 'hyo', bn: 'হিয়ো' },
  { ch: 'みゃ', rm: 'mya', bn: 'মিয়া' }, { ch: 'みゅ', rm: 'myu', bn: 'মিউ' }, { ch: 'みょ', rm: 'myo', bn: 'মিয়ো' },
  { ch: 'りゃ', rm: 'rya', bn: 'রিয়া' }, { ch: 'りゅ', rm: 'ryu', bn: 'রিউ' }, { ch: 'りょ', rm: 'ryo', bn: 'রিও' },
  { ch: 'ぎゃ', rm: 'gya', bn: 'গিয়া' }, { ch: 'ぎゅ', rm: 'gyu', bn: 'গিউ' }, { ch: 'ぎょ', rm: 'gyo', bn: 'গিয়ো' },
  { ch: 'じゃ', rm: 'ja', bn: 'জা' }, { ch: 'じゅ', rm: 'ju', bn: 'জু' }, { ch: 'じょ', rm: 'jo', bn: 'জো' },
  { ch: 'びゃ', rm: 'bya', bn: 'বিয়া' }, { ch: 'びゅ', rm: 'byu', bn: 'বিউ' }, { ch: 'びょ', rm: 'byo', bn: 'বিয়ো' },
  { ch: 'ぴゃ', rm: 'pya', bn: 'পিয়া' }, { ch: 'ぴゅ', rm: 'pyu', bn: 'পিউ' }, { ch: 'ぴょ', rm: 'pyo', bn: 'পিয়ো' }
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
  { ch: 'ワ', rm: 'wa', bn: 'ওয়া' }, { ch: 'ヲ', rm: 'wo', bn: 'ও' }, { ch: 'ン', rm: 'n', bn: 'ন' },
  // ডাকুতেন / হান্দাকুতেন
  { ch: 'ガ', rm: 'ga', bn: 'গা' }, { ch: 'ギ', rm: 'gi', bn: 'গি' }, { ch: 'グ', rm: 'gu', bn: 'গু' }, { ch: 'ゲ', rm: 'ge', bn: 'গে' }, { ch: 'ゴ', rm: 'go', bn: 'গো' },
  { ch: 'ザ', rm: 'za', bn: 'জা' }, { ch: 'ジ', rm: 'ji', bn: 'জি' }, { ch: 'ズ', rm: 'zu', bn: 'জু' }, { ch: 'ゼ', rm: 'ze', bn: 'জে' }, { ch: 'ゾ', rm: 'zo', bn: 'জো' },
  { ch: 'ダ', rm: 'da', bn: 'দা' }, { ch: 'ヂ', rm: 'ji', bn: 'জি' }, { ch: 'ヅ', rm: 'zu', bn: 'জু' }, { ch: 'デ', rm: 'de', bn: 'দে' }, { ch: 'ド', rm: 'do', bn: 'দো' },
  { ch: 'バ', rm: 'ba', bn: 'বা' }, { ch: 'ビ', rm: 'bi', bn: 'বি' }, { ch: 'ブ', rm: 'bu', bn: 'বু' }, { ch: 'ベ', rm: 'be', bn: 'বে' }, { ch: 'ボ', rm: 'bo', bn: 'বো' },
  { ch: 'パ', rm: 'pa', bn: 'পা' }, { ch: 'ピ', rm: 'pi', bn: 'পি' }, { ch: 'プ', rm: 'pu', bn: 'পু' }, { ch: 'ペ', rm: 'pe', bn: 'পে' }, { ch: 'ポ', rm: 'po', bn: 'পো' },
  // যুক্তবর্ণ (ইয়ো-বর্ণ)
  { ch: 'キャ', rm: 'kya', bn: 'কিয়া' }, { ch: 'キュ', rm: 'kyu', bn: 'কিউ' }, { ch: 'キョ', rm: 'kyo', bn: 'কিয়ো' },
  { ch: 'シャ', rm: 'sha', bn: 'শা' }, { ch: 'シュ', rm: 'shu', bn: 'শু' }, { ch: 'ショ', rm: 'sho', bn: 'শো' },
  { ch: 'チャ', rm: 'cha', bn: 'চা' }, { ch: 'チュ', rm: 'chu', bn: 'চু' }, { ch: 'チョ', rm: 'cho', bn: 'চো' },
  { ch: 'ニャ', rm: 'nya', bn: 'নিয়া' }, { ch: 'ニュ', rm: 'nyu', bn: 'নিউ' }, { ch: 'ニョ', rm: 'nyo', bn: 'নিয়ো' },
  { ch: 'ヒャ', rm: 'hya', bn: 'হিয়া' }, { ch: 'ヒュ', rm: 'hyu', bn: 'হিউ' }, { ch: 'ヒョ', rm: 'hyo', bn: 'হিয়ো' },
  { ch: 'ミャ', rm: 'mya', bn: 'মিয়া' }, { ch: 'ミュ', rm: 'myu', bn: 'মিউ' }, { ch: 'ミョ', rm: 'myo', bn: 'মিয়ো' },
  { ch: 'リャ', rm: 'rya', bn: 'রিয়া' }, { ch: 'リュ', rm: 'ryu', bn: 'রিউ' }, { ch: 'リョ', rm: 'ryo', bn: 'রিও' },
  { ch: 'ギャ', rm: 'gya', bn: 'গিয়া' }, { ch: 'ギュ', rm: 'gyu', bn: 'গিউ' }, { ch: 'ギョ', rm: 'gyo', bn: 'গিয়ো' },
  { ch: 'ジャ', rm: 'ja', bn: 'জা' }, { ch: 'ジュ', rm: 'ju', bn: 'জু' }, { ch: 'ジョ', rm: 'jo', bn: 'জো' },
  { ch: 'ビャ', rm: 'bya', bn: 'বিয়া' }, { ch: 'ビュ', rm: 'byu', bn: 'বিউ' }, { ch: 'ビョ', rm: 'byo', bn: 'বিয়ো' },
  { ch: 'ピャ', rm: 'pya', bn: 'পিয়া' }, { ch: 'ピュ', rm: 'pyu', bn: 'পিউ' }, { ch: 'ピョ', rm: 'pyo', bn: 'পিয়ো' }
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
  const [jftQuestions, setJftQuestions] = useState([]);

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

    const jftRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions');
    const unsubJft = onSnapshot(
      jftRef,
      (snap) => setJftQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('JFT listener error:', err)
    );

    return () => {
      unsubUsers();
      unsubCards();
      unsubConv();
      unsubScript();
      unsubJft();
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
            <NavTab icon={<Trophy className="w-4 h-4" />} label="JFT-Basic Mock Test" active={activeTab === 'jft'} onClick={() => setActiveTab('jft')} />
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
        {activeTab === 'jft' && (
          <JftMockTestView
            jftQuestions={jftQuestions}
            cards={cards}
            conversations={conversations}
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
            cards={cards}
            conversations={conversations}
            level={selectedLevel}
            setLevel={setSelectedLevel}
            lesson={selectedLesson}
            setLesson={setSelectedLesson}
          />
        )}
        {activeTab === 'admin' && isAdmin && (
          <AdminPanel
            usersList={usersList}
            cards={cards}
            conversations={conversations}
            scriptItems={scriptItems}
            jftQuestions={jftQuestions}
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
// JFT-BASIC MOCK TEST VIEW
// ==========================================
const JFT_SECTIONS = [
  { id: 'all', label: 'সকল সেকশন (৪টি সেকশন)' },
  { id: 'vocab_script', label: 'লিপি ও শব্দভাণ্ডার (কান্জি/ভোকাবুলারি)' },
  { id: 'conv_grammar', label: 'কথোপকথন ও ব্যাকরণ (গ্রামার)' },
  { id: 'listening', label: 'শ্রবণ দক্ষতা (লিসেনিং)' },
  { id: 'reading', label: 'পাঠ বোধগম্যতা (রিডিং)' }
];

const FALLBACK_JFT_QUESTIONS = [
  {
    id: 'jft-1',
    lesson: 1,
    section: 'vocab_script',
    question: '「学生」の読み方はどれですか。',
    listeningText: '',
    imageUrl: '',
    options: ['がくせい', 'せんせい', 'かいしゃいん'],
    correctIndex: 0,
    explanation: '学生 (গাকুসেই) অর্থ ছাত্র/ছাত্রী। せんせい অর্থ শিক্ষক এবং かいしゃいん অর্থ কোম্পানির কর্মী।'
  },
  {
    id: 'jft-2',
    lesson: 2,
    section: 'conv_grammar',
    question: 'わたし（　）にほんごをべんきょうしています。',
    listeningText: '',
    imageUrl: '',
    options: ['が', 'は', 'を'],
    correctIndex: 1,
    explanation: 'বাক্যের মূল বিষয় (Topic) বোঝাতে は (wa) ব্যবহৃত হয়।'
  },
  {
    id: 'jft-3',
    lesson: 3,
    section: 'listening',
    question: 'আইয়িনিউ সান গ্রীষ্মের ছুটিতে কোথায় যেতে চায়?',
    listeningText: 'ともだちにあいにいきたいです。',
    imageUrl: '',
    options: ['ともだちにあいにいきたいです。', 'おんせんにはいりたいです。', 'どこにもいきません。'],
    correctIndex: 0,
    explanation: 'শ্রুত অডিওতে 「ともだちにあいにいきたいです」 বলা হয়েছে, যার অর্থ বন্ধুর সাথে দেখা করতে যেতে চাই।'
  },
  {
    id: 'jft-4',
    lesson: 5,
    section: 'reading',
    question: '案内図を見て、正しいものを選んでください。',
    listeningText: '',
    imageUrl: '',
    options: ['1階は受付です', '2階は駐車場です', '3階は駅です'],
    correctIndex: 0,
    explanation: 'সাধারণ ভবনের নির্দেশিকা অনুযায়ী নিচতলা বা ১ম তলায় রিসেপশন/তথ্যকেন্দ্র থাকে।'
  }
];

function JftMockTestView({ jftQuestions = [], cards = [], conversations = [], user, updateUserDoc, notify }) {
  const [studentName, setStudentName] = useState(user?.name || '');
  const [selectedChapters, setSelectedChapters] = useState([1, 2, 3, 4, 5]);
  const [section, setSection] = useState('all');

  const [questions, setQuestions] = useState([]);
  const [answersMap, setAnswersMap] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);

  const [resultFilter, setResultFilter] = useState('all');
  const [resultSectionFilter, setResultSectionFilter] = useState('all');
  const [resultSearch, setResultSearch] = useState('');

  useEffect(() => {
    if (user?.name && !studentName) {
      setStudentName(user.name);
    }
  }, [user?.name]);

  const buildShuffledPool = (chaptersArr, secFilter) => {
    const activeChapters = chaptersArr.length > 0 ? chaptersArr : LESSONS;
    const customPool = (jftQuestions || []).filter((q) => {
      const lsn = Number(q.lesson) || 1;
      const inCh = activeChapters.includes(lsn);
      const matchesSec = secFilter === 'all' || q.section === secFilter;
      return inCh && matchesSec;
    });

    const derivedPool = [];
    if (secFilter === 'all' || secFilter === 'vocab_script') {
      cards
        .filter((c) => activeChapters.includes(Number(c.lesson) || 1) && c.japanese && c.bengali)
        .slice(0, 12)
        .forEach((c, i) => {
          const distractors = cards
            .filter((x) => x.id !== c.id && x.bengali && x.bengali !== c.bengali)
            .map((x) => x.bengali)
            .filter((v, idx, arr) => arr.indexOf(v) === idx)
            .slice(0, 2);
          if (distractors.length === 2) {
            const opts = [c.bengali, ...distractors].sort(() => Math.random() - 0.5);
            derivedPool.push({
              id: `drv-v-${c.id || i}`,
              lesson: Number(c.lesson) || 1,
              section: 'vocab_script',
              question: `「${c.kanji || c.japanese}」(${c.reading || c.japanese}) এর সঠিক বাংলা অর্থ কোনটি?`,
              listeningText: '',
              imageUrl: '',
              options: opts,
              correctIndex: opts.indexOf(c.bengali),
              explanation: `${c.japanese} (${c.bengali})। ${c.exampleSentence || ''}`.trim()
            });
          }
        });
    }

    if (secFilter === 'all' || secFilter === 'listening') {
      conversations
        .filter((conv) => activeChapters.includes(Number(conv.lesson) || 1) && conv.japanese && conv.bengali)
        .slice(0, 8)
        .forEach((conv, i) => {
          const distractors = conversations
            .filter((x) => x.id !== conv.id && x.bengali && x.bengali !== conv.bengali)
            .map((x) => x.bengali)
            .filter((v, idx, arr) => arr.indexOf(v) === idx)
            .slice(0, 2);
          if (distractors.length === 2) {
            const opts = [conv.bengali, ...distractors].sort(() => Math.random() - 0.5);
            derivedPool.push({
              id: `drv-l-${conv.id || i}`,
              lesson: Number(conv.lesson) || 1,
              section: 'listening',
              question: 'জাপানিজ অডিও শুনে সঠিক বাংলা অর্থ নির্বাচন করুন।',
              listeningText: conv.japanese,
              imageUrl: '',
              options: opts,
              correctIndex: opts.indexOf(conv.bengali),
              explanation: `শ্রুত বাক্য: ${conv.japanese} — অর্থ: ${conv.bengali}`
            });
          }
        });
    }

    const combined = [...customPool, ...derivedPool];
    const source = combined.length > 0 ? combined : FALLBACK_JFT_QUESTIONS;

    return [...source]
      .sort(() => Math.random() - 0.5)
      .map((q) => {
        const rawOpts = Array.isArray(q.options) ? q.options.slice(0, 3) : [];
        const correctText = rawOpts[Number(q.correctIndex) || 0] || rawOpts[0] || '';
        const reshuffled = [...rawOpts].sort(() => Math.random() - 0.5);
        return {
          ...q,
          options: reshuffled,
          correctIndex: Math.max(0, reshuffled.indexOf(correctText))
        };
      });
  };

  useEffect(() => {
    setQuestions(buildShuffledPool(selectedChapters, section));
    setAnswersMap({});
    setSubmitted(false);
    setShowCertificate(false);
  }, [jftQuestions.length, cards.length, conversations.length]);

  const toggleChapter = (ch) => {
    setSelectedChapters((prev) =>
      prev.includes(ch) ? prev.filter((x) => x !== ch) : [...prev, ch].sort((a, b) => a - b)
    );
  };

  const handleShuffleExam = () => {
    setQuestions(buildShuffledPool(selectedChapters, section));
    setAnswersMap({});
    setSubmitted(false);
    setShowCertificate(false);
    notify('প্রশ্নগুলো এলোমেলো (Shuffle) করা হয়েছে!');
  };

  const handleResetExam = () => {
    setSelectedChapters([1, 2, 3, 4, 5]);
    setSection('all');
    setAnswersMap({});
    setSubmitted(false);
    setShowCertificate(false);
    setQuestions(buildShuffledPool([1, 2, 3, 4, 5], 'all'));
  };

  const answeredCount = Object.keys(answersMap).length;
  const totalCount = questions.length;
  const maxMarks = totalCount > 0 ? Number((totalCount * 5.21).toFixed(2)) : 0;

  const evalSummary = useMemo(() => {
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;
    const wrongBySection = {};
    const wrongByLesson = {};

    const items = questions.map((q, idx) => {
      const picked = answersMap[q.id];
      const isAnswered = picked !== undefined;
      const isCorrect = isAnswered && picked === q.correctIndex;
      if (!isAnswered) unansweredCount++;
      else if (isCorrect) correctCount++;
      else {
        wrongCount++;
        wrongBySection[q.section] = (wrongBySection[q.section] || 0) + 1;
        wrongByLesson[q.lesson] = (wrongByLesson[q.lesson] || 0) + 1;
      }
      return { q, idx, picked, isAnswered, isCorrect };
    });

    const earnedMarks = Number((correctCount * 5.21).toFixed(2));
    const accuracyPct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    const sectionLabelMap = {
      vocab_script: 'লিপি ও শব্দভাণ্ডার (কান্জি/ভোকাবুলারি)',
      conv_grammar: 'কথোপকথন ও ব্যাকরণ (গ্রামার)',
      listening: 'শ্রবণ দক্ষতা (লিসেনিং)',
      reading: 'পাঠ বোধগম্যতা (রিডিং)'
    };

    const weakSections = Object.entries(wrongBySection)
      .sort((a, b) => b[1] - a[1])
      .map(([sec, count]) => ({ sec, label: sectionLabelMap[sec] || sec, count }));

    const weakLessons = Object.entries(wrongByLesson)
      .sort((a, b) => b[1] - a[1])
      .map(([lsn, count]) => ({ lesson: Number(lsn), count }));

    const todayMistakesTotal = wrongCount + unansweredCount;

    return {
      items,
      correctCount,
      wrongCount,
      unansweredCount,
      todayMistakesTotal,
      earnedMarks,
      accuracyPct,
      weakSections,
      weakLessons
    };
  }, [questions, answersMap, totalCount]);

  const handleSubmitExam = async () => {
    setSubmitted(true);
    setShowCertificate(false);
    const prevScores = Array.isArray(user?.quizScores) ? user.quizScores : [];
    const nextScores = [...prevScores, evalSummary.accuracyPct];
    await updateUserDoc({
      totalAttempts: (user?.totalAttempts || 0) + 1,
      todayPractice: (user?.todayPractice || 0) + totalCount,
      quizScores: nextScores,
      avgScore: Math.round(nextScores.reduce((a, b) => a + b, 0) / nextScores.length),
      recentPractice: [
        ...(Array.isArray(user?.recentPractice) ? user.recentPractice : []),
        {
          title: `JFT-Basic (${studentName || 'শিক্ষার্থী'})`,
          score: `${evalSummary.accuracyPct}%`,
          date: new Date().toLocaleTimeString('bn-BD')
        }
      ]
    });
    notify(`মকটেস্ট জমা হয়েছে! সঠিক: ${evalSummary.correctCount}/${totalCount}`);
  };

  const filteredResultItems = useMemo(() => {
    const kw = resultSearch.trim().toLowerCase();
    return evalSummary.items.filter(({ q, isAnswered, isCorrect }) => {
      if (resultFilter === 'correct' && !isCorrect) return false;
      if (resultFilter === 'wrong' && (isCorrect || !isAnswered && false)) return false;
      if (resultFilter === 'wrong' && isCorrect) return false;
      if (resultSectionFilter !== 'all' && q.section !== resultSectionFilter) return false;
      if (kw) {
        const hay = `${q.question} ${(q.options || []).join(' ')} ${q.explanation || ''}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [evalSummary.items, resultFilter, resultSectionFilter, resultSearch]);

  const todayDateBn = useMemo(() => {
    const d = new Date();
    const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const toBn = (n) => String(n).padStart(2, '0').split('').map((c) => bnDigits[Number(c)] || c).join('');
    return `${toBn(d.getDate())}/${toBn(d.getMonth() + 1)}/${String(d.getFullYear()).split('').map((c) => bnDigits[Number(c)] || c).join('')}`;
  }, []);

  return (
    <div className="space-y-6">
      {/* ১. অধ্যায় ও সেকশন নির্বাচন কার্ড */}
      <div className="bg-white rounded-3xl p-6 md:p-7 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">
              JFT-Basic মকটেস্ট (ইরোদরি ১–১৮ অধ্যায়)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              নাম লিখুন, অধ্যায় ও সেকশন বেছে নিন — প্রশ্নগুলো এলোমেলোভাবে আসবে
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-extrabold border">
            উত্তর: {answeredCount} / {totalCount}
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="ছাত্র/ছাত্রীর নাম লিখুন (সার্টিফিকেটে আসবে)"
            className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={section}
            onChange={(e) => {
              const nextSec = e.target.value;
              setSection(nextSec);
              setQuestions(buildShuffledPool(selectedChapters, nextSec));
              setAnswersMap({});
              setSubmitted(false);
            }}
            className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-sm font-bold"
          >
            {JFT_SECTIONS.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>

        {/* অধ্যায় ১–১৮ গ্রিড + কুইক রেঞ্জ */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-800">
              অধ্যায় সিলেক্ট করুন (অধ্যায় ১ থেকে ১৮):
            </span>
            <div className="flex flex-wrap gap-1.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => { setSelectedChapters([1, 2, 3, 4, 5]); setQuestions(buildShuffledPool([1, 2, 3, 4, 5], section)); setAnswersMap({}); setSubmitted(false); }}
                className="px-3 py-1 rounded-lg bg-[#0b1f3f] text-white cursor-pointer"
              >
                ১–৫ অধ্যায়
              </button>
              <button
                type="button"
                onClick={() => { setSelectedChapters([6, 7, 8, 9, 10]); setQuestions(buildShuffledPool([6, 7, 8, 9, 10], section)); setAnswersMap({}); setSubmitted(false); }}
                className="px-3 py-1 rounded-lg bg-white border text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                ৬–১০ অধ্যায়
              </button>
              <button
                type="button"
                onClick={() => { setSelectedChapters(LESSONS); setQuestions(buildShuffledPool(LESSONS, section)); setAnswersMap({}); setSubmitted(false); }}
                className="px-3 py-1 rounded-lg bg-white border text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                সব অধ্যায়
              </button>
              <button
                type="button"
                onClick={() => { setSelectedChapters([]); setAnswersMap({}); setSubmitted(false); }}
                className="px-3 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 cursor-pointer"
              >
                ক্লিয়ার
              </button>
            </div>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-9 gap-2">
            {LESSONS.map((ch) => {
              const active = selectedChapters.includes(ch);
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    const next = active ? selectedChapters.filter((x) => x !== ch) : [...selectedChapters, ch].sort((a, b) => a - b);
                    setSelectedChapters(next);
                    setQuestions(buildShuffledPool(next, section));
                    setAnswersMap({});
                    setSubmitted(false);
                  }}
                  className={`py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                    active
                      ? 'bg-[#0b1f3f] text-white border-[#0b1f3f]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-blue-50'
                  }`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-bold text-indigo-700">
            নির্বাচিত অধ্যায়: {selectedChapters.length > 0 ? selectedChapters.join(', ') : 'কোনোটি নয়'}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleShuffleExam}
              className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> এলোমেলো করুন
            </button>
            <button
              type="button"
              onClick={handleResetExam}
              className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-extrabold cursor-pointer"
            >
              রিসেট
            </button>
          </div>
        </div>
      </div>

      {/* ২. প্রশ্ন তালিকা (পরীক্ষা চলাকালীন) */}
      {!submitted && (
        <div className="space-y-4">
          {questions.map((q, idx) => {
            const picked = answersMap[q.id];
            const secLabel = JFT_SECTIONS.find((s) => s.id === q.section)?.label || 'JFT';
            return (
              <div key={q.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="px-2.5 py-1 rounded-full bg-[#0b1f3f] text-white">#{idx + 1}</span>
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700">অধ্যায় {q.lesson}</span>
                    <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">{secLabel}</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                    পূর্ণমান: 5.21
                  </span>
                </div>

                {q.listeningText && (
                  <button
                    type="button"
                    onClick={() => playAudio(q.listeningText, '', 0.95)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#0b1f3f] hover:bg-blue-900 text-white text-xs font-extrabold shadow cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" /> লিসেনিং অডিও শুনুন
                  </button>
                )}

                {q.imageUrl && (
                  <div className="rounded-2xl border bg-slate-50 p-3 flex justify-center">
                    <img src={q.imageUrl} alt="JFT Chart" className="max-h-72 object-contain rounded-xl" />
                  </div>
                )}

                <h3 className="text-lg font-extrabold text-slate-900">{q.question}</h3>

                <div className="space-y-2.5">
                  {(q.options || []).map((opt, optIdx) => {
                    const isSelected = picked === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setAnswersMap((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`w-full p-3.5 rounded-2xl border text-left text-sm font-bold flex items-center gap-3 transition cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 border-blue-600 text-blue-950'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      >
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold border ${
                          isSelected ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-300'
                        }`}>
                          {optIdx + 1}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {questions.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSubmitExam}
                className="px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg cursor-pointer"
              >
                পরীক্ষা জমা দিন ও ফলাফল দেখুন
              </button>
            </div>
          )}
        </div>
      )}

      {/* ৩. ফলাফল, আজকের ভুল/দুর্বলতা, সার্টিফিকেট ও ফিল্টারকৃত রিভিউ */}
      {submitted && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200">
              <div className="text-xs font-bold text-slate-500">মোট নম্বর</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">
                {evalSummary.earnedMarks.toFixed(2)} <span className="text-xs text-slate-400">/ {maxMarks.toFixed(2)}</span>
              </div>
            </div>
            <div className="bg-emerald-50/70 rounded-2xl p-5 border border-emerald-200">
              <div className="text-xs font-bold text-emerald-700">সঠিক উত্তর</div>
              <div className="text-3xl font-extrabold text-emerald-700 mt-1">{evalSummary.correctCount}</div>
            </div>
            <div className="bg-rose-50/70 rounded-2xl p-5 border border-rose-200">
              <div className="text-xs font-bold text-rose-700">ভুল উত্তর</div>
              <div className="text-3xl font-extrabold text-rose-700 mt-1">{evalSummary.wrongCount}</div>
            </div>
            <div className="bg-amber-50/70 rounded-2xl p-5 border border-amber-200">
              <div className="text-xs font-bold text-amber-800">উত্তর দেওয়া হয়নি</div>
              <div className="text-3xl font-extrabold text-amber-800 mt-1">{evalSummary.unansweredCount}</div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-blue-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base md:text-lg font-extrabold text-slate-900">
                আজকের ভুল, দুর্বলতা ও চর্চার পরিকল্পনা ({studentName || 'ছাত্র/ছাত্রী'})
              </h3>
              <span className="px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-extrabold">
                আজ কয়টা ভুল হলো: {evalSummary.todayMistakesTotal}টি | আজকের পরীক্ষা: ১টি
              </span>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 space-y-1.5 text-sm">
              <div className="font-extrabold text-rose-800">কোনটি দুর্বল (চর্চার প্রয়োজন):</div>
              {evalSummary.weakLessons.length > 0 && (
                <div className="text-rose-900 font-semibold">
                  • দুর্বল অধ্যায়: <strong>{evalSummary.weakLessons.map((l) => `অধ্যায় ${l.lesson}`).join(', ')}</strong>
                </div>
              )}
              {evalSummary.weakSections.length > 0 && (
                <div className="text-rose-900 font-semibold">
                  • দুর্বল সেকশন: <strong>{evalSummary.weakSections.map((s) => s.label).join(', ')}</strong>
                </div>
              )}
              {evalSummary.weakLessons.length === 0 && evalSummary.weakSections.length === 0 && (
                <div className="text-emerald-700 font-bold">• আজ কোনো দুর্বলতা ধরা পড়েনি!</div>
              )}
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950 font-medium">
              <strong>আজ কী কী পড়তে হবে:</strong>{' '}
              {evalSummary.weakLessons.length > 0 || evalSummary.weakSections.length > 0
                ? `ইরোদরি বইয়ের ${evalSummary.weakLessons.map((l) => `অধ্যায় ${l.lesson}`).join(', ') || 'নির্বাচিত অধ্যায়'} আবার ভালোভাবে পড়ুন এবং ${evalSummary.weakSections.map((s) => s.label).join(', ') || 'সব সেকশন'} মন দিয়ে চর্চা করুন।`
                : 'পরবর্তী ইরোদরি অধ্যায়ের নতুন শব্দভাণ্ডার ও লিসেনিং চর্চা চালিয়ে যান।'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowCertificate((v) => !v)}
              className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm shadow cursor-pointer"
            >
              সার্টিফিকেট দেখুন
            </button>
            <button
              type="button"
              onClick={handleShuffleExam}
              className="px-6 py-3 rounded-2xl bg-[#0b1f3f] hover:bg-slate-900 text-white font-extrabold text-sm shadow cursor-pointer"
            >
              আবার পরীক্ষা দিন
            </button>
          </div>

          {showCertificate && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-lg font-extrabold text-slate-900">সার্টিফিকেট — ビジョイ日本語ラボ</h4>
                  <p className="text-xs text-slate-500">প্রিন্ট করুন বা PDF হিসেবে সংরক্ষণ করুন</p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2.5 rounded-2xl bg-[#0b1f3f] text-white text-xs font-extrabold cursor-pointer"
                >
                  প্রিন্ট / PDF সংরক্ষণ করুন
                </button>
              </div>

              <div className="rounded-3xl bg-[#0b1f3f] p-4 sm:p-6">
                <div className="bg-[#fffdf7] rounded-2xl border-4 border-amber-500 p-6 sm:p-10 text-center space-y-5">
                  <div className="text-xs font-extrabold tracking-widest text-amber-700">
                    修了証 • CERTIFICATE OF COMPLETION
                  </div>
                  <div>
                    <div className="text-3xl sm:text-4xl font-extrabold text-[#0b1f3f]">ビジョイ日本語ラボ</div>
                    <div className="text-xs font-bold text-emerald-700 mt-1">
                      Bijoy Nihongo Lab — JFT-Basic & Irodori Preparation
                    </div>
                  </div>
                  <div className="w-24 h-1 bg-amber-400 mx-auto rounded-full" />
                  <div className="text-sm text-slate-600 font-semibold">এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,</div>
                  <div className="text-3xl font-extrabold text-slate-900 underline decoration-amber-400 underline-offset-8">
                    {studentName?.trim() || 'সম্মানিত শিক্ষার্থী'}
                  </div>
                  <p className="text-sm text-slate-700 max-w-2xl mx-auto leading-relaxed">
                    সফলভাবে <strong>ইরোদরি (Irodori) অধ্যায় {selectedChapters.join(', ') || '১–১৮'}</strong> ভিত্তিক JFT-Basic মকটেস্টে অংশগ্রহণ করেছেন এবং প্রশংসনীয় ফলাফল অর্জন করেছেন।
                  </p>
                  <div className="grid grid-cols-3 gap-3 max-w-xl mx-auto pt-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-3">
                      <div className="text-[11px] font-bold text-slate-500">অর্জিত নম্বর</div>
                      <div className="text-lg font-extrabold text-slate-900">{evalSummary.earnedMarks.toFixed(2)} / {maxMarks.toFixed(2)}</div>
                    </div>
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
                      <div className="text-[11px] font-bold text-emerald-700">সঠিকতার হার</div>
                      <div className="text-lg font-extrabold text-emerald-700">{evalSummary.accuracyPct}%</div>
                    </div>
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3">
                      <div className="text-[11px] font-bold text-amber-800">তারিখ</div>
                      <div className="text-lg font-extrabold text-amber-900">{todayDateBn}</div>
                    </div>
                  </div>
                  <div className="pt-6 border-t border-slate-200 flex items-end justify-between text-left text-xs">
                    <div>
                      <div className="text-slate-500">প্রদানকারী প্রতিষ্ঠান</div>
                      <div className="font-extrabold text-slate-900 text-sm">ビジョイ日本語ラボ</div>
                    </div>
                    <div className="w-16 h-16 rounded-full border-2 border-rose-500 text-rose-600 flex items-center justify-center font-extrabold text-xs text-center leading-tight">
                      ビジョイ印
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-slate-900 text-sm">বিজয় (ビジョイ)</div>
                      <div className="text-slate-500">পরিচালক ও প্রশিক্ষক</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ফিল্টার ও সার্চ বার */}
          <div className="bg-white rounded-3xl p-4 border border-slate-200 flex flex-wrap items-center gap-3">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setResultFilter('all')}
                className={`px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer ${resultFilter === 'all' ? 'bg-[#0b1f3f] text-white' : 'bg-slate-100 text-slate-700'}`}
              >
                সকল ({evalSummary.items.length})
              </button>
              <button
                type="button"
                onClick={() => setResultFilter('correct')}
                className={`px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer ${resultFilter === 'correct' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}
              >
                ✓ সঠিক ({evalSummary.correctCount})
              </button>
              <button
                type="button"
                onClick={() => setResultFilter('wrong')}
                className={`px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer ${resultFilter === 'wrong' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}
              >
                ✕ ভুল ({evalSummary.wrongCount + evalSummary.unansweredCount})
              </button>
            </div>
            <select
              value={resultSectionFilter}
              onChange={(e) => setResultSectionFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border text-xs font-bold bg-slate-50"
            >
              {JFT_SECTIONS.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
            <input
              type="text"
              value={resultSearch}
              onChange={(e) => setResultSearch(e.target.value)}
              placeholder="প্রশ্ন, অপশন বা ব্যাখ্যা খুঁজুন..."
              className="flex-1 min-w-[180px] px-4 py-2 rounded-xl border text-xs font-semibold bg-slate-50"
            />
          </div>

          {/* উত্তরপত্র ও শুধু "ব্যাখ্যা" */}
          <div className="space-y-4">
            {filteredResultItems.map(({ q, idx, picked, isAnswered, isCorrect }) => {
              const secLabel = JFT_SECTIONS.find((s) => s.id === q.section)?.label || 'JFT';
              return (
                <div
                  key={q.id}
                  className={`bg-white rounded-3xl p-6 border-2 space-y-3 ${
                    isCorrect ? 'border-emerald-300' : 'border-rose-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="px-2.5 py-1 rounded-full bg-[#0b1f3f] text-white">#{idx + 1}</span>
                      <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700">অধ্যায় {q.lesson}</span>
                      <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">{secLabel}</span>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                      isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {isCorrect ? 'সঠিক (5.21 নম্বর)' : isAnswered ? 'ভুল (0 নম্বর)' : 'উত্তর দেওয়া হয়নি (0 নম্বর)'}
                    </span>
                  </div>

                  <h4 className="text-lg font-extrabold text-slate-900">{q.question}</h4>

                  <div className="space-y-2">
                    {(q.options || []).map((opt, optIdx) => {
                      const isRightOpt = optIdx === q.correctIndex;
                      const isPickedOpt = picked === optIdx;
                      let cls = 'bg-slate-50 border-slate-200 text-slate-700';
                      if (isRightOpt) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                      else if (isPickedOpt) cls = 'bg-rose-50 border-rose-500 text-rose-900';
                      return (
                        <div key={optIdx} className={`p-3 rounded-2xl border text-sm font-bold flex items-center justify-between ${cls}`}>
                          <span><strong className="mr-2">{optIdx + 1}</strong>{opt}</span>
                          {isRightOpt && <span className="text-xs font-extrabold text-emerald-700">সঠিক উত্তর</span>}
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800">
                    <strong>ব্যাখ্যা</strong> {q.explanation || 'ব্যাখ্যা সংযুক্ত নেই।'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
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
  const activeSentence = sentenceBank[sentenceIdx % sentenceBank.length] || sentenceBank[0];

  const handleAddSentence = () => {
    const lines = sentenceInput
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      notify('জাপানি বাক্য ও বাংলা অর্থ লিখুন', 'error');
      return;
    }
    const parsed = lines
      .map((line) => {
        const parts = line.includes('|')
          ? line.split('|')
          : line.includes('\t')
            ? line.split('\t')
            : line.split(',');
        const jp = (parts[0] || '').trim();
        const bn = (parts[1] || '').trim();
        const note = (parts[2] || 'বাল্ক যুক্ত বাক্য').trim();
        return jp && bn ? { jp, bn, note } : null;
      })
      .filter(Boolean);

    if (parsed.length === 0) {
      notify('ফরম্যাট: জাপানি বাক্য, বাংলা অর্থ', 'error');
      return;
    }

    setSentenceBank((prev) => [...parsed, ...prev]);
    setSentenceIdx(0);
    setSentenceInput('');
    setSentenceScore(null);
    notify(`${parsed.length} টি বাক্য যুক্ত হয়েছে!`);
  };

  const handleSpeakSentenceWithMeaning = (item) => {
    if (!item) return;
    playAudio(item.jp, '', 0.95);
    if ('speechSynthesis' in window) {
      const bnUtter = new SpeechSynthesisUtterance(item.bn);
      bnUtter.lang = 'bn-BD';
      bnUtter.rate = 1.0;
      setTimeout(() => {
        try {
          window.speechSynthesis.speak(bnUtter);
        } catch (e) {
          console.error('BN TTS error:', e);
        }
      }, 1400);
    }
  };

  const handleSentenceVoiceCheck = async () => {
    if (!activeSentence) return;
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
    setSentenceScore(null);

    rec.onresult = async (event) => {
      const spoken = event.results[0][0].transcript;
      const mark = calculateSimilarity(activeSentence.jp, spoken);
      const grade =
        mark >= 90 ? 'A+ (চমৎকার)' : mark >= 75 ? 'A (খুব ভালো)' : mark >= 50 ? 'B (আরেকটু চর্চা)' : 'C (আবার চেষ্টা করুন)';
      setSentenceScore({ spoken, mark, grade });
      await updateUserDoc({
        totalAttempts: (user?.totalAttempts || 0) + 1,
        todayPractice: (user?.todayPractice || 0) + 1,
        recentPractice: [
          ...(Array.isArray(user?.recentPractice) ? user.recentPractice : []),
          { title: `বাক্য: ${activeSentence.jp}`, score: `${mark}%`, date: new Date().toLocaleTimeString('bn-BD') }
        ]
      });
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    rec.start();
  };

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
      {/* বাক্য ও বাংলা অর্থ ভয়েস প্র্যাকটিস + মার্ক (৪ বইয়ের ৪ অংশ ও লেসন ভিত্তিক) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
              বাক্য ভয়েস ল্যাব • ৪ বই ও লেসন ভিত্তিক
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">
              বাক্য ও বাংলা অর্থ — শুনুন, বলুন এবং মার্ক নিন
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={BOOK_PARTS.some((b) => b.id === level) ? level : 'starter'}
              onChange={(e) => setLevel(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              {BOOK_PARTS.map((b) => (
                <option key={b.id} value={b.id}>{b.bn}</option>
              ))}
            </select>
            <select
              value={lesson}
              onChange={(e) => setLesson(Number(e.target.value))}
              className="px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold"
            >
              {LESSONS.map((n) => (
                <option key={n} value={n}>লেসন {n}</option>
              ))}
            </select>
            <span className="text-xs font-bold text-slate-500">
              বাক্য {(sentenceIdx % sentenceBank.length) + 1} / {sentenceBank.length}
            </span>
          </div>
        </div>

        {/* ৪ বইয়ের ৪টি আলাদা অংশ (এক ক্লিকে বই ও লেসন সিলেক্ট) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {BOOK_PARTS.map((book, idx) => {
            const isSelectedBook = level === book.id;
            const bookCount = (conversations || []).filter(
              (c) => (c.level || 'starter') === book.id && Number(c.lesson || 1) === Number(lesson)
            ).length;
            return (
              <button
                key={book.id}
                onClick={() => { setLevel(book.id); setSentenceIdx(0); setSentenceScore(null); }}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                  isSelectedBook
                    ? 'bg-[#0b1f3f] text-white border-[#0b1f3f] shadow-sm'
                    : 'bg-slate-50 hover:bg-blue-50 border-slate-200 text-slate-800'
                }`}
              >
                <div className="text-[10px] font-bold opacity-80">অংশ {idx + 1} • লেসন {lesson}</div>
                <div className="text-xs font-extrabold truncate mt-0.5">{book.name}</div>
                <div className={`text-[11px] font-bold mt-1 ${isSelectedBook ? 'text-amber-300' : 'text-blue-700'}`}>
                  {bookCount} টি বাক্য
                </div>
              </button>
            );
          })}
        </div>
      {/* স্ক্রিপ্ট চর্চা সেকশন সরিয়ে শুধু হিরাগানা-কাতাকানা পরীক্ষা রাখা হয়েছে */}
    </div>
  );
}

// ==========================================
// 5. ADMIN PANEL
// ==========================================
function AdminPanel({ usersList = [], cards = [], conversations = [], scriptItems = [], jftQuestions = [], notify, onSeed }) {
  const [subTab, setSubTab] = useState('manage');
  const [bulkLevel, setBulkLevel] = useState('starter');
  const [bulkLesson, setBulkLesson] = useState(1);
  const [bulkType, setBulkType] = useState('vocab');
  const [bulkText, setBulkText] = useState('');
  const [convBulkText, setConvBulkText] = useState('');
  const [revisionLesson, setRevisionLesson] = useState(1);
  const [revisionBulkText, setRevisionBulkText] = useState('');
  const [scriptType, setScriptType] = useState('hiragana');
  const [scriptBulkText, setScriptBulkText] = useState('');

  // JFT-Basic Mock Test Admin States
  const [jftAdminMode, setJftAdminMode] = useState('bulk');
  const [jftLesson, setJftLesson] = useState(1);
  const [jftSection, setJftSection] = useState('reading');
  const [jftBulkText, setJftBulkText] = useState('');
  const [jftListeningLine, setJftListeningLine] = useState('');
  const [jftImageItems, setJftImageItems] = useState([]);
  const [jftChartImage, setJftChartImage] = useState('');
  const [jftChartBulkText, setJftChartBulkText] = useState('');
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

  const handleRevisionBulkImport = async () => {
    const lines = revisionBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return notify('রিভিশন বাল্ক টেক্সট দিন', 'error');
    let count = 0;
    for (const line of lines) {
      const parts = line.includes('\t')
        ? line.split('\t')
        : line.includes('|')
          ? line.split('|')
          : line.split(',');
      const japanese = (parts[0] || '').trim();
      const bengali = (parts[1] || '').trim();
      if (!japanese || !bengali) continue;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_cards'), {
        level: 'revision',
        lesson: Number(revisionLesson),
        type: 'vocab',
        japanese,
        reading: japanese,
        kanji: '',
        bengali,
        exampleSentence: '',
        audioUrl: '',
        createdAt: new Date().toISOString()
      });
      count++;
    }
    setRevisionBulkText('');
    notify(`${count} টি রিভিশন কার্ড আপলোড হয়েছে!`);
  };

  const handleScriptBulkImport = async () => {
    const lines = scriptBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return notify('হিরাগানা বা কাতাকানা বর্ণ লিখুন', 'error');
    let count = 0;
    for (const line of lines) {
      const parts = line.includes('\t')
        ? line.split('\t')
        : line.includes('|')
          ? line.split('|')
          : line.split(',');
      const ch = (parts[0] || '').trim();
      const rm = (parts[1] || '').trim();
      const bn = (parts[2] || '').trim();
      if (!ch || !rm) continue;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_scripts'), {
        scriptType,
        ch,
        rm,
        bn,
        createdAt: new Date().toISOString()
      });
      count++;
    }
    setScriptBulkText('');
    notify(`${count} টি ${scriptType === 'hiragana' ? 'হিরাগানা' : 'কাতাকানা'} বর্ণ আপলোড হয়েছে!`);
  };

  const parseJftLine = (line) => {
    const parts = line.split('|').map((p) => p.trim());
    if (parts.length < 3) return null;
    const question = parts[0];
    const options = parts[1]
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean)
      .slice(0, 3);
    if (options.length < 2) return null;
    const correctNum = Number(parts[2]);
    const correctIndex = Number.isFinite(correctNum) && correctNum >= 1 && correctNum <= options.length ? correctNum - 1 : 0;
    const explanation = parts.slice(3).join(' | ').trim();
    return { question, options, correctIndex, explanation };
  };

  const handleJftBulkSubmit = async () => {
    const lines = jftBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return notify('বাল্ক প্রশ্ন পেস্ট করুন', 'error');
    let count = 0;
    for (const line of lines) {
      const parsed = parseJftLine(line);
      if (!parsed) continue;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
        lesson: Number(jftLesson),
        section: jftSection,
        question: parsed.question,
        listeningText: jftSection === 'listening' ? jftListeningLine.trim() : '',
        imageUrl: '',
        options: parsed.options,
        correctIndex: parsed.correctIndex,
        explanation: parsed.explanation,
        createdAt: new Date().toISOString()
      });
      count++;
    }
    setJftBulkText('');
    setJftListeningLine('');
    notify(`${count} টি JFT-Basic প্রশ্ন আপলোড হয়েছে!`);
  };

  const handleMultiImageSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setJftImageItems((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            dataUrl: String(reader.result || ''),
            ruleLine: ''
          }
        ]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleSaveMultiImageQuestions = async () => {
    if (jftImageItems.length === 0) return notify('অন্তত ১টি ছবি নির্বাচন করুন', 'error');
    let count = 0;
    for (const item of jftImageItems) {
      const parsed = parseJftLine(item.ruleLine || '');
      if (!parsed) continue;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
        lesson: Number(jftLesson),
        section: 'reading',
        question: parsed.question,
        listeningText: '',
        imageUrl: item.dataUrl,
        options: parsed.options,
        correctIndex: parsed.correctIndex,
        explanation: parsed.explanation,
        createdAt: new Date().toISOString()
      });
      count++;
    }
    if (count === 0) {
      return notify('প্রতিটি ছবির নিচে নিয়ম অনুযায়ী প্রশ্ন | অপশন১, অপশন২, অপশন৩ | সঠিক নম্বর (1-3) | ব্যাখ্যা লিখুন', 'error');
    }
    setJftImageItems([]);
    notify(`${count} টি ছবির/চার্টের প্রশ্ন আপলোড হয়েছে!`);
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
        <button onClick={() => setSubTab('revisionBulk')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'revisionBulk' ? 'bg-rose-600 text-white' : 'bg-white border text-slate-700'}`}>
          রিভিশন বাল্ক ইমপোর্ট
        </button>
        <button onClick={() => setSubTab('scriptBulk')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'scriptBulk' ? 'bg-amber-600 text-white' : 'bg-white border text-slate-700'}`}>
          হিরাগানা/কাতাকানা বাল্ক ({scriptItems.length})
        </button>
        <button onClick={() => setSubTab('jftBulk')} className={`px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${subTab === 'jftBulk' ? 'bg-emerald-700 text-white' : 'bg-white border text-slate-700'}`}>
          JFT-Basic বাল্ক ও ছবি ({jftQuestions.length})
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
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {BOOK_PARTS.map((book, idx) => (
              <button
                key={book.id}
                type="button"
                onClick={() => setCLevel(book.id)}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                  cLevel === book.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 hover:bg-indigo-50 border-slate-200 text-slate-800'
                }`}
              >
                <div className="text-[10px] font-bold opacity-80">বই/অংশ {idx + 1}</div>
                <div className="text-xs font-extrabold truncate">{book.name}</div>
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select value={cLevel} onChange={(e) => setCLevel(e.target.value)} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
              {BOOK_PARTS.map((b) => <option key={b.id} value={b.id}>{b.bn}</option>)}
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
            <Upload className="w-4 h-4" /> এক ক্লিকে {BOOK_PARTS.find((b) => b.id === cLevel)?.name} • লেসন {cLesson}-এ আপলোড করুন
          </button>
        </div>
      )}

      {subTab === 'revisionBulk' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="px-3.5 py-2.5 rounded-xl border bg-rose-50 text-rose-800 text-sm font-bold">
              লেভেল: রিভিশন দেওয়া
            </div>
            <select value={revisionLesson} onChange={(e) => setRevisionLesson(Number(e.target.value))} className="px-3.5 py-2.5 rounded-xl border text-sm font-bold">
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
          </div>
          <p className="text-xs text-slate-500">
            ফরম্যাট: <span className="font-mono text-rose-700">জাপানি, বাংলা অর্থ</span> (এটি সরাসরি <strong>রিভিশন দেওয়া</strong> ড্রপডাউনে যুক্ত হবে)
          </p>
          <textarea
            rows={7}
            value={revisionBulkText}
            onChange={(e) => setRevisionBulkText(e.target.value)}
            className="w-full p-4 rounded-2xl border border-rose-200 text-sm font-mono bg-rose-50/40"
            placeholder={'こんにちは, নমস্কার / হ্যালো\nありがとう, ধন্যবাদ'}
          />
          <button onClick={handleRevisionBulkImport} className="px-6 py-3 rounded-2xl bg-rose-600 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /> এক ক্লিকে রিভিশন কার্ড যোগ করুন
          </button>
        </div>
      )}

      {subTab === 'scriptBulk' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={scriptType}
              onChange={(e) => setScriptType(e.target.value)}
              className="px-4 py-2.5 rounded-xl border text-sm font-bold bg-amber-50 text-amber-900"
            >
              <option value="hiragana">হিরাগানা (あ)</option>
              <option value="katakana">কাতাকানা (ア)</option>
            </select>
            <span className="text-xs font-bold text-slate-500">
              ফরম্যাট: <span className="font-mono text-amber-700">বর্ণ, রোমাজি, বাংলা অর্থ (ঐচ্ছিক)</span>
            </span>
          </div>
          <textarea
            rows={7}
            value={scriptBulkText}
            onChange={(e) => setScriptBulkText(e.target.value)}
            className="w-full p-4 rounded-2xl border border-amber-200 text-sm font-mono bg-amber-50/40"
            placeholder={'あ, a, আ\nい, i, ই\nう, u, উ'}
          />
          <button onClick={handleScriptBulkImport} className="px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /> এক ক্লিকে সব স্ক্রিপ্ট ইমপোর্ট করুন
          </button>
          <div className="space-y-2 pt-2">
            {scriptItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border text-sm">
                <div>
                  <span className="text-xs font-bold text-amber-700 mr-2">[{item.scriptType === 'katakana' ? 'কাতাকানা' : 'হিরাগানা'}]</span>
                  <strong className="text-lg">{item.ch}</strong> — <span>{item.rm}</span> {item.bn ? `(${item.bn})` : ''}
                </div>
                <button onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_scripts', item.id))} className="text-red-600 p-1.5 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'jftBulk' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setJftAdminMode('bulk')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold cursor-pointer ${
                jftAdminMode === 'bulk' ? 'bg-[#0b1f3f] text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              বাল্ক টেক্সট আপলোড
            </button>
            <button
              type="button"
              onClick={() => setJftAdminMode('multiImage')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold cursor-pointer ${
                jftAdminMode === 'multiImage' ? 'bg-[#0b1f3f] text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              একাধিক ছবি আপলোড
            </button>
            <button
              type="button"
              onClick={() => setJftAdminMode('chartMulti')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold cursor-pointer ${
                jftAdminMode === 'chartMulti' ? 'bg-[#0b1f3f] text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              চার্ট ও একাধিক প্রশ্ন
            </button>
          </div>

          {jftAdminMode === 'bulk' && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">ইউনিফায়েড বাল্ক প্রশ্ন আপলোড</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  প্রতিটি লাইনে লিখুন: <span className="font-mono font-bold text-slate-800 bg-slate-200/70 px-1.5 py-0.5 rounded">প্রশ্ন | অপশন১, অপশন২, অপশন৩ | সঠিক নম্বর (1-3) | ব্যাখ্যা</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={jftLesson}
                  onChange={(e) => setJftLesson(Number(e.target.value))}
                  className="px-4 py-2.5 rounded-xl border text-sm font-bold bg-white"
                >
                  {LESSONS.map((n) => (
                    <option key={n} value={n}>অধ্যায় {n}</option>
                  ))}
                </select>
                <select
                  value={jftSection}
                  onChange={(e) => setJftSection(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border text-sm font-bold bg-white"
                >
                  {JFT_SECTIONS.filter((s) => s.id !== 'all').map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setJftBulkText(
                      'スーパーセール: りんご 100円、パン 150円。アップルの値段は？ | 100円, 150円, 200円 | 1 | りんごは100円です。'
                    )
                  }
                  className="px-4 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-extrabold cursor-pointer"
                >
                  ✦ উদাহরণ বসান
                </button>
              </div>

              {jftSection === 'listening' && (
                <input
                  type="text"
                  value={jftListeningLine}
                  onChange={(e) => setJftListeningLine(e.target.value)}
                  placeholder="লিসেনিং-এর জাপানিজ লাইন লিখুন (ব্রাউজার ja-JP উচ্চারণে পড়ে শোনাবে)"
                  className="w-full px-4 py-2.5 rounded-xl border border-emerald-300 bg-white text-sm font-semibold"
                />
              )}

              <textarea
                rows={6}
                value={jftBulkText}
                onChange={(e) => setJftBulkText(e.target.value)}
                placeholder={'スーパーセール: りんご 100円、パン 150円。 আপেলের দাম কত? | 100円, 150円, 200円 | 1 | অনুচ্ছেদে りんご 100円 দেওয়া আছে।'}
                className="w-full p-4 rounded-2xl border border-slate-300 bg-white text-sm font-mono"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
                  ✓ শনাক্তকৃত সঠিক লাইন: {jftBulkText.split('\n').map((l) => l.trim()).filter((l) => parseJftLine(l)).length} টি
                </span>
                <button
                  type="button"
                  onClick={handleJftBulkSubmit}
                  className="px-6 py-3 rounded-2xl bg-[#0b1f3f] hover:bg-slate-900 text-white font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" /> সব প্রশ্ন সেভ করুন
                </button>
              </div>
            </div>
          )}

          {jftAdminMode === 'multiImage' && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-extrabold text-indigo-950">
                  একাধিক ছবি আপলোড করে নিচে প্রশ্ন, ৩টি অপশন ও ব্যাখ্যা বসান
                </div>
                <label className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-4 h-4" /> ছবি নির্বাচন করুন
                  <input type="file" accept="image/*" multiple onChange={handleMultiImageSelect} className="hidden" />
                </label>
              </div>

              {jftImageItems.length > 0 && (
                <div className="space-y-3">
                  {jftImageItems.map((imgItem) => (
                    <div key={imgItem.id} className="p-3 rounded-2xl bg-white border border-indigo-100 flex flex-col sm:flex-row gap-3 items-start">
                      <img src={imgItem.dataUrl} alt={imgItem.name} className="w-24 h-20 object-cover rounded-xl border shrink-0" />
                      <div className="flex-1 w-full space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                          <span className="truncate">{imgItem.name}</span>
                          <button
                            type="button"
                            onClick={() => setJftImageItems((prev) => prev.filter((x) => x.id !== imgItem.id))}
                            className="text-rose-600 cursor-pointer"
                          >
                            সরান
                          </button>
                        </div>
                        <input
                          type="text"
                          value={imgItem.ruleLine}
                          onChange={(e) =>
                            setJftImageItems((prev) =>
                              prev.map((x) => (x.id === imgItem.id ? { ...x, ruleLine: e.target.value } : x))
                            )
                          }
                          placeholder="প্রশ্ন | অপশন১, অপশন২, অপশন৩ | সঠিক নম্বর (1-3) | ব্যাখ্যা"
                          className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleSaveMultiImageQuestions}
                    className="px-6 py-2.5 rounded-2xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs cursor-pointer"
                  >
                    সব ছবির প্রশ্ন সেভ করুন ({jftImageItems.length})
                  </button>
                </div>
              )}
            </div>
          )}

          {jftAdminMode === 'chartMulti' && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-extrabold text-slate-900">চার্ট ও একাধিক প্রশ্ন</div>
                  <div className="text-xs text-slate-500">একটি চার্ট আপলোড করে নিচে একাধিক লাইনে প্রশ্ন লিখুন</div>
                </div>
                <label className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-4 h-4" /> চার্ট আপলোড করুন
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = () => setJftChartImage(String(reader.result || ''));
                      reader.readAsDataURL(f);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              {jftChartImage && (
                <div className="p-3 rounded-2xl bg-white border flex items-center gap-4">
                  <img src={jftChartImage} alt="Chart" className="h-24 object-contain rounded-xl border" />
                  <button type="button" onClick={() => setJftChartImage('')} className="text-xs font-bold text-rose-600 cursor-pointer">
                    চার্ট সরান
                  </button>
                </div>
              )}
              <textarea
                rows={5}
                value={jftChartBulkText}
                onChange={(e) => setJftChartBulkText(e.target.value)}
                placeholder={'প্রশ্ন ১ | অপশন১, অপশন২, অপশন৩ | 1 | ব্যাখ্যা ১\nপ্রশ্ন ২ | অপশন১, অপশন২, অপশন৩ | 2 | ব্যাখ্যা ২'}
                className="w-full p-4 rounded-2xl border bg-white text-sm font-mono"
              />
              <button
                type="button"
                onClick={async () => {
                  const lines = jftChartBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
                  let count = 0;
                  for (const line of lines) {
                    const parsed = parseJftLine(line);
                    if (!parsed) continue;
                    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions'), {
                      lesson: Number(jftLesson),
                      section: 'reading',
                      question: parsed.question,
                      listeningText: '',
                      imageUrl: jftChartImage,
                      options: parsed.options,
                      correctIndex: parsed.correctIndex,
                      explanation: parsed.explanation,
                      createdAt: new Date().toISOString()
                    });
                    count++;
                  }
                  if (count === 0) return notify('সঠিক নিয়মে প্রশ্ন লিখুন', 'error');
                  setJftChartBulkText('');
                  notify(`${count} টি চার্টের প্রশ্ন সেভ হয়েছে!`);
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
              >
                চার্টসহ সব প্রশ্ন সেভ করুন
              </button>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-sm font-extrabold text-slate-800">প্রশ্ন ভাণ্ডার ({jftQuestions.length} টি)</div>
              {jftQuestions.length === 0 && (
                <span className="text-xs font-bold text-slate-500">ডিফল্ট প্রশ্ন সক্রিয় আছে</span>
              )}
            </div>
            {jftQuestions.map((q, idx) => (
              <div key={q.id} className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border text-xs">
                <div className="space-y-0.5">
                  <div className="font-extrabold text-slate-900">
                    #{idx + 1} [অধ্যায় {q.lesson}] {q.question}
                  </div>
                  <div className="text-slate-500">
                    {JFT_SECTIONS.find((s) => s.id === q.section)?.label || q.section} • সঠিক: {(q.options || [])[Number(q.correctIndex) || 0] || ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_jft_questions', q.id))}
                  className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="text-xs font-bold text-slate-700">
            নিজের বাক্য ও বাংলা অর্থ যোগ করুন (ফরম্যাট: <span className="font-mono text-blue-700">জাপানি বাক্য, বাংলা অর্থ</span>)
          </div>
          <textarea
            rows={2}
            value={sentenceInput}
            onChange={(e) => setSentenceInput(e.target.value)}
            placeholder={'にほんごをべんきょうしています。, আমি জাপানি ভাষা শিখছি।'}
            className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm font-mono"
          />
          <button
            onClick={handleAddSentence}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-4 h-4" /> বাক্য তালিকায় যোগ করুন
          </button>
        </div>
      </div>
    </div>
  );
}

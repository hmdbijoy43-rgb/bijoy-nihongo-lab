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
  GraduationCap,
  PenTool,
  MessageSquare,
  Layers,
  Check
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
  { id: 'starter', name: 'Starter (A1)', bn: 'স্টার্টার (A1)' },
  { id: 'elem1', name: 'Elementary 1 (A2 পার্ট ১)', bn: 'এলিমেন্টারি ১ (A2)' },
  { id: 'elem2', name: 'Elementary 2 (A2)', bn: 'এলিমেন্টারি ২ (A2)' },
  { id: 'preint', name: 'Pre-Intermediate (A2/B1)', bn: 'প্রি-ইন্টারমিডিয়েট (A2/B1)' },
  { id: 'irodori_kanji', name: 'ইরোদরি সকল কাঞ্জি', bn: 'ইরোদরি সকল কাঞ্জি' },
  { id: 'hiragana_katakana', name: 'হিরাগানা ও কাতাকানা', bn: 'হিরাগানা ও কাতাকানা' }
];

const GRAMMAR_LESSONS_DATA = [
  {
    id: 'g_wa_desu',
    level: 'starter',
    lesson: 1,
    badge: 'লেভেল: N5 / Irodori A1',
    title: 'বাক্য গঠন: [Noun] は [Noun] です (~ হয়)',
    formula: [
      { label: '[Noun]', color: 'bg-blue-50 text-blue-700 border-blue-200' },
      { label: 'は (wa)', color: 'bg-rose-50 text-rose-700 border-rose-200' },
      { label: '[Noun]', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      { label: 'です (desu)', color: 'bg-purple-50 text-purple-700 border-purple-200' }
    ],
    summary: '"আমি/এটি [Noun] হই/হয়" (নিজের বা কোনো বস্তুর পরিচয় দিতে ব্যবহার হয়)',
    detailCoded: [
      { token: 'わたし (আমি)', role: '[নীল]', color: 'bg-blue-50 border-blue-200 text-blue-900' },
      { token: 'は (wa)', role: '[লাল / পার্টিকেল]', color: 'bg-rose-50 border-rose-200 text-rose-900' },
      { token: 'がくせい (ছাত্র)', role: '[সবুজ]', color: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
      { token: 'です (desu)', role: '[বেগুনি / সমাপ্তি]', color: 'bg-purple-50 border-purple-200 text-purple-900' }
    ],
    examples: [
      { jp: 'わたしは学生です', furigana: 'わたしはがくせいです', romaji: 'Watashi wa gakusei desu', bn: 'আমি একজন ছাত্র।' },
      { jp: 'これは日本語の本です', furigana: 'これはにほんごのほんです', romaji: 'Kore wa nihongo no hon desu', bn: 'এটি জাপানি ভাষার বই।' },
      { jp: '田中さんは先生です', furigana: 'たなかさんはせんせいです', romaji: 'Tanaka-san wa sensei desu', bn: 'তানাকা সাহেব একজন শিক্ষক।' }
    ],
    note: "'は' যখন পার্টিকেল হিসেবে বসে, তখন এর উচ্চারণ 'হা' না হয়ে 'ওয়া' (wa) হয়। বাক্য শেষ করতে 'です' (desu) বসে।",
    quiz: {
      question: '“আমি একজন ছাত্র” — わたし ( ___ ) 学生です। শূন্যস্থানে কোন পার্টিকেল বসবে?',
      options: ['A) は (wa)', 'B) を (o)', 'C) に (ni)'],
      answerIndex: 0,
      explanation: "সঠিক উত্তর: A) は (wa)। এখানে 'わたし' বাক্যের মূল টপিক, তাই এর পরে 'は' বসে।"
    }
  },
  {
    id: 'g_o_tabemasu',
    level: 'starter',
    lesson: 2,
    badge: 'লেভেল: N5 / Irodori A1',
    title: 'বাক্য গঠন: [Object] を [Verb] (~ খাই/করি)',
    formula: [
      { label: '[Object]', color: 'bg-blue-50 text-blue-700 border-blue-200' },
      { label: 'を (o)', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      { label: '食べます', color: 'bg-amber-50 text-amber-700 border-amber-200' }
    ],
    summary: 'ক্রিয়ার সরাসরি কর্ম (Object) বোঝাতে を (o) পার্টিকেল বসে।',
    detailCoded: [
      { token: 'パン (রুটি)', role: '[নীল / কর্ম]', color: 'bg-blue-50 border-blue-200 text-blue-900' },
      { token: 'を (o)', role: '[সবুজ / পার্টিকেল]', color: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
      { token: '食べます (খাই)', role: '[অ্যাম্বার / ক্রিয়া]', color: 'bg-amber-50 border-amber-200 text-amber-900' }
    ],
    examples: [
      { jp: '毎日パンを食べます', furigana: 'まいにちパンをたべます', romaji: 'Mainichi pan o tabemasu', bn: 'আমি প্রতিদিন রুটি খাই।' },
      { jp: '水を飲みます', furigana: 'みずをのみます', romaji: 'Mizu o nomimasu', bn: 'পানি পান করি।' }
    ],
    note: "খাওয়া (食べます) কাজের সরাসরি কর্ম হলো 'রুটি' (パン), তাই এর পরে 'を' বসে।",
    quiz: {
      question: '“আমি প্রতিদিন রুটি খাই” — 毎日パン ( ___ ) 食べます。 শূন্যস্থানে কোন পার্টিকেল বসবে?',
      options: ['A) は (wa)', 'B) を (o)', 'C) に (ni)'],
      answerIndex: 1,
      explanation: "সঠিক উত্তর: B) を (o)। এখানে খাওয়া (食べます) কাজের সরাসরি কর্ম বা অবজেক্ট হলো 'রুটি' (パン), তাই এর পরে 'を' বসে। 'は' বাক্যের টপিক বোঝায় এবং 'に' সময় বা গন্তব্য বোঝায়।"
    }
  }
];

const LESSONS = Array.from({ length: 18 }, (_, i) => i + 1);

const GRAMMAR_PATTERNS = [
  {
    id: 'wa_desu',
    badge: 'লেভেল: N5 / Irodori A1',
    title: 'বাক্য গঠন: [Noun] は [Noun] です (~ হয়)',
    formula: [
      { label: '[Noun]', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
      { label: 'は (wa)', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
      { label: '[Noun]', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      { label: 'です (desu)', cls: 'bg-purple-50 text-purple-700 border-purple-200' }
    ],
    summary: '"আমি/এটি [Noun] হই/হয়" (নিজের বা কোনো বস্তুর পরিচয় দিতে ব্যবহার হয়)',
    detailCoded: [
      { token: 'わたし (আমি)', role: '[নীল]', cls: 'bg-blue-50 border-blue-200 text-blue-900' },
      { token: 'は (wa)', role: '[লাল / পার্টিকেল]', cls: 'bg-rose-50 border-rose-200 text-rose-900' },
      { token: 'がくせい (ছাত্র)', role: '[সবুজ]', cls: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
      { token: 'です (desu)', role: '[বেগুনি / সমাপ্তি]', cls: 'bg-purple-50 border-purple-200 text-purple-900' }
    ],
    examples: [
      { jp: 'わたしは学生です', furigana: 'わたしはがくせいです', romaji: 'Watashi wa gakusei desu', bn: 'আমি একজন ছাত্র।' },
      { jp: 'これは日本語の本です', furigana: 'これはにほんごのほんです', romaji: 'Kore wa nihongo no hon desu', bn: 'এটি জাপানি ভাষার বই।' },
      { jp: '田中さんは先生です', furigana: 'たなかさんはせんせいです', romaji: 'Tanaka-san wa sensei desu', bn: 'তানাকা সাহেব একজন শিক্ষক।' }
    ],
    note: "'は' যখন পার্টিকেল হিসেবে বসে, তখন এর উচ্চারণ 'হা' না হয়ে 'ওয়া' (wa) হয়। বাক্য শেষ করতে 'です' (desu) বসে।",
    quiz: {
      question: '“আমি একজন ছাত্র” — わたし ( ___ ) 学生です。 শূন্যস্থানে কোন পার্টিকেল বসবে?',
      options: ['A) は (wa)', 'B) を (o)', 'C) に (ni)'],
      answerIndex: 0,
      explanation: "সঠিক উত্তর: A) は (wa)। এখানে 'わたし' বাক্যের মূল টপিক, তাই এর পরে 'は' বসে।"
    }
  },
  {
    id: 'o_tabemasu',
    badge: 'লেভেল: N5 / Irodori A1',
    title: 'বাক্য গঠন: [Object] を [Verb] (~ খাই/করি)',
    formula: [
      { label: '[Object]', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
      { label: 'を (o)', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      { label: '食べます', cls: 'bg-amber-50 text-amber-700 border-amber-200' }
    ],
    summary: 'ক্রিয়ার সরাসরি কর্ম (Object) বোঝাতে を (o) পার্টিকেল বসে।',
    detailCoded: [
      { token: 'パン (রুটি)', role: '[নীল / কর্ম]', cls: 'bg-blue-50 border-blue-200 text-blue-900' },
      { token: 'を (o)', role: '[সবুজ / পার্টিকেল]', cls: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
      { token: '食べます (খাই)', role: '[অ্যাম্বার / ক্রিয়া]', cls: 'bg-amber-50 border-amber-200 text-amber-900' }
    ],
    examples: [
      { jp: '毎日パンを食べます', furigana: 'まいにちパンをたべます', romaji: 'Mainichi pan o tabemasu', bn: 'আমি প্রতিদিন রুটি খাই।' },
      { jp: '水を飲みます', furigana: 'みずをのみます', romaji: 'Mizu o nomimasu', bn: 'পানি পান করি।' }
    ],
    note: "খাওয়া (食べます) কাজের সরাসরি কর্ম হলো 'রুটি' (パン), তাই এর পরে 'を' বসে।",
    quiz: {
      question: '“আমি প্রতিদিন রুটি খাই” — 毎日パン ( ___ ) 食べます。 শূন্যস্থানে কোন পার্টিকেল বসবে?',
      options: ['A) は (wa)', 'B) を (o)', 'C) に (ni)'],
      answerIndex: 1,
      explanation: "সঠিক উত্তর: B) を (o)। এখানে খাওয়া (食べます) কাজের সরাসরি কর্ম বা অবজেক্ট হলো 'রুটি' (パン), তাই এর পরে 'を' বসে। 'は' বাক্যের টপিক বোঝায় এবং 'に' সময় বা গন্তব্য বোঝায়।"
    }
  }
];

const FALLBACK_QUIZ_QUESTIONS = [
  { id: 'fq1', level: 'starter', lesson: 1, type: 'vocab', japanese: 'こんにちは', reading: 'こんにちは', kanji: '今日は', bengali: 'নমস্কার / হ্যালো', exampleSentence: 'こんにちは、おげんきですか。' },
  { id: 'fq2', level: 'starter', lesson: 1, type: 'vocab', japanese: 'ありがとう', reading: 'ありがとう', kanji: '有難う', bengali: 'ধন্যবাদ', exampleSentence: 'てつだってくれてありがとう。' },
  { id: 'fq3', level: 'starter', lesson: 1, type: 'kanji', japanese: 'わたし', reading: 'わたし', kanji: '私', bengali: 'আমি', exampleSentence: 'わたしはがくせいです。' },
  { id: 'fq4', level: 'starter', lesson: 1, type: 'vocab', japanese: 'すみません', reading: 'すみません', kanji: '', bengali: 'দুঃখিত / ক্ষমা করবেন', exampleSentence: 'すみません、トイレはどこですか。' },
  { id: 'fq5', level: 'starter', lesson: 1, type: 'kanji', japanese: 'にほん', reading: 'にほん', kanji: '日本', bengali: 'জাপান', exampleSentence: 'にほんへいきたいです。' },
  { id: 'fq6', level: 'starter', lesson: 1, type: 'kanji', japanese: 'がっこう', reading: 'がっこう', kanji: '学校', bengali: 'স্কুল / বিদ্যালয়', exampleSentence: 'がっこうへいきます。' }
];

const GRAMMAR_PATTERNS = [
  {
    id: 'wa_desu',
    title: 'A は B です (পরিচয় ও অবস্থা)',
    rule: 'は (wa) টপিক নির্ধারণ করে এবং です (desu) বাক্যকে ভদ্র করে।',
    templates: [
      { jp: 'わたしはがくせいです。', bn: 'আমি একজন ছাত্র।', parts: [{ t: 'わたし', role: 'সর্বনাম' }, { t: 'は', role: 'টপিক (wa)' }, { t: 'がくせい', role: 'বিশেষ্য' }, { t: 'です', role: 'ভদ্র সমাপ্তি' }] },
      { jp: 'にほんごはたのしいです。', bn: 'জাপানি ভাষা মজার।', parts: [{ t: 'にほんご', role: 'বিষয়' }, { t: 'は', role: 'টপিক' }, { t: 'たのしい', role: 'い-বিশেষণ' }, { t: 'です', role: 'সমাপ্তি' }] },
      { jp: 'きょうはげつようびです。', bn: 'আজ সোমবার।', parts: [{ t: 'きょう', role: 'সময়' }, { t: 'は', role: 'টপিক' }, { t: 'げつようび', role: 'বার' }, { t: 'です', role: 'সমাপ্তি' }] },
      { jp: 'これはほんではありません。', bn: 'এটি বই নয়।', parts: [{ t: 'これ', role: 'নির্দেশক' }, { t: 'は', role: 'টপিক' }, { t: 'ほん', role: 'বিশেষ্য' }, { t: 'ではありません', role: 'নেতিবাচক' }] },
      { jp: 'せんせいはやさしいです。', bn: 'শিক্ষক দয়ালু।', parts: [{ t: 'せんせい', role: 'ব্যক্তি' }, { t: 'は', role: 'টপিক' }, { t: 'やさしい', role: 'বিশেষণ' }, { t: 'です', role: 'সমাপ্তি' }] }
    ]
  },
  {
    id: 'e_ikimasu',
    title: '場所 へ 行きます (গন্তব্যে যাওয়া)',
    rule: 'へ (e) গন্তব্য বোঝায় এবং 行きます (ikimasu) যাওয়া অর্থে বসে।',
    templates: [
      { jp: 'がっこうへいきます。', bn: 'স্কুলে যাই।', parts: [{ t: 'がっこう', role: 'স্থান' }, { t: 'へ', role: 'গন্তব্য (e)' }, { t: 'いきます', role: 'ক্রিয়া' }] },
      { jp: 'にほんへいきたいです。', bn: 'জাপানে যেতে চাই।', parts: [{ t: 'にほん', role: 'দেশ' }, { t: 'へ', role: 'গন্তব্য' }, { t: 'いきたいです', role: 'ইচ্ছা' }] },
      { jp: 'スーパーへかえります。', bn: 'সুপারমার্কেট থেকে ফিরি।', parts: [{ t: 'スーパー', role: 'স্থান' }, { t: 'へ', role: 'গন্তব্য' }, { t: 'かえります', role: 'ফেরা' }] },
      { jp: 'ともだちといきます。', bn: 'বন্ধুর সাথে যাই।', parts: [{ t: 'ともだち', role: 'ব্যক্তি' }, { t: 'と', role: 'সাথে' }, { t: 'いきます', role: 'ক্রিয়া' }] },
      { jp: 'あしたえきへきます。', bn: 'আগামীকাল স্টেশনে আসব।', parts: [{ t: 'あした', role: 'সময়' }, { t: 'えき', role: 'স্থান' }, { t: 'へ', role: 'গন্তব্য' }, { t: 'きます', role: 'আসা' }] }
    ]
  },
  {
    id: 'o_tabemasu',
    title: '名詞 を 食べます / 飲みます (কর্ম ও ক্রিয়া)',
    rule: 'を (o) ক্রিয়ার কর্ম (Object) নির্দেশ করে।',
    templates: [
      { jp: 'ごはんをたべます。', bn: 'ভাত খাই।', parts: [{ t: 'ごはん', role: 'কর্ম' }, { t: 'を', role: 'অবজেক্ট (o)' }, { t: 'たべます', role: 'খাই' }] },
      { jp: 'みずをのみます。', bn: 'পানি পান করি।', parts: [{ t: 'みず', role: 'কর্ম' }, { t: 'を', role: 'অবজেক্ট' }, { t: 'のみます', role: 'পান করি' }] },
      { jp: 'ほんをよみます。', bn: 'বই পড়ি।', parts: [{ t: 'ほん', role: 'কর্ম' }, { t: 'を', role: 'অবজেক্ট' }, { t: 'よみます', role: 'পড়ি' }] },
      { jp: 'にほんごをべんきょうします。', bn: 'জাপানি ভাষা পড়ি।', parts: [{ t: 'にほんご', role: 'বিষয়' }, { t: 'を', role: 'অবজেক্ট' }, { t: 'べんきょうします', role: 'অধ্যয়ন' }] },
      { jp: 'しゃしんをとります。', bn: 'ছবি তুলি।', parts: [{ t: 'しゃしん', role: 'কর্ম' }, { t: 'を', role: 'অবজেক্ট' }, { t: 'とります', role: 'তোলা' }] }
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
  const setB = new Set(b.split(''));
  let overlap = 0;
  for (const ch of a) if (setB.has(ch)) overlap++;
  return Math.min(98, Math.round(((matches / a.length) * 0.5 + (overlap / a.length) * 0.5) * 100));
};

const analyzeJapaneseGrammar = (sentence) => {
  const raw = (sentence || '').trim();
  if (!raw) return { found: [], tips: [] };
  const particles = [
    { token: 'は', desc: 'টপিক পার্টিকেল (wa)' },
    { token: 'が', desc: 'সাবজেক্ট পার্টিকেল (ga)' },
    { token: 'を', desc: 'অবজেক্ট পার্টিকেল (o)' },
    { token: 'に', desc: 'সময়/স্থান/লক্ষ্য (ni)' },
    { token: 'へ', desc: 'গন্তব্য (e)' },
    { token: 'で', desc: 'মাধ্যম/স্থান (de)' },
    { token: 'の', desc: 'সম্বন্ধ (no)' },
    { token: 'と', desc: 'সহচর (to)' },
    { token: 'も', desc: 'অন্তর্ভুক্তি (mo)' },
    { token: 'か', desc: 'প্রশ্নবোধক (ka)' }
  ];
  const found = particles.filter((p) => raw.includes(p.token));
  const endsPolite = raw.endsWith('です') || raw.endsWith('ます') || raw.endsWith('です。') || raw.endsWith('ます。');
  const endsNeg = raw.includes('ません') || raw.includes('じゃない') || raw.includes('ではありません');
  const tips = [];
  if (found.length > 0) {
    tips.push(`পার্টিকেল: ${found.map((f) => `${f.token} (${f.desc})`).join(' • ')}`);
  } else {
    tips.push('বাক্যে স্পষ্ট পার্টিকেল (は, を, に, で) পাওয়া যায়নি।');
  }
  tips.push(endsPolite ? 'ভদ্র (Polite) সমাপ্তি রয়েছে।' : 'শেষে です বা ます দিলে ভদ্র রূপ হবে।');
  if (endsNeg) tips.push('নেতিবাচক (Negative) রূপ ব্যবহৃত হয়েছে।');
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
        console.error('Auth error:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
    const convRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations');
    const unsubConv = onSnapshot(
      convRef,
      (snap) => setConversations(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Conversations listener error:', err)
    );

    const gramRef = collection(db, 'artifacts', appId, 'public', 'data', 'bnl_grammar');
    const unsubGram = onSnapshot(
      gramRef,
      (snap) => setCustomGrammars(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Grammar listener error:', err)
    );

    return () => {
      unsubUsers();
      unsubCards();
      unsubConv();
      unsubGram();
    };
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
    if (!emailClean || !passClean) return setAuthError('ইমেইল ও পাসওয়ার্ড দিন।');
    try {
      const existing = usersList.find((u) => (u.email || '').toLowerCase() === emailClean);
      if (authMode === 'register') {
        if (!formName.trim()) return setAuthError('পূর্ণ নাম লিখুন।');
        if (passClean !== formConfirmPassword.trim()) return setAuthError('পাসওয়ার্ড মেলেনি।');
        if (existing) return setAuthError('এই ইমেইলে আগেই একাউন্ট আছে।');
        const isFirstAdmin = emailClean === ADMIN_EMAIL.toLowerCase();
        const docId = emailClean.replace(/[^a-z0-9]/g, '_');
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bnl_users', docId), {
          name: formName.trim(),
          email: emailClean,
          password: passClean,
          role: isFirstAdmin ? 'admin' : 'student',
          status: isFirstAdmin ? 'approved' : 'pending',
          todayPractice: 0,
          totalAttempts: 0,
          quizScores: [],
          avgScore: 0,
          learnedCardIds: [],
          wrongQuestions: []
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
              learnedCardIds: [],
              wrongQuestions: []
            });
            setSessionEmail(emailClean);
            setIsLoggedIn(true);
            return;
          }
          return setAuthError('একাউন্ট পাওয়া যায়নি।');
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
        <div className="w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0b1b36] via-[#122b54] to-[#0f3460] flex items-center justify-center p-4">
        <div className="w-full max-w-4xl grid md:grid-cols-12 bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="md:col-span-6 bg-gradient-to-br from-[#0f2952] to-[#1d4ed8] text-white p-8 flex flex-col justify-between">
            <div>
              <h1 className="text-2xl font-extrabold">ビジョイ日本語ラボ</h1>
              <p className="text-blue-200 text-sm mt-1">Bijoy Nihongo Lab</p>
              <div className="mt-6 space-y-2.5 text-sm">
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-300" /> ভোকাবুলারি ও কাঞ্জি ভয়েস কুইজ</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-300" /> কথা বলা, গ্রামার ও বাক্য ল্যাব (বাল্ক ইমপোর্ট)</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-300" /> কনভারসেশন ও হিরাগানা-কাতাকানা</div>
              </div>
            </div>
            <div className="text-xs text-blue-200 flex items-center gap-1.5 mt-6">
              <Lock className="w-3.5 h-3.5 text-amber-300" /> এডমিন অনুমোদনের পর সকল লেসন চালু হবে।
            </div>
          </div>
          <div className="md:col-span-6 p-8 bg-slate-50">
            <div className="flex bg-slate-200 p-1 rounded-xl mb-5">
              <button onClick={() => { setAuthMode('login'); setAuthError(''); }} className={`flex-1 py-2 text-sm font-bold rounded-lg cursor-pointer ${authMode === 'login' ? 'bg-white text-blue-700' : 'text-slate-600'}`}>লগইন</button>
              <button onClick={() => { setAuthMode('register'); setAuthError(''); }} className={`flex-1 py-2 text-sm font-bold rounded-lg cursor-pointer ${authMode === 'register' ? 'bg-white text-blue-700' : 'text-slate-600'}`}>রেজিস্ট্রেশন</button>
            </div>
            {authError && <div className="mb-3 p-3 rounded-xl bg-red-50 text-red-700 text-xs">{authError}</div>}
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && (
                <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="পূর্ণ নাম" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
              )}
              <input type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="ইমেইল" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
              <input type="password" value={formPassword} onChange={(e) => setFormPassword(e.target.value)} placeholder="পাসওয়ার্ড" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
              {authMode === 'register' && (
                <input type="password" value={formConfirmPassword} onChange={(e) => setFormConfirmPassword(e.target.value)} placeholder="পাসওয়ার্ড নিশ্চিত করুন" className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm" />
              )}
              <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer">
                {authMode === 'login' ? 'লগইন করুন' : 'রেজিস্ট্রেশন করুন'}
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
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl text-center space-y-4">
          <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${isBlocked ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
            {isBlocked ? <Ban className="w-7 h-7" /> : <Clock className="w-7 h-7" />}
          </div>
          <h2 className="text-xl font-bold">{isBlocked ? 'একাউন্ট স্থগিত' : 'অনুমোদনের অপেক্ষায়'}</h2>
          <button onClick={handleLogout} className="w-full py-2.5 rounded-xl bg-slate-800 text-white font-bold text-sm cursor-pointer">লগআউট</button>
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
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-extrabold text-lg">ビ</div>
            <div className="leading-tight">
              <div className="font-extrabold text-base">ビジョイ日本語ラボ</div>
              <div className="text-[11px] text-amber-200 hidden sm:block">ভয়েস কুইজ • কনভারসেশন • কথা বলা, গ্রামার ও বাক্য ল্যাব</div>
            </div>
          </div>

          <nav className="flex items-center bg-[#152d54] p-1 rounded-full border border-white/10 overflow-x-auto max-w-full">
            <NavTab icon={<LayoutDashboard className="w-4 h-4" />} label="ড্যাশবোর্ড" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <NavTab icon={<BookOpen className="w-4 h-4" />} label="শিখি" active={activeTab === 'learn'} onClick={() => setActiveTab('learn')} />
            <NavTab icon={<Mic className="w-4 h-4" />} label="কনভারসেশন" active={activeTab === 'conversation'} onClick={() => setActiveTab('conversation')} />
            <NavTab icon={<HelpCircle className="w-4 h-4" />} label="পরীক্ষা দাও" active={activeTab === 'quiz'} onClick={() => setActiveTab('quiz')} />
            <NavTab icon={<Sparkles className="w-4 h-4" />} label="হিরাগানা-কাতাকানা" active={activeTab === 'kana'} onClick={() => setActiveTab('kana')} />
            <NavTab icon={<Mic className="w-4 h-4" />} label="ভয়েস কুইজ" active={activeTab === 'voice_quiz'} onClick={() => setActiveTab('voice_quiz')} />
            <NavTab icon={<BookOpen className="w-4 h-4" />} label="কথা বলা, গ্রামার ও বাক্য ল্যাব" active={activeTab === 'grammar_lab'} onClick={() => setActiveTab('grammar_lab')} />
            {isAdmin && (
              <NavTab icon={<Shield className="w-4 h-4" />} label="এডমিন প্যানেল" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={() => setShowSettingsModal(true)} className="flex items-center gap-1.5 bg-[#163059] px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer">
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
            conversations={conversations}
            customGrammars={customGrammars}
            onGoTab={setActiveTab}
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
        {activeTab === 'voice_quiz' && (
          <VoiceVocabKanjiQuizView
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
        {activeTab === 'voice_quiz' && (
          <VoiceQuizTabView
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
          <KanaQuizView user={currentUserRecord} updateUserDoc={updateUserDoc} notify={notify} />
        )}
        {activeTab === 'voice_quiz' && (
          <VoiceVocabKanjiQuizView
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
        {activeTab === 'grammar_lab' && (
          <SpeakingGrammarSentenceLabView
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
        {activeTab === 'admin' && isAdmin && (
function VoiceQuizTabView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [quizType, setQuizType] = useState('all'); // 'all' | 'vocab' | 'kanji'
  const [dir, setDir] = useState('bn-jp'); // 'bn-jp' | 'jp-bn'
  const [qIdx, setQIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const recRef = useRef(null);

  const pool = useMemo(() => {
    const matched = (cards || []).filter((c) => {
      if ((c.level || 'starter') !== level || Number(c.lesson || 1) !== Number(lesson)) return false;
      if (quizType === 'vocab') return c.type !== 'kanji';
      if (quizType === 'kanji') return c.type === 'kanji';
      return true;
    });
    return matched.length > 0 ? matched : FALLBACK_QUIZ_QUESTIONS;
  }, [cards, level, lesson, quizType]);

  const currentQ = pool[qIdx % pool.length] || FALLBACK_QUIZ_QUESTIONS[0];
  const jpText = currentQ.reading || currentQ.japanese || '';
  const bnText = currentQ.bengali || '';
  const promptText = dir === 'bn-jp' ? bnText : jpText;
  const expectedText = dir === 'bn-jp' ? jpText : bnText;

  const toggleMic = () => {
    if (isRecording) {
      recRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('ভয়েস রিকগনিশন সাপোর্ট করে না', 'error');
    const rec = new SR();
    rec.lang = dir === 'bn-jp' ? 'ja-JP' : 'bn-BD';
    recRef.current = rec;
    setIsRecording(true);
    setResult(null);
    rec.onresult = async (e) => {
      const spoken = e.results[0][0].transcript;
      const score = dir === 'bn-jp'
        ? calculateSimilarity(jpText, spoken)
        : (bnText.toLowerCase().includes(spoken.toLowerCase()) || spoken.toLowerCase().includes(bnText.toLowerCase()) ? 92 : 45);
      const passed = score >= 60;
      const item = { id: Date.now(), prompt: promptText, expected: expectedText, spoken, score, passed };
      setResult(item);
      setHistory((prev) => [item, ...prev].slice(0, 8));
      await updateUserDoc({ totalAttempts: (user?.totalAttempts || 0) + 1, todayPractice: (user?.todayPractice || 0) + 1 });
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    rec.start();
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <select value={level} onChange={(e) => { setLevel(e.target.value); setQIdx(0); setResult(null); }} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-slate-50">
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => { setLesson(Number(e.target.value)); setQIdx(0); setResult(null); }} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-slate-50">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
          <button onClick={() => { setQuizType('all'); setQIdx(0); setResult(null); }} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${quizType === 'all' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>সব</button>
          <button onClick={() => { setQuizType('vocab'); setQIdx(0); setResult(null); }} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${quizType === 'vocab' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>ভোকাবুলারি</button>
          <button onClick={() => { setQuizType('kanji'); setQIdx(0); setResult(null); }} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${quizType === 'kanji' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>কাঞ্জি</button>
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1 ml-auto">
            <button onClick={() => { setDir('bn-jp'); setResult(null); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${dir === 'bn-jp' ? 'bg-amber-600 text-white' : 'text-slate-600'}`}>বাংলা → জাপানি</button>
            <button onClick={() => { setDir('jp-bn'); setResult(null); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${dir === 'jp-bn' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}>জাপানি → বাংলা</button>
          </div>
        </div>

        <div className="rounded-3xl bg-slate-50 border p-8 text-center space-y-3">
          <div className="text-xs font-bold text-blue-600">অধ্যায় {lesson} • ({(qIdx % pool.length) + 1}/{pool.length})</div>
          <div className="text-3xl md:text-4xl font-extrabold text-slate-900">{promptText}</div>
          <div className="text-xs text-slate-500">{dir === 'bn-jp' ? 'বাংলা অর্থ দেখে জাপানি উত্তর ভয়েজে বলুন' : 'জাপানি শব্দ দেখে বাংলা অর্থ ভয়েজে বলুন'}</div>
          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <button onClick={toggleMic} className={`px-6 py-3 rounded-2xl text-white font-bold text-sm flex items-center gap-2 cursor-pointer ${isRecording ? 'bg-red-600 animate-pulse' : 'bg-rose-500'}`}>
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isRecording ? 'শুনছি... থামুন' : 'উত্তর ভয়েজে বলুন'}
            </button>
            <button onClick={() => playAudio(jpText)} className="px-5 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
              <Volume2 className="w-4 h-4" /> উত্তর শুনুন
            </button>
            <button onClick={() => { setQIdx((i) => i + 1); setResult(null); }} className="px-5 py-3 rounded-2xl bg-slate-900 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
              <RotateCcw className="w-4 h-4" /> পরের প্রশ্ন
            </button>
          </div>
        </div>

        {result && (
          <div className={`rounded-2xl p-4 border flex items-center justify-between ${result.passed ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
            <div className="text-sm">
              <div className="font-extrabold">আপনি বলেছেন: {result.spoken}</div>
              <div className="text-xs text-slate-600">সঠিক উত্তর: <strong className="text-emerald-700">{result.expected}</strong></div>
            </div>
            <div className="text-2xl font-extrabold text-blue-700">{result.score}%</div>
          </div>
        )}
      </div>

      <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
        <h3 className="font-extrabold text-base">সাম্প্রতিক ভয়েস কুইজ ফল</h3>
        {history.length === 0 ? (
          <p className="text-sm text-slate-400">এখনো কোনো উত্তর দেওয়া হয়নি।</p>
        ) : (
          history.map((h) => (
            <div key={h.id} className="p-3 rounded-2xl bg-slate-50 border text-xs space-y-1">
              <div className="flex justify-between font-bold"><span>{h.prompt}</span><span className="text-blue-700">{h.score}%</span></div>
              <div className="text-slate-500">বলেছেন: {h.spoken}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function GrammarSentenceLabView({ level, lesson, setLevel, setLesson, user, updateUserDoc, notify }) {
  const [patternIdx, setPatternIdx] = useState(0);
  const [furigana, setFurigana] = useState(true);
  const [picked, setPicked] = useState(null);
  const [sentence, setSentence] = useState('');
  const [meaning, setMeaning] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const recRef = useRef(null);

  const pat = GRAMMAR_PATTERNS[patternIdx % GRAMMAR_PATTERNS.length];

  const toggleVoice = () => {
    if (isRecording) { recRef.current?.stop(); setIsRecording(false); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('ভয়েস সাপোর্ট নেই', 'error');
    const rec = new SR();
    rec.lang = 'ja-JP';
    recRef.current = rec;
    setIsRecording(true);
    rec.onresult = async (e) => {
      setSentence(e.results[0][0].transcript);
      await updateUserDoc({ totalAttempts: (user?.totalAttempts || 0) + 1 });
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    rec.start();
  };

  const handleBulkSave = async () => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('বাল্ক টেক্সট দিন', 'error');
    let count = 0;
    for (const line of lines) {
      const p = line.includes('\t') ? line.split('\t') : line.split('|');
      if (!p[0] && !p[1]) continue;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_grammar'), {
        level,
        lesson: Number(lesson),
        sentence: (p[0] || '').trim(),
        meaning: (p[1] || '').trim(),
        patternTitle: (p[2] || pat.title).trim(),
        rule: (p[3] || pat.note).trim(),
        createdAt: new Date().toISOString()
      });
      count++;
    }
    setBulkText('');
    notify(`${count} টি গ্রামার ও বাক্য ইমপোর্ট হয়েছে!`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap items-center gap-2">
        <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-slate-50">
          {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <select value={lesson} onChange={(e) => setLesson(Number(e.target.value))} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-slate-50">
          {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
        </select>
        {GRAMMAR_PATTERNS.map((g, i) => (
          <button key={g.id} onClick={() => { setPatternIdx(i); setPicked(null); }} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${patternIdx === i ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
            {g.id === 'wa_desu' ? 'A は B です' : 'Object を Verb'}
          </button>
        ))}
      </div>

      {/* Image 2: Color-coded formula, Detail-Coded Analysis, Examples + Furigana */}
      <div className="bg-white rounded-3xl p-6 border space-y-5">
        <div className="rounded-2xl bg-gradient-to-r from-rose-50 via-white to-blue-50 border p-5">
          <span className="inline-block px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">{pat.badge}</span>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-2">{pat.title}</h2>
        </div>

        <div className="rounded-2xl border p-5 text-center space-y-2">
          <div className="flex flex-wrap items-center justify-center gap-2 text-base font-extrabold">
            {pat.formula.map((f, i) => (
              <React.Fragment key={i}>
                <span className={`px-3 py-1.5 rounded-xl border ${f.cls}`}>{f.label}</span>
                {i < pat.formula.length - 1 && <span className="text-slate-400">+</span>}
              </React.Fragment>
            ))}
          </div>
          <p className="text-xs text-slate-600">— {pat.summary}</p>
        </div>

        <div className="rounded-2xl border p-5 space-y-3">
          <div className="text-xs font-extrabold text-slate-700">Detail-Coded Analysis</div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
            {pat.detailCoded.map((d, i) => (
              <div key={i} className={`p-3 rounded-2xl border text-center ${d.cls}`}>
                <div className="font-extrabold text-sm">{d.token}</div>
                <div className="text-[11px] opacity-80">{d.role}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-700">Example</span>
            <button onClick={() => setFurigana((v) => !v)} className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${furigana ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-100 text-slate-600'}`}>
              Furigana
            </button>
          </div>
          <div className="space-y-2">
            {pat.examples.map((ex, i) => (
              <div key={i} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border text-sm">
                <div>
                  <span className="font-bold mr-2">{i + 1}.</span>
                  <span className="font-extrabold">{furigana ? ex.furigana : ex.jp}</span>
                  <span className="text-xs text-slate-500 ml-3">{ex.romaji}</span>
                  <span className="text-xs text-slate-700 ml-3">→ {ex.bn}</span>
                </div>
                <button onClick={() => playAudio(ex.jp)} className="p-2 rounded-lg bg-white border cursor-pointer"><Volume2 className="w-4 h-4 text-slate-700" /></button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 text-xs font-semibold text-sky-900">
          💡 মনে রাখুন: {pat.note}
        </div>
      </div>

      {/* Image 3: Quick Quiz with Bengali explanation */}
      <div className="bg-white rounded-3xl p-6 border space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold">🎯 কুইক কুইজ</h3>
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
            স্কোর: {picked === pat.quiz.answerIndex ? '1/1' : '0/1'}
          </span>
        </div>
        <p className="font-bold text-slate-900">{pat.quiz.question}</p>
        <div className="space-y-2">
          {pat.quiz.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => setPicked(idx)}
              className={`w-full text-left px-4 py-3 rounded-2xl border-2 font-bold text-sm cursor-pointer ${
                picked === null
                  ? 'border-slate-200 hover:bg-slate-50'
                  : idx === pat.quiz.answerIndex
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : picked === idx
                      ? 'border-rose-500 bg-rose-50 text-rose-800'
                      : 'border-slate-200'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        {picked !== null && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-semibold text-rose-900 flex flex-wrap items-center justify-between gap-2">
            <span>{pat.quiz.explanation}</span>
            <button onClick={() => playAudio(pat.examples[0]?.jp || '')} className="px-3 py-1.5 rounded-lg bg-white border text-slate-800 font-bold flex items-center gap-1 cursor-pointer">
              <Volume2 className="w-3.5 h-3.5" /> শুনুন
            </button>
          </div>
        )}
      </div>

      {/* Self sentence + Voice + Bulk import */}
      <div className="bg-white rounded-3xl p-6 border space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-base">নিজে বাক্য তৈরি ও বাল্ক ইমপোর্ট</h3>
          <button type="button" onClick={toggleVoice} className={`px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer ${isRecording ? 'bg-red-600 animate-pulse' : 'bg-rose-500'}`}>
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isRecording ? 'শুনছি...' : 'ভয়েজে বাক্য বলুন'}
          </button>
        </div>
        <div className="grid md:grid-cols-2 gap-2.5">
          <input value={sentence} onChange={(e) => setSentence(e.target.value)} placeholder="জাপানি বাক্য" className="px-4 py-2.5 rounded-xl border text-sm" />
          <input value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder="বাংলা অর্থ" className="px-4 py-2.5 rounded-xl border text-sm" />
        </div>
        <textarea rows={3} value={bulkText} onChange={(e) => setBulkText(e.target.value)} placeholder="わたしはがくせいです。 | আমি ছাত্র। | AはBです | は টপিক পার্টিকেল" className="w-full p-3.5 rounded-2xl border text-sm font-mono" />
        <div className="flex gap-2">
          <button onClick={handleBulkSave} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-4 h-4" /> বাল্ক ইমপোর্ট করুন
          </button>
          <button type="button" onClick={() => sentence && playAudio(sentence)} className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
            <Volume2 className="w-4 h-4" /> শুনুন
          </button>
        </div>
      </div>
    </div>
  );
}

function ConversationView({ level, lesson, setLevel, setLesson, conversations, user, updateUserDoc, notify }) {
  const [speaker, setSpeaker] = useState('A');
  const [japanese, setJapanese] = useState('');
  const [bengali, setBengali] = useState('');
  const [audioUrl, setAudioUrl] = useState('');

  const list = conversations.filter((c) => (c.level || 'starter') === level && Number(c.lesson || 1) === Number(lesson));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!japanese.trim() || !bengali.trim()) return notify('জাপানি ও বাংলা বাক্য দিন', 'error');
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_conversations'), {
      level,
      lesson: Number(lesson),
      speaker,
      japanese: japanese.trim(),
      bengali: bengali.trim(),
      audioUrl: audioUrl.trim(),
      createdBy: user?.email || 'admin'
    });
    setJapanese('');
    setBengali('');
    setAudioUrl('');
    notify('কনভারসেশন বাক্য সাবমিট হয়েছে!');
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-4 border flex flex-wrap gap-2">
        <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-4 py-2 rounded-xl border text-sm font-bold">
          {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <select value={lesson} onChange={(e) => setLesson(Number(e.target.value))} className="px-4 py-2 rounded-xl border text-sm font-bold">
          {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
        </select>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 border space-y-3">
        <div className="font-extrabold text-sm">নতুন কনভারসেশন বাক্য সাবমিট</div>
        <div className="grid md:grid-cols-4 gap-2">
          <select value={speaker} onChange={(e) => setSpeaker(e.target.value)} className="px-3 py-2.5 rounded-xl border text-sm font-bold">
            <option value="A">বক্তা A</option>
            <option value="B">বক্তা B</option>
          </select>
          <input value={japanese} onChange={(e) => setJapanese(e.target.value)} placeholder="জাপানি বাক্য" className="px-3 py-2.5 rounded-xl border text-sm" />
          <input value={bengali} onChange={(e) => setBengali(e.target.value)} placeholder="বাংলা অর্থ" className="px-3 py-2.5 rounded-xl border text-sm" />
          <input value={audioUrl} onChange={(e) => setAudioUrl(e.target.value)} placeholder="অডিও লিংক (ঐচ্ছিক)" className="px-3 py-2.5 rounded-xl border text-sm" />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer">সাবমিট করুন</button>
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

// ==========================================
// DEDICATED TAB: কথা বলা, গ্রামার ও বাক্য ল্যাব (WITH BULK IMPORT + 5-SENTENCE AUTO BREAKDOWN)
// ==========================================
function SpeakingGrammarSentenceLabView({ level, lesson, setLevel, setLesson, customGrammars, user, updateUserDoc, notify }) {
  const [patternId, setPatternId] = useState(GRAMMAR_PATTERNS[0].id);
  const [bulkText, setBulkText] = useState('');
  const [singleTitle, setSingleTitle] = useState('');
  const [singleRule, setSingleRule] = useState('');
  const [singleSentence, setSingleSentence] = useState('');
  const [singleMeaning, setSingleMeaning] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const recRef = useRef(null);

  const selectedPattern = GRAMMAR_PATTERNS.find((p) => p.id === patternId) || GRAMMAR_PATTERNS[0];
  const analysis = useMemo(() => analyzeJapaneseGrammar(singleSentence), [singleSentence]);

  const lessonItems = useMemo(
    () => customGrammars.filter((g) => (g.level || 'starter') === level && Number(g.lesson || 1) === Number(lesson)),
    [customGrammars, level, lesson]
  );

  const toggleVoice = () => {
    if (isRecording) {
      recRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('ভয়েস সাপোর্ট নেই', 'error');
    const rec = new SR();
    rec.lang = 'ja-JP';
    recRef.current = rec;
    setIsRecording(true);
    rec.onresult = async (e) => {
      const spoken = e.results[0][0].transcript;
      setSingleSentence(spoken);
      await updateUserDoc({ totalAttempts: (user?.totalAttempts || 0) + 1 });
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    rec.start();
  };

  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    if (!singleSentence.trim() && !singleTitle.trim()) return notify('বাক্য বা গ্রামার শিরোনাম দিন', 'error');
    const found = analyzeJapaneseGrammar(singleSentence).found;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_grammar'), {
      level,
      lesson: Number(lesson),
      patternTitle: singleTitle.trim() || selectedPattern.title,
      rule: singleRule.trim() || (analysis.tips[0] || selectedPattern.rule),
      sentence: singleSentence.trim(),
      meaning: singleMeaning.trim(),
      parts: found.map((f) => ({ t: f.token, role: f.desc })),
      createdAt: new Date().toISOString()
    });
    setSingleTitle('');
    setSingleRule('');
    setSingleSentence('');
    setSingleMeaning('');
    notify('গ্রামার ও বাক্য সাবমিট হয়েছে!');
  };

  const handleBulkImport = async () => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('বাল্ক টেক্সট দিন', 'error');
    let count = 0;
    for (const line of lines) {
      const parts = line.includes('\t') ? line.split('\t') : line.split('|');
      const sentence = (parts[0] || '').trim();
      const meaning = (parts[1] || '').trim();
      const patternTitle = (parts[2] || selectedPattern.title).trim();
      const rule = (parts[3] || analyzeJapaneseGrammar(sentence).tips[0] || '').trim();
      if (!sentence && !patternTitle) continue;
      const found = analyzeJapaneseGrammar(sentence).found;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_grammar'), {
        level,
        lesson: Number(lesson),
        patternTitle,
        rule,
        sentence,
        meaning,
        parts: found.map((f) => ({ t: f.token, role: f.desc })),
        createdAt: new Date().toISOString()
      });
      count++;
    }
    setBulkText('');
    notify(`${count} টি গ্রামার/বাক্য বাল্ক ইমপোর্ট হয়েছে!`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border flex flex-wrap items-center gap-2">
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
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              patternId === p.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      {/* 5-sentence auto breakdown */}
      <div className="bg-white rounded-3xl p-6 border space-y-4">
        <div>
          <h3 className="text-lg font-extrabold">৫টি বাক্যের অটো গ্রামার ব্যাখ্যা</h3>
          <p className="text-xs text-slate-600">{selectedPattern.rule}</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {selectedPattern.templates.slice(0, 5).map((item, idx) => (
            <div key={idx} className="rounded-2xl border bg-slate-50 p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-indigo-600">বাক্য #{idx + 1}</div>
                  <div className="text-base font-extrabold">{item.jp}</div>
                  <div className="text-xs text-slate-600">{item.bn}</div>
                </div>
                <button onClick={() => playAudio(item.jp)} className="p-2 rounded-xl bg-white border cursor-pointer">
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

      {/* Single submit + voice */}
      <form onSubmit={handleSingleSubmit} className="bg-white rounded-3xl p-6 border space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-extrabold text-base">নিজে বাক্য তৈরি করুন ও সাবমিট দিন</h3>
          <button
            type="button"
            onClick={toggleVoice}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer ${
              isRecording ? 'bg-red-600 animate-pulse' : 'bg-rose-500'
            }`}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isRecording ? 'শুনছি...' : 'ভয়েজে বাক্য বলুন'}
          </button>
        </div>
        <div className="grid md:grid-cols-2 gap-2.5">
          <input value={singleTitle} onChange={(e) => setSingleTitle(e.target.value)} placeholder="গ্রামার শিরোনাম" className="px-4 py-2.5 rounded-xl border text-sm" />
          <input value={singleRule} onChange={(e) => setSingleRule(e.target.value)} placeholder="গ্রামার নিয়ম (ঐচ্ছিক)" className="px-4 py-2.5 rounded-xl border text-sm" />
          <input value={singleSentence} onChange={(e) => setSingleSentence(e.target.value)} placeholder="জাপানি বাক্য" className="px-4 py-2.5 rounded-xl border text-sm" />
          <input value={singleMeaning} onChange={(e) => setSingleMeaning(e.target.value)} placeholder="বাংলা অর্থ" className="px-4 py-2.5 rounded-xl border text-sm" />
        </div>
        {singleSentence.trim() && (
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950 space-y-1">
            {analysis.tips.map((t, i) => <div key={i}>• {t}</div>)}
          </div>
        )}
        <div className="flex gap-2">
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold cursor-pointer">সাবমিট করুন</button>
          <button type="button" onClick={() => singleSentence && playAudio(singleSentence)} className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
            <Volume2 className="w-4 h-4" /> শুনুন
          </button>
        </div>
      </form>

      {/* Bulk import */}
      <div className="bg-white rounded-3xl p-6 border space-y-3">
        <h3 className="font-extrabold text-base">বাল্ক গ্রামার ও বাক্য ইমপোর্ট</h3>
        <p className="text-xs text-slate-500">ফরম্যাট (প্রতি লাইনে): <code className="bg-slate-100 px-1.5 py-0.5 rounded">জাপানি বাক্য | বাংলা অর্থ | গ্রামার শিরোনাম | নিয়ম</code></p>
        <textarea
          rows={4}
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
          placeholder="わたしはがくせいです。 | আমি ছাত্র। | AはBです | は টপিক পার্টিকেল"
          className="w-full p-3.5 rounded-2xl border text-sm font-mono"
        />
        <button onClick={handleBulkImport} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
          <Upload className="w-4 h-4" /> বাল্ক ইমপোর্ট করুন
        </button>
      </div>

      {/* Saved list */}
      {lessonItems.length > 0 && (
        <div className="bg-white rounded-3xl p-6 border space-y-3">
          <h3 className="font-extrabold text-base">এই লেসনে সেভ করা গ্রামার ও বাক্য ({lessonItems.length})</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {lessonItems.map((g) => (
              <div key={g.id} className="p-4 rounded-2xl border bg-slate-50 space-y-1">
                <div className="text-xs font-bold text-indigo-600">{g.patternTitle}</div>
                {g.sentence && <div className="text-base font-extrabold">{g.sentence}</div>}
                {g.meaning && <div className="text-xs text-slate-600">{g.meaning}</div>}
                {g.rule && <div className="text-[11px] text-slate-500">{g.rule}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 3B. VOICE VOCAB & KANJI QUIZ (IMAGE 1 LAYOUT + BN<->JP)
// ==========================================
function VoiceVocabKanjiQuizView({ level, lesson, setLevel, setLesson, cards, user, updateUserDoc, notify }) {
  const [quizType, setQuizType] = useState('all'); // 'all' | 'vocab' | 'kanji'
  const [voiceDir, setVoiceDir] = useState('bn-jp'); // 'bn-jp' | 'jp-bn'
  const [qIdx, setQIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [currentResult, setCurrentResult] = useState(null);
  const [recentResults, setRecentResults] = useState([]);
  const recRef = useRef(null);

  const pool = useMemo(() => {
    const matched = (cards || []).filter((c) => {
      if ((c.level || 'starter') !== level || Number(c.lesson || 1) !== Number(lesson)) return false;
      if (quizType === 'vocab') return c.type !== 'kanji';
      if (quizType === 'kanji') return c.type === 'kanji';
      return true;
    });
    if (matched.length > 0) return matched;
    return FALLBACK_QUIZ_QUESTIONS.map((q) => ({ ...q, type: 'vocab' }));
  }, [cards, level, lesson, quizType]);

  const currentQ = pool[qIdx % pool.length] || FALLBACK_QUIZ_QUESTIONS[0];
  const jpTarget = currentQ.reading || currentQ.japanese || '';
  const bnTarget = currentQ.exampleSentence && currentQ.type === 'kanji'
    ? `${currentQ.bengali || ''} — ${currentQ.exampleSentence}`
    : (currentQ.bengali || '');

  const promptText = voiceDir === 'bn-jp' ? bnTarget : jpTarget;
  const expectedAnswer = voiceDir === 'bn-jp' ? jpTarget : bnTarget;

  const toggleMic = () => {
    if (isRecording) {
      recRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('আপনার ব্রাউজার ভয়েস রিকগনিশন সাপোর্ট করে না', 'error');

    const rec = new SR();
    rec.lang = voiceDir === 'bn-jp' ? 'ja-JP' : 'bn-BD';
    recRef.current = rec;
    setIsRecording(true);
    setCurrentResult(null);

    rec.onresult = async (e) => {
      const spoken = e.results[0][0].transcript;
      const score = voiceDir === 'bn-jp'
        ? calculateSimilarity(jpTarget, spoken)
        : (bnTarget.toLowerCase().includes(spoken.toLowerCase()) || spoken.toLowerCase().includes((currentQ.bengali || '').toLowerCase()) ? 92 : 45);
      const passed = score >= 60;
      const entry = {
        id: Date.now(),
        prompt: promptText,
        expected: expectedAnswer,
        spoken,
        score,
        passed,
        dir: voiceDir === 'bn-jp' ? 'বাংলা → জাপানি' : 'জাপানি → বাংলা'
      };
      setCurrentResult(entry);
      setRecentResults((prev) => [entry, ...prev].slice(0, 8));
      await updateUserDoc({
        totalAttempts: (user?.totalAttempts || 0) + 1,
        todayPractice: (user?.todayPractice || 0) + 1
      });
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    rec.start();
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <select value={level} onChange={(e) => { setLevel(e.target.value); setQIdx(0); setCurrentResult(null); }} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-slate-50">
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select value={lesson} onChange={(e) => { setLesson(Number(e.target.value)); setQIdx(0); setCurrentResult(null); }} className="px-3.5 py-2 rounded-xl border text-sm font-bold bg-slate-50">
            {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
          </select>
          <button onClick={() => { setQuizType('all'); setQIdx(0); setCurrentResult(null); }} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${quizType === 'all' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>সব</button>
          <button onClick={() => { setQuizType('vocab'); setQIdx(0); setCurrentResult(null); }} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${quizType === 'vocab' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>ভোকাবুলারি</button>
          <button onClick={() => { setQuizType('kanji'); setQIdx(0); setCurrentResult(null); }} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${quizType === 'kanji' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>কাঞ্জি</button>
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1 ml-auto">
            <button onClick={() => { setVoiceDir('bn-jp'); setCurrentResult(null); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${voiceDir === 'bn-jp' ? 'bg-amber-600 text-white' : 'text-slate-600'}`}>বাংলা → জাপানি</button>
            <button onClick={() => { setVoiceDir('jp-bn'); setCurrentResult(null); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${voiceDir === 'jp-bn' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}>জাপানি → বাংলা</button>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-slate-50/50 p-8 text-center space-y-3">
          <div className="text-xs font-bold text-blue-600">
            অধ্যায় {lesson} • {currentQ.type === 'kanji' ? 'কাঞ্জি প্রশ্ন' : 'ভোকাবুলারি প্রশ্ন'} ({(qIdx % pool.length) + 1}/{pool.length})
          </div>
          <div className="text-3xl md:text-4xl font-extrabold text-slate-900">{promptText}</div>
          <div className="text-xs text-slate-500">
            {voiceDir === 'bn-jp' ? 'বাংলা অর্থ দেখে জাপানি উত্তর ভয়েজে বলুন' : 'জাপানি শব্দ দেখে বাংলা অর্থ ভয়েজে বলুন'}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <button
              onClick={toggleMic}
              className={`px-6 py-3 rounded-2xl text-white font-bold text-sm flex items-center gap-2 cursor-pointer ${isRecording ? 'bg-red-600 animate-pulse' : 'bg-rose-500 hover:bg-rose-600'}`}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isRecording ? 'শুনছি... থামুন' : 'উত্তর ভয়েজে বলুন'}
            </button>
            <button onClick={() => playAudio(jpTarget, currentQ.audioUrl, 1.0)} className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
              <Volume2 className="w-4 h-4" /> উত্তর শুনুন
            </button>
            <button onClick={() => { setQIdx((i) => i + 1); setCurrentResult(null); }} className="px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
              <RotateCcw className="w-4 h-4" /> পরের প্রশ্ন
            </button>
          </div>
        </div>

        {currentResult && (
          <div className={`rounded-2xl p-4 border flex items-center justify-between gap-4 ${currentResult.passed ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
            <div className="text-sm space-y-1">
              <div className="font-extrabold text-slate-900">আপনি বলেছেন: {currentResult.spoken}</div>
              <div className="text-xs text-slate-600">সঠিক উত্তর: <strong className="text-emerald-700">{currentResult.expected}</strong></div>
            </div>
            <div className="text-2xl font-extrabold text-blue-700">{currentResult.score}%</div>
          </div>
        )}
      </div>

      <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
        <h3 className="font-extrabold text-base text-slate-900">সাম্প্রতিক ভয়েস কুইজ ফল</h3>
        {recentResults.length === 0 ? (
          <p className="text-sm text-slate-400">এখনো কোনো উত্তর দেওয়া হয়নি।</p>
        ) : (
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
            {recentResults.map((r) => (
              <div key={r.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-blue-700">{r.dir}</span>
                  <span className={r.passed ? 'text-emerald-600' : 'text-amber-600'}>{r.score}%</span>
                </div>
                <div className="text-xs font-bold text-slate-800 truncate">{r.prompt}</div>
                <div className="text-[11px] text-slate-500 truncate">বলেছেন: {r.spoken}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 3C. SPEAKING, GRAMMAR & SENTENCE LAB (IMAGE 2 LAYOUT)
// ==========================================
function SpeakingGrammarSentenceLabView({ level, lesson, setLevel, setLesson, customGrammars, user, updateUserDoc, notify }) {
  const [patternId, setPatternId] = useState(GRAMMAR_PATTERNS[0].id);
  const [title, setTitle] = useState('');
  const [rule, setRule] = useState('');
  const [sentence, setSentence] = useState('');
  const [meaning, setMeaning] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const recRef = useRef(null);

  const selectedPattern = GRAMMAR_PATTERNS.find((p) => p.id === patternId) || GRAMMAR_PATTERNS[0];
  const analysis = useMemo(() => analyzeJapaneseGrammar(sentence), [sentence]);

  const toggleVoice = () => {
    if (isRecording) {
      recRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify('ভয়েস সাপোর্ট নেই', 'error');
    const rec = new SR();
    rec.lang = 'ja-JP';
    recRef.current = rec;
    setIsRecording(true);
    rec.onresult = async (e) => {
      const spoken = e.results[0][0].transcript;
      setSentence(spoken);
      await updateUserDoc({ totalAttempts: (user?.totalAttempts || 0) + 1 });
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    rec.start();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!sentence.trim() && !title.trim()) return notify('বাক্য বা গ্রামার শিরোনাম দিন', 'error');
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_grammar'), {
      level,
      lesson: Number(lesson),
      patternTitle: title.trim() || selectedPattern.title,
      rule: rule.trim() || (analysis.tips[0] || selectedPattern.rule),
      sentence: sentence.trim(),
      meaning: meaning.trim(),
      parts: analysis.found.map((f) => ({ t: f.token, role: f.desc })),
      createdAt: new Date().toISOString()
    });
    setTitle('');
    setRule('');
    setSentence('');
    setMeaning('');
    notify('গ্রামার ও বাক্য সাবমিট হয়েছে!');
  };

  const handleBulkImport = async () => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('বাল্ক টেক্সট দিন', 'error');
    let count = 0;
    for (const line of lines) {
      const parts = line.includes('\t') ? line.split('\t') : line.split('|');
      const jp = (parts[0] || '').trim();
      const bn = (parts[1] || '').trim();
      const pTitle = (parts[2] || selectedPattern.title).trim();
      const pRule = (parts[3] || analyzeJapaneseGrammar(jp).tips[0] || '').trim();
      if (!jp && !pTitle) continue;
      const found = analyzeJapaneseGrammar(jp).found;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_grammar'), {
        level,
        lesson: Number(lesson),
        patternTitle: pTitle,
        rule: pRule,
        sentence: jp,
        meaning: bn,
        parts: found.map((f) => ({ t: f.token, role: f.desc })),
        createdAt: new Date().toISOString()
      });
      count++;
    }
    setBulkText('');
    notify(`${count} টি গ্রামার/বাক্য বাল্ক ইমপোর্ট হয়েছে!`);
  };

  const savedForLesson = customGrammars.filter((g) => (g.level || 'starter') === level && Number(g.lesson || 1) === Number(lesson));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-4 border border-slate-200 flex flex-wrap items-center gap-2">
        <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-4 py-2 rounded-xl border text-sm font-bold bg-slate-50">
          {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <select value={lesson} onChange={(e) => setLesson(Number(e.target.value))} className="px-4 py-2 rounded-xl border text-sm font-bold bg-slate-50">
          {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
        </select>
        {GRAMMAR_PATTERNS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPatternId(p.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${patternId === p.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">৫টি বাক্যের অটো গ্রামার ব্যাখ্যা</h3>
          <p className="text-xs text-slate-600">{selectedPattern.rule}</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {selectedPattern.templates.slice(0, 5).map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-indigo-600">বাক্য #{idx + 1}</div>
                  <div className="text-base font-extrabold text-slate-900">{item.jp}</div>
                  <div className="text-xs text-slate-600">{item.bn}</div>
                </div>
                <button onClick={() => playAudio(item.jp)} className="p-2 rounded-xl bg-white border cursor-pointer">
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
              <div className="pt-2 border-t border-slate-200/80 text-[11px] text-slate-700 leading-relaxed">
                <strong>কেন এই বাক্য এভাবে বসেছে:</strong> {selectedPattern.rule} — এখানে{' '}
                {item.parts.map((pt) => `${pt.t} (${pt.role})`).join(' + ')} ক্রমে বসে অর্থ স্পষ্ট করেছে।
              </div>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-extrabold text-base text-slate-900">নিজে বাক্য তৈরি করুন ও সাবমিট দিন</h3>
          <button
            type="button"
            onClick={toggleVoice}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer ${isRecording ? 'bg-red-600 animate-pulse' : 'bg-rose-500 hover:bg-rose-600'}`}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isRecording ? 'শুনছি...' : 'ভয়েজে বাক্য বলুন'}
          </button>
        </div>
        <div className="grid md:grid-cols-2 gap-2.5">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="গ্রামার শিরোনাম" className="px-4 py-2.5 rounded-xl border text-sm" />
          <input value={rule} onChange={(e) => setRule(e.target.value)} placeholder="গ্রামার নিয়ম (ঐচ্ছিক)" className="px-4 py-2.5 rounded-xl border text-sm" />
          <input value={sentence} onChange={(e) => setSentence(e.target.value)} placeholder="জাপানি বাক্য" className="px-4 py-2.5 rounded-xl border text-sm" />
          <input value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder="বাংলা অর্থ" className="px-4 py-2.5 rounded-xl border text-sm" />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold cursor-pointer">সাবমিট করুন</button>
          <button type="button" onClick={() => sentence && playAudio(sentence)} className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
            <Volume2 className="w-4 h-4" /> শুনুন
          </button>
        </div>
      </form>

      <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
        <h3 className="font-extrabold text-base text-slate-900">বাল্ক গ্রামার ও বাক্য ইমপোর্ট</h3>
        <p className="text-xs text-slate-500">ফরম্যাট (প্রতি লাইনে): <code className="bg-slate-100 px-1.5 py-0.5 rounded">জাপানি বাক্য | বাংলা অর্থ | গ্রামার শিরোনাম | নিয়ম</code></p>
        <textarea
          rows={4}
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
          placeholder="わたしはがくせいです。 | আমি ছাত্র। | AはBです | は টপিক পার্টিকেল"
          className="w-full p-3.5 rounded-2xl border text-sm font-mono"
        />
        <button onClick={handleBulkImport} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
          <Upload className="w-4 h-4" /> বাল্ক ইমপোর্ট করুন
        </button>
      </div>

      {savedForLesson.length > 0 && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
          <h3 className="font-extrabold text-base text-slate-900">এই লেসনে সেভ করা গ্রামার ও বাক্য ({savedForLesson.length})</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {savedForLesson.map((g) => (
              <div key={g.id} className="p-4 rounded-2xl border bg-slate-50 space-y-1">
                <div className="text-xs font-bold text-indigo-600">{g.patternTitle}</div>
                {g.sentence && <div className="text-base font-extrabold">{g.sentence}</div>}
                {g.meaning && <div className="text-xs text-slate-600">{g.meaning}</div>}
                {g.rule && <div className="text-[11px] text-slate-500">{g.rule}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 4. QUIZ VIEW
// ==========================================
function KanaView() {
  const [mode, setMode] = useState('hira');
  const data = mode === 'hira' ? HIRAGANA_DATA : KATAKANA_DATA;
  return (
    <div className="bg-white rounded-3xl p-6 border space-y-4">
      <div className="flex gap-2">
        <button onClick={() => setMode('hira')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${mode === 'hira' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>হিরাগানা</button>
        <button onClick={() => setMode('kata')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${mode === 'kata' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>কাতাকানা</button>
      </div>
      <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2.5">
        {data.map((item) => (
          <button key={item.ch} onClick={() => playAudio(item.ch)} className="p-3 rounded-2xl border bg-slate-50 hover:bg-blue-50 text-center cursor-pointer">
            <div className="text-2xl font-extrabold">{item.ch}</div>
            <div className="text-xs text-slate-500">{item.rm}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function AdminPanel({ usersList, cards, conversations, customGrammars, notify }) {
  const [adminTab, setAdminTab] = useState('cards'); // 'cards' | 'sentences_bulk' | 'students'
  const [bulkLevel, setBulkLevel] = useState('starter');
  const [bulkLesson, setBulkLesson] = useState(1);
  const [bulkType, setBulkType] = useState('vocab');
  const [bulkText, setBulkText] = useState('');
  const [sentenceBulkText, setSentenceBulkText] = useState('');
  const [sentencePattern, setSentencePattern] = useState(GRAMMAR_PATTERNS[0].title);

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

  const importSentencesBulk = async () => {
    const lines = sentenceBulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return notify('বাক্য বাল্ক টেক্সট দিন', 'error');
    let count = 0;
    for (const line of lines) {
      const p = line.includes('\t') ? line.split('\t') : line.split('|');
      const sentence = (p[0] || '').trim();
      const meaning = (p[1] || '').trim();
      const reason = (p[2] || analyzeJapaneseGrammar(sentence).tips[0] || '').trim();
      if (!sentence && !meaning) continue;
      const found = analyzeJapaneseGrammar(sentence).found;
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bnl_grammar'), {
        level: bulkLevel,
        lesson: Number(bulkLesson),
        patternTitle: sentencePattern,
        sentence,
        meaning,
        rule: reason,
        parts: found.map((f) => ({ t: f.token, role: f.desc })),
        createdAt: new Date().toISOString()
      });
      count++;
    }
    setSentenceBulkText('');
    notify(`${count} টি বাক্য বাল্ক ইমপোর্ট হয়েছে!`);
  };

  const students = usersList.filter((u) => (u.email || '').toLowerCase() !== ADMIN_EMAIL.toLowerCase());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setAdminTab('cards')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${adminTab === 'cards' ? 'bg-blue-600 text-white' : 'bg-white border'}`}>সব কার্ড ও বাল্ক ইমপোর্ট ({cards.length})</button>
        <button onClick={() => setAdminTab('sentences_bulk')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${adminTab === 'sentences_bulk' ? 'bg-indigo-600 text-white' : 'bg-white border'}`}>বাক্য বাল্ক ইমপোর্ট ({customGrammars.length})</button>
        <button onClick={() => setAdminTab('students')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${adminTab === 'students' ? 'bg-emerald-600 text-white' : 'bg-white border'}`}>শিক্ষার্থী অনুমোদন ({students.length})</button>
      </div>

      {adminTab === 'cards' && (
        <div className="bg-white rounded-3xl p-6 border space-y-3">
          <h3 className="font-extrabold">বাল্ক কার্ড ইমপোর্ট</h3>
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
      )}

      {adminTab === 'sentences_bulk' && (
        <div className="bg-white rounded-3xl p-6 border space-y-3">
          <h3 className="font-extrabold">বাক্য বাল্ক ইমপোর্ট (কথা বলা, গ্রামার ও বাক্য ল্যাবের জন্য)</h3>
          <p className="text-xs text-slate-500">ফরম্যাট: <code className="bg-slate-100 px-1.5 py-0.5 rounded">জাপানি বাক্য | বাংলা অর্থ | কেন এই বাক্য এভাবে বসেছে (ব্যাখ্যা)</code></p>
          <div className="flex flex-wrap gap-2">
            <select value={bulkLevel} onChange={(e) => setBulkLevel(e.target.value)} className="px-3 py-2 rounded-xl border text-sm font-bold">
              {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
            <select value={bulkLesson} onChange={(e) => setBulkLesson(Number(e.target.value))} className="px-3 py-2 rounded-xl border text-sm font-bold">
              {LESSONS.map((n) => <option key={n} value={n}>লেসন {n}</option>)}
            </select>
            <select value={sentencePattern} onChange={(e) => setSentencePattern(e.target.value)} className="px-3 py-2 rounded-xl border text-sm font-bold">
              {GRAMMAR_PATTERNS.map((g) => <option key={g.id} value={g.title}>{g.title}</option>)}
            </select>
          </div>
          <textarea
            rows={5}
            value={sentenceBulkText}
            onChange={(e) => setSentenceBulkText(e.target.value)}
            placeholder={'わたしはがくせいです。 | আমি ছাত্র। | は টপিক পার্টিকেল ও です ভদ্র সমাপ্তি\nごはんをたべます。 | ভাত খাই। | を কর্ম নির্দেশ করে'}
            className="w-full p-3 rounded-xl border text-sm font-mono"
          />
          <button onClick={importSentencesBulk} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /> বাক্য বাল্ক ইমপোর্ট করুন
          </button>
        </div>
      )}

      {adminTab === 'students' && (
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
      )}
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
          <button onClick={onClose} className="cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={save} className="space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer">সেভ করুন</button>
        </form>
        <button onClick={onLogout} className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 font-bold text-sm cursor-pointer">লগআউট</button>
      </div>
    </div>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Lock, Clock, CheckCircle, AlertTriangle, ChevronRight, ChevronLeft, 
  Download, FileText, LayoutDashboard, LogOut, Eye, X, Play, 
  Map, Save, RotateCcw, Home, BarChart3, CheckCircle2, XCircle
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, onSnapshot } from 'firebase/firestore';

// --- DATA & CONSTANTS ---
const KKM = 75;
const QUIZ_DURATION = 120 * 60; // 120 minutes in seconds
const QUIZ_ID = 'latihan_sat_7_v2';

const STUDENT_NAMES = [
  "JOCELYN CAINWEN BANJARNAHOR",
  "JENNYFER LOUISA BASUKI",
  "DISMAWATI WARUWU",
  "KEZIA CHRISTIAN",
  "DEREK ADRIAN BLESKADIT",
  "IRAN NATA NAIL HALAWA",
  "JESSICA CHESLIN BANJARNAHOR"
];

const MATCHING_OPTIONS = [
  "12",
  "13",
  "3 : 4",
  "3xy",
  "8x - 12",
  "4 : 3",
  "-5",
  "8x + 12"
];

const QUESTIONS = [
  // PG (1-15)
  {
    id: 1, type: 'PG', topic: 'Perbandingan',
    question: "Hubungan antara dua besaran di mana jika satu besaran bertambah, maka besaran lainnya juga bertambah dengan rasio yang sama disebut ...",
    options: ["Perbandingan berbalik nilai", "Perbandingan senilai", "Perbandingan tidak tentu", "Perbandingan selisih"],
    correct: 1,
    explanation: "1. Jika besaran A naik dan besaran B ikut naik dengan rasio yang konsisten, maka disebut perbandingan senilai.\n2. Contoh: banyak barang dengan harga total."
  },
  {
    id: 2, type: 'PG', topic: 'Perbandingan',
    question: "Berikut ini yang merupakan contoh perbandingan senilai dalam kehidupan sehari-hari adalah ...",
    options: [
      "Banyaknya pekerja dengan waktu penyelesaian bangunan",
      "Kecepatan kendaraan dengan waktu tempuh perjalanan",
      "Banyaknya buku yang dibeli dengan total harga yang dibayar",
      "Persediaan makanan dengan jumlah hewan ternak"
    ],
    correct: 2,
    explanation: "1. Opsi A, B, dan D adalah contoh perbandingan berbalik nilai (satu naik, yang lain turun).\n2. Opsi C adalah perbandingan senilai: makin banyak buku, makin mahal total harganya."
  },
  {
    id: 3, type: 'PG', topic: 'Perbandingan',
    question: "Pada perbandingan berbalik nilai, jika salah satu besaran nilainya dikalikan 2, maka besaran yang lain akan menjadi ...",
    options: ["Dua kali lipat", "Setengah kali semula", "Tetap sama", "Kuadratnya"],
    correct: 1,
    explanation: "1. Sifat perbandingan berbalik nilai: hasil kali kedua besaran selalu konstan (A × B = k).\n2. Jika A dikali 2, maka B harus dibagi 2 (setengah kalinya) agar hasil kalinya tetap k."
  },
  {
    id: 4, type: 'PG', topic: 'Perbandingan',
    question: "Sebuah perbandingan a : b dapat dituliskan dalam bentuk pecahan dasar sebagai ...",
    options: ["a × b", "a - b", "a/b", "a + b"],
    correct: 2,
    explanation: "1. Simbol ':' dalam perbandingan secara matematis ekuivalen dengan operasi pembagian.\n2. Oleh karena itu, a : b sama maknanya dengan pecahan a/b."
  },
  {
    id: 5, type: 'PG', topic: 'Perbandingan',
    question: "Skala pada peta merupakan contoh penerapan dari konsep ...",
    options: ["Perbandingan berbalik nilai", "Perbandingan senilai", "Perbandingan selisih kuadrat", "Perbandingan berantai"],
    correct: 1,
    explanation: "1. Skala membandingkan jarak peta dengan jarak sebenarnya.\n2. Semakin panjang jarak di peta, semakin jauh pula jarak sebenarnya di lapangan. Ini merupakan konsep perbandingan senilai."
  },
  {
    id: 6, type: 'PG', topic: 'Perbandingan',
    question: "Harga 3 buah pensil adalah Rp6.000. Harga 7 buah pensil yang sejenis adalah ...",
    options: ["Rp12.000", "Rp14.000", "Rp16.000", "Rp21.000"],
    correct: 1,
    explanation: "1. Hitung harga 1 pensil: Rp6.000 ÷ 3 = Rp2.000.\n2. Hitung harga 7 pensil: 7 × Rp2.000 = Rp14.000."
  },
  {
    id: 7, type: 'PG', topic: 'Perbandingan',
    question: "Salah satu ciri perbandingan senilai adalah jika nilai salah satu variabel adalah nol, maka variabel lainnya juga bernilai ...",
    options: ["Satu", "Tak terhingga", "Nol", "Negatif"],
    correct: 2,
    explanation: "1. Perbandingan senilai memiliki model matematika y = kx.\n2. Jika nilai x = 0 disubstitusikan, maka y = k(0) = 0."
  },
  {
    id: 8, type: 'PG', topic: 'Aljabar',
    question: "Diketahui bentuk aljabar 3x² - 5x + 7. Variabel dari bentuk aljabar tersebut adalah...",
    options: ["3 dan -5", "x", "x² dan x", "7"],
    correct: 1,
    explanation: "1. Variabel adalah lambang/huruf yang nilainya belum diketahui.\n2. Pada bentuk 3x² - 5x + 7, satu-satunya huruf (variabel dasar) yang digunakan adalah x. x² hanyalah variabel x yang dikalikan dengan dirinya sendiri."
  },
  {
    id: 9, type: 'PG', topic: 'Aljabar',
    question: "Koefisien dari y pada bentuk aljabar 4x - 5y + 6 adalah...",
    options: ["4", "5", "-5", "6"],
    correct: 2,
    explanation: "1. Koefisien adalah angka (faktor pengali) yang menyertai suatu variabel.\n2. Suku yang memuat variabel y adalah '-5y'. Angka yang melekat pada y adalah -5."
  },
  {
    id: 10, type: 'PG', topic: 'Aljabar',
    question: "Konstanta dari bentuk aljabar 2a² + 3a - 8 adalah...",
    options: ["2", "3", "8", "-8"],
    correct: 3,
    explanation: "1. Konstanta adalah suku yang berdiri sendiri, hanya berupa angka tanpa memiliki variabel.\n2. Pada 2a² + 3a - 8, suku yang tidak memuat variabel adalah -8 (bukan 8)."
  },
  {
    id: 11, type: 'PG', topic: 'Aljabar',
    question: "Dari bentuk-bentuk aljabar berikut, manakah yang merupakan pasangan suku sejenis?",
    options: ["2x dan 2y", "3x² dan 3x", "-5a dan 2a", "4xy dan 4x"],
    correct: 2,
    explanation: "1. Syarat dua suku dikatakan sejenis adalah memiliki huruf variabel yang identik dan pangkat yang juga persis sama.\n2. -5a dan 2a sejenis karena sama-sama memiliki variabel tunggal 'a' berpangkat 1."
  },
  {
    id: 12, type: 'PG', topic: 'Aljabar',
    question: "Hasil dari penjumlahan (3x + 2) + (2x + 5) adalah...",
    options: ["5x + 7", "5x - 3", "x + 7", "6x + 10"],
    correct: 0,
    explanation: "1. Kelompokkan suku-suku yang sejenis: (3x + 2x) + (2 + 5).\n2. Jumlahkan masing-masing kelompok: 5x + 7."
  },
  {
    id: 13, type: 'PG', topic: 'Aljabar',
    question: "Hasil dari (4a - 3b) + (2a + 5b) adalah...",
    options: ["6a - 8b", "6a + 2b", "2a + 2b", "8a - 15b"],
    correct: 1,
    explanation: "1. Kelompokkan suku sejenis: (4a + 2a) + (-3b + 5b).\n2. -3b + 5b sama dengan 2b. Sehingga hasilnya 6a + 2b."
  },
  {
    id: 14, type: 'PG', topic: 'Aljabar',
    question: "Harga sebuah buku adalah x rupiah dan pensil y rupiah. Model matematika aljabar untuk harga 3 buku dan 2 pensil adalah...",
    options: ["5xy", "3y + 2x", "3x + 2y", "6xy"],
    correct: 2,
    explanation: "1. 3 buku dikalikan dengan harganya (x) menjadi 3x.\n2. 2 pensil dikalikan dengan harganya (y) menjadi 2y.\n3. Total harganya adalah gabungan keduanya: 3x + 2y."
  },
  {
    id: 15, type: 'PG', topic: 'Aljabar',
    question: "Umur Budi 5 tahun lebih tua dari umur Andi. Jika umur Andi adalah a tahun, maka model aljabar untuk umur Budi adalah...",
    options: ["5a", "a + 5", "a - 5", "a/5"],
    correct: 1,
    explanation: "1. Kata 'lebih tua' merepresentasikan operasi penjumlahan (+).\n2. Jika umur Andi = a, maka umur Budi = a ditambah 5 tahun, ditulis a + 5."
  },
  
  // MJD (16-20)
  {
    id: 16, type: 'MJD', topic: 'Perbandingan',
    question: "Sederhana dari rasio perbandingan 15 banding 20 (15 : 20).",
    correct: "3 : 4",
    explanation: "1. Bagi kedua angka dengan FPB (Faktor Persekutuan Terbesar) dari 15 dan 20, yaitu 5.\n2. 15 ÷ 5 = 3.\n3. 20 ÷ 5 = 4.\n4. Rasio paling sederhana adalah 3 : 4."
  },
  {
    id: 17, type: 'MJD', topic: 'Perbandingan',
    question: "Tentukan nilai variabel n pada persamaan perbandingan pecahan 2/5 = n/30.",
    correct: "12",
    explanation: "1. Lakukan operasi perkalian silang: 5 × n = 2 × 30.\n2. 5n = 60.\n3. n = 60 ÷ 5 = 12."
  },
  {
    id: 18, type: 'MJD', topic: 'Aljabar',
    question: "Tentukan nilai numerik dari bentuk aljabar 2x - 3y dengan mensubstitusi x = 2 dan y = -3.",
    correct: "13",
    explanation: "1. Masukkan nilai x dan y: 2(2) - 3(-3).\n2. Kalikan: 4 - (-9).\n3. Pengurangan dengan bilangan negatif menjadi positif: 4 + 9 = 13."
  },
  {
    id: 19, type: 'MJD', topic: 'Aljabar',
    question: "Hasil operasi perkalian dari konstanta dengan bentuk aljabar menggunakan sifat distributif: 4(2x - 3).",
    correct: "8x - 12",
    explanation: "1. Kalikan 4 dengan setiap suku yang ada di dalam kurung.\n2. 4 × 2x = 8x.\n3. 4 × (-3) = -12.\n4. Hasil akhirnya: 8x - 12."
  },
  {
    id: 20, type: 'MJD', topic: 'Aljabar',
    question: "Bentuk paling sederhana dari pembagian aljabar berpangkat 12x³y / 4x².",
    correct: "3xy",
    explanation: "1. Bagi koefisien angkanya: 12 ÷ 4 = 3.\n2. Bagi variabel x dengan aturan pangkat (dikurangkan): x³ ÷ x² = x^(3-2) = x.\n3. Variabel y tetap, karena tidak ada pembagi y.\n4. Gabungkan: 3xy."
  },

  // BS (21-25)
  {
    id: 21, type: 'BS', topic: 'Perbandingan',
    question: "Menganalisis kasus: Hubungan antara jumlah bensin yang dikonsumsi dengan jarak tempuh kendaraan adalah contoh perbandingan senilai.",
    correct: "Benar",
    explanation: "1. Semakin jauh jarak tempuh suatu kendaraan, maka volume bensin yang dibakar akan semakin banyak.\n2. Karena kedua besaran mengalami kenaikan bersamaan secara proporsional, ini murni perbandingan senilai."
  },
  {
    id: 22, type: 'BS', topic: 'Perbandingan',
    question: "Menganalisis kasus: Hubungan antara kecepatan rata-rata motor dengan waktu tempuh untuk sampai ke sekolah adalah contoh perbandingan berbalik nilai.",
    correct: "Benar",
    explanation: "1. Semakin laju (cepat) kendaraan melaju, maka waktu yang dibutuhkan untuk sampai akan semakin singkat (sedikit).\n2. Satu nilai naik mengakibatkan nilai yang lain turun. Ini adalah perbandingan berbalik nilai."
  },
  {
    id: 23, type: 'BS', topic: 'Perbandingan',
    question: "Menganalisis kasus: Hubungan antara luas lahan sawah dengan jumlah bibit padi yang dapat ditanam adalah perbandingan berbalik nilai.",
    correct: "Salah",
    explanation: "1. Lahan sawah yang lebih luas tentu akan membutuhkan atau menampung lebih banyak bibit padi.\n2. Oleh karena itu, hubungan ini seharusnya merupakan perbandingan senilai, bukan berbalik nilai."
  },
  {
    id: 24, type: 'BS', topic: 'Aljabar',
    question: "Mengevaluasi teori: Variabel (peubah) adalah lambang pengganti suatu bilangan yang belum diketahui nilainya dengan jelas, umumnya dilambangkan dengan huruf kecil.",
    correct: "Benar",
    explanation: "1. Sesuai dengan definisi dasar Aljabar, variabel bertindak sebagai 'wadah' bagi nilai abstrak yang belum dipastikan.\n2. Penggunaan konvensi huruf kecil (seperti x, y, z, a, b) sangat lazim diterapkan."
  },
  {
    id: 25, type: 'BS', topic: 'Aljabar',
    question: "Mengevaluasi teori: Suku sejenis adalah suku-suku yang memiliki variabel yang sama, meskipun pangkat dari variabel tersebut berbeda.",
    correct: "Salah",
    explanation: "1. Suku sejenis tidak hanya mensyaratkan variabel huruf yang sama, tetapi PANGKAT dari variabel tersebut juga wajib sama persis.\n2. Contoh: 2x dan 5x² adalah tidak sejenis, sehingga tidak bisa dijumlahkan menjadi 7x³."
  },

  // PG6 - Uraian Modifikasi (10 Pilihan Per Soal) (26-30)
  {
    id: 26, type: 'PG6', topic: 'Perbandingan',
    question: "Sebuah mesin cetak dapat mencetak 150 lembar brosur dalam waktu 5 menit. Hitunglah berapa lembar brosur yang dapat dicetak mesin tersebut jika bekerja konstan selama 12 menit!",
    options: [
      "180 lembar", "240 lembar", "300 lembar", "320 lembar", "360 lembar", 
      "400 lembar", "420 lembar", "450 lembar", "500 lembar", "600 lembar"
    ],
    correct: 4,
    explanation: "Langkah Penyelesaian:\n1. Identifikasi jenis perbandingan: Waktu bertambah, jumlah cetakan pasti bertambah (Perbandingan Senilai).\n2. Hitung kecepatan per menit mesin: 150 lembar ÷ 5 menit = 30 lembar/menit.\n3. Hitung hasil selama 12 menit: 12 menit × 30 lembar = 360 lembar."
  },
  {
    id: 27, type: 'PG6', topic: 'Perbandingan',
    question: "Seorang peternak memiliki persediaan pakan untuk 20 ekor ayam yang diperkirakan habis dalam waktu 15 hari. Jika esoknya peternak tersebut membeli 10 ekor ayam tambahan, dalam berapa harikah persediaan pakan tersebut akan habis?",
    options: [
      "5 hari", "8 hari", "10 hari", "12 hari", "15 hari", 
      "18 hari", "20 hari", "22 hari", "25 hari", "30 hari"
    ],
    correct: 2,
    explanation: "Langkah Penyelesaian:\n1. Identifikasi: Ayam bertambah, pakan pasti lebih cepat habis (Perbandingan Berbalik Nilai).\n2. Hitung total ayam sekarang = 20 ekor + 10 ekor = 30 ekor ayam.\n3. Model persamaan: Ayam₁ × Waktu₁ = Ayam₂ × Waktu₂\n4. 20 × 15 = 30 × Waktu₂\n5. 300 = 30 × Waktu₂\n6. Waktu₂ = 300 ÷ 30 = 10 hari."
  },
  {
    id: 28, type: 'PG6', topic: 'Aljabar',
    question: "Tentukan hasil pengurangan bentuk aljabar (5x + 2y) - (2x - 3y)!",
    options: [
      "3x - y", "3x + y", "3x - 5y", "3x + 5y", "7x - y", 
      "7x + y", "7x - 5y", "7x + 5y", "-3x + 5y", "3x - 6y"
    ],
    correct: 3,
    explanation: "Langkah Penyelesaian:\n1. Buka tanda kurung dengan mendistribusikan tanda minus (negatif) ke kurung kedua: 5x + 2y - 2x - (-3y).\n2. Minus bertemu minus menjadi plus: 5x + 2y - 2x + 3y.\n3. Kelompokkan suku sejenis: (5x - 2x) + (2y + 3y).\n4. Hitung hasilnya: 3x + 5y."
  },
  {
    id: 29, type: 'PG6', topic: 'Aljabar',
    question: "Sebuah persegi memiliki panjang sisi yang dinyatakan dengan (x + 2). Tentukan luas persegi tersebut dalam bentuk aljabar yang paling sederhana termodifikasi!",
    options: [
      "x² + 4", "x² - 4", "x² + 2x + 4", "x² + 4x + 2", "x² + 4x + 4", 
      "x² - 4x + 4", "2x + 4", "4x + 4", "x² + 4x", "x² + 2"
    ],
    correct: 4,
    explanation: "Langkah Penyelesaian:\n1. Ingat kembali rumus luas persegi: L = sisi × sisi.\n2. L = (x + 2)(x + 2).\n3. Gunakan prinsip perkalian pelangi / distributif: x(x) + x(2) + 2(x) + 2(2).\n4. L = x² + 2x + 2x + 4.\n5. Sederhanakan suku sejenis: L = x² + 4x + 4."
  },
  {
    id: 30, type: 'PG6', topic: 'Aljabar',
    question: "Sebuah taman berbentuk persegi panjang memiliki ukuran panjang (2x + 1) meter dan lebar (x - 3) meter. Hitunglah keliling taman tersebut dalam bentuk aljabar linier!",
    options: [
      "3x - 2", "3x + 2", "6x - 2", "6x + 2", "6x - 4", 
      "6x + 4", "6x - 6", "2x - 4", "4x - 6", "6x - 8"
    ],
    correct: 4,
    explanation: "Langkah Penyelesaian:\n1. Rumus keliling persegi panjang adalah K = 2 × (Panjang + Lebar).\n2. Masukkan ke dalam rumus: K = 2 × ((2x + 1) + (x - 3)).\n3. Operasikan aljabar di dalam kurung terlebih dahulu (gabung yang sejenis): K = 2 × (3x - 2).\n4. Kalikan konstanta 2 ke dalam kurung secara distributif: K = 6x - 4."
  }
];

// --- FIREBASE CONFIG ---
const appId = typeof __app_id !== 'undefined' ? __app_id : 'latihan-sat-math-7-app';
const getFirebaseServices = () => {
  if (typeof __firebase_config === 'undefined') return null;
  try {
    const firebaseConfig = JSON.parse(__firebase_config);
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app);
    return { auth, db };
  } catch (error) {
    console.error("Firebase Initialization Error:", error);
    return null;
  }
};

// --- MAIN APP COMPONENT ---
export default function App() {
  const [view, setView] = useState('start'); // start, quiz, result, teacher
  const [user, setUser] = useState(null);
  const firebaseServices = useMemo(() => getFirebaseServices(), []);

  // Student State
  const [studentName, setStudentName] = useState('');
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION);
  const [isResumed, setIsResumed] = useState(false);
  const [savedSessionFound, setSavedSessionFound] = useState(false);
  const [savedSessionData, setSavedSessionData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Results State
  const [finalScore, setFinalScore] = useState(0);
  const [finalStats, setFinalStats] = useState(null);

  // Teacher State
  const [teacherPwd, setTeacherPwd] = useState('');
  const [teacherError, setTeacherError] = useState('');
  const [teacherView, setTeacherView] = useState('dashboard'); // dashboard, kunci, detail
  const [studentResults, setStudentResults] = useState([]);
  const [selectedStudentResult, setSelectedStudentResult] = useState(null);

  // Load html2pdf
  useEffect(() => {
    const script = document.createElement('script');
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
    script.async = true;
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
  }, []);

  // Firebase Auth
  useEffect(() => {
    if (!firebaseServices) return;
    const { auth } = firebaseServices;

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.error("Auth error", e);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, [firebaseServices]);

  // Check saved session (Using Correct Segment Paths)
  useEffect(() => {
    if (!firebaseServices || !user || !studentName || view !== 'start') return;
    const { db } = firebaseServices;
    const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'quiz_progress', QUIZ_ID);
    
    getDoc(docRef).then((docSnap) => {
      if (docSnap.exists() && docSnap.data().studentName === studentName && !docSnap.data().isSubmitted) {
        setSavedSessionFound(true);
        setSavedSessionData(docSnap.data());
      } else {
        setSavedSessionFound(false);
        setSavedSessionData(null);
      }
    }).catch(e => console.error(e));
  }, [user, studentName, view, firebaseServices]);

  // Handle auto-save
  useEffect(() => {
    if (!firebaseServices || !user || view !== 'quiz' || isSubmitting) return;
    const { db } = firebaseServices;
    const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'quiz_progress', QUIZ_ID);
    
    const saveData = {
      studentName,
      answers,
      timeLeft,
      lastUpdated: new Date().toISOString(),
      isSubmitted: false
    };

    const timerId = setTimeout(() => {
      setDoc(docRef, saveData, { merge: true }).catch(e => console.error("Auto-save failed", e));
    }, 2000); // Debounce auto-save

    return () => clearTimeout(timerId);
  }, [answers, timeLeft, user, view, isSubmitting, studentName, firebaseServices]);

  // Prevent accidental close
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (view === 'quiz') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [view]);

  // Helper functions
  const calculateResult = (studentAnswers) => {
    let correct = 0;
    let topicMastery = { 'Perbandingan': { total: 0, correct: 0 }, 'Aljabar': { total: 0, correct: 0 } };
    
    QUESTIONS.forEach(q => {
      topicMastery[q.topic].total += 1;
      const ans = studentAnswers[q.id];
      if (ans !== undefined && ans === q.correct) {
        correct += 1;
        topicMastery[q.topic].correct += 1;
      }
    });

    const score = Math.round((correct / QUESTIONS.length) * 100);
    return { score, correct, topicMastery };
  };

  const handleStartQuiz = (resume = false) => {
    if (!studentName) return;
    if (resume && savedSessionData) {
      setAnswers(savedSessionData.answers || {});
      setTimeLeft(savedSessionData.timeLeft || QUIZ_DURATION);
      setIsResumed(true);
    } else {
      setAnswers({});
      setTimeLeft(QUIZ_DURATION);
      setIsResumed(false);
    }
    setView('quiz');
  };

  const submitQuiz = async (forceSubmitAnswers = answers) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const stats = calculateResult(forceSubmitAnswers);
    setFinalScore(stats.score);
    setFinalStats(stats);
    
    if (firebaseServices && user) {
      const { db } = firebaseServices;
      const resultData = {
        uid: user.uid,
        studentName,
        answers: forceSubmitAnswers,
        score: stats.score,
        correctCount: stats.correct,
        timeSpent: QUIZ_DURATION - timeLeft,
        submittedAt: new Date().toISOString()
      };
      
      try {
        const resultDocRef = doc(collection(db, 'artifacts', appId, 'public', 'data', `results_${QUIZ_ID}`));
        await setDoc(resultDocRef, resultData);
        
        const progRef = doc(db, 'artifacts', appId, 'users', user.uid, 'quiz_progress', QUIZ_ID);
        await setDoc(progRef, { isSubmitted: true }, { merge: true });
      } catch (error) {
        console.error("Failed to submit result", error);
      }
    }
    
    setIsSubmitting(false);
    setView('result');
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const generatePDF = (elementId, filename) => {
    const element = document.getElementById(elementId);
    if (!element || typeof html2pdf === 'undefined') {
       console.error("PDF generator not ready");
       return;
    }
    
    const opt = {
      margin:       10,
      filename:     filename,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
  };

  // --- VIEWS ---

  if (view === 'start') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden font-sans text-slate-100">
        <div className="absolute top-10 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>

        <button 
          onClick={() => setView('teacher_login')}
          className="absolute top-6 right-6 p-2 text-white/10 hover:text-white/50 transition-colors z-50 rounded-full"
          title="Area Guru"
        >
          <Lock className="w-5 h-5" />
        </button>

        <div className="w-full max-w-xl bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2.5rem] p-8 md:p-12 shadow-2xl animate-in zoom-in duration-500 relative z-10">
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-5xl font-extrabold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-4 leading-tight">
              Latihan 1 SAT Matematika 7
            </h1>
            <p className="text-slate-300 text-lg">Perbandingan & Aljabar</p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-10">
            <div className="bg-white/5 rounded-2xl p-4 flex flex-col items-center justify-center border border-white/5">
              <FileText className="text-cyan-400 mb-2 w-6 h-6" />
              <span className="text-sm text-slate-400">Soal</span>
              <span className="font-bold text-lg">30</span>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 flex flex-col items-center justify-center border border-white/5">
              <Clock className="text-purple-400 mb-2 w-6 h-6" />
              <span className="text-sm text-slate-400">Waktu</span>
              <span className="font-bold text-lg">120m</span>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 flex flex-col items-center justify-center border border-white/5">
              <CheckCircle className="text-emerald-400 mb-2 w-6 h-6" />
              <span className="text-sm text-slate-400">KKM</span>
              <span className="font-bold text-lg">{KKM}</span>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2 ml-2">Nama Lengkap Peserta</label>
              <select 
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all appearance-none"
              >
                <option value="" disabled>-- Pilih Nama Anda --</option>
                {STUDENT_NAMES.map(name => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>

            {savedSessionFound && (
              <div className="bg-amber-500/20 border border-amber-500/50 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in slide-in-from-bottom">
                <div className="flex items-center gap-3">
                  <Save className="text-amber-400 w-6 h-6 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-amber-200">Sesi Kuis Tersimpan</p>
                    <p className="text-xs text-amber-400/80">Sisa waktu: {formatTime(savedSessionData?.timeLeft || 0)}</p>
                  </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button 
                    onClick={() => handleStartQuiz(false)}
                    className="flex-1 sm:flex-none px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm transition-all text-center"
                  >
                    Ulang Baru
                  </button>
                  <button 
                    onClick={() => handleStartQuiz(true)}
                    className="flex-1 sm:flex-none px-4 py-2 bg-amber-500 hover:bg-amber-600 rounded-xl text-sm text-slate-900 font-bold transition-all text-center flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="w-4 h-4" /> Lanjut
                  </button>
                </div>
              </div>
            )}

            {!savedSessionFound && (
              <button 
                onClick={() => handleStartQuiz(false)}
                disabled={!studentName}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-2xl px-6 py-4 flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg shadow-cyan-500/25"
              >
                Mulai Ujian <Play className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'teacher_login') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2rem] p-8 animate-in zoom-in">
          <div className="flex justify-center mb-6">
            <div className="bg-purple-500/20 p-4 rounded-full border border-purple-500/30">
              <Lock className="text-purple-400 w-8 h-8" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-center text-white mb-6">Akses Guru</h2>
          {teacherError && (
            <div className="bg-red-500/20 text-red-200 border border-red-500/50 px-4 py-3 rounded-xl mb-4 text-sm text-center">
              {teacherError}
            </div>
          )}
          <input 
            type="password"
            placeholder="Password"
            value={teacherPwd}
            onChange={(e) => setTeacherPwd(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                if (teacherPwd === 'smpkrab26') {
                  setTeacherError('');
                  setView('teacher');
                } else {
                  setTeacherError('Password salah!');
                }
              }
            }}
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white mb-4 focus:outline-none focus:border-purple-500"
          />
          <button 
            onClick={() => {
              if (teacherPwd === 'smpkrab26') {
                setTeacherError('');
                setView('teacher');
              } else {
                setTeacherError('Password salah!');
              }
            }}
            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-xl active:scale-95 transition-all mb-4"
          >
            Masuk
          </button>
          <button 
            onClick={() => { setView('start'); setTeacherPwd(''); setTeacherError(''); }}
            className="w-full text-slate-400 hover:text-white text-sm py-2"
          >
            Kembali ke Siswa
          </button>
        </div>
      </div>
    );
  }

  if (view === 'teacher') {
    return (
      <TeacherDashboard 
        firebaseServices={firebaseServices} 
        onLogout={() => { setView('start'); setTeacherPwd(''); }}
        generatePDF={generatePDF}
      />
    );
  }

  if (view === 'quiz') {
    return (
      <QuizView 
        answers={answers} 
        setAnswers={setAnswers}
        timeLeft={timeLeft}
        setTimeLeft={setTimeLeft}
        studentName={studentName}
        submitQuiz={submitQuiz}
        isSubmitting={isSubmitting}
      />
    );
  }

  if (view === 'result') {
    return (
      <ResultView 
        score={finalScore}
        stats={finalStats}
        studentName={studentName}
        answers={answers}
        setView={setView}
        generatePDF={generatePDF}
      />
    );
  }

  return null;
}

// --- QUIZ VIEW COMPONENT ---
function QuizView({ answers, setAnswers, timeLeft, setTimeLeft, studentName, submitQuiz, isSubmitting }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showMap, setShowMap] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const q = QUESTIONS[currentIdx];
  const isTimeCritical = timeLeft < 300; // < 5 mins

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          submitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitQuiz, setTimeLeft]);

  const handleSelectAnswer = (ans) => {
    setAnswers(prev => ({ ...prev, [q.id]: ans }));
  };

  const progressPct = (Object.keys(answers).length / QUESTIONS.length) * 100;
  const unansweredCount = QUESTIONS.length - Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-32 pt-24">
      {/* Sticky Header */}
      <div className="fixed top-0 left-0 w-full bg-white/80 backdrop-blur-lg border-b border-slate-200 z-[80] shadow-sm">
        <div className="w-full h-1 bg-slate-100">
          <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${progressPct}%` }}></div>
        </div>
        
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowExitConfirm(true)}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-slate-700 truncate max-w-[200px]">{studentName}</p>
              <p className="text-xs text-slate-500">Soal Terjawab: {Object.keys(answers).length}/{QUESTIONS.length}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <button 
              onClick={() => setShowMap(true)}
              className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl text-sm font-medium transition-colors"
            >
              <Map className="w-4 h-4 text-blue-600" />
              <span className="hidden sm:inline">Peta Soal</span>
            </button>

            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-lg border ${isTimeCritical ? 'bg-red-50 text-red-600 border-red-200 animate-pulse' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
              <Clock className={`w-5 h-5 ${isTimeCritical ? 'text-red-500' : 'text-slate-400'}`} />
              {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-4 animate-in fade-in slide-in-from-bottom-4">
        <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-slate-100 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-100 text-blue-700 font-bold px-4 py-1.5 rounded-full text-sm">
              Soal {currentIdx + 1}
            </div>
            <div className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full text-xs font-medium border border-slate-200">
              {q.topic} - {q.type === 'PG' ? 'Pilihan Ganda' : q.type === 'MJD' ? 'Menjodohkan' : q.type === 'BS' ? 'Benar / Salah' : 'Uraian Numerik'}
            </div>
          </div>

          <h2 className="text-lg md:text-xl font-medium text-slate-800 leading-relaxed mb-8">
            {q.question}
          </h2>

          <div className="space-y-3">
            {q.type === 'PG' && q.options.map((opt, i) => {
              const isSelected = answers[q.id] === i;
              return (
                <button
                  key={i}
                  onClick={() => handleSelectAnswer(i)}
                  className={`w-full text-left px-6 py-4 rounded-2xl border-2 transition-all active:scale-[0.98] ${
                    isSelected 
                      ? 'border-blue-500 bg-blue-50/50 font-medium text-blue-800 shadow-sm' 
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 flex items-center justify-center rounded-full border-2 ${isSelected ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-300'}`}>
                      {String.fromCharCode(65 + i)}
                    </div>
                    <span>{opt}</span>
                  </div>
                </button>
              );
            })}

            {q.type === 'PG6' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt, i) => {
                  const isSelected = answers[q.id] === i;
                  return (
                    <button
                      key={i}
                      onClick={() => handleSelectAnswer(i)}
                      className={`px-4 py-4 rounded-xl border-2 transition-all active:scale-[0.98] text-left font-medium flex items-center ${
                        isSelected 
                          ? 'border-blue-500 bg-blue-50/80 text-blue-800 shadow-sm' 
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <span className={`font-bold mr-3 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`}>
                        {String.fromCharCode(65 + i)}.
                      </span> 
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {q.type === 'BS' && ['Benar', 'Salah'].map((opt) => {
              const isSelected = answers[q.id] === opt;
              return (
                <button
                  key={opt}
                  onClick={() => handleSelectAnswer(opt)}
                  className={`w-full text-left px-6 py-5 rounded-2xl border-2 transition-all active:scale-[0.98] text-center font-bold text-lg ${
                    isSelected 
                      ? (opt === 'Benar' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-red-500 bg-red-50 text-red-700')
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  {opt}
                </button>
              );
            })}

            {q.type === 'MJD' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MATCHING_OPTIONS.map((opt, i) => {
                  const isSelected = answers[q.id] === opt;
                  return (
                    <button
                      key={i}
                      onClick={() => handleSelectAnswer(opt)}
                      className={`px-4 py-4 rounded-xl border-2 transition-all active:scale-95 text-center font-medium ${
                        isSelected 
                          ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm' 
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Bottom Nav */}
      <div className="fixed bottom-6 left-0 w-full z-[90] px-4 pointer-events-none">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4 pointer-events-auto">
          <button 
            onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
            disabled={currentIdx === 0}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white text-slate-700 border border-slate-200 px-6 py-4 rounded-2xl shadow-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 font-medium"
          >
            <ChevronLeft className="w-5 h-5" /> <span className="hidden sm:inline">Sebelumnya</span>
          </button>
          
          <button 
            onClick={() => setShowSubmitConfirm(true)}
            className="flex-none px-8 py-4 rounded-2xl shadow-xl font-bold transition-all active:scale-95 flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            <CheckCircle2 className="w-5 h-5" /> Selesai
          </button>

          <button 
            onClick={() => setCurrentIdx(Math.min(QUESTIONS.length - 1, currentIdx + 1))}
            disabled={currentIdx === QUESTIONS.length - 1}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-4 rounded-2xl shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 font-medium"
          >
            <span className="hidden sm:inline">Selanjutnya</span> <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Map Drawer Overlay */}
      {showMap && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowMap(false)}></div>
          <div className="w-full max-w-sm bg-white h-full shadow-2xl relative flex flex-col animate-in slide-in-from-right">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-800">Peta Soal</h3>
              <button onClick={() => setShowMap(false)} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-5 gap-3">
                {QUESTIONS.map((qItem, i) => {
                  const isAnswered = answers[qItem.id] !== undefined;
                  const isActive = currentIdx === i;
                  return (
                    <button
                      key={qItem.id}
                      onClick={() => { setCurrentIdx(i); setShowMap(false); }}
                      className={`w-full aspect-square rounded-xl font-bold flex items-center justify-center transition-all border-2 ${
                        isActive 
                          ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20' 
                          : isAnswered
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              
              <div className="mt-8 space-y-3">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <div className="w-4 h-4 bg-blue-50 border-2 border-blue-500 rounded-md"></div>
                  <span>Sedang dikerjakan</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <div className="w-4 h-4 bg-emerald-500 border-2 border-emerald-500 rounded-md"></div>
                  <span>Sudah dijawab</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <div className="w-4 h-4 bg-white border-2 border-slate-200 rounded-md"></div>
                  <span>Belum dijawab</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl scale-in-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-center text-slate-800 mb-2">Keluar Kuis?</h3>
            <p className="text-center text-slate-500 mb-6">Progress Anda tersimpan otomatis, tapi timer akan terus berjalan di latar belakang (simulasi). Yakin ingin kembali ke awal?</p>
            <div className="flex gap-3">
              <button onClick={() => setShowExitConfirm(false)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all">Batal</button>
              <button onClick={() => window.location.reload()} className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-all">Ya, Keluar</button>
            </div>
          </div>
        </div>
      )}

      {showSubmitConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl scale-in-center text-center">
            {unansweredCount > 0 ? (
              <div>
                <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Belum Selesai Semua!</h3>
                <p className="text-slate-500 mb-6">Masih ada <strong className="text-amber-600">{unansweredCount} soal</strong> yang belum dijawab. Apakah Anda yakin ingin mengumpulkan sekarang?</p>
              </div>
            ) : (
              <div>
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Kumpulkan Jawaban?</h3>
                <p className="text-slate-500 mb-6">Pastikan semua jawaban sudah benar. Waktu Anda masih {formatTime(timeLeft)}.</p>
              </div>
            )}
            
            <div className="flex gap-3">
              <button onClick={() => setShowSubmitConfirm(false)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all">Periksa Lagi</button>
              <button 
                onClick={() => submitQuiz()} 
                disabled={isSubmitting}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl transition-all flex justify-center items-center"
              >
                {isSubmitting ? 'Loading...' : 'Ya, Kumpulkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- RESULT VIEW COMPONENT ---
function ResultView({ score, stats, studentName, answers, setView, generatePDF }) {
  const isPassed = score >= KKM;
  const [showReview, setShowReview] = useState(false);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  const [autoDownloaded, setAutoDownloaded] = useState(false);

  useEffect(() => {
    if (!autoDownloaded && stats) {
      // Memberi sedikit jeda agar DOM template dirender sepenuhnya sebelum html2pdf bekerja
      const timer = setTimeout(() => {
        generatePDF('pdf-auto-download', `Bukti_Ujian_${studentName.replace(/\s+/g, '_')}.pdf`);
        setAutoDownloaded(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [autoDownloaded, stats, studentName, generatePDF]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 p-4 md:p-8 font-sans pb-32">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Main Score Card */}
        <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-slate-200 text-center relative overflow-hidden animate-in zoom-in slide-in-from-bottom">
          <div className="relative z-10">
            <h1 className="text-2xl font-bold text-slate-500 mb-2">Hasil Penilaian Akhir</h1>
            <p className="text-xl font-medium text-slate-800 mb-8">{studentName}</p>
            
            <div className="flex justify-center mb-6 relative">
              <svg className="w-48 h-48 transform -rotate-90">
                <circle cx="96" cy="96" r="88" className="stroke-slate-100" strokeWidth="12" fill="none" />
                <circle 
                  cx="96" cy="96" r="88" 
                  className={isPassed ? "stroke-emerald-500" : "stroke-red-500"} 
                  strokeWidth="12" fill="none" strokeLinecap="round"
                  style={{ strokeDasharray: 553, strokeDashoffset: 553 - (553 * score) / 100, transition: 'stroke-dashoffset 1.5s ease-out' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-6xl font-black ${isPassed ? 'text-emerald-500' : 'text-red-500'}`}>{score}</span>
              </div>
            </div>

            <div className={`inline-flex items-center gap-2 px-6 py-2 rounded-full font-bold text-lg mb-8 ${isPassed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
              {isPassed ? <span className="flex items-center gap-2"><CheckCircle2 className="w-6 h-6"/> Lulus KKM</span> : <span className="flex items-center gap-2"><XCircle className="w-6 h-6"/> Belum Tuntas</span>}
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto mb-8">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <p className="text-sm text-slate-500">Benar</p>
                <p className="text-2xl font-bold text-slate-800">{stats?.correct} / 30</p>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <p className="text-sm text-slate-500">Nilai KKM</p>
                <p className="text-2xl font-bold text-slate-800">{KKM}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              {isPassed ? (
                <div className="flex flex-col sm:flex-row gap-4">
                  <button onClick={() => setShowReview(!showReview)} className="px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2">
                    <Eye className="w-5 h-5"/> {showReview ? 'Tutup Pembahasan' : 'Pembahasan Lengkap'}
                  </button>
                  <button onClick={() => generatePDF('pdf-student-passed', `Laporan_SAT_${studentName.replace(/\s+/g, '_')}.pdf`)} className="px-6 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2">
                    <Download className="w-5 h-5"/> Laporan PDF
                  </button>
                </div>
              ) : (
                <button onClick={() => setShowReview(!showReview)} className="px-6 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2">
                  <CheckCircle className="w-5 h-5"/> Cek Status Jawaban
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Progress per Topic */}
        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200 animate-in fade-in slide-in-from-bottom" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-xl font-bold text-slate-800 mb-6">Penguasaan Materi</h2>
          <div className="space-y-6">
            {stats && Object.entries(stats.topicMastery).map(([topic, data]) => {
              const pct = (data.correct / data.total) * 100;
              return (
                <div key={topic}>
                  <div className="flex justify-between text-sm font-medium mb-2">
                    <span className="text-slate-700">{topic}</span>
                    <span className="text-slate-500">{data.correct}/{data.total} ({Math.round(pct)}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${pct >= 75 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Conditional Review Section */}
        {showReview && (
          <div className="space-y-6 animate-in fade-in">
            <h2 className="text-2xl font-bold text-slate-800 pl-4 border-l-4 border-blue-500">Detail Jawaban</h2>
            {QUESTIONS.map((q, i) => {
              const studentAns = answers[q.id];
              const isCorrectAns = studentAns === q.correct;
              
              let studentAnsText = studentAns !== undefined ? studentAns : 'Kosong';
              let correctAnsText = q.correct;
              
              if ((q.type === 'PG' || q.type === 'PG6') && studentAns !== undefined) {
                studentAnsText = q.options[studentAns];
              }
              if (q.type === 'PG' || q.type === 'PG6') {
                correctAnsText = q.options[q.correct];
              }

              return (
                <div key={q.id} className={`bg-white rounded-[1.5rem] p-6 md:p-8 shadow-sm border ${isCorrectAns ? 'border-emerald-200' : 'border-red-200'}`}>
                  <div className="flex gap-4">
                    <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-bold ${isCorrectAns ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-800 mb-4">{q.question}</p>
                      
                      <div className="grid sm:grid-cols-2 gap-4 mb-4">
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                          <p className="text-xs text-slate-500 mb-1">Jawaban Anda</p>
                          <p className={`font-semibold ${isCorrectAns ? 'text-emerald-600' : 'text-red-600'}`}>{studentAnsText}</p>
                        </div>
                        {isPassed && !isCorrectAns && (
                          <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                            <p className="text-xs text-emerald-600/70 mb-1">Kunci Jawaban</p>
                            <p className="font-semibold text-emerald-700">{correctAnsText}</p>
                          </div>
                        )}
                      </div>

                      {isPassed && (
                        <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 text-sm text-slate-600 whitespace-pre-line">
                          <p className="font-bold text-blue-800 mb-1 text-xs">Penjelasan:</p>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Floating Action Restart/Home */}
      <div className="fixed bottom-6 left-0 w-full z-50 px-4 flex justify-center">
        <button 
          onClick={() => setShowRestartConfirm(true)}
          className="bg-slate-900 text-white px-8 py-4 rounded-full shadow-2xl font-bold flex items-center gap-2 hover:bg-slate-800 active:scale-95 transition-all"
        >
          <Home className="w-5 h-5"/> Beranda Awal
        </button>
      </div>

      {/* Restart Confirm */}
      {showRestartConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl scale-in-center text-center">
            <h3 className="text-xl font-bold text-slate-800 mb-2">Kembali ke Beranda?</h3>
            <p className="text-slate-500 mb-6">Progress Anda saat ini akan dianggap selesai.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowRestartConfirm(false)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all">Batal</button>
              <button onClick={() => { window.location.reload(); }} className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all">Ya, Kembali</button>
            </div>
          </div>
        </div>
      )}

      {/* HIDDEN PDF TEMPLATES FOR STUDENT */}
      <div className="absolute top-[-9999px] left-[-9999px] opacity-0 pointer-events-none">
        
        {/* Template 1: Passed Student (Laporan Lulus) */}
        {isPassed && (
          <div id="pdf-student-passed" style={{ width: '794px', backgroundColor: 'white', padding: '40px', color: '#1e293b', fontFamily: 'sans-serif' }}>
            <div style={{ textAlign: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '20px', marginBottom: '30px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 10px 0' }}>LAPORAN HASIL SAT MATEMATIKA 7</h1>
              <p style={{ margin: '0', color: '#64748b' }}>SMP Kristen Anak Bangsa - Tahun Ajaran 2025/2026</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', backgroundColor: '#f8fafc', padding: '20px', borderRadius: '12px' }}>
              <div>
                <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#64748b' }}>Nama Siswa</p>
                <p style={{ margin: '0', fontSize: '18px', fontWeight: 'bold' }}>{studentName}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#64748b' }}>Skor Akhir</p>
                <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>{score}</p>
              </div>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '15px' }}>Rekapitulasi Penguasaan Materi</h3>
              {stats && Object.entries(stats.topicMastery).map(([topic, data]) => (
                <div key={topic} style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '4px' }}>
                    <span>{topic}</span>
                    <span>{Math.round((data.correct / data.total) * 100)}%</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px' }}>
                    <div style={{ height: '100%', backgroundColor: '#3b82f6', borderRadius: '4px', width: `${(data.correct / data.total) * 100}%` }}></div>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '15px' }}>Rincian Kesalahan</h3>
              {QUESTIONS.map((q, i) => {
                const studentAns = answers[q.id];
                const isCorrect = studentAns === q.correct;
                if (isCorrect) return null; // Only show mistakes
                
                let sAnsText = studentAns !== undefined ? studentAns : 'Kosong';
                if ((q.type === 'PG' || q.type === 'PG6') && studentAns !== undefined) sAnsText = q.options[studentAns];

                return (
                  <div key={i} style={{ marginBottom: '20px', pageBreakInside: 'avoid', backgroundColor: '#fef2f2', padding: '15px', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: 'bold' }}>{i + 1}. {q.question}</p>
                    <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#ef4444' }}>Jawaban Anda: {sAnsText}</p>
                    <p style={{ margin: '0', fontSize: '12px', color: '#10b981' }}>Jawaban Benar: {(q.type === 'PG' || q.type === 'PG6') ? q.options[q.correct] : q.correct}</p>
                  </div>
                );
              })}
              {score === 100 && <p style={{ textAlign: 'center', color: '#10b981', fontWeight: 'bold', padding: '20px' }}>Sempurna! Tidak ada kesalahan.</p>}
            </div>
            
            <div style={{ marginTop: '50px', textAlign: 'center', fontSize: '12px', color: '#94a3b8' }}>
              <p>Dicetak secara otomatis oleh Sistem Ujian CBT pada {new Date().toLocaleDateString('id-ID')}</p>
            </div>
          </div>
        )}

        {/* Template 2: Auto-Download (Bukti Seluruh Pengerjaan) */}
        <div id="pdf-auto-download" style={{ width: '794px', backgroundColor: 'white', padding: '40px', color: '#1e293b', fontFamily: 'sans-serif' }}>
          <div style={{ textAlign: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '20px', marginBottom: '30px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 10px 0' }}>BUKTI HASIL UJIAN SAT MATEMATIKA 7</h1>
            <p style={{ margin: '0', color: '#64748b' }}>SMP Kristen Anak Bangsa - Tahun Ajaran 2025/2026</p>
          </div>

          <table style={{ width: '100%', marginBottom: '30px', borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', width: '30%', color: '#64748b' }}>Nama Peserta</td>
                <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold' }}>{studentName}</td>
              </tr>
              <tr>
                <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>Nilai Akhir</td>
                <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold', color: isPassed ? '#10b981' : '#ef4444' }}>
                  {score} / 100 (Benar {stats?.correct} dari 30)
                </td>
              </tr>
            </tbody>
          </table>

          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '15px' }}>Rincian Jawaban Peserta</h3>
            {QUESTIONS.map((q, i) => {
              const studentAns = answers[q.id];
              const isCorrect = studentAns === q.correct;
              
              let sAnsText = studentAns !== undefined ? studentAns : 'Tidak Dijawab';
              if ((q.type === 'PG' || q.type === 'PG6') && studentAns !== undefined) sAnsText = q.options[studentAns];

              return (
                <div key={i} style={{ marginBottom: '15px', pageBreakInside: 'avoid', padding: '12px', backgroundColor: isCorrect ? '#f0fdf4' : '#fef2f2', borderRadius: '6px', border: `1px solid ${isCorrect ? '#bbf7d0' : '#fecaca'}` }}>
                  <p style={{ margin: '0 0 5px 0', fontSize: '13px', fontWeight: 'bold', color: '#1e293b' }}>{i + 1}. {q.question}</p>
                  <p style={{ margin: '0', fontSize: '12px', color: '#475569' }}>
                    Jawaban Anda: <strong style={{ color: isCorrect ? '#15803d' : '#b91c1c' }}>{sAnsText}</strong>
                    <span style={{ marginLeft: '8px', fontWeight: 'bold', color: isCorrect ? '#15803d' : '#b91c1c' }}>
                      {isCorrect ? '✓ Benar' : '✗ Salah'}
                    </span>
                  </p>
                </div>
              );
            })}
          </div>
          
          <div style={{ marginTop: '50px', textAlign: 'center', fontSize: '12px', color: '#94a3b8' }}>
            <p>Dicetak secara otomatis oleh Sistem Ujian CBT pada {new Date().toLocaleString('id-ID')}</p>
          </div>
        </div>
      </div>

    </div>
  );
}

// --- TEACHER DASHBOARD COMPONENT ---
function TeacherDashboard({ firebaseServices, onLogout, generatePDF }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewState, setViewState] = useState('dashboard'); // dashboard, kunci, detail
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    if (!firebaseServices) return;
    const { db } = firebaseServices;
    
    // Fetch results from public data
    const resultsRef = collection(db, 'artifacts', appId, 'public', 'data', `results_${QUIZ_ID}`);
    
    const unsubscribe = onSnapshot(resultsRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort by submittedAt desc
      data.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
      setResults(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching results", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [firebaseServices]);

  // Metrics
  const totalParticipants = results.length;
  const avgScore = totalParticipants > 0 ? Math.round(results.reduce((acc, curr) => acc + curr.score, 0) / totalParticipants) : 0;
  const highestScore = totalParticipants > 0 ? Math.max(...results.map(r => r.score)) : 0;

  // Item Analysis (Hardest Questions)
  const itemAnalysis = useMemo(() => {
    if (totalParticipants === 0) return [];
    
    const analysis = QUESTIONS.map(q => {
      let wrongCount = 0;
      results.forEach(res => {
        if (res.answers[q.id] !== q.correct) wrongCount++;
      });
      return {
        id: q.id,
        qNum: QUESTIONS.findIndex(x => x.id === q.id) + 1,
        topic: q.topic,
        errorRate: (wrongCount / totalParticipants) * 100
      };
    });

    return analysis.sort((a, b) => b.errorRate - a.errorRate).slice(0, 5);
  }, [results]);

  const exportCSV = () => {
    let csv = "Nama Siswa,Skor,Benar,Waktu Pengerjaan (Detik),Waktu Submit\n";
    results.forEach(r => {
      csv += `"${r.studentName}",${r.score},${r.correctCount},${r.timeSpent},"${new Date(r.submittedAt).toLocaleString('id-ID')}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Rekap_Nilai_SAT7_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShowDetail = (student) => {
    setSelectedStudent(student);
    setViewState('detail');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-20">
      {/* Header */}
      <div className="bg-slate-900 text-white pt-8 pb-24 px-4 relative">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-3">
              <LayoutDashboard className="text-purple-400" /> Dashboard Guru
            </h1>
            <p className="text-slate-400">Latihan SAT Matematika 7</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setViewState('kunci')}
              className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2"
            >
              <FileText className="w-4 h-4" /> Kunci & Pembahasan
            </button>
            <button 
              onClick={onLogout}
              className="bg-red-500/20 hover:bg-red-500/30 text-red-200 px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Keluar
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-16 relative z-10">
        
        {viewState === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Total Partisipan</p>
                  <p className="text-2xl font-bold text-slate-800">{totalParticipants}</p>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Rata-rata Kelas</p>
                  <p className="text-2xl font-bold text-slate-800">{avgScore}</p>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                  <Play className="w-6 h-6 transform -rotate-90" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Skor Tertinggi</p>
                  <p className="text-2xl font-bold text-slate-800">{highestScore}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Table */}
              <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <h2 className="font-bold text-lg text-slate-800">Data Hasil Ujian</h2>
                  <button onClick={exportCSV} className="text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium flex items-center gap-2">
                    <Download className="w-4 h-4"/> CSV
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="p-4 font-medium">Nama Peserta</th>
                        <th className="p-4 font-medium">Skor</th>
                        <th className="p-4 font-medium">Waktu</th>
                        <th className="p-4 font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {loading ? (
                        <tr><td colSpan="4" className="p-8 text-center text-slate-500">Memuat data...</td></tr>
                      ) : results.length === 0 ? (
                        <tr><td colSpan="4" className="p-8 text-center text-slate-500">Belum ada siswa yang mengerjakan.</td></tr>
                      ) : results.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50">
                          <td className="p-4 font-medium text-slate-700">{r.studentName}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${r.score >= KKM ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                              {r.score}
                            </span>
                          </td>
                          <td className="p-4 text-slate-500">{Math.floor(r.timeSpent / 60)}m {r.timeSpent % 60}s</td>
                          <td className="p-4">
                            <button onClick={() => handleShowDetail(r)} className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg">
                              <Eye className="w-4 h-4"/>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Item Analysis */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h2 className="font-bold text-lg text-slate-800 mb-6 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500"/> Analisis Soal Sulit
                </h2>
                {itemAnalysis.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-4">Data belum cukup.</p>
                ) : (
                  <div className="space-y-4">
                    {itemAnalysis.map(item => (
                      <div key={item.id} className="relative">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-slate-700">Soal {item.qNum} <span className="text-xs font-normal text-slate-500">({item.topic})</span></span>
                          <span className="text-red-500 font-bold">{Math.round(item.errorRate)}% Error</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-red-400 rounded-full" style={{ width: `${item.errorRate}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {viewState === 'kunci' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8 animate-in fade-in">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <button onClick={() => setViewState('dashboard')} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200">
                  <ChevronLeft className="w-5 h-5"/>
                </button>
                <h2 className="text-2xl font-bold text-slate-800">Kunci Jawaban & Pembahasan</h2>
              </div>
              <button 
                onClick={() => generatePDF('pdf-teacher-kunci', 'Kunci_Jawaban_SAT_Matematika_7.pdf')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95"
              >
                <Download className="w-4 h-4"/> Download PDF
              </button>
            </div>

            <div className="space-y-6">
              {QUESTIONS.map((q, i) => (
                <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <p className="font-bold text-slate-800 mb-2">{i + 1}. {q.question}</p>
                  <p className="text-emerald-600 font-bold mb-2">Jawaban: {(q.type === 'PG' || q.type === 'PG6') ? q.options[q.correct] : q.correct}</p>
                  <div className="text-sm text-slate-600 whitespace-pre-line bg-white p-3 rounded border border-slate-100">
                    <span className="font-bold">Penjelasan:</span><br/>
                    {q.explanation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {viewState === 'detail' && selectedStudent && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8 animate-in fade-in">
             <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <button onClick={() => setViewState('dashboard')} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200">
                  <ChevronLeft className="w-5 h-5"/>
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">{selectedStudent.studentName}</h2>
                  <p className="text-slate-500">Skor: {selectedStudent.score} | Benar: {selectedStudent.correctCount}/30</p>
                </div>
              </div>
              <button 
                onClick={() => generatePDF('pdf-teacher-detail', `Detail_${selectedStudent.studentName.replace(/\s+/g, '_')}.pdf`)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95"
              >
                <Download className="w-4 h-4"/> Download PDF
              </button>
            </div>

            <div className="space-y-4">
              {QUESTIONS.map((q, i) => {
                const sAns = selectedStudent.answers[q.id];
                const isCorrect = sAns === q.correct;
                let sText = sAns !== undefined ? sAns : '-';
                if ((q.type === 'PG' || q.type === 'PG6') && sAns !== undefined) sText = q.options[sAns];
                let cText = (q.type === 'PG' || q.type === 'PG6') ? q.options[q.correct] : q.correct;

                return (
                  <div key={q.id} className={`p-4 rounded-xl border ${isCorrect ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                    <p className="font-medium text-slate-800 mb-2">{i+1}. {q.question}</p>
                    <div className="flex flex-col sm:flex-row sm:gap-8 text-sm">
                      <p><span className="text-slate-500">Jawaban Siswa:</span> <strong className={isCorrect ? 'text-emerald-700' : 'text-red-700'}>{sText}</strong></p>
                      {!isCorrect && <p><span className="text-slate-500">Kunci:</span> <strong className="text-emerald-700">{cText}</strong></p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* HIDDEN PDF TEMPLATES FOR TEACHER */}
      <div className="absolute top-[-9999px] left-[-9999px] opacity-0 pointer-events-none">
        
        {/* Template: Kunci Jawaban */}
        <div id="pdf-teacher-kunci" style={{ width: '794px', backgroundColor: 'white', padding: '40px', color: '#1e293b', fontFamily: 'sans-serif' }}>
          <div style={{ textAlign: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '20px', marginBottom: '30px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 10px 0' }}>KUNCI JAWABAN & PEMBAHASAN</h1>
            <p style={{ margin: '0', color: '#64748b' }}>Latihan SAT Matematika 7 - Perbandingan & Aljabar</p>
          </div>
          {QUESTIONS.map((q, i) => (
            <div key={i} style={{ marginBottom: '20px', pageBreakInside: 'avoid', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: 'bold' }}>{i + 1}. {q.question}</p>
              <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#10b981', fontWeight: 'bold' }}>Jawaban: {(q.type === 'PG' || q.type === 'PG6') ? q.options[q.correct] : q.correct}</p>
              <div style={{ fontSize: '12px', color: '#475569', backgroundColor: '#f8fafc', padding: '10px', borderRadius: '6px' }}>
                <span style={{ fontWeight: 'bold' }}>Pembahasan:</span><br/>
                <span style={{ whiteSpace: 'pre-line' }}>{q.explanation}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Template: Detail Siswa */}
        {selectedStudent && (
          <div id="pdf-teacher-detail" style={{ width: '794px', backgroundColor: 'white', padding: '40px', color: '#1e293b', fontFamily: 'sans-serif' }}>
            <div style={{ textAlign: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '20px', marginBottom: '30px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 10px 0' }}>DETAIL HASIL UJIAN SISWA</h1>
              <p style={{ margin: '0', color: '#64748b' }}>Latihan SAT Matematika 7</p>
            </div>
            
            <table style={{ width: '100%', marginBottom: '30px', borderCollapse: 'collapse' }}>
              <tbody>
                <tr>
                  <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', width: '30%', color: '#64748b' }}>Nama Peserta</td>
                  <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold' }}>{selectedStudent.studentName}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>Skor Akhir</td>
                  <td style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold', color: selectedStudent.score >= KKM ? '#10b981' : '#ef4444' }}>{selectedStudent.score} (Benar {selectedStudent.correctCount} dari 30)</td>
                </tr>
              </tbody>
            </table>

            {QUESTIONS.map((q, i) => {
              const sAns = selectedStudent.answers[q.id];
              const isCorrect = sAns === q.correct;
              let sText = sAns !== undefined ? sAns : '-';
              if ((q.type === 'PG' || q.type === 'PG6') && sAns !== undefined) sText = q.options[sAns];
              let cText = (q.type === 'PG' || q.type === 'PG6') ? q.options[q.correct] : q.correct;

              return (
                <div key={i} style={{ marginBottom: '15px', pageBreakInside: 'avoid', padding: '10px', backgroundColor: isCorrect ? '#f0fdf4' : '#fef2f2', borderRadius: '6px', border: `1px solid ${isCorrect ? '#bbf7d0' : '#fecaca'}` }}>
                  <p style={{ margin: '0 0 5px 0', fontSize: '13px', fontWeight: 'bold' }}>{i + 1}. {q.question}</p>
                  <p style={{ margin: '0 0 2px 0', fontSize: '12px' }}>Jawaban Siswa: <span style={{ color: isCorrect ? '#15803d' : '#b91c1c', fontWeight: 'bold' }}>{sText}</span> {isCorrect ? '✓' : '✗'}</p>
                  {!isCorrect && <p style={{ margin: '0', fontSize: '12px' }}>Kunci Jawaban: <span style={{ color: '#15803d', fontWeight: 'bold' }}>{cText}</span></p>}
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
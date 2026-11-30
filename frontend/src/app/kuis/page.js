"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  Award,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  BookOpen,
  ArrowRight,
  Share2,
  Check,
  Lock,
  LogIn,
  UserPlus,
  Loader2,
  ShieldCheck,
  Flame,
  Trophy,
  Zap,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";

// BANK 30 SOAL LINGKUNGAN HIDUP LENGKAP (Requirement 6: Bank soal variatif)
const QUESTION_BANK = [
  {
    id: 1,
    question: "Jenis sampah yang memerlukan waktu paling lama (sekitar 400 - 500 tahun) untuk dapat terurai secara alami di alam adalah...",
    options: [
      "Sampah organik sisa makanan",
      "Sampah daun gugur dan ranting",
      "Sampah botol dan kantong plastik",
      "Kertas koran bekas"
    ],
    correctAnswer: 2,
    explanation: "Plastik tersusun dari rantai polimer sintetis kimia yang sangat kuat dan tidak dapat dicerna oleh mikroorganisme pengurai tanah, sehingga membutuhkan waktu hingga ratusan tahun untuk terurai."
  },
  {
    id: 2,
    question: "Dalam prinsip pengelolaan lingkungan modern, apa kepanjangan dari konsep '5R'?",
    options: [
      "Refuse, Reduce, Reuse, Recycle, Rot",
      "Remove, Return, Repair, Recycle, Replace",
      "Read, React, Reduce, Rebuild, Restore",
      "Refill, Regulate, Reuse, Reorganize, Rot"
    ],
    correctAnswer: 0,
    explanation: "5R merupakan prinsip gaya hidup berkelanjutan: Refuse (Menolak), Reduce (Mengurangi), Reuse (Menggunakan kembali), Recycle (Mendaur ulang), dan Rot (Mengompos)."
  },
  {
    id: 3,
    question: "Sisa kulit buah, sayuran busuk, dan daun-daun kering termasuk ke dalam kelompok sampah...",
    options: [
      "Sampah Anorganik",
      "Sampah Organik",
      "Sampah B3 (Bahan Berbahaya dan Beracun)",
      "Sampah Residu Industri"
    ],
    correctAnswer: 1,
    explanation: "Sampah organik adalah materi yang berasal dari makhluk hidup (tumbuhan dan hewan) dan dapat mengalami pembusukan secara alami oleh bakteri pengurai."
  },
  {
    id: 4,
    question: "Manakah tindakan di bawah ini yang merupakan contoh nyata dari penerapan prinsip 'Refuse' (menolak)?",
    options: [
      "Mengumpulkan kantong kresek di rumah untuk dibakar",
      "Menolak kantong plastik saat berbelanja dengan membawa totebag kain sendiri",
      "Membeli minuman kemasan botol plastik setiap kali haus",
      "Mengubur sampah plastik di pekarangan belakang rumah"
    ],
    correctAnswer: 1,
    explanation: "Refuse berarti mencegah timbulnya sampah dengan cara menolak barang sekali pakai yang tidak perlu sebelum barang tersebut menjadi beban bagi lingkungan."
  },
  {
    id: 5,
    question: "Apa akibat utama yang terjadi jika masyarakat membuang sampah sembarangan ke selokan atau sungai?",
    options: [
      "Sungai menjadi lebih jernih dan berarus tenang",
      "Menyumbat saluran air, memicu bencana banjir, dan merusak ekosistem perairan",
      "Ikan dan biota sungai mendapat asupan nutrisi tambahan",
      "Membantu menurunkan suhu udara di sekitar sungai"
    ],
    correctAnswer: 1,
    explanation: "Sampah yang menumpuk di saluran air menyebabkan pendangkalan, menyumbat aliran saat hujan deras sehingga memicu banjir, serta melepaskan partikel racun dan mikroplastik ke laut."
  },
  {
    id: 6,
    question: "Baterai bekas, botol racun serangga, dan jarum suntik bekas dikelompokkan ke dalam jenis sampah...",
    options: [
      "Sampah Organik Basah",
      "Sampah Anorganik Bernilai Tinggi",
      "Sampah B3 (Bahan Berbahaya dan Beracun)",
      "Sampah Kompos Alami"
    ],
    correctAnswer: 2,
    explanation: "Sampah B3 mengandung zat beracun, korosif, mudah terbakar, atau infeksius yang memerlukan penanganan khusus agar tidak meracuni air tanah dan kesehatan warga."
  },
  {
    id: 7,
    question: "Proses biologi penguraian materi sisa makanan dan dedaunan menjadi pupuk penyubur tanaman yang kaya nutrisi disebut...",
    options: [
      "Distilasi Limbah",
      "Pengomposan (Composting)",
      "Insinerasi Termal",
      "Kristalisasi Anorganik"
    ],
    correctAnswer: 1,
    explanation: "Pengomposan memanfaatkan bakteri pengurai tanah untuk mengolah sisa organik menjadi humus yang menyuburkan struktur tanah dan menahan kelembapan."
  },
  {
    id: 8,
    question: "Apa tujuan utama dari kegiatan gotong royong 'Operasi Semut' membersihkan sampah di lingkungan sekolah atau RT?",
    options: [
      "Mencari barang antik peninggalan masa lalu",
      "Menumbuhkan kekompakan sosial dan membiasakan budaya bersih bebas sampah",
      "Menjual seluruh sampah demi keuntungan pribadi semata",
      "Menggantikan seluruh tugas petugas kebersihan secara permanen"
    ],
    correctAnswer: 1,
    explanation: "Operasi semut adalah aksi bersama bergerak memungut sampah kecil yang tercecer, menanamkan rasa memiliki dan tanggung jawab kolektif terhadap kebersihan lingkungan sekitar."
  },
  {
    id: 9,
    question: "Mengapa kantong kresek plastik tipis sekali pakai sangat berbahaya bagi kelangsungan ekosistem perairan dan laut?",
    options: [
      "Karena plastik mudah larut menjadi garam laut",
      "Karena sering dikira ubur-ubur oleh penyu dan hancur menjadi mikroplastik yang meracuni rantai makanan",
      "Karena membuat air laut berubah menjadi air tawar",
      "Karena mempercepat tumbuhnya terumbu karang"
    ],
    correctAnswer: 1,
    explanation: "Penyu dan mamalia laut kerap menelan kantong plastik karena mirip mangsanya. Plastik ini tidak bisa dicerna dan lama-kelamaan terpecah menjadi mikroplastik beracun."
  },
  {
    id: 10,
    question: "Pecahan botol kaca bening, toples selai, dan gelas kaca bekas merupakan contoh sampah yang...",
    options: [
      "Dapat terurai sempurna oleh tanah dalam waktu 2 hari",
      "Tidak bisa didaur ulang sama sekali",
      "Dapat didaur ulang berulang kali tanpa kehilangan kualitas kemurniannya",
      "Termasuk sampah organik basah"
    ],
    correctAnswer: 2,
    explanation: "Kaca adalah material 100% daur ulang yang dapat dilebur berulang kali tanpa mengalami penurunan kualitas struktural."
  },
  {
    id: 11,
    question: "Manakah tindakan berikut ini yang mencerminkan penerapan prinsip 'Reuse' (menggunakan kembali)?",
    options: [
      "Memanfaatkan kaleng biskuit bekas menjadi wadah alat tulis atau benang jahit",
      "Membakar botol plastik agar tidak menumpuk di dapur",
      "Langsung membuang baju yang kekecilan ke tempat sampah",
      "Selalu meminta kantong plastik baru di kasir supermarket"
    ],
    correctAnswer: 0,
    explanation: "Reuse berfokus pada penggunaan kembali wadah atau produk bekas untuk fungsi baru tanpa melalui peleburan pabrik ulang."
  },
  {
    id: 12,
    question: "Apa definisi utama dari gaya hidup 'Zero Waste Lifestyle'?",
    options: [
      "Gaya hidup membuang semua sampah langsung ke laut",
      "Upaya sadar meminimalkan timbulan sampah agar seminimal mungkin tidak ada yang berakhir di TPA",
      "Larangan total untuk makan dan minum produk olahan",
      "Membakar seluruh perlengkapan rumah tangga yang sudah tua"
    ],
    correctAnswer: 1,
    explanation: "Zero Waste adalah filosofi hidup yang mendorong siklus hidup produk yang berkelanjutan, meminimalkan limbah dengan cara 5R."
  },
  {
    id: 13,
    question: "Cairan berbahaya hasil pembusukan sampah yang bercampur air hujan dan dapat mencemari air tanah disebut...",
    options: [
      "Air mineral",
      "Air Lindi (Leachate)",
      "Air embun pagi",
      "Air suling murni"
    ],
    correctAnswer: 1,
    explanation: "Air lindi (leachate) adalah cairan pekat beracun dari tumpukan sampah membusuk yang mengandung logam berat dan mikroba patogen."
  },
  {
    id: 14,
    question: "Apa kepanjangan resmi dari akronim 'TPA' dalam tata kelola sampah di Indonesia?",
    options: [
      "Tempat Pemrosesan Akhir",
      "Tempat Pembakaran Alami",
      "Taman Pembelajaran Alam",
      "Terminal Pengangkutan Armada"
    ],
    correctAnswer: 0,
    explanation: "TPA secara resmi berarti Tempat Pemrosesan Akhir, tempat di mana residu sampah diisolasi dan diproses dengan teknologi ramah lingkungan."
  },
  {
    id: 15,
    question: "Langkah awal paling mendasar dan berdampak besar yang dapat dilakukan setiap individu dari rumah adalah...",
    options: [
      "Menunggu petugas kebersihan datang setiap hari tanpa berbuat apa-apa",
      "Memilah sampah dari rumah (organik vs anorganik) serta mengurangi pemakaian produk sekali pakai",
      "Membuang sampah ke pekarangan rumah tetangga",
      "Mengubur semua sampah baterai dan kaleng di bawah pot bunga"
    ],
    correctAnswer: 1,
    explanation: "Memilah sampah sejak dari sumbernya adalah kunci utama keberhasilan daur ulang dan mencegah sampah bercampur baur."
  },
  {
    id: 16,
    question: "Partikel plastik berukuran sangat kecil (kurang dari 5 milimeter) yang mencemari air dan rantai makanan laut disebut...",
    options: [
      "Makroplastik",
      "Mikroplastik",
      "Nanofiber Katun",
      "Poliester Kasar"
    ],
    correctAnswer: 1,
    explanation: "Mikroplastik berasal dari degradasi sampah plastik besar atau serat sintetis pakaian yang masuk ke laut dan termakan ikan."
  },
  {
    id: 17,
    question: "Berdasarkan standar tempat sampah terpilah di Indonesia, warna tempat sampah untuk sampah organik umumnya berwarna...",
    options: [
      "Kuning",
      "Hijau",
      "Merah",
      "Biru"
    ],
    correctAnswer: 1,
    explanation: "Tempat sampah berwarna Hijau diperuntukkan bagi sampah organik (sisa makanan, dedaunan), sedangkan Kuning untuk anorganik."
  },
  {
    id: 18,
    question: "Tempat sampah berwarna Kuning di tempat umum umumnya diperuntukkan bagi kelompok sampah...",
    options: [
      "Sampah Organik mudah membusuk",
      "Sampah Anorganik (plastik, kaleng, botol)",
      "Sampah Medis infeksius",
      "Sampah Radioaktif"
    ],
    correctAnswer: 1,
    explanation: "Warna Kuning secara universal dipakai untuk sampah anorganik yang dapat didaur ulang seperti botol plastik, kaleng, dan gelas plastik."
  },
  {
    id: 19,
    question: "Istilah untuk kegiatan mengubah barang bekas menjadi produk baru yang memiliki nilai estetika dan fungsi yang LEBIH TINGGI disebut...",
    options: [
      "Downcycling",
      "Upcycling",
      "Discarding",
      "Incinerating"
    ],
    correctAnswer: 1,
    explanation: "Upcycling adalah proses kreatif menaikkan nilai guna barang bekas, misalnya mengubah botol kaca bekas menjadi lampu hias estetik."
  },
  {
    id: 20,
    question: "Gas rumah kaca yang dihasilkan dari tumpukan sampah organik yang membusuk tanpa oksigen (anaerob) di TPA adalah...",
    options: [
      "Gas Oksigen (O2)",
      "Gas Metana (CH4)",
      "Gas Nitrogen murni (N2)",
      "Gas Helium (He)"
    ],
    correctAnswer: 1,
    explanation: "Gas metana memiliki efek pemanasan global 25 kali lebih kuat daripada karbon dioksida dan berpotensi memicu ledakan di TPA jika tidak disalurkan."
  },
  {
    id: 21,
    question: "Alternatif ramah lingkungan yang paling tepat untuk menggantikan sedotan plastik sekali pakai adalah...",
    options: [
      "Sedotan plastik yang lebih tebal",
      "Sedotan berbahan stainless steel, kaca, bambu, atau langsung minum tanpa sedotan",
      "Sedotan styrofoam",
      "Sedotan karet sintesis sekali pakai"
    ],
    correctAnswer: 1,
    explanation: "Sedotan berbahan stainless atau bambu dapat dicuci dan digunakan kembali selama bertahun-tahun sehingga mengeliminasi sampah sedotan."
  },
  {
    id: 22,
    question: "Cairan serbaguna hasil fermentasi sampah organik kulit buah, gula merah, dan air selama 3 bulan dikenal dengan nama...",
    options: [
      "Eco-Enzyme",
      "Minyak Jelantah",
      "Air Karbol Kimia",
      "Pestisida Sintetis"
    ],
    correctAnswer: 0,
    explanation: "Eco-Enzyme adalah larutan hasil fermentasi limbah dapur organik yang berfungsi sebagai pembersih alami, pupuk cair, dan penjernih air."
  },
  {
    id: 23,
    question: "Mengapa sampah elektronik (E-waste) seperti ponsel rusak dan komputer bekas tidak boleh dibuang bersama sampah dapur biasa?",
    options: [
      "Karena ukurannya terlalu kecil untuk truk sampah",
      "Karena mengandung logam berat beracun seperti timbal, merkuri, dan kadmium yang meracuni tanah",
      "Karena berbau sangat menyengat bagi tetangga",
      "Karena mudah larut oleh air hujan dalam 1 jam"
    ],
    correctAnswer: 1,
    explanation: "Limbah elektronik mengandung logam berat berbahaya yang jika bocor ke tanah dapat meracuni sumber air minum masyarakat."
  },
  {
    id: 24,
    question: "Sistem pengelolaan sampah kering berbasis komunitas di Indonesia di mana warga dapat menabung sampah terpilah dan ditukar saldo uang disebut...",
    options: [
      "Koperasi Simpan Pinjam",
      "Bank Sampah",
      "Pegadaian Konvensional",
      "Pasar Loak Malam"
    ],
    correctAnswer: 1,
    explanation: "Bank Sampah memberi insentif ekonomi bagi warga untuk rajin memilah sampah plastik, kertas, dan logam sejak dari rumah tangga."
  },
  {
    id: 25,
    question: "Wadah makanan berbahan styrofoam (polistirena) berbahaya bagi kesehatan dan lingkungan karena...",
    options: [
      "Mudah dicerna oleh cacing tanah",
      "Sangat sulit terurai dan dapat melepaskan senyawa kimia berbahaya saat bersentuhan dengan makanan panas",
      "Dapat dijadikan kompos hanya dalam waktu 1 minggu",
      "Menyerap air hujan dan langsung berubah menjadi tanah subur"
    ],
    correctAnswer: 1,
    explanation: "Styrofoam membutuhkan ribuan tahun untuk hancur dan dapat melepaskan residu stirena yang bersifat karsinogenik bila terkena panas."
  },
  {
    id: 26,
    question: "Konsep jejak karbon (Carbon Footprint) mengukur...",
    options: [
      "Jejak telapak kaki di tanah berlumpur",
      "Total jumlah emisi gas rumah kaca yang dihasilkan oleh aktivitas seseorang atau produk",
      "Banyaknya arang yang dipakai saat memasak",
      "Jumlah pohon yang ditebang di perkebunan sawit"
    ],
    correctAnswer: 1,
    explanation: "Carbon footprint adalah kalkulasi seluruh emisi gas rumah kaca dari transportasi, konsumsi listrik, dan pola makan individu."
  },
  {
    id: 27,
    question: "Industri pakaian yang memproduksi pakaian murah dalam jumlah besar dengan tren cepat berganti sehingga memicu timbulan limbah tekstil raksasa disebut...",
    options: [
      "Slow Fashion",
      "Fast Fashion",
      "Vintage Tailor",
      "Eco Weaving"
    ],
    correctAnswer: 1,
    explanation: "Fast fashion menghasilkan jutaan ton limbah kain sintetis di TPA dan laut karena baju cepat dibuang setelah hanya beberapa kali dipakai."
  },
  {
    id: 28,
    question: "Tindakan hemat energi paling sederhana di rumah yang membantu menekan emisi pembangkit listrik batu bara adalah...",
    options: [
      "Menyalakan AC pada suhu 16 derajat sepanjang hari",
      "Mematikan lampu dan mencabut steker listrik alat elektronik saat tidak digunakan",
      "Membiarkan televisi tetap menyala saat tidur",
      "Membeli lampu pijar kuno berdaya tinggi"
    ],
    correctAnswer: 1,
    explanation: "Mencabut colokan alat elektronik mencegah 'phantom load' (daya tersedot diam-diam) dan menghemat listrik secara signifikan."
  },
  {
    id: 29,
    question: "Model ekonomi yang dirancang untuk meminimalkan limbah dengan cara mendaur ulang dan memanfaatkan kembali material secara terus menerus disebut...",
    options: [
      "Linear Economy (Buat-Pakai-Buang)",
      "Circular Economy (Ekonomi Sirkular)",
      "Monopoly Economy",
      "Barter Economy"
    ],
    correctAnswer: 1,
    explanation: "Ekonomi sirkular berupaya menjaga agar produk dan bahan baku tetap berada di dalam siklus perputaran nilai selama mungkin."
  },
  {
    id: 30,
    question: "Mendaur ulang 1 ton kertas bekas terbukti dapat menyelamatkan sekitar...",
    options: [
      "1 batang bunga mawar",
      "Sekitar 17 pohon dewasa serta menghemat ribuan liter air industri",
      "Hanya menghemat setengah liter air",
      "Tidak berdampak apa-apa bagi kelestarian hutan"
    ],
    correctAnswer: 1,
    explanation: "Daur ulang kertas sangat efektif menyelamatkan hutan alam karena 1 ton kertas daur ulang menggantikan penebangan sekitar 17 pohon dewasa."
  }
];

// Fungsi pengacak soal (Fisher-Yates Shuffle)
function getShuffled15Questions(bank) {
  const copy = [...bank];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 15);
}

export default function KuisPage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  // Soal kuis acak (15 soal terpilih dari bank 30 soal)
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [reviewFilter, setReviewFilter] = useState("all");
  const [copied, setCopied] = useState(false);

  // Inisialisasi 15 soal acak
  useEffect(() => {
    setActiveQuestions(getShuffled15Questions(QUESTION_BANK));
  }, []);

  // Periksa login gatekeeper
  useEffect(() => {
    let isMounted = true;
    let unsubFirebase = null;

    const checkLoginStatus = async () => {
      try {
        const res = await fetch("/api/auth/check", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (res.status === 200) {
          if (!isMounted) return;
          setIsLoggedIn(true);
          const userRes = await fetch("/api/user/me", {
            credentials: "include",
            cache: "no-store",
          });
          if (userRes.ok) {
            const data = await userRes.json();
            if (isMounted) setUserProfile(data);
          }
          if (isMounted) setIsLoadingAuth(false);
          return;
        }
      } catch (err) {
        console.warn("Auth check error:", err);
      }

      if (auth) {
        unsubFirebase = onAuthStateChanged(auth, (u) => {
          if (!isMounted) return;
          if (u) {
            setIsLoggedIn(true);
            setUserProfile({
              name: u.displayName || u.email?.split("@")[0] || "Sobat Bumi",
              email: u.email,
              avatar: u.photoURL,
            });
          } else {
            setIsLoggedIn(false);
            setUserProfile(null);
          }
          setIsLoadingAuth(false);
        });
      } else {
        if (isMounted) setIsLoadingAuth(false);
      }
    };

    checkLoginStatus();

    return () => {
      isMounted = false;
      if (unsubFirebase) unsubFirebase();
    };
  }, []);

  const handleSelect = (optionIdx) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIdx]: optionIdx,
    }));
  };

  const calculateScore = () => {
    if (activeQuestions.length === 0) return;
    let correctCount = 0;
    activeQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) {
        correctCount++;
      }
    });
    const finalScore = Math.round((correctCount / activeQuestions.length) * 100);
    setScore(finalScore);
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Ulangi kuis dengan 15 soal acak baru! (Requirement 6)
  const handleReset = () => {
    setSelectedAnswers({});
    setIsSubmitted(false);
    setScore(0);
    setCurrentIdx(0);
    setReviewFilter("all");
    setActiveQuestions(getShuffled15Questions(QUESTION_BANK));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleShare = () => {
    const text = `Saya baru saja menyelesaikan Kuis Lingkungan Hidup di Bumi Bersih dengan skor ${score}/100! 🌍 Uji pemahamanmu juga yuk!`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  // Gatekeeper: Loading state
  if (isLoadingAuth || activeQuestions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="animate-spin text-[#66AC6E] mx-auto mb-3" size={42} />
          <p className="text-gray-600 font-medium text-sm">Menyiapkan kuis lingkungan...</p>
        </div>
      </div>
    );
  }

  // Gatekeeper: Jika belum login, tampilkan layar proteksi yang menarik
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50/60 to-white pt-28 pb-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-green-100 p-8 text-center animate-in fade-in zoom-in-95">
          <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-inner">
            <Lock size={30} />
          </div>

          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">
            Login Diperlukan
          </h2>

          <p className="text-gray-600 text-sm leading-relaxed mb-6">
            Untuk menjaga keadilan skor dan menyimpan pencapaian hasil kuis, kamu perlu masuk ke akun Bumi Bersih terlebih dahulu.
          </p>

          <div className="space-y-3 mb-6">
            <Link
              href="/sign-in"
              className="w-full flex items-center justify-center gap-2 bg-[#66AC6E] hover:bg-green-700 text-white font-bold py-3 px-6 rounded-2xl transition-all shadow-md hover:scale-[1.02]"
            >
              <LogIn size={18} />
              Masuk Sekarang (Sign In)
            </Link>

            <Link
              href="/sign-up"
              className="w-full flex items-center justify-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-3 px-6 rounded-2xl transition-all shadow-sm hover:scale-[1.02]"
            >
              <UserPlus size={18} />
              Daftar Akun Baru (Gratis)
            </Link>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-gray-400">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span>Data skor & akunmu tersimpan secara aman</span>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = activeQuestions[currentIdx];
  const totalQuestions = activeQuestions.length;
  const answeredCount = Object.keys(selectedAnswers).length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  // ==========================================
  // HASIL AKHIR KUIS (SCORE SCREEN)
  // ==========================================
  if (isSubmitted) {
    let badgeText = "Pejuang Lingkungan";
    let badgeColor = "bg-amber-100 text-amber-800 border-amber-300";
    let iconHeader = "🌱";

    if (score >= 85) {
      badgeText = "🏆 Duta Bumi Bersih (Master)";
      badgeColor = "bg-emerald-100 text-emerald-800 border-emerald-300";
      iconHeader = "🌟";
    } else if (score >= 60) {
      badgeText = "🌿 Eco Hero Handal (Menengah)";
      badgeColor = "bg-green-100 text-green-800 border-green-300";
      iconHeader = "🍃";
    }

    const filteredReview = activeQuestions.filter((q, idx) => {
      const isCorrect = selectedAnswers[idx] === q.correctAnswer;
      if (reviewFilter === "correct") return isCorrect;
      if (reviewFilter === "incorrect") return !isCorrect;
      return true;
    });

    return (
      <div className="min-h-screen bg-slate-50 pt-24 sm:pt-28 pb-16 px-4">
        <div className="max-w-3xl mx-auto">
          {/* CARD SKOR */}
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 sm:p-10 text-center mb-8 relative overflow-hidden">
            <div className="text-5xl mb-3">{iconHeader}</div>
            
            <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold border mb-3 ${badgeColor}`}>
              {badgeText}
            </span>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800 mb-1">
              Hasil Kuis Lingkunganmu
            </h1>
            <p className="text-gray-500 text-xs sm:text-sm mb-6">
              Terima kasih, <strong>{userProfile?.name || "Sobat Bumi"}</strong>! Pengetahuanmu membantu menjaga bumi tetap lestari.
            </p>

            <div className="w-36 h-36 rounded-full bg-gradient-to-tr from-[#66AC6E] to-emerald-400 text-white flex flex-col items-center justify-center mx-auto shadow-xl mb-6">
              <span className="text-4xl sm:text-5xl font-black">{score}</span>
              <span className="text-xs uppercase font-bold tracking-wider text-green-100">Poin / 100</span>
            </div>

            <p className="text-sm text-gray-600 mb-6 max-w-md mx-auto">
              Kamu berhasil menjawab dengan benar <strong>{Math.round((score / 100) * totalQuestions)}</strong> dari <strong>{totalQuestions}</strong> soal acak.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleReset}
                className="flex items-center gap-2 bg-[#66AC6E] hover:bg-green-700 text-white font-bold py-3 px-6 rounded-2xl transition shadow-md hover:scale-105 active:scale-95 text-sm"
              >
                <RotateCcw size={16} />
                Coba 15 Soal Acak Lainnya
              </button>

              <button
                onClick={handleShare}
                className="flex items-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-3 px-6 rounded-2xl transition shadow-sm hover:scale-105 active:scale-95 text-sm"
              >
                <Share2 size={16} />
                {copied ? "Teks Berhasil Disalin! ✨" : "Bagikan Hasil"}
              </button>
            </div>
          </div>

          {/* PEMBAHASAN SOAL */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-gray-100">
              <h3 className="font-extrabold text-lg text-gray-800 flex items-center gap-2">
                <BookOpen size={18} className="text-[#66AC6E]" />
                Kunci Jawaban & Pembahasan ({filteredReview.length} Soal)
              </h3>

              <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl text-xs font-semibold">
                <button
                  onClick={() => setReviewFilter("all")}
                  className={`px-3 py-1.5 rounded-lg transition ${reviewFilter === "all" ? "bg-white shadow text-gray-900 font-bold" : "text-gray-500"}`}
                >
                  Semua
                </button>
                <button
                  onClick={() => setReviewFilter("correct")}
                  className={`px-3 py-1.5 rounded-lg transition ${reviewFilter === "correct" ? "bg-white shadow text-emerald-600 font-bold" : "text-gray-500"}`}
                >
                  Benar
                </button>
                <button
                  onClick={() => setReviewFilter("incorrect")}
                  className={`px-3 py-1.5 rounded-lg transition ${reviewFilter === "incorrect" ? "bg-white shadow text-red-600 font-bold" : "text-gray-500"}`}
                >
                  Salah
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {filteredReview.map((q, qIdx) => {
                const userAns = selectedAnswers[activeQuestions.indexOf(q)];
                const isCorrect = userAns === q.correctAnswer;

                return (
                  <div
                    key={q.id}
                    className={`p-5 rounded-2xl border transition ${
                      isCorrect ? "bg-emerald-50/50 border-emerald-200" : "bg-red-50/50 border-red-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-gray-500">Soal #{qIdx + 1}</span>
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          <CheckCircle2 size={13} /> Benar
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-2.5 py-0.5 rounded-full">
                          <XCircle size={13} /> Salah
                        </span>
                      )}
                    </div>

                    <p className="font-semibold text-gray-800 text-sm sm:text-base mb-3">
                      {q.question}
                    </p>

                    <div className="space-y-1.5 text-xs sm:text-sm mb-3">
                      <div className="flex items-center gap-2 text-emerald-700 font-medium">
                        <span className="font-bold">Jawaban Tepat:</span> {q.options[q.correctAnswer]}
                      </div>
                      {!isCorrect && userAns !== undefined && (
                        <div className="flex items-center gap-2 text-red-600">
                          <span className="font-bold">Jawabanmu:</span> {q.options[userAns]}
                        </div>
                      )}
                    </div>

                    <div className="text-xs bg-white/80 p-3 rounded-xl text-gray-600 border border-gray-100">
                      💡 <strong>Pembahasan:</strong> {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // TAMPILAN INTERAKTIF PENGERJAAN SOAL (Requirement 2 & 6)
  // ==========================================
  return (
    <div className="min-h-screen bg-slate-50 pt-24 sm:pt-28 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        {/* HEADER PROGRESS & IDENTITAS */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-gray-200 mb-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-green-100 text-[#66AC6E] flex items-center justify-center font-bold text-xs">
                🎯
              </span>
              <div>
                <h1 className="text-sm sm:text-base font-extrabold text-gray-800">
                  Kuis Wawasan Lingkungan
                </h1>
                <p className="text-[11px] text-gray-400">15 Soal Acak Pilihan</p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs font-bold text-[#66AC6E] bg-green-50 px-3 py-1 rounded-full border border-green-200">
                Soal {currentIdx + 1} dari {totalQuestions}
              </span>
            </div>
          </div>

          {/* PROGRESS BAR */}
          <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#66AC6E] to-yellow-400 h-full transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex justify-between items-center text-[11px] text-gray-400 mt-2 font-medium">
            <span>{answeredCount} Terjawab</span>
            <span>{totalQuestions - answeredCount} Belum Dijawab</span>
          </div>

          {/* NOMOR SOAL PALETTE (QUICK JUMP) */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-4 pt-3 border-t border-gray-100 justify-center">
            {activeQuestions.map((_, idx) => {
              const isAnswered = selectedAnswers[idx] !== undefined;
              const isCurrent = idx === currentIdx;

              return (
                <button
                  key={idx}
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-bold transition flex items-center justify-center ${
                    isCurrent
                      ? "bg-[#66AC6E] text-white shadow-md ring-2 ring-green-300"
                      : isAnswered
                      ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* KARTU PERTANYAAN */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-gray-200 mb-6 animate-in fade-in zoom-in-95">
          <div className="flex items-center gap-2 mb-4">
            <span className="px-3 py-1 rounded-full bg-green-100 text-[#2D5A27] text-xs font-extrabold uppercase tracking-wide">
              Pertanyaan #{currentIdx + 1}
            </span>
          </div>

          <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 leading-snug mb-6">
            {currentQ.question}
          </h2>

          {/* PILIHAN JAWABAN */}
          <div className="space-y-3">
            {currentQ.options.map((option, optIdx) => {
              const isSelected = selectedAnswers[currentIdx] === optIdx;

              return (
                <button
                  key={optIdx}
                  onClick={() => handleSelect(optIdx)}
                  className={`w-full p-4 rounded-2xl text-left text-sm sm:text-base font-medium transition-all flex items-center justify-between border-2 ${
                    isSelected
                      ? "bg-green-50 border-[#66AC6E] text-[#1E3D1A] shadow-sm ring-1 ring-[#66AC6E]"
                      : "bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected
                          ? "bg-[#66AC6E] text-white shadow-sm"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>{option}</span>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-[#66AC6E] text-white flex items-center justify-center shrink-0">
                      <Check size={13} strokeWidth={3} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* NAVIGASI SEBELUMNYA / SELANJUTNYA & SELESAI */}
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
            disabled={currentIdx === 0}
            className="flex items-center gap-2 bg-white hover:bg-gray-100 text-gray-700 font-bold py-3 px-5 sm:px-6 rounded-2xl transition border border-gray-200 disabled:opacity-40 disabled:hover:bg-white text-sm"
          >
            <ChevronLeft size={18} />
            Sebelumnya
          </button>

          {currentIdx === totalQuestions - 1 ? (
            <button
              onClick={calculateScore}
              disabled={answeredCount === 0}
              className="flex items-center gap-2 bg-gradient-to-r from-yellow-400 to-[#E3B214] hover:from-yellow-500 hover:to-yellow-600 text-gray-900 font-extrabold py-3 px-6 sm:px-8 rounded-2xl transition shadow-lg hover:scale-105 active:scale-95 text-sm sm:text-base disabled:opacity-50"
            >
              <Trophy size={18} />
              Lihat Skor Kuis!
            </button>
          ) : (
            <button
              onClick={() => setCurrentIdx((p) => Math.min(totalQuestions - 1, p + 1))}
              className="flex items-center gap-2 bg-[#66AC6E] hover:bg-green-700 text-white font-bold py-3 px-6 sm:px-7 rounded-2xl transition shadow-md hover:scale-105 active:scale-95 text-sm"
            >
              Selanjutnya
              <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

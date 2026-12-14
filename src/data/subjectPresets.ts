import { AppLanguage } from '../types/study';

export interface SubjectPreset {
  id: string;
  label: string;
  subtopic: string;
  kisiKisi: string;
  materi: string;
}

type SubjectKey =
  | 'IPA'
  | 'IPS'
  | 'Bahasa'
  | 'Matematika'
  | 'History'
  | 'Coding'
  | 'Accounting'
  | 'Art'
  | 'General';

export function normalizeSubjectKey(subject: string): SubjectKey {
  const s = subject.toLowerCase();
  if (s.includes('mat') || s.includes('数学') || s.includes('calc') || s.includes('algebra')) {
    return 'Matematika';
  }
  if (s.includes('sejarah') || s.includes('history') || s.includes('历史')) {
    return 'History';
  }
  if (s.includes('ipa') || s.includes('science') || s.includes('bio') || s.includes('phys') || s.includes('chem') || s.includes('理科')) {
    return 'IPA';
  }
  if (s.includes('ips') || s.includes('social') || s.includes('econ') || s.includes('文社')) {
    return 'IPS';
  }
  if (s.includes('bahasa') || s.includes('lang') || s.includes('english') || s.includes('indonesian') || s.includes('语言')) {
    return 'Bahasa';
  }
  if (s.includes('coding') || s.includes('cs') || s.includes('ti') || s.includes('python') || s.includes('编程') || s.includes('计算机')) {
    return 'Coding';
  }
  if (s.includes('akun') || s.includes('account') || s.includes('会计')) {
    return 'Accounting';
  }
  if (s.includes('seni') || s.includes('art') || s.includes('design') || s.includes('艺术') || s.includes('设计')) {
    return 'Art';
  }
  return 'General';
}

const PRESETS: Record<AppLanguage, Record<SubjectKey, SubjectPreset[]>> = {
  en: {
    Matematika: [
      {
        id: 'math-quad',
        label: 'Quadratic Equations & Parabolas',
        subtopic: 'Quadratic Equations, Vertex Form & Discriminant',
        kisiKisi:
          '1. Convert between standard form ax^2 + bx + c and vertex form a(x - h)^2 + k\n2. Use the discriminant D = b^2 - 4ac to determine root count\n3. Find vertex, axis of symmetry, and intercepts',
        materi:
          'A quadratic function is f(x) = ax^2 + bx + c (a != 0). If a > 0 the parabola opens upward (minimum); if a < 0 it opens downward (maximum). Axis of symmetry: x = -b / (2a). Vertex coordinates: (-b/(2a), f(-b/(2a))). Discriminant D = b^2 - 4ac: D > 0 gives 2 real roots, D = 0 gives 1 repeated root, D < 0 gives no real roots.',
      },
      {
        id: 'math-deriv',
        label: 'Calculus: Derivatives & Tangents',
        subtopic: 'Derivatives, Power Rule, Chain Rule & Tangent Lines',
        kisiKisi:
          '1. Compute derivatives using the power, product, and chain rules\n2. Find the equation of a tangent line at x = a\n3. Identify local maxima, minima, and inflection points',
        materi:
          'The derivative f\'(x) measures instantaneous rate of change (slope of tangent line). Power rule: d/dx [x^n] = n*x^(n-1). Chain rule: d/dx [f(g(x))] = f\'(g(x)) * g\'(x). At critical points where f\'(x) = 0, check sign change of f\'(x) or second derivative f\'\'(x): f\'\'(x) > 0 indicates local minimum; f\'\'(x) < 0 indicates local maximum.',
      },
      {
        id: 'math-trig',
        label: 'Trigonometry & Unit Circle',
        subtopic: 'Trigonometric Ratios, Unit Circle & Identities',
        kisiKisi:
          '1. Evaluate sin, cos, and tan for special angles (0, 30, 45, 60, 90 deg)\n2. Determine quadrant signs using ASTC\n3. Apply Pythagorean identity sin^2(x) + cos^2(x) = 1',
        materi:
          'On the unit circle (radius 1), a point at angle theta has coordinates (cos theta, sin theta), and tan theta = sin theta / cos theta. Quadrant I: all positive; II: sin positive; III: tan positive; IV: cos positive. Core identity: sin^2(theta) + cos^2(theta) = 1. Double angle: sin(2x) = 2sin(x)cos(x).',
      },
      {
        id: 'math-prob',
        label: 'Probability & Combinatorics',
        subtopic: 'Permutations, Combinations & Conditional Probability',
        kisiKisi:
          '1. Distinguish when order matters (nPr) vs when order does not matter (nCr)\n2. Compute conditional probability P(A|B)\n3. Avoid double-counting overlapping events',
        materi:
          'Permutation (order matters): P(n, r) = n! / (n - r)!. Combination (order does not matter): C(n, r) = n! / (r!(n - r)!). Addition rule: P(A or B) = P(A) + P(B) - P(A and B). Conditional probability: P(A|B) = P(A and B) / P(B).',
      },
    ],
    History: [
      {
        id: 'hist-ww2',
        label: 'World War II & Cold War Origins',
        subtopic: 'Causes of WWII, Turning Points & Cold War Bipolarity',
        kisiKisi:
          '1. Analyze the Treaty of Versailles and appeasement failures\n2. Identify key WWII turning points (Stalingrad, Midway, D-Day)\n3. Explain how Yalta and Potsdam conferences led to the Cold War',
        materi:
          'Economic instability after WWI and harsh Treaty of Versailles reparations fueled authoritarian expansion in Germany, Italy, and Japan. Allied victory in 1945 reshaped global power into a bipolar rivalry between the US (NATO, Marshall Plan) and USSR (Warsaw Pact, Eastern Bloc), dividing Europe with the Iron Curtain.',
      },
      {
        id: 'hist-indrev',
        label: 'Industrial Revolution & Society',
        subtopic: 'Mechanization, Urbanization & Labor Movements',
        kisiKisi:
          '1. Explain why industrialization began in 18th-century Britain\n2. Compare cottage industry vs factory system\n3. Evaluate social impacts: urbanization, labor unions, and reforms',
        materi:
          'Coal reserves, navigable rivers, enclosure acts, and steam power (James Watt) triggered Britain\'s First Industrial Revolution (textiles, iron, railways). Rapid urbanization created crowded factory towns, sparking labor reforms, child labor laws, and trade unions.',
      },
      {
        id: 'hist-indo45',
        label: 'Indonesian Independence (1945)',
        subtopic: 'Rengasdengklok, Proclamation & Early Sovereignty',
        kisiKisi:
          '1. Explain the Rengasdengklok event between youth (Pemuda) and Soekarno-Hatta\n2. Describe the drafting and reading of the August 17, 1945 Proclamation\n3. Analyze diplomatic & military defense of independence (1945–1949)',
        materi:
          'Following Japan\'s surrender in August 1945, youth leaders urged immediate proclamation free of Japanese sponsorship. On August 17, 1945 at Pegangsaan Timur 56, Soekarno and Hatta proclaimed independence, followed by PPKI ratifying the 1945 Constitution.',
      },
    ],
    IPA: [
      {
        id: 'ipa-cell',
        label: 'Biology: Cells & Viruses',
        subtopic: 'Prokaryotic vs Eukaryotic Cells & Viral Replication',
        kisiKisi:
          '1. Distinguish prokaryotic and eukaryotic cells by nuclear membrane\n2. Identify functions of mitochondria, ribosomes, and Golgi\n3. Compare lytic vs lysogenic viral cycles',
        materi:
          'Prokaryotes lack a true nuclear membrane (nucleoid DNA) and membrane-bound organelles, though they still have ribosomes (70S) and cell walls. Eukaryotes have a double-membrane nucleus, mitochondria (ATP), and Golgi (packaging). Viruses require a host: lytic destroys the cell immediately; lysogenic integrates viral DNA as a prophage.',
      },
      {
        id: 'ipa-newton',
        label: 'Physics: Newton’s Laws & Friction',
        subtopic: 'Forces, Free-Body Diagrams & Net Acceleration',
        kisiKisi:
          '1. Draw accurate free-body diagrams on flat and inclined surfaces\n2. Apply Sigma F = m*a cleanly\n3. Distinguish static vs kinetic friction',
        materi:
          'First Law: constant velocity when Sigma F = 0. Second Law: a = Sigma F / m. Third Law: action-reaction pairs act on different bodies. Static friction f_s <= mu_s * N adjusts to oppose pending motion; kinetic friction f_k = mu_k * N opposes active sliding.',
      },
      {
        id: 'ipa-chem',
        label: 'Chemistry: Stoichiometry & Moles',
        subtopic: 'Mole Conversions, Limiting Reactant & Percent Yield',
        kisiKisi:
          '1. Convert mass, particles, and gas volume to moles\n2. Determine the limiting reactant from balanced equations\n3. Calculate percent yield',
        materi:
          'Moles n = mass / molar mass. Always balance the chemical equation before comparing mole ratios. To find the limiting reactant, divide available moles of each reactant by its stoichiometric coefficient; the smaller value limits product yield.',
      },
    ],
    IPS: [
      {
        id: 'ips-econ',
        label: 'Economics: Supply, Demand & Elasticity',
        subtopic: 'Market Equilibrium, Shifts & Price Elasticity',
        kisiKisi:
          '1. Distinguish movement along a curve vs shift of a curve\n2. Predict equilibrium price & quantity after demand/supply shocks\n3. Interpret PED > 1 vs PED < 1',
        materi:
          'Price changes cause movement along the demand or supply curve. Non-price factors (income, tastes, input costs, technology) shift the entire curve. Equilibrium occurs where Qd = Qs. Elastic demand (|PED| > 1) means consumers respond strongly to price changes.',
      },
      {
        id: 'ips-soc',
        label: 'Sociology: Social Mobility & Norms',
        subtopic: 'Vertical/Horizontal Mobility & Socialization Agents',
        kisiKisi:
          '1. Differentiate vertical (upward/downward) vs horizontal mobility\n2. Identify primary and secondary socialization agents\n3. Analyze social stratification criteria',
        materi:
          'Vertical mobility shifts an individual\'s socioeconomic status up or down; horizontal mobility changes roles at the same status level. Primary socialization happens in the family; secondary occurs through schools, peers, and media.',
      },
    ],
    Bahasa: [
      {
        id: 'lang-arg',
        label: 'Argumentative Writing & Logic',
        subtopic: 'Claim, Evidence, Warrant & Counterarguments',
        kisiKisi:
          '1. Identify strong thesis statements vs vague claims\n2. Connect evidence clearly to claims using warrants\n3. Address counterarguments objectively',
        materi:
          'An effective argumentative paragraph pairs a debatable claim with credible data/examples and an explicit warrant explaining why the evidence proves the claim. Rebutting a counterargument strengthens credibility.',
      },
      {
        id: 'lang-read',
        label: 'Reading Comprehension & Main Idea',
        subtopic: 'Deductive/Inductive Paragraphs & Author Tone',
        kisiKisi:
          '1. Locate main idea in deductive vs inductive paragraphs\n2. Distinguish explicit facts from implicit inferences\n3. Identify author purpose and tone',
        materi:
          'Deductive paragraphs state the topic sentence first and support it with details; inductive paragraphs build evidence first and conclude with the main idea at the end. Watch transition words like however, therefore, and consequently.',
      },
    ],
    Coding: [
      {
        id: 'cs-python',
        label: 'Python: Loops, Lists & Functions',
        subtopic: 'Iteration, Function Scope & List Comprehensions',
        kisiKisi:
          '1. Trace for-loops vs while-loops and avoid off-by-one errors\n2. Distinguish return values vs print statements\n3. Write clean functions with parameters and default args',
        materi:
          'A `return` statement hands a value back to the caller and exits the function, while `print()` only displays text to stdout. `range(a, b)` includes `a` and excludes `b`.',
      },
      {
        id: 'cs-bigo',
        label: 'Algorithms: Big-O & Data Structures',
        subtopic: 'Time Complexity, Hash Maps, Stacks & Queues',
        kisiKisi:
          '1. Compare O(1), O(log n), O(n), and O(n^2) time complexity\n2. Choose between Hash Map, Stack (LIFO), and Queue (FIFO)\n3. Trace binary search on sorted arrays',
        materi:
          'Hash maps give O(1) average lookup by key. Binary search halves a sorted array each step for O(log n) lookup. Stacks pop the last inserted item (LIFO); Queues dequeue the oldest item (FIFO).',
      },
    ],
    Accounting: [
      {
        id: 'acc-ledger',
        label: 'Accounting Equation & Debits/Credits',
        subtopic: 'Assets = Liabilities + Equity & Journal Entries',
        kisiKisi:
          '1. Keep Assets = Liabilities + Equity balanced on every transaction\n2. Identify normal balances (Debit vs Credit) per account type\n3. Record basic revenue and expense journal entries',
        materi:
          'Assets and Expenses carry normal Debit balances (increase on Debit). Liabilities, Equity, and Revenue carry normal Credit balances (increase on Credit). Every journal entry must have total Debits equal total Credits.',
      },
    ],
    Art: [
      {
        id: 'art-color',
        label: 'Color Theory & Visual Hierarchy',
        subtopic: 'Hue/Value/Saturation, Contrast & Layout Grid',
        kisiKisi:
          '1. Contrast warm vs cool color schemes and complementary pairs\n2. Use value contrast and scale to guide eye flow\n3. Apply rule of thirds and alignment grids',
        materi:
          'Visual hierarchy guides the viewer\'s eye from primary focal point to supporting detail using scale, value contrast, and whitespace. Complementary colors sit opposite on the color wheel and create high tension.',
      },
    ],
    General: [
      {
        id: 'gen-logic',
        label: 'Critical Thinking & Fallacies',
        subtopic: 'Deductive vs Inductive Reasoning & Common Fallacies',
        kisiKisi:
          '1. Distinguish correlation from causation\n2. Spot strawman, ad hominem, and false dilemma fallacies\n3. Evaluate source reliability',
        materi:
          'Correlation shows two variables move together; causation requires controlled evidence ruling out confounding variables. A strawman distorts an opponent\'s argument instead of addressing their strongest point.',
      },
    ],
  },
  id: {
    Matematika: [
      {
        id: 'math-quad',
        label: 'Persamaan & Fungsi Kuadrat',
        subtopic: 'Persamaan Kuadrat, Titik Puncak & Diskriminan',
        kisiKisi:
          '1. Menentukan akar persamaan kuadrat dengan pemfaktoran & rumus ABC\n2. Menggunakan diskriminan D = b^2 - 4ac untuk menentukan sifat akar\n3. Menentukan sumbu simetri dan titik puncak parabola',
        materi:
          'Fungsi kuadrat berbentuk f(x) = ax^2 + bx + c (a != 0). Jika a > 0 kurva terbuka ke atas (nilai minimum), jika a < 0 terbuka ke bawah (maksimum). Sumbu simetri x = -b/(2a) dan titik puncak (-b/(2a), -D/(4a)). Diskriminan D = b^2 - 4ac: D > 0 (2 akar real beda), D = 0 (1 akar kembar), D < 0 (tidak punya akar real).',
      },
      {
        id: 'math-deriv',
        label: 'Kalkulus: Turunan & Garis Singgung',
        subtopic: 'Aturan Pangkat, Aturan Rantai & Nilai Stasioner',
        kisiKisi:
          '1. Menghitung turunan fungsi aljabar dengan aturan pangkat dan rantai\n2. Menentukan gradien dan persamaan garis singgung kurva\n3. Menentukan titik maksimum, minimum, dan interval naik/turun',
        materi:
          'Turunan pertama f\'(x) menyatakan gradien garis singgung kurva di titik x. Aturan pangkat: d/dx [x^n] = n*x^(n-1). Aturan rantai: d/dx [f(g(x))] = f\'(g(x)) * g\'(x). Fungsi naik saat f\'(x) > 0, turun saat f\'(x) < 0, dan mencapai titik stasioner saat f\'(x) = 0.',
      },
      {
        id: 'math-trig',
        label: 'Trigonometri & Lingkaran Satuan',
        subtopic: 'Perbandingan Trigonometri, Kuadran & Identitas',
        kisiKisi:
          '1. Menghafal dan memakai nilai sudut istimewa (0, 30, 45, 60, 90)\n2. Menentukan tanda sin, cos, tan di Kuadran I–IV\n3. Membuktikan dan memakai identitas sin^2(x) + cos^2(x) = 1',
        materi:
          'Ingat aturan kuadran "Semua Sindikat Tangan Kosong": Kuadran I semua positif, II sin positif, III tan positif, IV cos positif. Identitas utama: sin^2(x) + cos^2(x) = 1 dan tan(x) = sin(x)/cos(x).',
      },
      {
        id: 'math-prob',
        label: 'Peluang, Permutasi & Kombinasi',
        subtopic: 'Kaidah Pencacahan, nPr vs nCr & Peluang Kejadian',
        kisiKisi:
          '1. Membedakan kasus urutan diperhatikan (permutasi) vs diabaikan (kombinasi)\n2. Menghitung peluang kejadian majemuk saling lepas dan bebas\n3. Menghitung peluang bersyarat P(A|B)',
        materi:
          'Permutasi P(n, r) = n! / (n - r)! dipakai jika urutan penting (misalnya juara 1, 2, 3). Kombinasi C(n, r) = n! / (r!(n - r)!) dipakai jika urutan tidak penting (misalnya memilih tim). Peluang gabungan: P(A U B) = P(A) + P(B) - P(A n B).',
      },
    ],
    History: [
      {
        id: 'hist-indo45',
        label: 'Proklamasi Kemerdekaan RI 1945',
        subtopic: 'Peristiwa Rengasdengklok, Perumusan Teks & Sidang PPKI',
        kisiKisi:
          '1. Menjelaskan latar belakang Peristiwa Rengasdengklok (golongan muda vs tua)\n2. Menganalisis proses perumusan teks proklamasi di rumah Laksamana Maeda\n3. Menguraikan hasil sidang PPKI 18–22 Agustus 1945',
        materi:
          'Setelah Jepang menyerah kepada Sekutu (14–15 Agustus 1945), golongan muda mendesak Soekarno-Hatta segera memproklamasikan kemerdekaan tanpa campur tangan Jepang. Teks proklamasi dirumuskan di rumah Laksamana Maeda dan dibacakan 17 Agustus 1945 pukul 10.00 WIB di Jl. Pegangsaan Timur 56.',
      },
      {
        id: 'hist-ww2',
        label: 'Perang Dunia II & Perang Dingin',
        subtopic: 'Penyebab PD II, Titik Balik Sekutu & Blok Barat vs Timur',
        kisiKisi:
          '1. Menganalisis kegagalan Liga Bangsa-Bangsa dan Perjanjian Versailles\n2. Menjelaskan titik balik PD II (Stalingrad, Midway, Normandia)\n3. Membandingkan dampak Perang Dingin (NATO vs Pakta Warsawa)',
        materi:
          'Krisis ekonomi dan ekspansi fasisme Jerman, Italia, dan Jepang memicu PD II (1939–1945). Setelah Sekutu menang, muncul persaingan ideologi dan geopolitik antara Blok Barat (AS) dan Blok Timur (Uni Soviet) hingga runtuhnya Soviet tahun 1991.',
      },
      {
        id: 'hist-indrev',
        label: 'Revolusi Industri & Dampaknya',
        subtopic: 'Mekanisasi di Inggris, Urbanisasi & Pergerakan Buruh',
        kisiKisi:
          '1. Mengidentifikasi faktor pendorong Revolusi Industri di Inggris\n2. Membandingkan sistem manufaktur rumah tangga vs pabrik\n3. Menjelaskan dampak ekonomi, sosial, dan politik global',
        materi:
          'Penemuan mesin uap oleh James Watt, cadangan batu bara, dan modal perdagangan memicu perubahan tenaga manusia ke tenaga mesin pada abad ke-18. Urbanisasi besar-besaran melahirkan kelas buruh dan tuntutan reformasi undang-undang perburuhan.',
      },
    ],
    IPA: [
      {
        id: 'ipa-cell',
        label: 'Biologi: Sel & Virus',
        subtopic: 'Prokariotik vs Eukariotik, Organel Sel & Siklus Virus',
        kisiKisi:
          '1. Membedakan sel prokariotik & eukariotik berdasarkan membran inti\n2. Menjelaskan fungsi mitokondria, ribosom, dan badan Golgi\n3. Membandingkan siklus litik vs lisogenik pada virus',
        materi:
          'Sel prokariotik (bakteri) tidak memiliki membran inti sejati (DNA di nukleoid), tetapi tetap memiliki ribosom untuk sintesis protein. Sel eukariotik memiliki membran inti ganda dan organel bermembran lengkap. Pada siklus litik sel inang langsung lisis; pada lisogenik DNA virus menyisip menjadi profag.',
      },
      {
        id: 'ipa-newton',
        label: 'Fisika: Hukum Newton & Gaya Gesek',
        subtopic: 'Diagram Gaya Bebas, Hukum II Newton & Bidang Miring',
        kisiKisi:
          '1. Menggambar diagram gaya bebas pada bidang datar dan miring\n2. Menghitung percepatan dengan Sigma F = m * a\n3. Membedakan gaya gesek statis dan kinetis',
        materi:
          'Hukum I Newton: Sigma F = 0 (benda diam atau GLB). Hukum II Newton: Sigma F = m * a. Gaya gesek statis menahan benda agar tidak mulai bergerak (maks f_s = mu_s * N), sedangkan gaya gesek kinetis bekerja saat benda sudah meluncur (f_k = mu_k * N).',
      },
      {
        id: 'ipa-chem',
        label: 'Kimia: Stoikiometri & Pereaksi Pembatas',
        subtopic: 'Konsep Mol, Persamaan Reaksi & Pereaksi Pembatas',
        kisiKisi:
          '1. Menghitung mol dari massa, jumlah partikel, dan volume gas STP\n2. Menentukan pereaksi pembatas dari persamaan reaksi setara\n3. Menghitung massa produk yang terbentuk',
        materi:
          'Mol n = massa / Mr. Pastikan persamaan reaksi sudah setara sebelum membandingkan koefisien. Untuk mencari pereaksi pembatas, bagi mol mula-mula masing-masing pereaksi dengan koefisiennya; hasil bagi terkecil adalah pereaksi pembatas.',
      },
    ],
    IPS: [
      {
        id: 'ips-econ',
        label: 'Ekonomi: Permintaan, Penawaran & Ekuilibrium',
        subtopic: 'Kurva Permintaan/Penawaran, Pergeseran & Elastisitas',
        kisiKisi:
          '1. Membedakan pergerakan sepanjang kurva dan pergeseran kurva\n2. Menghitung harga dan kuantitas keseimbangan (Qd = Qs)\n3. Menganalisis barang elastis vs inelastis',
        materi:
          'Perubahan harga barang itu sendiri menyebabkan pergerakan di sepanjang kurva. Faktor non-harga (pendapatan, selera, biaya produksi, teknologi) menggeser seluruh kurva ke kanan atau kiri. Keseimbangan pasar tercapai saat Qd = Qs.',
      },
      {
        id: 'ips-soc',
        label: 'Sosiologi: Mobilitas & Stratifikasi Sosial',
        subtopic: 'Mobilitas Vertikal/Horizontal & Agen Sosialisasi',
        kisiKisi:
          '1. Membedakan mobilitas sosial vertikal naik/turun dan horizontal\n2. Mengidentifikasi saluran mobilitas sosial (pendidikan, ekonomi)\n3. Menjelaskan peran keluarga dan sekolah sebagai agen sosialisasi',
        materi:
          'Mobilitas vertikal mengubah kedudukan sosial seseorang ke atas (social climbing) atau ke bawah (social sinking), sedangkan mobilitas horizontal berpindah peran pada lapisan yang sederajat.',
      },
    ],
    Bahasa: [
      {
        id: 'lang-arg',
        label: 'Teks Argumentasi & Kalimat Efektif',
        subtopic: 'Struktur Klaim-Bukti, Kalimat Efektif & EYD',
        kisiKisi:
          '1. Membedakan kalimat fakta dan opini dalam teks argumentasi\n2. Menyunting kalimat tidak efektif (pleonasme, rancu, tanpa subjek)\n3. Menemukan ide pokok paragraf deduktif & induktif',
        materi:
          'Kalimat efektif wajib memiliki subjek dan predikat jelas, hemat kata (menghindari pleonasme seperti "naik ke atas"), dan sejajar secara bentuk kata. Paragraf deduktif menempatkan gagasan utama di awal paragraf.',
      },
    ],
    Coding: [
      {
        id: 'cs-python',
        label: 'Python: Perulangan, Fungsi & List',
        subtopic: 'For/While Loop, Scope Fungsi & Struktur Data List',
        kisiKisi:
          '1. Menelusuri alur loop for & while tanpa kesalahan batas indeks\n2. Membedakan fungsi dengan return vs print\n3. Menggunakan list slicing dan dictionary',
        materi:
          'Perintah `return` mengembalikan nilai ke pemanggil fungsi dan menghentikan eksekusi fungsi, sedangkan `print()` hanya mencetak ke layar. `range(a, b)` dimulai dari `a` dan berhenti sebelum `b`.',
      },
    ],
    Accounting: [
      {
        id: 'acc-ledger',
        label: 'Persamaan Akuntansi & Jurnal Umum',
        subtopic: 'Harta = Utang + Modal & Saldo Normal Debit/Kredit',
        kisiKisi:
          '1. Menganalisis pengaruh transaksi terhadap Harta = Utang + Modal\n2. Menentukan saldo normal akun Harta, Utang, Modal, Pendapatan, Beban\n3. Menyusun jurnal umum transaksi dasar',
        materi:
          'Harta dan Beban bersaldo normal Debit (bertambah di Debit). Utang, Modal, dan Pendapatan bersaldo normal Kredit (bertambah di Kredit). Setiap transaksi harus selalu menyeimbangkan total Debit dan Kredit.',
      },
    ],
    Art: [
      {
        id: 'art-color',
        label: 'Teori Warna & Komposisi Visual',
        subtopic: 'Harmoni Warna, Kontras Nilai & Hierarki Desain',
        kisiKisi:
          '1. Membedakan warna komplementer, analog, dan monokromatik\n2. Menggunakan kontras dan skala untuk fokus visual\n3. Menerapkan grid dan rule of thirds',
        materi:
          'Hierarki visual mengarahkan mata pembaca dari elemen utama ke informasi pendukung melalui ukuran, kontras terang-gelap, dan ruang kosong (whitespace).',
      },
    ],
    General: [
      {
        id: 'gen-logic',
        label: 'Berpikir Kritis & Sesat Pikir',
        subtopic: 'Korelasi vs Kausalitas & Logical Fallacies',
        kisiKisi:
          '1. Membedakan hubungan korelasi dan sebab-akibat (kausalitas)\n2. Mengenali sesat pikir ad hominem, strawman, dan false dilemma\n3. Mengevaluasi keandalan argumen berbasis bukti',
        materi:
          'Dua peristiwa yang terjadi bersamaan (korelasi) belum tentu saling menyebabkan (kausalitas) tanpa pembuktian kontrol terhadap variabel perancu.',
      },
    ],
  },
  zh: {
    Matematika: [
      {
        id: 'math-quad',
        label: '二次函数、顶点与判别式',
        subtopic: '二次方程求根、顶点坐标与抛物线图像',
        kisiKisi:
          '1. 在一般式 ax^2 + bx + c 与顶点式 a(x - h)^2 + k 之间转换\n2. 用判别式 D = b^2 - 4ac 判断实根个数\n3. 求出对称轴、顶点及与坐标轴交点',
        materi:
          '二次函数为 f(x) = ax^2 + bx + c (a != 0)。当 a > 0 时开口向上有最小值，a < 0 时开口向下有最大值。对称轴为 x = -b/(2a)。判别式 D = b^2 - 4ac：D > 0 有两个不等实根，D = 0 有一个重根，D < 0 无实根。',
      },
      {
        id: 'math-deriv',
        label: '微积分：导数、链式法则与切线',
        subtopic: '幂函数求导、链式法则与极值判断',
        kisiKisi:
          '1. 运用幂法则、乘积法则与链式法则求导数\n2. 求曲线在某点处的切线方程\n3. 利用一阶和二阶导数判断极大值、极小值与拐点',
        materi:
          '导数 f\'(x) 表示函数在该点的瞬时变化率即切线斜率。幂法则：d/dx [x^n] = n*x^(n-1)。链式法则：d/dx [f(g(x))] = f\'(g(x)) * g\'(x)。在驻点 f\'(x) = 0 处，若 f\'\'(x) > 0 则为极小值，f\'\'(x) < 0 则为极大值。',
      },
      {
        id: 'math-trig',
        label: '三角函数与单位圆',
        subtopic: '特殊角三角函数、象限符号与恒等式',
        kisiKisi:
          '1. 熟练计算 0°, 30°, 45°, 60°, 90° 的 sin/cos/tan 值\n2. 判断四个象限内三角函数的正负号\n3. 应用核心恒等式 sin^2(x) + cos^2(x) = 1',
        materi:
          '在单位圆上，角度 theta 对应点的坐标为 (cos theta, sin theta)，tan theta = sin theta / cos theta。第一象限全正，第二象限 sin 正，第三象限 tan 正，第四象限 cos 正。',
      },
      {
        id: 'math-prob',
        label: '排列组合与条件概率',
        subtopic: '排列 nPr、组合 nCr 与条件概率 P(A|B)',
        kisiKisi:
          '1. 区分有序排列 (nPr) 与无序组合 (nCr)\n2. 计算互斥事件与独立事件的概率\n3. 应用条件概率公式 P(A|B) = P(A∩B)/P(B)',
        materi:
          '顺序有关用排列 P(n, r) = n! / (n - r)!，顺序无关用组合 C(n, r) = n! / (r!(n - r)!)。并集概率公式：P(A ∪ B) = P(A) + P(B) - P(A ∩ B)。',
      },
    ],
    History: [
      {
        id: 'hist-ww2',
        label: '第二次世界大战与冷战起源',
        subtopic: '二战爆发原因、关键转折点与两极格局形成',
        kisiKisi:
          '1. 分析《凡尔赛条约》与绥靖政策的影响\n2. 掌握二战主要转折点（斯大林格勒、中途岛、诺曼底登陆）\n3. 理解雅尔塔体系如何演变为美苏冷战',
        materi:
          '一战后的经济大萧条与极端民族主义促使德意日发动侵略战争。1945 年反法西斯战争胜利后，美苏在意识形态与地缘利益上迅速分裂，形成以北约与华约为标志的冷战两极格局。',
      },
      {
        id: 'hist-indrev',
        label: '工业革命与社会转型',
        subtopic: '蒸汽机革命、城市化进程与工人运动',
        kisiKisi:
          '1. 解释工业革命为何首先在英国爆发\n2. 对比手工工场与现代工厂制度\n3. 评估工业化对城市化、劳工立法与全球贸易的影响',
        materi:
          '18 世纪英国凭借煤炭资源、资本积累与瓦特改良蒸汽机率先开启工业革命。机器大生产大幅提升生产力，同时催生了现代城市、工人阶级与社会保障改革。',
      },
    ],
    IPA: [
      {
        id: 'ipa-cell',
        label: '生物：细胞结构与病毒周期',
        subtopic: '原核与真核细胞区别、细胞器功能与病毒复制',
        kisiKisi:
          '1. 依据核膜区分原核细胞与真核细胞\n2. 说明线粒体、核糖体和高尔基体的核心功能\n3. 对比病毒的裂解周期与溶原周期',
        materi:
          '原核细胞（如细菌）没有核膜包被的细胞核（DNA 位于拟核区），但同样含有用于合成蛋白质的核糖体。真核细胞具有双层核膜和线粒体、高尔基体等膜性细胞器。',
      },
      {
        id: 'ipa-newton',
        label: '物理：牛顿运动定律与摩擦力',
        subtopic: '受力分析图、Sigma F = ma 与静/动摩擦力',
        kisiKisi:
          '1. 正确绘制水平面与斜面上的物体受力分析图\n2. 运用牛顿第二定律 Sigma F = ma 列式计算\n3. 区分静摩擦力与滑动摩擦力',
        materi:
          '牛顿第一定律说明合力为零时物体保持静止或匀速直线运动；第二定律给出 a = Sigma F / m。静摩擦力随外力变化直至最大值 mu_s * N，滑动摩擦力大小恒为 mu_k * N。',
      },
    ],
    IPS: [
      {
        id: 'ips-econ',
        label: '经济：供给、需求与市场均衡',
        subtopic: '曲线移动 vs 沿线移动、均衡价格与价格弹性',
        kisiKisi:
          '1. 区分价格引起的沿曲线移动与非价格因素引起的整条曲线平移\n2. 预测供需冲击后的新均衡价格与均衡产量\n3. 判断需求弹性 |PED| > 1 与 < 1 的含义',
        materi:
          '商品自身价格变化导致沿需求/供给曲线移动；收入、偏好、生产成本与技术变化则使整条曲线左右平移。市场在 Qd = Qs 时达到均衡。',
      },
    ],
    Bahasa: [
      {
        id: 'lang-arg',
        label: '议论文结构与逻辑论证',
        subtopic: '核心论点、论据支撑、推理桥梁与反驳技巧',
        kisiKisi:
          '1. 区分可辩论的核心论点与普通事实陈述\n2. 用清晰的推理链条连接论据与中心论点\n3. 客观回应并反驳潜在反对意见',
        materi:
          '高质量议论文段落包含清晰的观点（Claim）、可靠的例证或数据（Evidence）以及说明论据为何支持观点的逻辑推理（Warrant）。',
      },
    ],
    Coding: [
      {
        id: 'cs-python',
        label: 'Python：循环、函数与数据结构',
        subtopic: 'For/While 循环、作用域与复杂度基础',
        kisiKisi:
          '1. 准确追踪 for 与 while 循环边界，避免越界\n2. 区分 return 返回值与 print 打印输出\n3. 对比数组、栈 (LIFO) 与哈希表查找效率',
        materi:
          '`return` 会将结果返回给调用者并终止函数执行，而 `print()` 仅向控制台输出文本。哈希表平均查找时间复杂度为 O(1)，二分查找有序数组为 O(log n)。',
      },
    ],
    Accounting: [
      {
        id: 'acc-ledger',
        label: '会计恒等式与借贷记账法',
        subtopic: '资产 = 负债 + 所有者权益与分录平衡',
        kisiKisi:
          '1. 验证每笔经济业务后 资产 = 负债 + 所有者权益 保持平衡\n2. 掌握资产、负债、权益、收入与费用的借贷方向\n3. 编制基础会计分录',
        materi:
          '资产与费用类账户正常余额在借方（借增贷减）；负债、所有者权益与收入类账户正常余额在贷方（贷增借减）。每一笔分录必须做到有借必有贷，借贷必相等。',
      },
    ],
    Art: [
      {
        id: 'art-color',
        label: '色彩理论与视觉层级设计',
        subtopic: '色相明度对比、互补色与版面网格对齐',
        kisiKisi:
          '1. 对比互补色、类似色与单色配色方案\n2. 运用大小对比与明度差引导视觉焦点\n3. 应用三分法与栅格系统组织版面',
        materi:
          '视觉层级通过尺寸对比、色彩明度差与留白空间，自然引导观者从核心标题逐步浏览到次级说明信息。',
      },
    ],
    General: [
      {
        id: 'gen-logic',
        label: '批判性思维与常见逻辑谬误',
        subtopic: '相关性 vs 因果关系与论证谬误识别',
        kisiKisi:
          '1. 区分统计相关性与真实因果关系\n2. 识别稻草人谬误、人身攻击与非黑即白谬误\n3. 客观评估证据来源的可靠性',
        materi:
          '两个变量同步变化（相关性）并不自动意味着存在因果关系，必须排除混杂变量干扰并验证时间先后顺序。',
      },
    ],
  },
};

export function getPresetsForSubject(subject: string, language: AppLanguage): SubjectPreset[] {
  const key = normalizeSubjectKey(subject);
  const langTable = PRESETS[language] ?? PRESETS.en;
  return langTable[key] ?? langTable.General;
}

export function getAllQuickTopicsForTeacher(language: AppLanguage): Array<{
  subject: string;
  gradeLevel: string;
  topic: string;
  label: string;
}> {
  const langTable = PRESETS[language] ?? PRESETS.en;
  const entries: Array<{ subject: string; gradeLevel: string; topic: string; label: string }> = [
    {
      subject: language === 'zh' ? '数学' : 'Matematika',
      gradeLevel: language === 'zh' ? '高中' : language === 'id' ? 'Kelas 10–12 SMA' : 'High School',
      topic: langTable.Matematika[0].subtopic + '\n' + langTable.Matematika[0].kisiKisi,
      label: langTable.Matematika[0].label,
    },
    {
      subject: language === 'zh' ? '历史' : language === 'id' ? 'Sejarah' : 'History',
      gradeLevel: language === 'zh' ? '高中' : language === 'id' ? 'Kelas 11–12 SMA' : 'High School',
      topic: langTable.History[0].subtopic + '\n' + langTable.History[0].kisiKisi,
      label: langTable.History[0].label,
    },
    {
      subject: language === 'zh' ? '理科 (IPA)' : 'IPA',
      gradeLevel: language === 'zh' ? '高中' : language === 'id' ? 'Kelas 10 SMA' : 'High School',
      topic: langTable.IPA[0].subtopic + '\n' + langTable.IPA[0].kisiKisi,
      label: langTable.IPA[0].label,
    },
    {
      subject: language === 'zh' ? '文社 (IPS)' : 'IPS',
      gradeLevel: language === 'zh' ? '高中' : language === 'id' ? 'Kelas 10 SMA' : 'High School',
      topic: langTable.IPS[0].subtopic + '\n' + langTable.IPS[0].kisiKisi,
      label: langTable.IPS[0].label,
    },
  ];
  return entries;
}

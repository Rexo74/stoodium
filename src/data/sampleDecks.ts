import { Deck } from '../types/study';

export const SAMPLE_DECKS: Deck[] = [
  {
    id: 'sample-ipa-sel-virus',
    deckTitle: 'IPA / Biologi: Sel & Virus',
    subjectCategory: 'IPA',
    detectedLanguage: 'id',
    isSampleDeck: true,
    rounds: [
      {
        roundNumber: 1,
        roundTitle: 'Struktur Sel & Organel Inti',
        steps: [
          {
            id: 'bio-1',
            kisiKisiTarget: 'Membedakan sel prokariotik dan eukariotik berdasarkan membran inti',
            sourceNoteSnippet:
              'Sel prokariotik (bakteri) tidak memiliki membran inti sejati (nukleoid), sedangkan sel eukariotik memiliki membran inti ganda yang melindungi DNA.',
            isExternalKnowledge: false,
            style: 'Visual',
            headline: 'Prokariotik vs Eukariotik: Batas Inti Sel',
            visualOverview: [
              'PROKARIOTIK (Bakteri)      | EUKARIOTIK (Hewan/Tumbuhan)',
              '---------------------------+----------------------------',
              'Inti     : Nukleoid bebas  | Nukleus bermembran ganda',
              'Organel  : Tanpa membran   | Bermembran (Mitokondria, RE)',
              'Ukuran   : 1–10 µm         | 10–100 µm',
            ].join('\n'),
            body: 'Perbedaan paling mendasar bukan pada ada tidaknya DNA, melainkan **membran inti**. Sel prokariotik tetap punya DNA (di area nukleoid) dan ribosom, tetapi DNA-nya bersentuhan langsung dengan sitoplasma tanpa sekat membran.',
            praktekAction:
              'Gambar cepat dua kotak di Scratchpad: satu berisi benang DNA bebas (Prokariotik), satu berisi DNA di dalam lingkaran ganda (Eukariotik).',
            check: {
              question:
                'Sebuah sel diamati memiliki ribosom, dinding sel, dan DNA sirkular tanpa membran inti. Sel ini termasuk kelompok:',
              options: [
                'Prokariotik karena tidak memiliki membran inti',
                'Eukariotik karena memiliki ribosom dan DNA',
                'Virus karena DNA-nya tidak terbungkus nukleus',
                'Sel tumbuhan karena memiliki dinding sel',
              ],
              correctIndex: 0,
              trapExplanation:
                'Banyak siswa terkecoh oleh keberadaan ribosom atau dinding sel—padahal bakteri (prokariotik) juga punya keduanya. Kunci utamanya adalah ketiadaan membran inti.',
            },
            offlineVariants: {
              'Hands-On': {
                headline: 'Uji Ciri Sel di Laboratorium Mikroskop',
                visualOverview:
                  'Langkah Amati: Pewarnaan Metilen Biru -> Cari Bintik Gelap Inti -> Ada Batas Jelas = Eukariotik',
                body: 'Saat mengamati preparat bakteri vs epitel pipi, sel pipi langsung memperlihatkan bulatan nukleus berbatas tegas. Bakteri tampak seragam karena DNA-nya tidak dibatasi membran inti.',
                praktekAction: 'Tulis 2 ciri yang paling mudah dicek saat mengamati preparat mikroskop.',
              },
              Analogy: {
                headline: 'Ruang Kerja Terbuka vs Kantor Direktur',
                visualOverview:
                  'Prokariotik = Meja cetak biru di tengah bengkel terbuka\nEukariotik  = Cetak biru disimpan di ruang brankas terkunci',
                body: 'Bayangkan DNA sebagai cetak biru pabrik. Di sel prokariotik, cetak biru diletakkan di meja bengkel terbuka (nukleoid). Di eukariotik, cetak biru disimpan rapi di ruang direktur berdinding ganda (nukleus).',
                praktekAction: 'Sebutkan analogi fungsi pintu ruang direktur (pori nukleus) bagi mRNA.',
              },
              'Exam Drill': {
                headline: 'Pola Soal Ujian: Jebakan Prokariotik',
                visualOverview:
                  'SELALU ADA DI KEDUANYA: Membran plasma, Sitoplasma, Ribosom, DNA\nKHUSUS EUKARIOTIK    : Membran inti, Mitokondria, Badan Golgi',
                body: 'Soal ujian sering mengecoh dengan menyebut "punya ribosom" atau "punya dinding sel". Ingat: bakteri punya ribosom 70S dan dinding peptidoglikan, namun tetap prokariotik karena tanpa membran inti.',
                praktekAction: 'Eliminasi 3 opsi pengecoh sebelum mengunci jawaban membran inti.',
              },
            },
            offlineShorten: {
              headline: 'Prokariotik vs Eukariotik (Ringkas)',
              body: '• **Prokariotik**: DNA di nukleoid bebas tanpa membran inti (contoh: bakteri).\n• **Eukariotik**: DNA terbungkus membran inti ganda + organel bermembran.',
            },
            offlineTutorHints: {
              simpler:
                'Simpelnya: **Pro** = sebelum punya amplop inti (DNA bebas di cairan sel). **Eu** = sejati, DNA-nya dibungkus amplop membran inti.',
              example:
                'Contoh nyata: Bakteri *E. coli* di usus kita itu prokariotik. Sementara sel kulit dan sel darah putih kita itu eukariotik.',
              whyMissed:
                'Jebakan klasik ada di ribosom dan dinding sel. Semua sel hidup butuh ribosom untuk membuat protein—jadi punya ribosom bukan ciri eksklusif eukariotik.',
              extraCheck:
                'Cek cepat: Apakah sel bakteri memiliki mitokondria untuk respirasi? [Jawaban: Tidak, bakteri memakai lipatan membran plasma (mesosom) karena tidak punya organel bermembran.]',
            },
          },
          {
            id: 'bio-2',
            kisiKisiTarget: 'Menjelaskan fungsi mitokondria, ribosom, dan badan Golgi dalam sel',
            sourceNoteSnippet:
              'Mitokondria menghasilkan ATP lewat respirasi aerob; ribosom merakit asam amino menjadi protein; badan Golgi memodifikasi dan mengemas protein untuk sekresi.',
            isExternalKnowledge: false,
            style: 'Analogy',
            headline: 'Alur Pabrik Protein & Energi Sel',
            visualOverview: [
              'Ribosom (Rakit Protein) ──> RE Kasar ──> Badan Golgi (Kemas & Kirim)',
              '                                              │',
              'Mitokondria (Pasok ATP / Energi) ─────────────┘',
            ].join('\n'),
            body: 'Organel bekerja sebagai rantai produksi terpadu. **Ribosom** membaca mRNA untuk menyusun rantai asam amino, **Badan Golgi** memberi label dan membungkusnya dalam vesikel, sementara **Mitokondria** memasok ATP untuk seluruh proses.',
            praktekAction:
              'Uji logika: Jika sel pankreas memproduksi banyak hormon insulin (protein), 2 organel apa yang jumlahnya paling melimpah?',
            check: {
              question:
                'Sebuah sel mengalami kerusakan pada Badan Golgi. Dampak langsung yang paling mungkin terjadi adalah:',
              options: [
                'Sel gagal menyintesis ATP dari glukosa',
                'Protein gagal dikemas dan disekresikan ke luar sel',
                'DNA tidak dapat direplikasi di dalam nukleus',
                'Ribosom berhenti menempel pada mRNA',
              ],
              correctIndex: 1,
              trapExplanation:
                'Pembuatan ATP dilakukan mitokondria dan perakitan awal protein oleh ribosom. Tanpa Badan Golgi, protein sudah terbentuk tetapi macet di tahap pengemasan dan pengiriman.',
            },
            offlineTutorHints: {
              simpler:
                'Ingat singkatannya: **Ribosom** = tukang rakit protein, **Golgi** = kurir pengemas paket, **Mitokondria** = PLTN penghasil listrik ATP.',
              example:
                'Sel otot jantung punya ribuan mitokondria karena terus memompa, sedangkan sel kelenjar ludah padat dengan Badan Golgi untuk mengirim enzim amilase.',
              whyMissed:
                'Jangan tertukar antara "merakit" (ribosom) dan "mengemas/mengirim" (Badan Golgi).',
              extraCheck:
                'Cek cepat: Organel mana yang punya DNA sendiri selain nukleus pada sel hewan? [Jawaban: Mitokondria.]',
            },
          },
          {
            id: 'bio-3',
            kisiKisiTarget: 'Membedakan transpor pasif (difusi & osmosis) dengan transpor aktif',
            sourceNoteSnippet:
              'Difusi dan osmosis bergerak menuruni gradien konsentrasi tanpa ATP. Transpor aktif memompa zat melawan gradien menggunakan energi ATP.',
            isExternalKnowledge: false,
            style: 'Hands-On',
            headline: 'Gradien Konsentrasi: Pasif vs Aktif',
            visualOverview: [
              'TRANSPOR PASIF (Difusi/Osmosis) | TRANSPOR AKTIF (Pompa Ion)',
              '--------------------------------+----------------------------',
              'Arah : Tinggi ──> Rendah        | Rendah ──> Tinggi (Melawan)',
              'ATP  : 0 ATP (Gratis)           | Butuh ATP + Protein Pompa',
              'Contoh: Air masuk lewat osmosis | Pompa Na+/K+ di saraf',
            ].join('\n'),
            body: 'Pada **osmosis**, pelarut (air) bergerak dari larutan hipotonik (zat terlarut sedikit / air banyak) menuju hipertonik (zat terlarut pekat). Sebaliknya, **transpor aktif** wajib membakar ATP karena memaksa zat bergerak melawan arus alami.',
            praktekAction:
              'Hitung arah air: Jika sel darah merah (0,9% NaCl) dimasukkan ke air suling (0% NaCl), ke mana air mengalir?',
            check: {
              question:
                'Sel tumbuhan direndam dalam larutan gula pekat (hipertonik) selama 15 menit. Peristiwa yang terjadi pada sel adalah:',
              options: [
                'Air masuk ke vakuola hingga sel pecah (lisis)',
                'Air keluar dari sel sehingga membran plasma lepas dari dinding sel (plasmolisis)',
                'Gula dipompa masuk secara osmosis tanpa energi',
                'Sel tetap turgid karena dinding sel menahan seluruh air',
              ],
              correctIndex: 1,
              trapExplanation:
                'Air selalu mengejar area yang lebih pekat (hipertonik). Karena larutan luar lebih pekat, air keluar dari sel tumbuhan hingga sitoplasma menyusut (plasmolisis)—sel tumbuhan tidak pecah meski di air murni karena punya dinding sel.',
            },
            offlineTutorHints: {
              simpler:
                'Aturan emas osmosis: **Air selalu mengalir ke tempat yang lebih asin/manis (pekat)** untuk mengencerkannya.',
              example:
                'Saat sayur ditaburi garam, air keluar dari sel daun sehingga sayur menjadi layu—itulah efek larutan hipertonik.',
              whyMissed:
                'Ingat: osmosis adalah perpindahan **pelarut (air)**, bukan zat terlarutnya. Dan sel tumbuhan punya dinding sel sehingga tidak mengalami lisis seperti sel hewan.',
              extraCheck:
                'Cek cepat: Pompa Na+/K+ memindahkan 3 Na+ keluar dari area rendah ke tinggi. Pasif atau aktif? [Jawaban: Transpor aktif karena melawan gradien dan butuh ATP.]',
            },
          },
          {
            id: 'bio-4',
            kisiKisiTarget: 'Mengidentifikasi ciri virus sebagai peralihan benda mati dan makhluk hidup',
            sourceNoteSnippet:
              'Virus aseluler (bukan sel), hanya memiliki materi genetik DNA atau RNA saja, dapat dikristalkan di luar inang, tetapi dapat bereplikasi di dalam sel hidup.',
            isExternalKnowledge: false,
            style: 'Exam Drill',
            headline: 'Mengapa Virus Bukan Sel?',
            visualOverview: [
              'STRUKTUR VIRUS (Aseluler)',
              '  ┌─────────────────────────────┐',
              '  │ Kapsid (Selubung Protein)   │',
              '  │  ┌───────────────────────┐  │',
              '  │  │ DNA ATAU RNA (Salah 1)│  │',
              '  │  └───────────────────────┘  │',
              '  └─────────────────────────────┘',
              'Tidak punya: Sitoplasma, Ribosom, Metabolisme sendiri',
            ].join('\n'),
            body: 'Virus disebut **parasit intraseluler obligat** karena tidak memiliki ribosom maupun enzim metabolisme sendiri. Di luar sel inang, virus hanyalah kristal makromolekul inert; begitu masuk ke sel hidup, ia membajak ribosom inang untuk menggandakan diri.',
            praktekAction:
              'Cek fakta: Mengapa antibiotik seperti penisilin tidak mempan melawan virus flu?',
            check: {
              question:
                'Alasan paling tepat mengapa virus diklasifikasikan sebagai makhluk peralihan (metaorganisme) adalah:',
              options: [
                'Virus memiliki DNA dan RNA sekaligus di dalam kapsidnya',
                'Virus dapat dikristalkan di luar inang namun bereplikasi di dalam sel hidup',
                'Virus mampu melakukan pembelahan biner secara mandiri',
                'Virus memiliki membran sel yang tersusun atas peptidoglikan',
              ],
              correctIndex: 1,
              trapExplanation:
                'Virus tidak pernah punya DNA dan RNA sekaligus (hanya salah satu), dan tidak bisa membelah diri secara mandiri tanpa membajak sel inang.',
            },
            offlineTutorHints: {
              simpler:
                'Di luar sel hidup, virus seperti flashdisk mati (bisa dikristalkan). Begitu dicolok ke sel hidup, virus memaksa sel itu menjalankan programnya.',
              example:
                'Virus TMV (Tobacco Mosaic Virus) pertama kali dikristalkan seperti garam oleh Wendell Stanley, tetapi tetap bisa menginfeksi daun tembakau saat dilarutkan.',
              whyMissed:
                'Hati-hati dengan kata "DNA dan RNA sekaligus"—sel punya keduanya, virus hanya punya salah satu (DNA saja atau RNA saja).',
              extraCheck:
                'Cek cepat: Sebutkan penyusun utama kapsid virus! [Jawaban: Protein (kapsomer).]',
            },
          },
        ],
      },
      {
        roundNumber: 2,
        roundTitle: 'Siklus Replikasi Virus & Pencegahan',
        steps: [
          {
            id: 'bio-5',
            kisiKisiTarget: 'Membedakan siklus litik dan siklus lisogenik pada bakteriofag',
            sourceNoteSnippet:
              'Siklus litik menghancurkan sel inang di akhir fase lisis. Siklus lisogenik menyisipkan DNA virus menjadi profag yang ikut membelah bersama DNA bakteri.',
            isExternalKnowledge: false,
            style: 'Visual',
            headline: 'Litik vs Lisogenik: Hancur Cepat vs Menyamar',
            visualOverview: [
              'LITIK       : Adsorpsi ─> Injeksi ─> Sintesis ─> Perakitan ─> LISIS (Inang mati)',
              'LISOGENIK   : Adsorpsi ─> Injeksi ─> PENGGABUNGAN (Profag) ─> Pembelahan inang',
              '                                         │ (Jika stres/UV)',
              '                                         └──> Masuk ke Siklus Litik',
            ].join('\n'),
            body: 'Perbedaan penentu kedua siklus terletak pada nasib DNA virus setelah injeksi. Pada **siklus litik**, DNA inang dihancurkan dan sel langsung meledak (lisis) melepas virion baru. Pada **siklus lisogenik**, DNA virus menyisip tenang sebagai **profag** tanpa mematikan sel inang.',
            praktekAction:
              'Urutkan 5 tahap litik di kepala Anda dari menempel sampai pecah: A-I-S-P-L.',
            check: {
              question:
                'Tahap yang hanya muncul pada siklus lisogenik dan membedakannya dari siklus litik adalah:',
              options: [
                'Adsorpsi serabut ekor pada reseptor dinding bakteri',
                'Injeksi materi genetik ke dalam sitoplasma inang',
                'Penggabungan DNA virus ke kromosom inang membentuk profag',
                'Perakitan kapsid dan ekor menjadi virus utuh',
              ],
              correctIndex: 2,
              trapExplanation:
                'Adsorpsi dan injeksi terjadi di awal kedua siklus. Pembentukan profag melalui penggabungan DNA adalah ciri khas lisogenik.',
            },
            offlineTutorHints: {
              simpler:
                '**Litik** = me**L**edak cepat. **Lisogenik** = menyusup diam-diam jadi **profag** dan ikut membelah bersama bakteri.',
              example:
                'Herpes simplex di manusia mirip perilaku lisogenik: virus bersembunyi tenang di sel saraf lalu aktif menimbulkan luka saat imun turun.',
              whyMissed:
                'Adsorpsi dan penetrasi/injeksi adalah pintu masuk yang sama untuk litik maupun lisogenik.',
              extraCheck:
                'Cek cepat: Apa pemicu profag keluar dari kromosom bakteri dan masuk ke fase litik? [Jawaban: Stres sel seperti paparan sinar UV atau bahan kimia.]',
            },
          },
          {
            id: 'bio-6',
            kisiKisiTarget: 'Menjelaskan peran vaksinasi dalam mencegah infeksi virus',
            sourceNoteSnippet: '',
            isExternalKnowledge: true,
            style: 'Hands-On',
            headline: 'Cara Kerja Vaksin Melatih Memori Imun',
            visualOverview: [
              'Vaksin (Virus lemah/antigen) ──> Sel B & Sel T mengenali',
              '                                        │',
              'Infeksi Nyata Datang <── Sel Memori siaga + Antibodi cepat',
            ].join('\n'),
            body: 'Berbeda dari obat antivirus yang menghambat replikasi saat sakit, **vaksin** melatih sistem imun sebelum virus asli datang. Vaksin berisi patogen yang dilemahkan/dimatikan atau fragmen proteinnya sehingga tubuh membentuk **sel memori** tanpa sakit parah.',
            praktekAction:
              'Bandingkan: Mengapa vaksin diberikan sebelum sakit, sedangkan serum antibodi diberikan saat kondisi darurat?',
            check: {
              question:
                'Mengapa seseorang yang sudah divaksin tetap memiliki perlindungan jangka panjang meski kadar antibodi awalnya menurun?',
              options: [
                'Vaksin mengubah struktur reseptor seluruh sel tubuh secara permanen',
                'Tubuh menyimpan sel memori imun yang cepat memproduksi antibodi saat paparan ulang',
                'Antibiotik dari vaksin tetap beredar di aliran darah selamanya',
                'Virus vaksin terus bermutasi di dalam darah sebagai pelindung',
              ],
              correctIndex: 1,
              trapExplanation:
                'Vaksin tidak mengandung antibiotik dan tidak mengubah reseptor sel. Kekuatan vaksin terletak pada pembentukan sel B dan T memori.',
            },
            offlineTutorHints: {
              simpler:
                'Vaksin itu seperti membagikan foto buronan (antigen) ke satpam imun tubuh supaya saat penjahat asli masuk, langsung dikenali dalam hitungan jam.',
              example:
                'Vaksin polio dan campak sukses menekan wabah global karena sel memori merespons jauh lebih cepat daripada infeksi pertama.',
              whyMissed:
                'Ingat bahwa antibodi memang turun seiring waktu, tetapi **sel memori** tetap bertahan bertahun-tahun untuk memproduksi antibodi baru dengan cepat.',
              extraCheck:
                'Cek cepat: Kekebalan dari vaksin termasuk imunitas aktif buatan atau pasif buatan? [Jawaban: Imunitas aktif buatan.]',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'sample-physics-forces',
    deckTitle: 'High School Physics: Forces & Friction',
    subjectCategory: 'IPA',
    detectedLanguage: 'en',
    isSampleDeck: true,
    rounds: [
      {
        roundNumber: 1,
        roundTitle: 'Newton Laws & Free-Body Diagrams',
        steps: [
          {
            id: 'phy-1',
            kisiKisiTarget: 'Draw free-body diagrams and distinguish normal force from weight',
            sourceNoteSnippet:
              'Weight W = mg always points vertically downward. Normal force N always acts perpendicular to the contact surface, not necessarily equal to mg on inclines.',
            isExternalKnowledge: false,
            style: 'Visual',
            headline: 'Normal Force Is Perpendicular, Not Always mg',
            visualOverview: [
              'Flat Table:             Inclined Plane (angle θ):',
              '    ▲ N = mg                ▲ N = mg·cos(θ)',
              '  ┌───┐                    ╱',
              '  │ m │                 [m] ──> mg·sin(θ) down slope',
              '  └───┘                ╱  ▼ mg (straight down)',
              '    ▼ mg',
            ].join('\n'),
            body: 'Gravity ($W = mg$) always pulls straight toward Earth’s center. The **normal force ($N$)** is a contact reaction perpendicular to the surface. On a ramp tilted at angle $\\theta$, only the perpendicular component presses into the ramp: $N = mg\\cos\\theta$.',
            praktekAction:
              'Use the Scratchpad calculator to compute $N$ for a $10\\text{ kg}$ crate on a $30^\\circ$ ramp ($g = 9.8$, $\\cos 30^\\circ \\approx 0.866$).',
            check: {
              question:
                'A 5 kg block rests on a frictionless 37° incline (cos 37° = 0.8, sin 37° = 0.6, g = 10 m/s²). What is the normal force N?',
              options: ['50 N', '40 N', '30 N', '0 N'],
              correctIndex: 1,
              trapExplanation:
                '50 N is the total weight mg, and 30 N is the parallel sliding component mg·sin(37°). The normal force equals mg·cos(37°) = 50 × 0.8 = 40 N.',
            },
            offlineTutorHints: {
              simpler:
                'Think of Normal force as "how hard the surface pushes back." On a steeper ramp, less weight pushes into the ramp, so N shrinks via cos(θ).',
              example:
                'Hold a heavy book on a tilted binder: as you tilt it steeper, your hand supports less perpendicular pressure and the book slides sideways more easily.',
              whyMissed:
                'Choosing 50 N assumes N = mg everywhere, and choosing 30 N swaps sine and cosine.',
              extraCheck:
                'Quick check: What happens to N when a ramp reaches 90° (vertical wall)? [Answer: cos(90°) = 0, so N = 0 N unless you push horizontally into the wall.]',
            },
          },
          {
            id: 'phy-2',
            kisiKisiTarget: 'Apply Newton Second Law (F_net = ma) to multi-force systems',
            sourceNoteSnippet:
              'Acceleration depends on net force ΣF = m·a, not on any single applied force alone.',
            isExternalKnowledge: false,
            style: 'Hands-On',
            headline: 'Net Force Drives Acceleration, Not Applied Push Alone',
            visualOverview: [
              'Friction ◄─── [ 4 kg ] ───► Push = 20 N',
              '  f = 8 N',
              'ΣF = 20 N - 8 N = 12 N  ──>  a = ΣF / m = 12 / 4 = 3 m/s²',
            ].join('\n'),
            body: 'Newton’s Second Law ($\\Sigma F = ma$) requires summing **all** forces along the axis of motion before dividing by mass. If an object moves at constant velocity, $\\Sigma F = 0$ even when a large push is present—meaning opposing forces exactly balance the push.',
            praktekAction:
              'Calculate acceleration if a $6\\text{ kg}$ box is pushed with $30\\text{ N}$ right while friction opposes with $12\\text{ N}$ left.',
            check: {
              question:
                'A 10 kg box is pushed horizontally with 25 N and moves at a constant velocity of 4 m/s. What is the net force acting on the box?',
              options: ['25 N forward', '2.5 N forward', '0 N', '40 N'],
              correctIndex: 2,
              trapExplanation:
                'Constant velocity means zero acceleration (a = 0). By ΣF = ma, the net force must be 0 N because friction equals 25 N backward.',
            },
            offlineTutorHints: {
              simpler:
                'Constant speed in a straight line always means **a = 0**, which automatically means **Net Force = 0**, no matter how fast it moves.',
              example:
                'A car cruising at steady 100 km/h has engine thrust forward balanced by air drag and rolling resistance backward (ΣF = 0).',
              whyMissed:
                '25 N is only the applied push, ignoring the opposing 25 N friction keeping velocity constant.',
              extraCheck:
                'Quick check: If friction drops to 5 N while the 25 N push stays, what is the new acceleration for 10 kg? [Answer: (25 - 5) / 10 = 2 m/s².]',
            },
          },
        ],
      },
      {
        roundNumber: 2,
        roundTitle: 'Static vs Kinetic Friction',
        steps: [
          {
            id: 'phy-3',
            kisiKisiTarget: 'Distinguish maximum static friction from kinetic friction',
            sourceNoteSnippet:
              'Static friction f_s ≤ μ_s·N matches applied force up to its peak. Once sliding starts, kinetic friction drops to constant f_k = μ_k·N.',
            isExternalKnowledge: false,
            style: 'Exam Drill',
            headline: 'Static Friction Adapts; Kinetic Friction Stays Fixed',
            visualOverview: [
              'Applied Push (F) vs Friction (f):',
              '  If F < f_s(max) ──> Object stays STILL  ──> f = F (NOT μ_s·N!)',
              '  If F > f_s(max) ──> Object SLIDES       ──> f = f_k = μ_k·N',
            ].join('\n'),
            body: 'The most frequent physics exam trap: $\\mu_s N$ is only the **maximum** static friction threshold. If a block’s max static friction is $30\\text{ N}$ and you push with $12\\text{ N}$, the block stays still and static friction is **$12\\text{ N}$**, not $30\\text{ N}$!',
            praktekAction:
              'Verify: If $f_{s,\\max} = 40\\text{ N}$ and $f_k = 28\\text{ N}$, what friction acts when you push with $25\\text{ N}$?',
            check: {
              question:
                'A crate has N = 100 N, μ_s = 0.5, and μ_k = 0.3. You push horizontally with 35 N from rest. What is the friction force?',
              options: [
                '50 N backward',
                '30 N backward',
                '35 N backward, and the crate stays at rest',
                '15 N forward',
              ],
              correctIndex: 2,
              trapExplanation:
                'Maximum static friction is μ_s·N = 0.5 × 100 = 50 N. Since 35 N < 50 N, the crate never starts moving, so static friction matches your 35 N push.',
            },
            offlineTutorHints: {
              simpler:
                'Static friction only pushes back as hard as you push—up to its breaking limit (μ_s·N). Otherwise a 35 N push with 50 N backward friction would make the box accelerate backward on its own!',
              example:
                'Pushing a heavy sofa gently: it does not move backward at you; the floor just matches your small push until you exceed the breakaway threshold.',
              whyMissed:
                'Students often plug values straight into μ_s·N = 50 N without checking whether the push actually overcame static friction.',
              extraCheck:
                'Quick check: Once you push with 55 N and the crate slides, what friction force acts now? [Answer: Kinetic friction f_k = 0.3 × 100 = 30 N.]',
            },
          },
          {
            id: 'phy-4',
            kisiKisiTarget: 'Solve friction + acceleration problems using μ_k',
            sourceNoteSnippet: '',
            isExternalKnowledge: true,
            style: 'Hands-On',
            headline: 'Finding Acceleration Under Kinetic Friction',
            visualOverview: [
              '1. Find N            (Flat: N = mg)',
              '2. Find f_k          (f_k = μ_k · N)',
              '3. Find Net Force    (ΣF = F_push - f_k)',
              '4. Solve a           (a = ΣF / m)',
            ].join('\n'),
            body: 'Once sliding begins, follow the 4-line pipeline: compute normal force $N$, multiply by $\\mu_k$ to get $f_k$, subtract $f_k$ from the driving force, and divide by mass $m$. Keep units consistent ($\\text{kg}, \\text{m/s}^2, \\text{N}$).',
            praktekAction:
              'Run the 4-line pipeline in the Calculator for $m = 5\\text{ kg}$, $g = 10$, $\\mu_k = 0.2$, $F_{\\text{push}} = 25\\text{ N}$.',
            check: {
              question:
                'A 2 kg puck slides across rough ice (μ_k = 0.1, g = 10 m/s²) with no forward push after release. What is its deceleration magnitude?',
              options: ['0.2 m/s²', '1.0 m/s²', '2.0 m/s²', '10 m/s²'],
              correctIndex: 1,
              trapExplanation:
                'N = 2 × 10 = 20 N, so f_k = 0.1 × 20 = 2 N. Then a = f_k / m = 2 / 2 = 1.0 m/s² (notice mass cancels out: a = μ_k · g = 0.1 × 10 = 1.0 m/s²).',
            },
            offlineTutorHints: {
              simpler:
                'Shortcut when only friction acts horizontally: **a = μ_k · g**. Mass cancels out completely!',
              example:
                'On a flat road, a heavy truck and a light sedan with identical tires (same μ_k) have nearly the same braking deceleration.',
              whyMissed:
                '2.0 N is the friction *force*, not the acceleration—remember to divide by the 2 kg mass!',
              extraCheck:
                'Quick check: If μ_k doubles to 0.2, what happens to the stopping acceleration? [Answer: It doubles to 2.0 m/s².]',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'sample-econ-supply-demand',
    deckTitle: 'University Intro Economics: Supply & Demand',
    subjectCategory: 'IPS',
    detectedLanguage: 'en',
    isSampleDeck: true,
    rounds: [
      {
        roundNumber: 1,
        roundTitle: 'Movements vs Shifts & Equilibrium',
        steps: [
          {
            id: 'econ-1',
            kisiKisiTarget: 'Distinguish movement along a curve from a shift of the curve',
            sourceNoteSnippet:
              'A change in the good’s own price causes a movement along the existing demand or supply curve. Non-price determinants (income, tastes, input costs) shift the entire curve.',
            isExternalKnowledge: false,
            style: 'Visual',
            headline: 'Price Moves Along; Determinants Shift the Curve',
            visualOverview: [
              'OWN PRICE CHANGES (P ↑ or P ↓)      | NON-PRICE FACTOR (Income, Input Cost)',
              '-----------------------------------+-------------------------------------',
              'Effect : Movement ALONG curve      | Entire curve SHIFTS Left or Right',
              'Term   : Change in Qty Demanded    | Change in Demand (or Supply)',
            ].join('\n'),
            body: 'Economists separate **quantity demanded** from **demand**. When coffee prices rise from $3 to $5, consumers move *along* the same demand curve to a lower quantity demanded. Only external shifters—income, substitute prices, preferences, expectations, or buyer count—shift the whole curve.',
            praktekAction:
              'Classify: Does a 20% rise in tea prices shift the *coffee* demand curve, or move along it?',
            check: {
              question:
                'A freeze destroys half of Brazil’s coffee harvest, raising bean prices. How does this appear on the market for brewed coffee cups?',
              options: [
                'Demand curve shifts left because coffee is more expensive',
                'Supply curve shifts left due to higher input costs, causing movement along Demand',
                'Both Demand and Supply shift right simultaneously',
                'Movement upward along Supply with no curve shifts',
              ],
              correctIndex: 1,
              trapExplanation:
                'Expensive coffee beans raise production cost (a supply shifter -> Supply shifts left). Higher equilibrium cup price then causes consumers to move along the existing Demand curve.',
            },
            offlineTutorHints: {
              simpler:
                'Ask one question: **Did the good’s own price tag change first, or did an outside factor change?** Outside factor = shift; own price = slide along.',
              example:
                'When smartphone screen glass gets cheaper, Apple’s supply curve shifts right. Consumers simply buy more because the price fell (movement along demand).',
              whyMissed:
                'A rise in cup price caused by lower supply does NOT shift the demand curve—demand only shifts if tastes, income, or related-goods prices change.',
              extraCheck:
                'Quick check: Consumer income rises and ramen is an inferior good. Which way does ramen Demand shift? [Answer: Left.]',
            },
          },
          {
            id: 'econ-2',
            kisiKisiTarget: 'Analyze simultaneous shifts and indeterminate equilibrium outcomes',
            sourceNoteSnippet:
              'When both supply and demand shift, either equilibrium price or quantity becomes ambiguous unless relative shift magnitudes are known.',
            isExternalKnowledge: false,
            style: 'Exam Drill',
            headline: 'Double Shifts Always Leave One Variable Ambiguous',
            visualOverview: [
              'Demand ↑ (Right) + Supply ↑ (Right):',
              '  Demand ↑ pushes: P ↑ , Q ↑',
              '  Supply ↑ pushes: P ↓ , Q ↑',
              '  NET RESULT     : Q unambiguously ↑  |  P AMBIGUOUS (depends on size)',
            ].join('\n'),
            body: 'Whenever **both** Supply and Demand shift in the same period, break them into two separate arrows for Price ($P$) and Quantity ($Q$). If both arrows agree on $Q$ (both push $Q$ up), $Q$ rises for sure—while $P$ moves in opposite directions and is **indeterminate** without knowing which shift is larger.',
            praktekAction:
              'Trace arrows for Demand ↓ and Supply ↑: which variable is certain and which is ambiguous?',
            check: {
              question:
                'Remote work boosts demand for home desks while cheaper lumber expands desk supply. What happens to equilibrium price P* and quantity Q*?',
              options: [
                'P* rises for certain; Q* is ambiguous',
                'Q* rises for certain; P* is ambiguous',
                'Both P* and Q* rise for certain',
                'Both P* and Q* are ambiguous',
              ],
              correctIndex: 1,
              trapExplanation:
                'Demand right pushes P↑ Q↑; Supply right pushes P↓ Q↑. Quantity arrows agree (Q* definitely rises), while Price arrows clash (P* is ambiguous).',
            },
            offlineTutorHints: {
              simpler:
                'Write two arrows for Demand and two for Supply. Whichever variable gets matching arrows is **certain**; the variable with fighting arrows is **ambiguous**.',
              example:
                'During a holiday travel surge (Demand ↑) coupled with rising jet fuel costs (Supply ↓), ticket prices definitely jump (P ↑), while passenger volume Q is ambiguous.',
              whyMissed:
                'Always check BOTH shifts before predicting P*—never assume Demand dominates Supply unless told so.',
              extraCheck:
                'Quick check: Demand ↓ and Supply ↓. Which is certain? [Answer: Q* definitely falls; P* is ambiguous.]',
            },
          },
        ],
      },
      {
        roundNumber: 2,
        roundTitle: 'Elasticity & Price Controls',
        steps: [
          {
            id: 'econ-3',
            kisiKisiTarget: 'Calculate price elasticity of demand and connect it to total revenue',
            sourceNoteSnippet:
              'Midpoint elasticity Ed = %ΔQ / %ΔP. When |Ed| > 1 (elastic), raising price lowers total revenue P×Q.',
            isExternalKnowledge: false,
            style: 'Hands-On',
            headline: 'Elasticity Decides Whether Price Hikes Raise Revenue',
            visualOverview: [
              '|Ed| < 1 (INELASTIC) : Buyers barely cut Q  ──> P ↑ causes Total Revenue ↑',
              '|Ed| > 1 (ELASTIC)   : Buyers flee when P ↑ ──> P ↑ causes Total Revenue ↓',
              '|Ed| = 1 (UNIT)      : %ΔQ = %ΔP            ──> Total Revenue maximized',
            ].join('\n'),
            body: 'Total Revenue is $TR = P \\times Q$. When you raise price, you gain dollars per unit ($P\\uparrow$) but lose units sold ($Q\\downarrow$). If demand is **inelastic** ($|E_d| < 1$), the percentage drop in $Q$ is smaller than the price hike, so $TR$ rises.',
            praktekAction:
              'Use the Calculator: If $P$ rises $10\\%$ and $Q$ drops $25\\%$, compute $|E_d| = 25 / 10$ and predict $TR$.',
            check: {
              question:
                'A streaming service raises monthly price by 10% and loses 4% of subscribers. What is true about its demand elasticity and total revenue?',
              options: [
                'Demand is elastic (|Ed| = 2.5); total revenue falls',
                'Demand is inelastic (|Ed| = 0.4); total revenue rises',
                'Demand is inelastic (|Ed| = 0.4); total revenue falls',
                'Demand is unit elastic; total revenue stays constant',
              ],
              correctIndex: 1,
              trapExplanation:
                '|Ed| = |-4%| / |10%| = 0.4 < 1 (inelastic). Because the 10% price gain outweighs the 4% subscriber loss, total revenue increases.',
            },
            offlineTutorHints: {
              simpler:
                'Elastic = **stretchy/sensitive** buyers (close substitutes exist). Raising price scares them off and shrinks revenue. Inelastic = **stuck** buyers (insulin, electricity).',
              example:
                'Airline tickets for tomorrow’s business flight are inelastic, so airlines charge high prices and earn more revenue. Branded bottled water in a supermarket is elastic.',
              whyMissed:
                'Careful not to invert the fraction: Elasticity is always **%ΔQ on top, %ΔP on bottom** (4 / 10 = 0.4, not 10 / 4 = 2.5).',
              extraCheck:
                'Quick check: If |Ed| = 1.8 and a cafe discounts lattes by 10%, does total revenue rise or fall? [Answer: Rises, because Q jumps by 18% > 10%.]',
            },
          },
          {
            id: 'econ-4',
            kisiKisiTarget: 'Predict surpluses, shortages, and deadweight loss from price ceilings/floors',
            sourceNoteSnippet: '',
            isExternalKnowledge: true,
            style: 'Analogy',
            headline: 'Binding Price Ceilings Create Shortages, Not Cheap Abundance',
            visualOverview: [
              '      P ▲     \\ Supply',
              '        │   P* ──X── (Equilibrium)',
              'Ceiling ┼───────────  (Below P* -> BINDING)',
              '        │  Qd > Qs  => SHORTAGE + Deadweight Loss',
            ].join('\n'),
            body: 'A **price ceiling** (legal maximum price) is only **binding** when set *below* market equilibrium $P^*$. Because suppliers produce less ($Q_s$) at the capped price while buyers want more ($Q_d$), a persistent **shortage** ($Q_d > Q_s$) and deadweight loss emerge.',
            praktekAction:
              'Check the trap: If equilibrium rent is $1,200 and the city passes a price ceiling of $1,500, is the ceiling binding?',
            check: {
              question:
                'If the government sets a binding minimum wage (price floor) ABOVE the equilibrium wage, the immediate market outcome is:',
              options: [
                'A labor shortage because firms hire more workers',
                'A labor surplus (unemployment) because Q_supplied > Q_demanded',
                'No effect because equilibrium is below the floor',
                'Both wages and employment increase simultaneously',
              ],
              correctIndex: 1,
              trapExplanation:
                'A price floor above equilibrium is binding: more workers want jobs at the higher wage (Qs rises) while firms hire fewer hours (Qd falls), creating a labor surplus.',
            },
            offlineTutorHints: {
              simpler:
                'Think of a room: a **ceiling** stops you from going UP (only hits your head if set BELOW equilibrium). A **floor** stops you from going DOWN (only matters if set ABOVE equilibrium).',
              example:
                'Strict rent control caps below market clearing rent often create years-long apartment waitlists (Qd > Qs).',
              whyMissed:
                'A price floor BELOW equilibrium is non-binding (ignored by the market). Above equilibrium, Qd < Qs means surplus, not shortage.',
              extraCheck:
                'Quick check: In a binding price ceiling, which side of the market determines the actual quantity traded—Qd or Qs? [Answer: Qs, the shorter side.]',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'sample-math-quadratic',
    deckTitle: 'Matematika: Persamaan Kuadrat & Grafik',
    subjectCategory: 'Matematika',
    detectedLanguage: 'id',
    isSampleDeck: true,
    rounds: [
      {
        roundNumber: 1,
        roundTitle: 'Akar Persamaan & Diskriminan',
        steps: [
          {
            id: 'math-1',
            kisiKisiTarget: 'Menentukan akar-akar persamaan kuadrat dengan pemfaktoran dan rumus ABC',
            sourceNoteSnippet:
              'Bentuk umum persamaan kuadrat adalah $ax^2 + bx + c = 0$ dengan $a \\neq 0$. Akar dapat dicari dengan pemfaktoran atau rumus kuadratik.',
            isExternalKnowledge: false,
            style: 'Visual',
            headline: 'Rumus Kuadratik (ABC) & Pemfaktoran',
            visualOverview: [
              'Bentuk Umum : a·x² + b·x + c = 0   (a ≠ 0)',
              'Pemfaktoran : (x + p)(x + q) = 0  ──> p + q = b , p · q = c',
              'Rumus ABC   : x₁,₂ = [ -b ± √(b² - 4ac) ] / 2a',
            ].join('\n'),
            body: 'Untuk persamaan $x^2 + bx + c = 0$, cari dua bilangan $p$ dan $q$ yang jika dijumlahkan sama dengan $b$ dan jika dikalikan sama dengan $c$. Jika tidak bulat, langsung gunakan rumus kuadratik: $$x_{1,2} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$',
            praktekAction:
              'Coba di Scratchpad: Faktorkan $x^2 - 5x + 6 = 0$ dengan mencari dua bilangan yang hasil kalinya $6$ dan jumlahnya $-5$.',
            check: {
              question: 'Akar-akar dari persamaan kuadrat $x^2 - 7x + 12 = 0$ adalah:',
              options: [
                '$x = 3$ dan $x = 4$',
                '$x = -3$ dan $x = -4$',
                '$x = 2$ dan $x = 6$',
                '$x = -2$ dan $x = -6$',
              ],
              correctIndex: 0,
              trapExplanation:
                'Kita butuh $p + q = -7$ dan $p \\cdot q = 12$, yaitu $-3$ dan $-4$: $(x - 3)(x - 4) = 0$, sehingga akarnya $x = 3$ dan $x = 4$ (tandanya berbalik saat disamakan dengan nol).',
            },
            offlineTutorHints: {
              simpler:
                'Trik cepat: Setelah dapat $(x - 3)(x - 4) = 0$, ingat tanda akarnya selalu **dibalik** menjadi $x = 3$ dan $x = 4$.',
              example:
                'Jika luas taman persegi panjang $(x-3)(x-4)$ atau $x^2 - 7x + 12 = 0$, nilai $x$ pembuat nol adalah $3$ dan $4$.',
              whyMissed:
                'Banyak siswa lupa membalik tanda dari faktor $(x - 3)$ menjadi $x = +3$.',
              extraCheck:
                'Cek cepat: Akar persamaan $x^2 - 9 = 0$ adalah? [Jawaban: $x = 3$ dan $x = -3$.]',
            },
          },
          {
            id: 'math-2',
            kisiKisiTarget: 'Menggunakan diskriminan D = b² - 4ac untuk menentukan jenis akar',
            sourceNoteSnippet:
              'Nilai diskriminan $D = b^2 - 4ac$ menentukan jumlah akar real: $D > 0$ (2 akar berbeda), $D = 0$ (1 akar kembar), $D < 0$ (tidak ada akar real).',
            isExternalKnowledge: false,
            style: 'Exam Drill',
            headline: 'Diskriminan Mengukur Jumlah Titik Potong Sumbu-X',
            visualOverview: [
              'D = b² - 4ac',
              '  D > 0  ──> 2 akar real berbeda   (memotong sumbu-x di 2 titik)',
              '  D = 0  ──> 2 akar real kembar    (menyinggung sumbu-x di 1 titik)',
              '  D < 0  ──> Tidak ada akar real   (melayang, tidak memotong sumbu-x)',
            ].join('\n'),
            body: 'Kamu tidak perlu menghitung akar sampai tuntas hanya untuk tahu ada berapa solusi realnya. Cukup cek nilai di dalam akar pada rumus ABC, yaitu **diskriminan** $D = b^2 - 4ac$. Jika $D < 0$, nilai $\\sqrt{D}$ imajiner sehingga kurva tidak menyentuh sumbu-$x$.',
            praktekAction:
              'Hitung di Calculator: Untuk $2x^2 + 4x + 2 = 0$, hitung $D = 4^2 - 4(2)(2)$.',
            check: {
              question:
                'Agar persamaan $x^2 + 6x + k = 0$ memiliki tepat satu akar real kembar, nilai $k$ haruslah:',
              options: ['$k = 3$', '$k = 6$', '$k = 9$', '$k = 12$'],
              correctIndex: 2,
              trapExplanation:
                'Syarat akar kembar adalah $D = 0$: $b^2 - 4ac = 6^2 - 4(1)(k) = 36 - 4k = 0 \\Rightarrow k = 9$.',
            },
            offlineTutorHints: {
              simpler:
                'Akar kembar selalu berarti **$D = 0$**. Tinggal pasang $b^2 = 4ac$ lalu selesaikan untuk $k$.',
              example:
                '$x^2 + 6x + 9 = (x + 3)^2 = 0$ hanya menyentuh sumbu-$x$ di satu titik, yaitu $x = -3$.',
              whyMissed:
                'Hati-hati: $6$ adalah koefisien $b$, bukan nilai $k$. Gunakan $b^2 - 4ac = 0$.',
              extraCheck:
                'Cek cepat: Berapa banyak akar real untuk $x^2 + 2x + 5 = 0$? [Jawaban: 0 akar real karena $D = 4 - 20 = -16 < 0$.]',
            },
          },
        ],
      },
      {
        roundNumber: 2,
        roundTitle: 'Grafik Parabola & Titik Puncak',
        steps: [
          {
            id: 'math-3',
            kisiKisiTarget: 'Menentukan arah buka parabola dan koordinat titik puncak (ekstrem)',
            sourceNoteSnippet:
              'Parabola $y = ax^2 + bx + c$ terbuka ke atas jika $a > 0$ (titik minimum) dan ke bawah jika $a < 0$ (titik maksimum), dengan sumbu simetri $x_p = -b / (2a)$.',
            isExternalKnowledge: false,
            style: 'Hands-On',
            headline: 'Titik Puncak Parabola & Sumbu Simetri',
            visualOverview: [
              'a > 0  (Senyum ∪) : Minimum di puncak   |  x_p = -b / (2a)',
              'a < 0  (Sedih ∩)  : Maksimum di puncak  |  y_p = f(x_p) = -D / (4a)',
            ].join('\n'),
            body: 'Koordinat titik puncak $(x_p, y_p)$ sangat mudah dicari dalam dua langkah: pertama hitung sumbu simetri $x_p = -\\frac{b}{2a}$, lalu substitusikan nilai $x_p$ kembali ke fungsi $y = ax^2 + bx + c$ untuk memperoleh $y_p$.',
            praktekAction:
              'Hitung puncak $y = x^2 - 4x + 7$: cari $x_p = -(-4)/(2\\cdot 1) = 2$, lalu hitung $y(2)$.',
            check: {
              question:
                'Titik puncak (minimum) dari grafik fungsi kuadrat $f(x) = x^2 - 6x + 5$ adalah:',
              options: ['$(3, -4)$', '$(-3, 32)$', '$(3, 4)$', '$(6, 5)$'],
              correctIndex: 0,
              trapExplanation:
                '$x_p = -(-6)/(2 \\cdot 1) = 3$. Substitusi $x = 3$: $f(3) = 3^2 - 6(3) + 5 = 9 - 18 + 5 = -4$. Jadi puncaknya $(3, -4)$.',
            },
            offlineTutorHints: {
              simpler:
                'Selalu cari **$x_p = -b/(2a)$** dulu, lalu masukkan angka itu ke $f(x)$ untuk dapat $y_p$—lebih cepat daripada menghafal rumus $-D/4a$.',
              example:
                'Lintasan bola basket mengikuti parabola dengan $a < 0$, sehingga titik puncak $y_p$ adalah tinggi maksimum bola.',
              whyMissed:
                'Perhatikan tanda negatif ganda pada $x_p = -(-6)/2 = +3$, bukan $-3$.',
              extraCheck:
                'Cek cepat: Grafik $y = -2x^2 + 8x + 1$ terbuka ke atas atau ke bawah? [Jawaban: Ke bawah karena $a = -2 < 0$.]',
            },
          },
        ],
      },
    ],
  },
];

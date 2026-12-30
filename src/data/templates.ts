import type { LetterTemplate, OrganizationProfile, NaskahDocument } from '../types';
import { formatLocalizedDate } from '../lib/i18n';
import { EXTRA_LETTER_TEMPLATES } from './extraTemplates';

export const DEFAULT_ORG_EMBLEM_URL = '/src/assets/images/default_org_emblem_1798566022535.jpg';

export function createDefaultOrganization(ownerId = 'local'): OrganizationProfile {
  return {
    id: ownerId === 'local' ? 'org_default' : `org_${ownerId.slice(0, 12)}`,
    ownerId,
    name: 'Yayasan Pendidikan & Kebudayaan Nusantara',
    parentName: 'Lembaga Pengembangan Akademik & Masyarakat',
    tagline: 'Integritas, Literasi, dan Kemajuan Bersama',
    address: 'Jl. Diponegoro No. 48, Menteng, Jakarta Pusat 10310',
    city: 'Jakarta',
    phone: '(021) 390-4821',
    email: 'sekretariat@ypkn.or.id',
    website: 'www.ypkn.or.id',
    letterCode: 'YPKN',
    numberFormat: '{seq}/{code}/{category}/{monthRoman}/{year}',
    nextSeqNumber: 12,
    logoDataUrl: '',
    showDefaultCrest: true,
    primaryColor: '#144535',
    headerStyle: 'classic',
    stampShape: 'circle',
    stampColor: '#1E3A8A',
    stampTextTop: 'YAYASAN NUSANTARA',
    stampTextBottom: 'JAKARTA PUSAT',
    stampCenterText: 'SEKRETARIAT',
    stampDataUrl: '',
    signatureDataUrl: '',
    signerName: 'Dr. Hendra Wijaya, M.Pd.',
    signerTitle: 'Ketua Umum',
    signerNip: '19780412 200501 1 004',
  };
}

export const LETTER_TEMPLATES: LetterTemplate[] = [
  {
    id: 'undangan_resmi',
    category: 'official',
    labels: {
      id: { name: 'Undangan Resmi', description: 'Undangan rapat, seminar, atau seremonial antar-instansi.', badge: 'Resmi' },
      en: { name: 'Formal Invitation', description: 'Official meeting, conference, or institutional ceremony invite.', badge: 'Formal' },
      ar: { name: 'دعوة رسمية', description: 'دعوة رسمية للاجتماعات والمؤتمرات والمناسبات المؤسسية.', badge: 'رسمي' },
      jv: { name: 'Ulem Resmi', description: 'Ulem rapat, seminar, utawi adicara antar-instansi.', badge: 'Resmi' },
      ms: { name: 'Jemputan Rasmi', description: 'Jemputan mesyuarat, seminar atau majlis rasmi.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Undangan Rapat Koordinasi Tahunan',
        subject: 'Undangan Rapat Koordinasi & Evaluasi Program',
        attachment: '1 (satu) berkas agenda',
        salutation: 'Dengan hormat,',
        body: `Sehubungan dengan pelaksanaan evaluasi program kerja serta penyusunan rencana strategis tahun mendatang, bersama ini kami bermaksud mengundang {{nama}} dari {{instansi}} untuk hadir pada acara yang akan diselenggarakan pada:

Hari / Tanggal : {{tanggal_acara}}
Waktu          : {{waktu_acara}}
Tempat         : {{lokasi_acara}}
Agenda         : Evaluasi program, sinkronisasi jadwal, dan diskusi kolaborasi

Mengingat pentingnya agenda tersebut, kami sangat mengharapkan kehadiran Bapak/Ibu tepat pada waktunya.`,
        closing: 'Demikian surat undangan ini kami sampaikan. Atas perhatian dan kehadirannya, kami mengucapkan terima kasih.\n\nHormat kami,',
        defaultLetterCode: 'UND',
      },
      en: {
        title: 'Annual Coordination Meeting Invitation',
        subject: 'Invitation to the Annual Strategic Coordination Meeting',
        attachment: '1 (one) agenda sheet',
        salutation: 'Dear Sir/Madam,',
        body: `In connection with our annual program review and upcoming strategic planning cycle, we are pleased to formally invite {{nama}} of {{instansi}} to attend the coordination meeting scheduled as follows:

Date           : {{tanggal_acara}}
Time           : {{waktu_acara}}
Venue          : {{lokasi_acara}}
Agenda         : Program evaluation, timeline alignment, and partnership dialogue

We would be honored by your presence and valuable contribution to this session.`,
        closing: 'Thank you for your kind attention and continued cooperation. We look forward to welcoming you.\n\nSincerely yours,',
        defaultLetterCode: 'INV',
      },
      ar: {
        title: 'دعوة لحضور اجتماع التنسيق السنوي',
        subject: 'دعوة رسمية لحضور اجتماع التنسيق وتقييم البرامج',
        attachment: 'جدول الأعمال (نسخة واحدة)',
        salutation: 'السلام عليكم ورحمة الله وبركاته،',
        body: `تهديكم {{pengirim}} أطيب التحيات، ويسرها دعوتكم {{nama}} من {{instansi}} لحضور اجتماع التنسيق السنوي ومراجعة خطط العمل القادمة، وذلك وفق التفاصيل التالية:

التاريخ  : {{tanggal_acara}}
الوقت    : {{waktu_acara}}
المكان   : {{lokasi_acara}}
جدول الأعمال : تقييم البرامج السنوية ومناقشة أوجه التعاون المشترك

نقدر عالياً حضوركم الكريم ومشاركتكم الفاعلة في إنجاح هذا اللقاء.`,
        closing: 'وتفضلوا بقبول فائق الاحترام والتقدير.\n\nمع خالص التحية،',
        defaultLetterCode: 'INV',
      },
      jv: {
        title: 'Ulem Rapat Koordinasi Taunan',
        subject: 'Ulem Rapat Koordinasi lan Evaluasi Program',
        attachment: '1 (setunggal) lembar agenda',
        salutation: 'Kanthi urmat,',
        body: `Sesambungan kaliyan lampahing evaluasi program kerja saha rencana strategis taun ngajeng, lumantar serat punika kula ngaturi rawuh {{nama}} saking {{instansi}} wonten ing adicara ingkang badhe katindakaken mbenjang:

Dinten / Tanggal : {{tanggal_acara}}
Wekdal           : {{waktu_acara}}
Papan            : {{lokasi_acara}}
Agenda           : Evaluasi program saha rembagan kolaborasi

Mugi kersaa rawuh trep ing wekdalipun.`,
        closing: 'Mekaten ulem punika kula aturaken. Awit saking kawigatosan saha rawuhipun, kula ngaturaken agunging panuwun.\n\nSaking kula,',
        defaultLetterCode: 'UND',
      },
      ms: {
        title: 'Jemputan Mesyuarat Penyelarasan Tahunan',
        subject: 'Jemputan ke Mesyuarat Penyelarasan & Penilaian Program',
        attachment: '1 (satu) salinan agenda',
        salutation: 'Dengan segala hormatnya,',
        body: `Merujuk kepada pelaksanaan penilaian program tahunan dan perancangan strategik akan datang, sukacita kami menjemput {{nama}} daripada {{instansi}} untuk menghadiri mesyuarat yang akan diadakan seperti ketetapan berikut:

Tarikh : {{tanggal_acara}}
Masa   : {{waktu_acara}}
Tempat : {{lokasi_acara}}
Agenda : Penilaian program, penyelarasan jadual dan kerjasama strategik

Kehadiran pihak tuan/puan amatlah dialu-alukan dan dihargai.`,
        closing: 'Sekian, terima kasih atas perhatian dan kerjasama pihak tuan/puan.\n\nYang benar,',
        defaultLetterCode: 'JMP',
      },
    },
  },
  {
    id: 'surat_tugas',
    category: 'official',
    labels: {
      id: { name: 'Surat Tugas', description: 'Penugasan resmi staf atau perwakilan untuk kegiatan dinas.', badge: 'Resmi' },
      en: { name: 'Assignment Letter', description: 'Official authorization delegating staff to represent the organization.', badge: 'Formal' },
      ar: { name: 'خطاب تكليف رسمي', description: 'تفويض رسمي لتمثيل المؤسسة أو تنفيذ مهمة محددة.', badge: 'رسمي' },
      jv: { name: 'Serat Tugas', description: 'Serat penugasan resmi kangge makili instansi.', badge: 'Resmi' },
      ms: { name: 'Surat Arahan Tugas', description: 'Pelantikan rasmi wakil bagi tugasan luar organisasi.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Tugas Perwakilan',
        subject: 'Penugasan Perwakilan Kegiatan Resmi',
        attachment: '-',
        salutation: 'Yang bertanda tangan di bawah ini memberikan tugas kepada:',
        body: `Nama           : {{nama}}
Jabatan        : {{jabatan}}
Unit / Instansi: {{instansi}}

Untuk melaksanakan tugas sebagai perwakilan resmi {{pengirim}} pada kegiatan yang berlangsung pada:

Tanggal        : {{tanggal_acara}}
Waktu          : {{waktu_acara}}
Lokasi         : {{lokasi_acara}}

Setelah melaksanakan tugas, yang bersangkutan diharapkan menyampaikan laporan singkat kepada pimpinan paling lambat 3 (tiga) hari kerja setelah kegiatan berakhir.`,
        closing: 'Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.\n\nDitetapkan oleh,',
        defaultLetterCode: 'ST',
      },
      en: {
        title: 'Official Assignment Letter',
        subject: 'Letter of Assignment and Official Representation',
        attachment: '-',
        salutation: 'The undersigned hereby assigns:',
        body: `Full Name    : {{nama}}
Position     : {{jabatan}}
Organization : {{instansi}}

To act as an official representative of {{pengirim}} for the assignment detailed below:

Date         : {{tanggal_acara}}
Time         : {{waktu_acara}}
Location     : {{lokasi_acara}}

Upon completion of the assignment, a brief summary report should be submitted within 3 (three) business days.`,
        closing: 'This letter is issued for official use and responsible execution.\n\nIssued by,',
        defaultLetterCode: 'ASG',
      },
      ar: {
        title: 'خطاب تكليف ومهمة رسمية',
        subject: 'تكليف رسمي بتمثيل المؤسسة',
        attachment: '-',
        salutation: 'نحن الموقعون أدناه نكلف:',
        body: `الاسم   : {{nama}}
المسمى  : {{jabatan}}
الجهة   : {{instansi}}

وذلك للقيام بمهمة التمثيل الرسمي باسم {{pengirim}} في الفعالية المقامة بتاريخ:

التاريخ : {{tanggal_acara}}
الوقت   : {{waktu_acara}}
المكان  : {{lokasi_acara}}

يرجى تقديم تقرير موجز عن نتائج المهمة خلال ثلاثة أيام عمل من انتهائها.`,
        closing: 'حُرر هذا الخطاب للعمل بموجبه بكل مسؤولية وإتقان.\n\nالتوقيع والاعتماد،',
        defaultLetterCode: 'ASG',
      },
      jv: {
        title: 'Serat Tugas Wakil Instansi',
        subject: 'Serat Tugas Makili Adicara Resmi',
        attachment: '-',
        salutation: 'Ingkang tapak asma wonten ing ngandhap punika paring tugas dhumateng:',
        body: `Nami     : {{nama}}
Kalungguhan : {{jabatan}}
Instansi : {{instansi}}

Kangge nindakaken tugas makili {{pengirim}} ing adicara:

Tanggal  : {{tanggal_acara}}
Wekdal   : {{waktu_acara}}
Papan    : {{lokasi_acara}}

Sabibaripun tugas, kula suwun paring palaporan ringkes dhateng pimpinan.`,
        closing: 'Mekaten serat tugas punika kadamel kangge katindakaken kanthi tanggel jawab.\n\nDitetepaken dening,',
        defaultLetterCode: 'ST',
      },
      ms: {
        title: 'Surat Arahan Tugas Rasmi',
        subject: 'Pelantikan Wakil Rasmi bagi Tugasan Luar',
        attachment: '-',
        salutation: 'Pihak yang bertandatangan di bawah dengan ini melantik:',
        body: `Nama     : {{nama}}
Jawatan  : {{jabatan}}
Organisasi: {{instansi}}

Untuk menjalankan tugas sebagai wakil rasmi {{pengirim}} bagi program berikut:

Tarikh   : {{tanggal_acara}}
Masa     : {{waktu_acara}}
Lokasi   : {{lokasi_acara}}

Laporan ringkas hendaklah dikemukakan kepada pihak pengurusan dalam tempoh 3 hari bekerja selepas program selesai.`,
        closing: 'Surat ini dikeluarkan untuk dilaksanakan dengan penuh amanah.\n\nYang menjalankan tugas,',
        defaultLetterCode: 'ST',
      },
    },
  },
  {
    id: 'surat_keterangan',
    category: 'official',
    labels: {
      id: { name: 'Surat Keterangan', description: 'Keterangan keaktifan, pengalaman, atau domisili lembaga.', badge: 'Resmi' },
      en: { name: 'Verification Letter', description: 'Official certificate confirming active membership or status.', badge: 'Formal' },
      ar: { name: 'شهادة إفادة رسمية', description: 'إفادة رسمية تؤكد الانتساب أو الخبرة أو الحالة الوظيفية.', badge: 'رسمي' },
      jv: { name: 'Serat Katrangan', description: 'Serat bukti keaktifan utawi pengalaman resmi.', badge: 'Resmi' },
      ms: { name: 'Surat Pengesahan', description: 'Surat rasmi mengesahkan status atau penglibatan individu.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Keterangan Aktif',
        subject: 'Surat Keterangan Keanggotaan & Kontribusi',
        attachment: '-',
        salutation: 'Dengan hormat,',
        body: `Yang bertanda tangan di bawah ini, pimpinan {{pengirim}}, menerangkan dengan sesungguhnya bahwa:

Nama     : {{nama}}
Jabatan  : {{jabatan}}
Instansi : {{instansi}}
Alamat   : {{alamat}}

Adalah benar tercatat sebagai anggota aktif dan telah berkontribusi dengan baik dalam berbagai kegiatan lembaga hingga saat surat ini diterbitkan.`,
        closing: 'Demikian surat keterangan ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya.\n\nHormat kami,',
        defaultLetterCode: 'SKET',
      },
      en: {
        title: 'Certificate of Verification',
        subject: 'Official Statement of Active Affiliation',
        attachment: '-',
        salutation: 'To Whom It May Concern,',
        body: `This is to officially certify that the following individual is an active contributor associated with {{pengirim}}:

Full Name    : {{nama}}
Position     : {{jabatan}}
Organization : {{instansi}}
Address      : {{alamat}}

They have consistently demonstrated strong integrity, reliability, and professionalism throughout their tenure with us.`,
        closing: 'This letter is issued upon request for all lawful and official purposes.\n\nYours faithfully,',
        defaultLetterCode: 'CERT',
      },
      ar: {
        title: 'إفادة رسمية بالعضوية والعمل',
        subject: 'شهادة إثبات انتساب ومشاركة فاعلة',
        attachment: '-',
        salutation: 'إلى من يهمه الأمر،',
        body: `تشهد إدارة {{pengirim}} بأن السيد/السيدة:

الاسم   : {{nama}}
المسمى  : {{jabatan}}
الجهة   : {{instansi}}
العنوان : {{alamat}}

من الأعضاء الفاعلين والمساهمين بإخلاص ومهنية عالية في برامج وأنشطة المؤسسة حتى تاريخ إصدار هذه الإفادة.`,
        closing: 'أُعطيت هذه الإفادة بناءً على الطلب لتقديمها لمن يهمه الأمر.\n\nوتفضلوا بقبول فائق الاحترام،',
        defaultLetterCode: 'CERT',
      },
      jv: {
        title: 'Serat Katrangan Aktif',
        subject: 'Serat Katrangan Keanggotaan',
        attachment: '-',
        salutation: 'Kanthi urmat,',
        body: `Ingkang tapak asma wonten ing ngandhap punika, pimpinan {{pengirim}}, nerangaken bilih:

Nami     : {{nama}}
Kalungguhan : {{jabatan}}
Instansi : {{instansi}}
Alamat   : {{alamat}}

Pancen leres dados anggota aktif saha sampun nyengkuyung kagiyatan lembaga kanthi sae.`,
        closing: 'Mekaten serat katrangan punika kadamel supaya saged kaginakaken sakmestinipun.\n\nHormat kula,',
        defaultLetterCode: 'SKET',
      },
      ms: {
        title: 'Surat Pengesahan Keahlian',
        subject: 'Pengesahan Status Aktif dan Penglibatan',
        attachment: '-',
        salutation: 'Kepada sesiapa yang berkenaan,',
        body: `Adalah dengan ini disahkan bahawa penama berikut merupakan ahli aktif di bawah naungan {{pengirim}}:

Nama     : {{nama}}
Jawatan  : {{jabatan}}
Organisasi: {{instansi}}
Alamat   : {{alamat}}

Beliau telah menunjukkan komitmen dan prestasi yang cemerlang sepanjang penglibatan bersama kami.`,
        closing: 'Surat pengesahan ini dikeluarkan untuk kegunaan rasmi yang sewajarnya.\n\nYang benar,',
        defaultLetterCode: 'SAH',
      },
    },
  },
  {
    id: 'permohonan_kerjasama',
    category: 'official',
    labels: {
      id: { name: 'Permohonan Kerja Sama', description: 'Pengajuan kemitraan program atau sponsor antar-lembaga.', badge: 'Resmi' },
      en: { name: 'Partnership Proposal', description: 'Formal outreach requesting strategic program collaboration.', badge: 'Formal' },
      ar: { name: 'طلب شراكة وتعاون', description: 'مقترح رسمي لبناء شراكة استراتيجية بين المؤسسات.', badge: 'رسمي' },
      jv: { name: 'Panyuwunan Kerja Sama', description: 'Serat tawaran kemitraan antar-lembaga.', badge: 'Resmi' },
      ms: { name: 'Permohonan Kerjasama', description: 'Cadangan rasmi kerjasama strategik antara organisasi.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Permohonan Kerja Sama Program',
        subject: 'Penawaran & Permohonan Kemitraan Strategis',
        attachment: '1 (satu) berkas proposal',
        salutation: 'Dengan hormat,',
        body: `Dalam rangka memperluas dampak positif program literasi dan pemberdayaan masyarakat, kami dari {{pengirim}} mengajukan permohonan kerja sama kepada {{nama}} selaku perwakilan {{instansi}}.

Kami percaya kolaborasi antara kedua belah pihak dapat menghasilkan nilai tambah yang signifikan, khususnya dalam penyelenggaraan kegiatan bersama yang dijadwalkan pada {{tanggal_acara}} di {{lokasi_acara}}.

Besar harapan kami agar kita dapat menjadwalkan pertemuan singkat untuk membahas ruang lingkup kemitraan secara lebih terperinci.`,
        closing: 'Atas waktu, pertimbangan, dan dukungan Bapak/Ibu, kami ucapkan terima kasih yang sebesar-besarnya.\n\nHormat kami,',
        defaultLetterCode: 'KS',
      },
      en: {
        title: 'Strategic Partnership Request',
        subject: 'Proposal for Institutional Collaboration',
        attachment: '1 (one) proposal deck',
        salutation: 'Dear {{nama}},',
        body: `On behalf of {{pengirim}}, I am writing to formally propose a strategic partnership with {{instansi}} to advance shared initiatives in education and community development.

We believe combining our strengths ahead of our upcoming initiative on {{tanggal_acara}} at {{lokasi_acara}} will deliver measurable, lasting impact.

We would welcome the opportunity to arrange a brief introductory meeting at your convenience to explore next steps.`,
        closing: 'Thank you for your thoughtful consideration. We look forward to building a meaningful partnership together.\n\nWarm regards,',
        defaultLetterCode: 'PTR',
      },
      ar: {
        title: 'طلب تعاون وشراكة استراتيجية',
        subject: 'مقترح تعاون مشترك وتبادل خبرات',
        attachment: 'ملف العرض المقترح',
        salutation: 'سعادة {{nama}} المحترم،',
        body: `تتقدم {{pengirim}} إليكم بمقترح لبناء شراكة تعاونية مثمرة مع {{instansi}}، إيماناً بأهمية تضافر الجهود لخدمة المجتمع وتطوير المبادرات المشتركة.

نأمل أن نتمكن من ترتيب لقاء تعريفي لبحث أوجه التعاون المقترحة للمبادرة المزمع تنفيذها بتاريخ {{tanggal_acara}} في {{lokasi_acara}}.`,
        closing: 'شاكرين لكم حسن تعاونكم واهتمامكم الدائم.\n\nوتفضلوا بقبول فائق التقدير،',
        defaultLetterCode: 'PTR',
      },
      jv: {
        title: 'Panyuwunan Kerja Sama Program',
        subject: 'Tawaran Kemitraan Program Bebarengan',
        attachment: '1 (setunggal) berkas proposal',
        salutation: 'Kanthi urmat,',
        body: `Kanthi ancas ngrembakakaken dampak sae program literasi masyarakat, kami saking {{pengirim}} nyuwun kerja sama kaliyan {{nama}} saking {{instansi}}.

Mugi kita saged pepanggihan kangge ngrembag rincian kemitraan kagiyatan tanggal {{tanggal_acara}} ing {{lokasi_acara}}.`,
        closing: 'Awit saking kawigatosan saha panyengkuyungipun, kula ngaturaken matur nuwun.\n\nSaking kula,',
        defaultLetterCode: 'KS',
      },
      ms: {
        title: 'Cadangan Kerjasama Strategik',
        subject: 'Permohonan Kerjasama & Perkongsian Program',
        attachment: '1 (satu) kertas cadangan',
        salutation: 'Dengan hormatnya,',
        body: `Bagi memperluas manfaat program kemasyarakatan dan pembangunan ilmu, pihak {{pengirim}} berbesar hati mengemukakan cadangan kerjasama kepada {{nama}} di {{instansi}}.

Kami amat berharap dapat mengatur satu sesi perbincangan ringkas sebelum pelaksanaan program pada {{tanggal_acara}} di {{lokasi_acara}}.`,
        closing: 'Kerjasama dan perhatian pihak tuan/puan amat kami hargai.\n\nYang benar,',
        defaultLetterCode: 'KS',
      },
    },
  },
  {
    id: 'undangan_pribadi',
    category: 'unofficial',
    labels: {
      id: { name: 'Undangan Keluarga / Santai', description: 'Undangan syukuran, reuni, ulang tahun, atau silaturahmi.', badge: 'Tidak Resmi' },
      en: { name: 'Personal Event Invite', description: 'Warm invitation for gatherings, reunions, or celebrations.', badge: 'Informal' },
      ar: { name: 'دعوة خاصة وودية', description: 'دعوة دافئة للتجمعات العائلية واللقاءات والاحتفالات.', badge: 'غير رسمي' },
      jv: { name: 'Ulem Syukuran / Pribadi', description: 'Ulem silaturahmi, ulang taun, utawi acara kulawarga.', badge: 'Ora Resmi' },
      ms: { name: 'Jemputan Majlis Santai', description: 'Jemputan mesra untuk majlis keluarga atau perjumpaan semula.', badge: 'Tidak Rasmi' },
    },
    content: {
      id: {
        title: 'Undangan Silaturahmi & Makan Bersama',
        subject: 'Undangan Silaturahmi Hangat',
        attachment: '-',
        salutation: 'Halo {{nama}} yang terkasih,',
        body: `Semoga kabar baik dan kesehatan selalu menyertai Anda serta keluarga tercinta.

Dengan penuh sukacita, kami ingin mengundang Anda untuk berkumpul bersama dalam acara silaturahmi santai yang akan diadakan pada:

Tanggal : {{tanggal_acara}}
Waktu   : {{waktu_acara}}
Tempat  : {{lokasi_acara}}

Kehadiran Anda akan membuat suasana menjadi jauh lebih hangat dan penuh kenangan. Sampai jumpa di sana!`,
        closing: 'Salam hangat penuh doa,\n',
        defaultLetterCode: 'PRI',
      },
      en: {
        title: 'Warm Gathering Invitation',
        subject: 'You Are Warmly Invited',
        attachment: '-',
        salutation: 'Dear {{nama}},',
        body: `I hope this note finds you and your loved ones in wonderful spirits and good health.

It would mean so much to have you join us for an informal gathering filled with good conversation and shared memories:

Date  : {{tanggal_acara}}
Time  : {{waktu_acara}}
Place : {{lokasi_acara}}

Please let us know if you can make it—we truly look forward to catching up in person!`,
        closing: 'Warmest wishes,\n',
        defaultLetterCode: 'PER',
      },
      ar: {
        title: 'دعوة لقاء ودي ومحبة',
        subject: 'دعوة خاصة لمشاركتنا الأمسية',
        attachment: '-',
        salutation: 'أخي العزيز / صديقي الغالي {{nama}}،',
        body: `أسأل الله أن تكون وأسرتك الكريمة بأتم الصحة والعافية والسعادة.

يسعدني جداً دعوتك لمشاركتنا جلسة ودية مليئة بالمحبة والذكريات الجميلة، وذلك في:

التاريخ : {{tanggal_acara}}
الوقت   : {{waktu_acara}}
المكان  : {{lokasi_acara}}

حضورك سيضفي على لقائنا بهجة لا تُنسى.`,
        closing: 'مع أطيب الأمنيات والمحبة،\n',
        defaultLetterCode: 'PER',
      },
      jv: {
        title: 'Ulem Silaturahmi Kulawarga',
        subject: 'Ulem Kempalan Santai',
        attachment: '-',
        salutation: 'Katur sedulurku {{nama}},',
        body: `Mugi tansah pinaringan sehat, bagas waras, lan berkah kanggo panjenengan sakulawarga.

Kanthi rasa bungah, aku ngajak panjenengan rawuh ing acara silaturahmi santai:

Tanggal : {{tanggal_acara}}
Wekdal  : {{waktu_acara}}
Papan   : {{lokasi_acara}}

Rawuhmu mesthi gawe swasana saya gayeng lan akrab.`,
        closing: 'Salam kangen lan pandonga,\n',
        defaultLetterCode: 'PRI',
      },
      ms: {
        title: 'Jemputan Silaturahim & Jamuan Mesra',
        subject: 'Jemputan Santai Bersama',
        attachment: '-',
        salutation: 'Salam mesra buat {{nama}},',
        body: `Semoga anda dan keluarga sentiasa berada dalam keadaan sihat sejahtera dan ceria selalu.

Dengan penuh rasa gembira, kami ingin menjemput anda ke majlis santai dan jamuan ringan kami:

Tarikh : {{tanggal_acara}}
Masa   : {{waktu_acara}}
Tempat : {{lokasi_acara}}

Kehadiran anda pasti memeriahkan lagi suasana. Jumpa nanti!`,
        closing: 'Salam mesra,\n',
        defaultLetterCode: 'PRI',
      },
    },
  },
  {
    id: 'ucapan_selamat',
    category: 'unofficial',
    labels: {
      id: { name: 'Ucapan Selamat & Apresiasi', description: 'Pesan pribadi atas pencapaian, kelulusan, atau kabar bahagia.', badge: 'Tidak Resmi' },
      en: { name: 'Congratulations Note', description: 'Personal note celebrating milestones, promotions, or wins.', badge: 'Informal' },
      ar: { name: 'رسالة تهنئة وتقدير', description: 'كلمة صادقة للاحتفاء بالإنجازات والنجاحات.', badge: 'غير رسمي' },
      jv: { name: 'Serat Sugeng & Pangestu', description: 'Pesen pribadi kangge mangayubagya kabagyan.', badge: 'Ora Resmi' },
      ms: { name: 'Ucapan Tahniah & Doa', description: 'Nota penghargaan atas kejayaan atau berita gembira.', badge: 'Tidak Rasmi' },
    },
    content: {
      id: {
        title: 'Ucapan Selamat atas Pencapaian',
        subject: 'Selamat & Sukses Selalu',
        attachment: '-',
        salutation: 'Sahabatku {{nama}},',
        body: `Selamat atas pencapaian luar biasa yang baru saja diraih! Kabar baik ini sungguh membawa rasa bangga dan kebahagiaan bagi kita semua.

Semua kerja keras, ketekunan, dan dedikasi Anda selama ini akhirnya terbayar dengan hasil yang begitu membanggakan. Semoga langkah berikutnya dipenuhi kemudahan, keberkahan, serta kesuksesan yang lebih besar lagi.`,
        closing: 'Dengan penuh rasa bangga,\n',
        defaultLetterCode: 'SEL',
      },
      en: {
        title: 'Heartfelt Congratulations',
        subject: 'Congratulations on Your Achievement',
        attachment: '-',
        salutation: 'Dear {{nama}},',
        body: `Congratulations on this remarkable milestone! Hearing about your success brought genuine joy and pride to everyone around you.

Your dedication, resilience, and quiet consistency truly made this moment happen. Wishing you continued fulfillment and even brighter chapters ahead.`,
        closing: 'With warmest cheers,\n',
        defaultLetterCode: 'CGR',
      },
      ar: {
        title: 'تهنئة قلبية بالنجاح والتفوق',
        subject: 'أسمى آيات التهاني والتبريكات',
        attachment: '-',
        salutation: 'العزيز {{nama}}،',
        body: `أبارك لك من القلب هذا الإنجاز الرائع والمستحق! لقد أسعدنا هذا الخبر كثيراً وأدخل الفخر والسرور إلى قلوبنا جميعاً.

ما وصلت إليه هو ثمرة جدك واجتهادك وصبرك. أسأل الله لك دوام التوفيق والسداد والمزيد من النجاحات.`,
        closing: 'مع خالص الفخر والمودة،\n',
        defaultLetterCode: 'CGR',
      },
      jv: {
        title: 'Sugeng lan Pangestu',
        subject: 'Ngaturaken Sugeng atas Prestasi',
        attachment: '-',
        salutation: 'Kancaku {{nama}},',
        body: `Ngaturaken sugeng awit saking kabagyan lan prestasi ingkang sae sanget punika. Kabar punika damel bombong ing manah.

Mugi langkah saklajengipun tansah pinaringan gampil, lancar, lan berkah ingkang langkung ageng.`,
        closing: 'Kanthi rasa bombong,\n',
        defaultLetterCode: 'SEL',
      },
      ms: {
        title: 'Setinggi-tinggi Tahniah',
        subject: 'Ucapan Tahniah atas Kejayaan',
        attachment: '-',
        salutation: 'Buat sahabatku {{nama}},',
        body: `Tahniah diucapkan atas kejayaan cemerlang yang baru sahaja dicapai! Berita gembira ini benar-benar membanggakan kami semua.

Segala usaha gigih dan kesabaran anda akhirnya membuahkan hasil yang manis. Semoga terus maju jaya dalam setiap langkah mendatang.`,
        closing: 'Dengan penuh rasa bangga,\n',
        defaultLetterCode: 'THN',
      },
    },
  },
  ...EXTRA_LETTER_TEMPLATES,
];

export function createInitialDocumentFromTemplate(
  template: LetterTemplate,
  org: OrganizationProfile,
  lang: NaskahDocument['language'],
  ownerId = 'local',
  ownerName = 'Pengguna'
): NaskahDocument {
  const c = template.content[lang] || template.content.id;
  const nowId = `doc_${Date.now().toString(36)}`;
  return {
    id: nowId,
    ownerId,
    ownerName,
    collaboratorUids: [ownerId],
    shareEnabled: false,
    lastEditedBy: ownerName,
    lastEditedByUid: ownerId,
    docKind: 'letter',
    category: template.category,
    templateId: template.id,
    language: lang,
    title: c.title,
    letterNumber:
      template.category === 'official'
        ? `012/${org.letterCode}/${c.defaultLetterCode}/XII/${new Date().getFullYear()}`
        : '',
    dateText: formatLocalizedDate(lang),
    city: org.city || 'Jakarta',
    attachment: c.attachment,
    subject: c.subject,
    recipientName: lang === 'en' ? 'Mr. Budi Santoso' : 'Bapak Budi Santoso',
    recipientOrg: 'PT Cakrawala Mandiri',
    recipientAddress: 'Jl. Jenderal Sudirman Kav. 21, Jakarta',
    recipientPhone: '6281234567890',
    salutation: c.salutation,
    body: c.body,
    closing: c.closing,
    signerName: org.signerName,
    signerTitle: org.signerTitle,
    signerNip: template.category === 'official' ? org.signerNip : '',
    signatureDataUrl: org.signatureDataUrl,
    stampVisible: template.category === 'official',
    stampShape: org.stampShape,
    stampColor: org.stampColor,
    stampTextTop: org.stampTextTop,
    stampTextBottom: org.stampTextBottom,
    stampCenterText: org.stampCenterText,
    stampDataUrl: org.stampDataUrl,
    logoVisible: template.category === 'official',
    orgName: org.name,
    orgAddress: org.address,
    orgContact: `${org.phone} · ${org.email} · ${org.website}`,
    cardThemeId: 'eid_emerald',
    cardHeading: '',
    cardSubheading: '',
    cardMessage: '',
    cardFooter: '',
    cardAccentColor: '#D4AF37',
    cardFontStyle: 'serif',
    status: 'draft',
    revision: 1,
    createdAtMs: Date.now(),
    updatedAtMs: Date.now(),
  };
}

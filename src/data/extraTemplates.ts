import type { LetterTemplate } from '../types';

/**
 * Helper to create a compact multi-language template entry cleanly.
 * Guarantees all 5 supported languages (`id`, `en`, `ar`, `jv`, `ms`) are present
 * with authentic, ready-to-edit prose.
 */
export const EXTRA_LETTER_TEMPLATES: LetterTemplate[] = [
  {
    id: 'surat_keputusan',
    category: 'official',
    labels: {
      id: { name: 'Surat Keputusan (SK)', description: 'Penetapan kepanitiaan, pengurus, atau kebijakan resmi lembaga.', badge: 'Resmi' },
      en: { name: 'Official Decree (SK)', description: 'Formal appointment of committees, officers, or institutional policy.', badge: 'Formal' },
      ar: { name: 'قرار إداري رسمي', description: 'اعتماد تشكيل اللجان أو تعيين المسؤولين أو السياسات المؤسسية.', badge: 'رسمي' },
      jv: { name: 'Serat Keputusan (SK)', description: 'Penetapan panitia, pengurus, utawi kabijakan resmi.', badge: 'Resmi' },
      ms: { name: 'Surat Keputusan (SK)', description: 'Pelantikan rasmi jawatankuasa, pegawai atau dasar organisasi.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Keputusan Penetapan Panitia',
        subject: 'Penetapan Susunan Panitia Kegiatan',
        attachment: '1 (satu) lembar lampiran susunan panitia',
        salutation: 'MEMUTUSKAN:',
        body: `Menimbang : bahwa dalam rangka kelancaran pelaksanaan kegiatan {{instansi}} pada {{tanggal_acara}}, perlu dibentuk susunan panitia yang ditetapkan melalui Surat Keputusan.

Mengingat : Anggaran Dasar dan Anggaran Rumah Tangga {{pengirim}} serta hasil rapat pimpinan.

Menetapkan:
Pertama : Mengangkat dan menugaskan {{nama}} selaku penanggung jawab / koordinator panitia kegiatan di {{lokasi_acara}}.
Kedua   : Panitia bertugas menyusun rencana kerja, melaksanakan kegiatan, dan melaporkan hasilnya kepada pimpinan paling lambat 7 (tujuh) hari kerja setelah acara selesai.
Ketiga  : Keputusan ini berlaku sejak tanggal ditetapkan dan akan ditinjau kembali apabila terdapat kekeliruan di kemudian hari.`,
        closing: 'Ditetapkan di tempat pada tanggal tersebut di atas.\n\nKetua / Pimpinan,',
        defaultLetterCode: 'SK',
      },
      en: {
        title: 'Official Committee Appointment Decree',
        subject: 'Appointment of Organizing Committee',
        attachment: '1 (one) committee roster sheet',
        salutation: 'IT IS HEREBY RESOLVED:',
        body: `Considering the need to ensure smooth execution of the upcoming program for {{instansi}} on {{tanggal_acara}}, an official organizing committee must be established.

First  : {{nama}} is hereby appointed as lead coordinator for the event at {{lokasi_acara}}.
Second : The committee shall prepare the work plan, execute the program, and submit a completion report within 7 (seven) business days.
Third  : This decree takes effect immediately upon issuance.`,
        closing: 'Issued officially on the date stated above.\n\nChairperson,',
        defaultLetterCode: 'DEC',
      },
      ar: {
        title: 'قرار إداري بتشكيل لجنة',
        subject: 'اعتماد تشكيل لجنة تنظيم الفعالية',
        attachment: 'مرفق واحد (قائمة الأعضاء)',
        salutation: 'تقرر ما يلي:',
        body: `حرصاً على حسن تنظيم فعاليات {{instansi}} المقامة بتاريخ {{tanggal_acara}}، تقرر ما يلي:

أولاً  : تكليف السيد/السيدة {{nama}} منسقاً عاماً للجنة المنظمة في {{lokasi_acara}}.
ثانياً : تتولى اللجنة إعداد خطة العمل وتنفيذ البرنامج ورفع تقرير ختامي خلال 7 أيام عمل من انتهاء الفعالية.
ثالثاً : يُعمل بهذا القرار من تاريخ صدوره.`,
        closing: 'حُرر واعْتُمد رسمياً.\n\nرئيس المؤسسة،',
        defaultLetterCode: 'DEC',
      },
      jv: {
        title: 'Serat Keputusan Penetapan Panitia',
        subject: 'Penetapan Susunan Panitia Adicara',
        attachment: '1 (setunggal) lembar lampiran',
        salutation: 'NEMTOKAKE:',
        body: `Kanthi ancas lancaripun kagiyatan {{instansi}} ing tanggal {{tanggal_acara}}, pimpinan netepaken:

Sepisan : Ngangkat {{nama}} minangka koordinator panitia ing {{lokasi_acara}}.
Kaping kalih : Panitia wajib nyusun rencana, nindakaken adicara, lan ngaturaken laporan sabibaripun kagiyatan.
Kaping tiga : Keputusan punika lumaku wiwit tanggal katetepaken.`,
        closing: 'Ditetepaken kanthi resmi.\n\nPimpinan,',
        defaultLetterCode: 'SK',
      },
      ms: {
        title: 'Surat Keputusan Pelantikan Jawatankuasa',
        subject: 'Penetapan Jawatankuasa Pelaksana Program',
        attachment: '1 (satu) lampiran senarai jawatankuasa',
        salutation: 'MEMUTUSKAN:',
        body: `Bagi memastikan kelancaran program {{instansi}} pada {{tanggal_acara}}, pihak pengurusan menetapkan seperti berikut:

Pertama : Melantik {{nama}} sebagai penyelaras utama program di {{lokasi_acara}}.
Kedua   : Jawatankuasa bertanggungjawab merancang, melaksana, dan mengemukakan laporan dalam tempoh 7 hari bekerja selepas program tamat.
Ketiga  : Keputusan ini berkuat kuasa mulai tarikh dikeluarkan.`,
        closing: 'Dikeluarkan secara rasmi.\n\nPengerusi,',
        defaultLetterCode: 'SK',
      },
    },
  },
  {
    id: 'surat_pengantar',
    category: 'official',
    labels: {
      id: { name: 'Surat Pengantar', description: 'Pengantar resmi pengiriman berkas, laporan, proposal, atau dokumen.', badge: 'Resmi' },
      en: { name: 'Cover Letter / Transmittal', description: 'Formal transmittal note accompanying reports, files, or proposals.', badge: 'Formal' },
      ar: { name: 'خطاب إرفاق وتقديم', description: 'خطاب رسمي لإرفاق المستندات أو التقارير أو المقترحات.', badge: 'رسمي' },
      jv: { name: 'Serat Pangater Berkas', description: 'Serat resmi pangater berkas, laporan, utawi proposal.', badge: 'Resmi' },
      ms: { name: 'Surat Iringan', description: 'Surat rasmi mengiringi penghantaran dokumen atau laporan.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Pengantar Berkas',
        subject: 'Pengiriman Berkas / Dokumen Resmi',
        attachment: '1 (satu) bendel dokumen',
        salutation: 'Dengan hormat,',
        body: `Bersama surat ini, kami dari {{pengirim}} mengirimkan berkas resmi kepada {{nama}} di {{instansi}} dengan rincian sebagai berikut:

No | Uraian Dokumen                         | Jumlah      | Keterangan
1  | Laporan Kegiatan / Proposal Program    | 1 (satu) ex | Untuk diproses lebih lanjut
2  | Lampiran Data Pendukung                | 1 (satu) set| Arsip / Verifikasi

Dokumen tersebut kami sampaikan sesuai ketentuan administrasi yang berlaku agar dapat diterima dan ditindaklanjuti sebagaimana mestinya.`,
        closing: 'Demikian surat pengantar ini kami buat. Atas perhatian dan kerja samanya, kami ucapkan terima kasih.\n\nHormat kami,',
        defaultLetterCode: 'SPT',
      },
      en: {
        title: 'Official Document Transmittal',
        subject: 'Submission of Official Documents',
        attachment: '1 (one) bound dossier',
        salutation: 'Dear {{nama}},',
        body: `Please find enclosed the following official documents submitted by {{pengirim}} to {{instansi}}:

1. Activity Report / Program Proposal — 1 copy (for review and processing)
2. Supporting Data Attachments — 1 set (for record verification)

Kindly acknowledge receipt of these documents at your earliest convenience.`,
        closing: 'Thank you for your attention and cooperation.\n\nSincerely,',
        defaultLetterCode: 'TRN',
      },
      ar: {
        title: 'خطاب إرفاق مستندات رسمية',
        subject: 'تقديم ملفات ووثائق رسمية',
        attachment: 'ملف واحد متكامل',
        salutation: 'سعادة {{nama}} المحترم،',
        body: `نرفق لكم طي هذا الخطاب المستندات الرسمية الصادرة عن {{pengirim}} إلى {{instansi}}:

1. التقرير / المقترح المعتمد — نسخة واحدة (للاطلاع واتخاذ اللازم)
2. الملاحق والبيانات الداعمة — مجموعة واحدة (للحفظ والتدقيق)

نرجو التكرم بتأكيد الاستلام.`,
        closing: 'وتفضلوا بقبول فائق الاحترام والتقدير.\n\nمع التحية،',
        defaultLetterCode: 'TRN',
      },
      jv: {
        title: 'Serat Pangater Berkas Resmi',
        subject: 'Pangiriman Berkas / Laporan',
        attachment: '1 (setunggal) bendel',
        salutation: 'Kanthi urmat,',
        body: `Lumantar serat punika, kami saking {{pengirim}} ngaturaken berkas dhumateng {{nama}} ing {{instansi}}:

1. Laporan Kagiyatan / Proposal — 1 bendel
2. Lampiran Data — 1 set

Mugi berkas punika saged katampi lan katindaklanjuti sakmestinipun.`,
        closing: 'Matur nuwun awit kawigatosanipun.\n\nHormat kula,',
        defaultLetterCode: 'SPT',
      },
      ms: {
        title: 'Surat Iringan Dokumen Rasmi',
        subject: 'Penghantaran Dokumen / Laporan Rasmi',
        attachment: '1 (satu) set dokumen',
        salutation: 'Dengan segala hormatnya,',
        body: `Bersama-sama ini pihak {{pengirim}} mengemukakan dokumen rasmi kepada {{nama}} di {{instansi}}:

1. Laporan Aktiviti / Kertas Cadangan — 1 salinan
2. Lampiran Data Sokongan — 1 set

Mohon pengesahan penerimaan bagi tujuan rekod dan tindakan lanjut.`,
        closing: 'Sekian, terima kasih.\n\nYang benar,',
        defaultLetterCode: 'SRT',
      },
    },
  },
  {
    id: 'surat_kuasa',
    category: 'official',
    labels: {
      id: { name: 'Surat Kuasa', description: 'Pelimpahan wewenang resmi untuk pengambilan dokumen atau transaksi.', badge: 'Resmi' },
      en: { name: 'Power of Attorney / Authorization', description: 'Formal authorization delegating someone to act on your behalf.', badge: 'Formal' },
      ar: { name: 'تفويض رسمي', description: 'تفويض قانوني لتمثيل صاحب الشأن في استلام مستندات أو معاملات.', badge: 'رسمي' },
      jv: { name: 'Serat Kuasa', description: 'Pelimpahan wewenang resmi kangge ngurus berkas.', badge: 'Resmi' },
      ms: { name: 'Surat Kuasa Wakil', description: 'Pemberian kuasa rasmi kepada wakil bagi urusan tertentu.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Kuasa',
        subject: 'Pelimpahan Wewenang / Kuasa Resmi',
        attachment: 'Fotokopi identitas pemberi & penerima kuasa',
        salutation: 'Yang bertanda tangan di bawah ini:',
        body: `Nama           : [Nama Pemberi Kuasa]
Jabatan        : [Jabatan / Status]
Alamat         : {{alamat}}

Dengan ini memberikan kuasa penuh kepada:

Nama           : {{nama}}
Jabatan        : {{jabatan}}
Instansi       : {{instansi}}

Untuk bertindak atas nama pemberi kuasa dalam rangka [tuliskan keperluan: misal pengambilan dokumen resmi / penandatanganan berkas / pengurusan administrasi] pada {{tanggal_acara}} di {{lokasi_acara}}.

Surat kuasa ini dibuat dengan sebenar-benarnya dan berlaku hingga keperluan tersebut selesai dilaksanakan.`,
        closing: 'Demikian surat kuasa ini dibuat untuk dipergunakan sebagaimana mestinya.\n\nPemberi Kuasa,',
        defaultLetterCode: 'SKUA',
      },
      en: {
        title: 'Letter of Authorization',
        subject: 'Official Delegation of Authority',
        attachment: 'Copies of ID cards',
        salutation: 'I, the undersigned:',
        body: `Full Name : [Grantor Name]
Address   : {{alamat}}

Hereby authorize {{nama}} ({{jabatan}}, {{instansi}}) to act on my behalf solely for the purpose of [specify task, e.g., document collection or administrative filing] on {{tanggal_acara}} at {{lokasi_acara}}.

This authorization remains valid until the stated matter is completed.`,
        closing: 'Signed in good faith.\n\nAuthorized by,',
        defaultLetterCode: 'AUTH',
      },
      ar: {
        title: 'خطاب تفويض رسمي',
        subject: 'تفويض لإتمام إجراء رسمي',
        attachment: 'صورة الهوية',
        salutation: 'أنا الموقع أدناه:',
        body: `الاسم   : [اسم المفوِّض]
العنوان : {{alamat}}

أفوض السيد/السيدة {{nama}} ({{jabatan}} - {{instansi}}) بالنيابة عني في [تحديد المهمة أو استلام المستند] وذلك بتاريخ {{tanggal_acara}} في {{lokasi_acara}}.

يسري هذا التفويض حتى إتمام المهمة المذكورة.`,
        closing: 'حُرر للعمل بموجبه.\n\nالمفوِّض،',
        defaultLetterCode: 'AUTH',
      },
      jv: {
        title: 'Serat Kuasa Resmi',
        subject: 'Paring Wewenang Ngurus Berkas',
        attachment: 'Fotokopi KTP',
        salutation: 'Ingkang tapak asma ing ngandhap punika:',
        body: `Nami   : [Nami Ingkang Paring Kuasa]
Alamat : {{alamat}}

Paring kuasa dhumateng {{nama}} ({{jabatan}}, {{instansi}}) kangge makili ngurus [keperluan resmi] tanggal {{tanggal_acara}} ing {{lokasi_acara}}.`,
        closing: 'Mekaten serat kuasa punika kadamel kanthi sadar lan resmi.\n\nParing Kuasa,',
        defaultLetterCode: 'SKUA',
      },
      ms: {
        title: 'Surat Kuasa Wakil',
        subject: 'Pemberian Kuasa Rasmi',
        attachment: 'Salinan kad pengenalan',
        salutation: 'Saya yang bertandatangan di bawah:',
        body: `Nama   : [Nama Pemberi Kuasa]
Alamat : {{alamat}}

Dengan ini memberi kuasa kepada {{nama}} ({{jabatan}}, {{instansi}}) bagi menguruskan [nyatakan urusan rasmi] pada {{tanggal_acara}} di {{lokasi_acara}}.`,
        closing: 'Surat kuasa ini sah sehingga urusan selesai.\n\nPemberi Kuasa,',
        defaultLetterCode: 'SKW',
      },
    },
  },
  {
    id: 'surat_rekomendasi',
    category: 'official',
    labels: {
      id: { name: 'Surat Rekomendasi', description: 'Dukungan resmi untuk beasiswa, pekerjaan, atau seleksi program.', badge: 'Resmi' },
      en: { name: 'Recommendation Letter', description: 'Formal endorsement for scholarships, jobs, or fellowships.', badge: 'Formal' },
      ar: { name: 'خطاب توصية رسمي', description: 'توصية أكاديمية أو مهنية للمنح والوظائف والبرامج.', badge: 'رسمي' },
      jv: { name: 'Serat Rekomendasi', description: 'Serat panyengkuyung resmi kangge beasiswa utawi pedamelan.', badge: 'Resmi' },
      ms: { name: 'Surat Sokongan / Syor', description: 'Sokongan rasmi bagi permohonan biasiswa atau pekerjaan.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Rekomendasi',
        subject: 'Rekomendasi atas Nama {{nama}}',
        attachment: '-',
        salutation: 'Kepada Yth. Panitia Seleksi / Pimpinan,',
        body: `Saya yang bertanda tangan di bawah ini selaku pimpinan {{pengirim}} memberikan rekomendasi penuh kepada:

Nama           : {{nama}}
Jabatan / Peran: {{jabatan}}
Asal / Instansi: {{instansi}}

Selama mengenal dan bekerja sama, yang bersangkutan menunjukkan integritas yang tinggi, etos kerja yang baik, kemampuan komunikasi yang efektif, serta kepedulian terhadap lingkungan sekitar.

Kami yakin {{nama}} mampu memberikan kontribusi terbaik pada program atau posisi yang dilamar.`,
        closing: 'Demikian surat rekomendasi ini diberikan dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.\n\nHormat kami,',
        defaultLetterCode: 'REK',
      },
      en: {
        title: 'Letter of Recommendation',
        subject: 'Recommendation for {{nama}}',
        attachment: '-',
        salutation: 'To the Selection Committee,',
        body: `I am pleased to strongly recommend {{nama}} ({{jabatan}}, {{instansi}}) on behalf of {{pengirim}}.

Throughout our association, {{nama}} has consistently demonstrated integrity, reliability, thoughtful leadership, and strong collaborative skills.

I am confident they will make a meaningful contribution to your program.`,
        closing: 'Please feel free to contact me should you require further details.\n\nSincerely,',
        defaultLetterCode: 'REC',
      },
      ar: {
        title: 'خطاب توصية',
        subject: 'توصية للسيد/السيدة {{nama}}',
        attachment: '-',
        salutation: 'السادة لجنة الاختيار المحترمين،',
        body: `يسر إدارة {{pengirim}} أن توصي وبكل ثقة بالسيد/السيدة {{nama}} ({{jabatan}} - {{instansi}}).

لقد أظهر طوال فترة معرفتنا التزاماً عالياً، وكفاءة مهنية، وروحاً تعاونية متميزة. نثق بقدرته على إضافة قيمة حقيقية لبرنامجكم.`,
        closing: 'وتفضلوا بقبول فائق الاحترام.\n\nالتوقيع،',
        defaultLetterCode: 'REC',
      },
      jv: {
        title: 'Serat Rekomendasi',
        subject: 'Rekomendasi kangge {{nama}}',
        attachment: '-',
        salutation: 'Kanthi urmat,',
        body: `Pimpinan {{pengirim}} paring rekomendasi sae dhumateng {{nama}} ({{jabatan}}, {{instansi}}).

Salami sesrawungan, piyambakipun kagungan budi pekerti luhur, sregep, saha tanggel jawab ing pedamelan.`,
        closing: 'Mekaten serat rekomendasi punika katulis kanthi leres.\n\nHormat kula,',
        defaultLetterCode: 'REK',
      },
      ms: {
        title: 'Surat Sokongan Rasmi',
        subject: 'Syor dan Sokongan bagi {{nama}}',
        attachment: '-',
        salutation: 'Kepada Jawatankuasa Pemilihan,',
        body: `Pihak {{pengirim}} dengan berbesar hati mengesyorkan {{nama}} ({{jabatan}}, {{instansi}}).

Beliau dikenali sebagai seorang yang berintegriti, berdedikasi, dan berkemampuan tinggi dalam melaksanakan tanggungjawab yang diamanahkan.`,
        closing: 'Sokongan ini diberikan dengan penuh keyakinan.\n\nYang benar,',
        defaultLetterCode: 'SOK',
      },
    },
  },
  {
    id: 'surat_edaran',
    category: 'official',
    labels: {
      id: { name: 'Surat Edaran / Pemberitahuan', description: 'Pengumuman resmi jadwal libur, aturan baru, atau informasi umum.', badge: 'Resmi' },
      en: { name: 'Official Circular / Notice', description: 'Organization-wide notice for schedules, holidays, or policy updates.', badge: 'Formal' },
      ar: { name: 'تعميم وإشعار رسمي', description: 'إعلان رسمي عن المواعيد أو الإجازات أو التعليمات العامة.', badge: 'رسمي' },
      jv: { name: 'Serat Edaran / Wara-wara', description: 'Pangumuman resmi jadwal utawi aturan enggal.', badge: 'Resmi' },
      ms: { name: 'Surat Pekeliling / Makluman', description: 'Hebahan rasmi mengenai jadual, cuti atau peraturan baharu.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Edaran Pemberitahuan',
        subject: 'Pemberitahuan Jadwal & Ketentuan Operasional',
        attachment: '-',
        salutation: 'Assalamu’alaikum wr. wb. / Salam sejahtera,',
        body: `Dalam rangka menjaga kelancaran kegiatan dan pelayanan di lingkungan {{pengirim}}, bersama ini kami sampaikan beberapa hal penting untuk menjadi perhatian bersama:

1. Efektif mulai {{tanggal_acara}}, jadwal kegiatan disesuaikan menjadi {{waktu_acara}} bertempat di {{lokasi_acara}}.
2. Seluruh anggota, peserta, dan pihak terkait dimohon menyesuaikan jadwal serta memperhatikan tata tertib yang berlaku.
3. Informasi lebih lanjut dapat menghubungi sekretariat kami.

Mohon pemberitahuan ini dapat diteruskan kepada unit atau pihak terkait lainnya.`,
        closing: 'Demikian surat edaran ini kami sampaikan. Atas perhatian dan kerja samanya, kami ucapkan terima kasih.\n\nHormat kami,',
        defaultLetterCode: 'SE',
      },
      en: {
        title: 'Official Circular Notice',
        subject: 'Important Schedule & Operational Update',
        attachment: '-',
        salutation: 'Dear Members & Partners,',
        body: `To ensure smooth operations across {{pengirim}}, please take note of the following announcement:

1. Effective {{tanggal_acara}}, scheduled hours will take place at {{waktu_acara}} at {{lokasi_acara}}.
2. All units and participants are kindly requested to adjust their plans accordingly.
3. For questions, please reach out to our secretariat office.`,
        closing: 'Thank you for your prompt attention and cooperation.\n\nBest regards,',
        defaultLetterCode: 'CIR',
      },
      ar: {
        title: 'تعميم وإشعار رسمي',
        subject: 'تحديث المواعيد والتعليمات الإدارية',
        attachment: '-',
        salutation: 'السادة الأعضاء والشركاء المحترمين،',
        body: `تود إدارة {{pengirim}} إبلاغكم بما يلي:

1. اعتباراً من تاريخ {{tanggal_acara}}، تكون المواعيد المعتمدة الساعة {{waktu_acara}} في {{lokasi_acara}}.
2. يرجى من الجميع الالتزام بالترتيبات الجديدة والتواصل مع الأمانة العامة عند الحاجة.`,
        closing: 'شاكرين لكم حسن تعاونكم والتزامكم.\n\nمع خالص التحية،',
        defaultLetterCode: 'CIR',
      },
      jv: {
        title: 'Serat Edaran / Wara-wara',
        subject: 'Wara-wara Jadwal lan Aturan',
        attachment: '-',
        salutation: 'Kanthi urmat,',
        body: `Lumantar serat punika, {{pengirim}} paring pangertosan:

1. Wiwit tanggal {{tanggal_acara}}, jadwal kagiyatan wonten ing {{waktu_acara}} ing {{lokasi_acara}}.
2. Sedaya pihak kula suwun sami nggatosaken lan nindakaken kanthi tertib.`,
        closing: 'Matur nuwun awit kawigatosanipun.\n\nHormat kula,',
        defaultLetterCode: 'SE',
      },
      ms: {
        title: 'Surat Pekeliling Makluman',
        subject: 'Pemakluman Jadual & Arahan Operasi',
        attachment: '-',
        salutation: 'Tuan/Puan yang dihormati,',
        body: `Dimaklumkan bahawa pihak {{pengirim}} ingin menyampaikan makluman berikut:

1. Bermula {{tanggal_acara}}, jadual baharu ditetapkan pada {{waktu_acara}} di {{lokasi_acara}}.
2. Semua pihak diminta mengambil maklum dan membuat persediaan sewajarnya.`,
        closing: 'Sekian, harap maklum dan terima kasih.\n\nYang benar,',
        defaultLetterCode: 'PKL',
      },
    },
  },
  {
    id: 'undangan_wali_murid',
    category: 'official',
    labels: {
      id: { name: 'Undangan Wali Murid / Komite', description: 'Undangan rapat orang tua, pembagian rapor, atau musyawarah sekolah.', badge: 'Resmi' },
      en: { name: 'Parent-Teacher Meeting Invite', description: 'Formal school notice inviting parents to meetings or report day.', badge: 'Formal' },
      ar: { name: 'دعوة أولياء الأمور', description: 'دعوة رسمية لحضور اجتماع أولياء الأمور أو تسليم التقارير.', badge: 'رسمي' },
      jv: { name: 'Ulem Wali Murid / Komite', description: 'Ulem rapat tiyang sepuh utawi pembagian rapor sekolah.', badge: 'Resmi' },
      ms: { name: 'Jemputan Ibu Bapa / PIBG', description: 'Jemputan rasmi ke mesyuarat sekolah atau hari laporan.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Undangan Pertemuan Wali Murid',
        subject: 'Undangan Rapat Wali Murid & Evaluasi Belajar',
        attachment: '-',
        salutation: 'Assalamu’alaikum wr. wb.,',
        body: `Dengan hormat kami mengundang Bapak/Ibu Wali Murid dari {{nama}} untuk hadir dalam pertemuan bersama pihak {{pengirim}} yang akan dilaksanakan pada:

Hari / Tanggal : {{tanggal_acara}}
Waktu          : {{waktu_acara}}
Tempat         : {{lokasi_acara}}
Agenda         : Perkembangan belajar peserta didik dan koordinasi program semester

Mengingat pentingnya kerja sama antara sekolah dan keluarga, kami sangat mengharapkan kehadiran Bapak/Ibu tepat pada waktunya.`,
        closing: 'Atas perhatian dan kehadiran Bapak/Ibu, kami sampaikan terima kasih.\n\nWassalamu’alaikum wr. wb.,',
        defaultLetterCode: 'UND',
      },
      en: {
        title: 'Parent-Teacher Conference Invitation',
        subject: 'Invitation to Student Progress Meeting',
        attachment: '-',
        salutation: 'Dear Parents / Guardians,',
        body: `We warmly invite you to attend our upcoming parent-teacher meeting regarding {{nama}} at {{pengirim}}:

Date   : {{tanggal_acara}}
Time   : {{waktu_acara}}
Venue  : {{lokasi_acara}}
Agenda : Academic progress review and semester planning

Your presence and partnership play a vital role in supporting our students.`,
        closing: 'Thank you for your continued support.\n\nWarm regards,',
        defaultLetterCode: 'PTM',
      },
      ar: {
        title: 'دعوة اجتماع أولياء الأمور',
        subject: 'مناقشة المستوى الدراسي والتواصل الأسري',
        attachment: '-',
        salutation: 'السلام عليكم ورحمة الله وبركاته،',
        body: `يسر {{pengirim}} دعوتكم لحضور لقاء أولياء الأمور لمناقشة التقدم الدراسي للطالب/الطالبة {{nama}}:

التاريخ : {{tanggal_acara}}
الوقت   : {{waktu_acara}}
المكان  : {{lokasi_acara}}

نقدر حضوركم وتعاونكم الدائم لما فيه مصلحة أبنائنا.`,
        closing: 'مع خالص الشكر والتقدير،',
        defaultLetterCode: 'PTM',
      },
      jv: {
        title: 'Ulem Rapat Wali Murid',
        subject: 'Ulem Rapat lan Pembagian Rapor',
        attachment: '-',
        salutation: 'Assalamu’alaikum wr. wb.,',
        body: `Kanthi urmat kami ngaturi rawuh Bapak/Ibu Wali Murid saking {{nama}} ing rapat {{pengirim}}:

Tanggal : {{tanggal_acara}}
Wekdal  : {{waktu_acara}}
Papan   : {{lokasi_acara}}

Mugi kersa rawuh trep ing wekdalipun.`,
        closing: 'Matur nuwun awit rawuhipun.\n\nWassalamu’alaikum wr. wb.,',
        defaultLetterCode: 'UND',
      },
      ms: {
        title: 'Jemputan Mesyuarat Ibu Bapa',
        subject: 'Perjumpaan Ibu Bapa & Penilaian Pelajar',
        attachment: '-',
        salutation: 'Assalamualaikum dan salam sejahtera,',
        body: `Sukacita kami menjemput Tuan/Puan selaku penjaga kepada {{nama}} untuk menghadiri perjumpaan bersama {{pengirim}}:

Tarikh : {{tanggal_acara}}
Masa   : {{waktu_acara}}
Tempat : {{lokasi_acara}}

Kehadiran pihak Tuan/Puan amat dihargai.`,
        closing: 'Sekian, terima kasih.\n\nYang benar,',
        defaultLetterCode: 'PIBG',
      },
    },
  },
  {
    id: 'permohonan_izin_kegiatan',
    category: 'official',
    labels: {
      id: { name: 'Permohonan Izin Kegiatan', description: 'Pengajuan izin pemakaian tempat, acara publik, atau bakti sosial.', badge: 'Resmi' },
      en: { name: 'Event Permit Request', description: 'Formal request seeking venue approval or event permission.', badge: 'Formal' },
      ar: { name: 'طلب تصريح فعالية', description: 'طلب رسمي للموافقة على إقامة نشاط أو استخدام قاعة.', badge: 'رسمي' },
      jv: { name: 'Panyuwunan Ijin Kagiyatan', description: 'Serat panyuwunan ijin papan utawi acara.', badge: 'Resmi' },
      ms: { name: 'Permohonan Kebenaran Program', description: 'Permohonan rasmi penggunaan tempat atau penganjuran acara.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Permohonan Izin Kegiatan',
        subject: 'Permohonan Izin Penyelenggaraan Kegiatan / Pemakaian Tempat',
        attachment: '1 (satu) berkas susunan acara',
        salutation: 'Dengan hormat,',
        body: `Sehubungan dengan akan dilaksanakannya kegiatan {{pengirim}}, bersama ini kami mengajukan permohonan izin penggunaan tempat / penyelenggaraan acara kepada {{nama}} selaku pimpinan {{instansi}}:

Nama Kegiatan  : [Tuliskan Nama Kegiatan]
Hari / Tanggal : {{tanggal_acara}}
Waktu          : {{waktu_acara}}
Tempat         : {{lokasi_acara}}
Estimasi Hadir : [Jumlah] orang

Kami berkomitmen menjaga ketertiban, kebersihan, keamanan, dan mematuhi seluruh peraturan yang berlaku di lokasi tersebut.`,
        closing: 'Atas izin dan dukungan yang diberikan, kami ucapkan terima kasih.\n\nHormat kami,',
        defaultLetterCode: 'IZIN',
      },
      en: {
        title: 'Event & Venue Permit Request',
        subject: 'Request for Permission to Host Activity',
        attachment: '1 (one) event rundown',
        salutation: 'Dear {{nama}},',
        body: `On behalf of {{pengirim}}, we respectfully request permission from {{instansi}} to hold the following event:

Date    : {{tanggal_acara}}
Time    : {{waktu_acara}}
Venue   : {{lokasi_acara}}

We assure you that all venue rules, safety guidelines, and cleanliness standards will be strictly upheld.`,
        closing: 'Thank you for your kind consideration and approval.\n\nRespectfully yours,',
        defaultLetterCode: 'PRM',
      },
      ar: {
        title: 'طلب تصريح إقامة فعالية',
        subject: 'الموافقة على استخدام المكان وإقامة نشاط',
        attachment: 'جدول الفعالية',
        salutation: 'سعادة {{nama}} المحترم،',
        body: `تتقدم {{pengirim}} بطلب الإذن من {{instansi}} لإقامة نشاطها وذلك في:

التاريخ : {{tanggal_acara}}
الوقت   : {{waktu_acara}}
المكان  : {{lokasi_acara}}

نلتزم التزاماً تاماً بالنظام والنظافة وكافة التعليمات المعتمدة.`,
        closing: 'شاكرين لكم حسن تعاونكم وموافقتكم.\n\nمع التقدير،',
        defaultLetterCode: 'PRM',
      },
      jv: {
        title: 'Serat Panyuwunan Ijin Kagiyatan',
        subject: 'Nyuwun Ijin Papan & Kagiyatan',
        attachment: '1 (setunggal) susunan acara',
        salutation: 'Kanthi urmat,',
        body: `Sesambungan kaliyan kagiyatan {{pengirim}}, kami nyuwun ijin dhumateng {{nama}} saking {{instansi}} kangge ngginakaken papan ing:

Tanggal : {{tanggal_acara}}
Wekdal  : {{waktu_acara}}
Papan   : {{lokasi_acara}}

Kami sanggup njagi katentreman lan karesikan papan.`,
        closing: 'Matur nuwun awit ijinipun.\n\nHormat kula,',
        defaultLetterCode: 'IZIN',
      },
      ms: {
        title: 'Permohonan Kebenaran Program',
        subject: 'Permohonan Penggunaan Tempat & Penganjuran',
        attachment: '1 (satu) atur cara program',
        salutation: 'Dengan segala hormatnya,',
        body: `Pihak {{pengirim}} memohon kebenaran daripada {{nama}} di {{instansi}} bagi menganjurkan aktiviti seperti berikut:

Tarikh : {{tanggal_acara}}
Masa   : {{waktu_acara}}
Tempat : {{lokasi_acara}}

Kami berjanji menjaga kebersihan, keselamatan dan peraturan tempat.`,
        closing: 'Sekian, kerjasama tuan/puan amat dihargai.\n\nYang benar,',
        defaultLetterCode: 'KBN',
      },
    },
  },
  {
    id: 'permohonan_narasumber',
    category: 'official',
    labels: {
      id: { name: 'Permohonan Narasumber', description: 'Undangan resmi untuk penceramah, pembicara, atau pemateri acara.', badge: 'Resmi' },
      en: { name: 'Guest Speaker Invitation', description: 'Formal invite asking an expert to speak or lead a workshop.', badge: 'Formal' },
      ar: { name: 'دعوة متحدث أو محاضر', description: 'دعوة رسمية لاستضافة محاضر أو ضيف شرف في ندوة.', badge: 'رسمي' },
      jv: { name: 'Ulem Narasumber / Pemateri', description: 'Ulem resmi kangge penceramah utawi narasumber.', badge: 'Resmi' },
      ms: { name: 'Jemputan Penceramah', description: 'Jemputan rasmi sebagai panelis atau penceramah jemputan.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Undangan Permohonan Narasumber',
        subject: 'Permohonan Kesediaan Menjadi Narasumber / Pemateri',
        attachment: '1 (satu) lembar kerangka acuan acara (TOR)',
        salutation: 'Dengan hormat,',
        body: `Dalam rangka memperluas wawasan peserta pada kegiatan yang diselenggarakan oleh {{pengirim}}, kami dengan segala hormat mengundang {{nama}} dari {{instansi}} untuk berkenan hadir sebagai Narasumber pada:

Hari / Tanggal : {{tanggal_acara}}
Waktu          : {{waktu_acara}}
Tempat         : {{lokasi_acara}}
Topik / Materi : [Tuliskan Judul Materi]

Besar harapan kami Bapak/Ibu berkenan memenuhi undangan ini dan berbagi ilmu serta pengalaman yang sangat bermanfaat bagi para peserta.`,
        closing: 'Konfirmasi kesediaan dapat disampaikan melalui kontak sekretariat kami. Atas perhatiannya, kami ucapkan terima kasih.\n\nHormat kami,',
        defaultLetterCode: 'NAR',
      },
      en: {
        title: 'Guest Speaker Invitation',
        subject: 'Invitation to Speak at Our Upcoming Event',
        attachment: '1 (one) Terms of Reference (TOR)',
        salutation: 'Dear {{nama}},',
        body: `It is our great honor to invite you, representing {{instansi}}, to join {{pengirim}} as a Guest Speaker at our upcoming session:

Date  : {{tanggal_acara}}
Time  : {{waktu_acara}}
Venue : {{lokasi_acara}}
Topic : [Insert Session Title]

Your insights and experience would deeply inspire our audience.`,
        closing: 'We look forward to your favorable reply.\n\nSincerely,',
        defaultLetterCode: 'SPK',
      },
      ar: {
        title: 'دعوة رسمية للمشاركة كمتحدث',
        subject: 'طلب استضافة محاضر / ضيف شرف',
        attachment: 'ملف محاور الندوة',
        salutation: 'سعادة {{nama}} المحترم،',
        body: `تتشرف {{pengirim}} بدعوتكم من {{instansi}} للمشاركة كمتحدث رئيسي في فعاليتنا القادمة:

التاريخ : {{tanggal_acara}}
الوقت   : {{waktu_acara}}
المكان  : {{lokasi_acara}}
الموضوع : [عنوان المحاضرة]`,
        closing: 'شاكرين لكم تلبية الدعوة سلفاً.\n\nوتفضلوا بقبول التحية،',
        defaultLetterCode: 'SPK',
      },
      jv: {
        title: 'Ulem Narasumber / Pemateri',
        subject: 'Panyuwunan Dados Narasumber',
        attachment: '1 (setunggal) kerangka acara',
        salutation: 'Kanthi urmat,',
        body: `Kami saking {{pengirim}} kanthi andhap asor ngaturi {{nama}} saking {{instansi}} kersaa paring materi dados Narasumber ing:

Tanggal : {{tanggal_acara}}
Wekdal  : {{waktu_acara}}
Papan   : {{lokasi_acara}}`,
        closing: 'Matur nuwun sanget awit rawuh lan pangertosanipun.\n\nHormat kula,',
        defaultLetterCode: 'NAR',
      },
      ms: {
        title: 'Jemputan Penceramah Jemputan',
        subject: 'Permohonan Menjadi Penceramah / Panelis',
        attachment: '1 (satu) ringkasan program',
        salutation: 'Dengan segala hormatnya,',
        body: `Pihak {{pengirim}} berbesar hati menjemput {{nama}} daripada {{instansi}} sebagai penceramah jemputan bagi program berikut:

Tarikh : {{tanggal_acara}}
Masa   : {{waktu_acara}}
Tempat : {{lokasi_acara}}`,
        closing: 'Maklum balas awal pihak tuan/puan amat dialu-alukan.\n\nYang benar,',
        defaultLetterCode: 'PCR',
      },
    },
  },
  {
    id: 'terima_kasih_resmi',
    category: 'official',
    labels: {
      id: { name: 'Surat Terima Kasih Resmi', description: 'Apresiasi lembaga atas dukungan, bantuan, atau kehadiran mitra.', badge: 'Resmi' },
      en: { name: 'Formal Appreciation Letter', description: 'Institutional thank-you note for sponsors, donors, or partners.', badge: 'Formal' },
      ar: { name: 'خطاب شكر وتقدير رسمي', description: 'خطاب شكر مؤسسي للداعمين والشركاء والضيوف.', badge: 'رسمي' },
      jv: { name: 'Serat Matur Nuwun Resmi', description: 'Serat apresiasi lembaga kangge mitra utawi donatur.', badge: 'Resmi' },
      ms: { name: 'Surat Penghargaan Rasmi', description: 'Ucapan terima kasih rasmi atas sokongan dan sumbangan.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Ucapan Terima Kasih',
        subject: 'Ucapan Terima Kasih atas Dukungan & Partisipasi',
        attachment: '-',
        salutation: 'Dengan hormat,',
        body: `Segenap pimpinan dan keluarga besar {{pengirim}} menyampaikan ucapan terima kasih serta penghargaan yang setinggi-tingginya kepada {{nama}} dan seluruh jajaran {{instansi}}.

Atas dukungan, kontribusi, serta kerja sama yang luar biasa dalam penyelenggaraan kegiatan kami pada {{tanggal_acara}}, acara dapat terlaksana dengan lancar, tertib, dan memberikan manfaat nyata bagi banyak pihak.

Semoga sinergi baik ini dapat terus terjalin pada kesempatan mendatang.`,
        closing: 'Atas perhatian dan kebaikan Bapak/Ibu, kami ucapkan terima kasih.\n\nHormat kami,',
        defaultLetterCode: 'TRK',
      },
      en: {
        title: 'Letter of Appreciation',
        subject: 'Heartfelt Thanks for Your Generous Support',
        attachment: '-',
        salutation: 'Dear {{nama}},',
        body: `On behalf of {{pengirim}}, we extend our sincere gratitude to you and everyone at {{instansi}} for your invaluable support during our recent event on {{tanggal_acara}}.

Your partnership made the entire initiative a resounding success. We look forward to collaborating again in the future.`,
        closing: 'With deepest appreciation,\n',
        defaultLetterCode: 'APP',
      },
      ar: {
        title: 'خطاب شكر وتقدير',
        subject: 'تثمين الدعم والمشاركة الكريمة',
        attachment: '-',
        salutation: 'سعادة {{nama}} المحترم،',
        body: `تتقدم {{pengirim}} بأسمى آيات الشكر والتقدير إليكم وإلى {{instansi}} على دعمكم الكريم ومشاركتكم الفاعلة في فعاليتنا بتاريخ {{tanggal_acara}}.

نسأل الله أن يديم هذا التعاون المثمر لما فيه الخير للجميع.`,
        closing: 'مع خالص الامتنان والتقدير،',
        defaultLetterCode: 'APP',
      },
      jv: {
        title: 'Serat Matur Nuwun',
        subject: 'Atur Matur Nuwun lan Pangaji',
        attachment: '-',
        salutation: 'Kanthi urmat,',
        body: `Sedaya pimpinan {{pengirim}} ngaturaken agunging panuwun dhumateng {{nama}} saha {{instansi}} awit panyengkuyung ing adicara tanggal {{tanggal_acara}}.

Mugi kerja sama ingkang sae punika saged lumampah terus.`,
        closing: 'Matur nuwun sanget.\n\nHormat kula,',
        defaultLetterCode: 'TRK',
      },
      ms: {
        title: 'Surat Penghargaan & Terima Kasih',
        subject: 'Penghargaan atas Sokongan dan Sumbangan',
        attachment: '-',
        salutation: 'Dengan segala hormatnya,',
        body: `Pihak {{pengirim}} merakamkan setinggi-tinggi penghargaan kepada {{nama}} dan {{instansi}} atas sokongan menjayakan program pada {{tanggal_acara}}.

Semoga hubungan baik ini terus berterusan.`,
        closing: 'Sekian, terima kasih.\n\nYang benar,',
        defaultLetterCode: 'PHG',
      },
    },
  },
  {
    id: 'surat_peringatan',
    category: 'official',
    labels: {
      id: { name: 'Surat Teguran / Peringatan', description: 'Pemberitahuan evaluasi kedisiplinan atau perbaikan kinerja resmi.', badge: 'Resmi' },
      en: { name: 'Official Warning Notice', description: 'Formal disciplinary or performance improvement reminder.', badge: 'Formal' },
      ar: { name: 'خطاب تنبيه وإنذار رسمي', description: 'إشعار إداري رسمي بضرورة الالتزام باللوائح أو تحسين الأداء.', badge: 'رسمي' },
      jv: { name: 'Serat Peling / Peringatan', description: 'Serat evaluasi kedisiplinan resmi.', badge: 'Resmi' },
      ms: { name: 'Surat Amaran / Teguran', description: 'Notis rasmi peringatan disiplin atau penambahbaikan tugas.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Peringatan (SP)',
        subject: 'Peringatan / Pembinaan Kedisiplinan',
        attachment: '-',
        salutation: 'Dengan hormat,',
        body: `Berdasarkan evaluasi catatan administrasi dan kedisiplinan di lingkungan {{pengirim}}, bersama ini kami menyampaikan surat peringatan kepada:

Nama           : {{nama}}
Jabatan        : {{jabatan}}
Unit / Instansi: {{instansi}}

Sehubungan dengan [tuliskan pelanggaran atau hal yang perlu diperbaiki secara objektif], kami meminta yang bersangkutan untuk segera melakukan perbaikan dan mematuhi seluruh tata tertib yang berlaku.

Surat ini bertujuan sebagai pembinaan agar ke depannya kinerja dan kedisiplinan dapat berjalan lebih baik.`,
        closing: 'Atas perhatian dan kesediaan untuk memperbaiki diri, kami ucapkan terima kasih.\n\nHormat kami,',
        defaultLetterCode: 'SP',
      },
      en: {
        title: 'Formal Warning Notice',
        subject: 'Official Reminder on Policy Compliance',
        attachment: '-',
        salutation: 'Dear {{nama}},',
        body: `Following a review of records at {{pengirim}}, this notice is issued to {{nama}} ({{jabatan}}, {{instansi}}) regarding [state objective issue].

We kindly request immediate corrective action and full adherence to organizational guidelines moving forward.`,
        closing: 'Please acknowledge receipt of this notice.\n\nSincerely,',
        defaultLetterCode: 'WRN',
      },
      ar: {
        title: 'إشعار تنبيه رسمي',
        subject: 'تذكير بالالتزام باللوائح والتعليمات',
        attachment: '-',
        salutation: 'السيد/السيدة {{nama}}،',
        body: `بناءً على المراجعة الإدارية في {{pengirim}}، نرجو منكم الالتزام التام بالتعليمات والعمل على معالجة [وصف الملاحظة بموضوعية] بشكل عاجل.`,
        closing: 'نقدر تفهمكم وتعاونكم في تحسين الأداء.\n\nالإدارة،',
        defaultLetterCode: 'WRN',
      },
      jv: {
        title: 'Serat Peling / Peringatan',
        subject: 'Peling Kedisiplinan Resmi',
        attachment: '-',
        salutation: 'Kanthi urmat,',
        body: `Adhedhasar evaluasi ing {{pengirim}}, serat peling punika dipunparingaken dhumateng {{nama}} ({{jabatan}}) supados saged ndandosi tata tertib lan pedamelan langkung sae.`,
        closing: 'Mugi saged dados pangemut-emut.\n\nHormat kula,',
        defaultLetterCode: 'SP',
      },
      ms: {
        title: 'Surat Teguran Rasmi',
        subject: 'Peringatan Pematuhan Peraturan',
        attachment: '-',
        salutation: 'Tuan/Puan {{nama}},',
        body: `Merujuk kepada penilaian prestasi di {{pengirim}}, surat ini dikeluarkan supaya tindakan pembetulan segera dapat diambil berhubung [nyatakan perkara secara objektif].`,
        closing: 'Kerjasama pihak tuan/puan amat diharapkan.\n\nYang benar,',
        defaultLetterCode: 'SP',
      },
    },
  },
  {
    id: 'surat_pengunduran_diri',
    category: 'official',
    labels: {
      id: { name: 'Surat Pengunduran Diri', description: 'Permohonan berhenti kerja atau kepengurusan secara sopan dan resmi.', badge: 'Resmi' },
      en: { name: 'Resignation Letter', description: 'Polite, formal letter announcing departure from a role or board.', badge: 'Formal' },
      ar: { name: 'خطاب استقالة رسمي', description: 'طلب رسمي ومهذب للاعتذار عن مواصلة العمل أو العضوية.', badge: 'رسمي' },
      jv: { name: 'Serat Nyuwun Lereh / Pamit', description: 'Serat pamit mandheg kerja utawi kepengurusan kanthi sopan.', badge: 'Resmi' },
      ms: { name: 'Surat Peletakan Jawatan', description: 'Surat rasmi dan berhemah bagi menamatkan perkhidmatan.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Surat Pengunduran Diri',
        subject: 'Permohonan Pengunduran Diri',
        attachment: '-',
        salutation: 'Dengan hormat,',
        body: `Melalui surat ini, saya yang bertanda tangan di bawah ini:

Nama           : {{nama}}
Jabatan        : {{jabatan}}
Unit / Instansi: {{instansi}}

Dengan penuh pertimbangan bermaksud mengajukan pengunduran diri dari jabatan tersebut terhitung mulai tanggal {{tanggal_acara}}.

Saya mengucapkan terima kasih yang sebesar-besarnya atas kepercayaan, bimbingan, dan pengalaman berharga selama bergabung bersama {{pengirim}}. Saya siap membantu proses serah terima tugas agar berjalan lancar.`,
        closing: 'Mohon maaf apabila terdapat kekurangan selama menjalankan tugas. Semoga lembaga semakin maju dan sukses.\n\nHormat saya,',
        defaultLetterCode: 'RES',
      },
      en: {
        title: 'Letter of Resignation',
        subject: 'Formal Notice of Resignation',
        attachment: '-',
        salutation: 'Dear Management,',
        body: `Please accept this letter as formal notice of my resignation from my position as {{jabatan}} at {{instansi}}, effective {{tanggal_acara}}.

I am truly grateful for the support and opportunities during my time with {{pengirim}}, and I am committed to ensuring a smooth handover.`,
        closing: 'Thank you for everything, and I wish the organization continued success.\n\nSincerely,',
        defaultLetterCode: 'RES',
      },
      ar: {
        title: 'خطاب استقالة',
        subject: 'طلب الاعتذار عن مواصلة المهمة',
        attachment: '-',
        salutation: 'السادة الإدارة المحترمين،',
        body: `أتقدم لكم بهذا الخطاب بطلب الاستقالة من منصبي كـ {{jabatan}} في {{instansi}} اعتباراً من تاريخ {{tanggal_acara}}.

أشكركم جزيل الشكر على الثقة والدعم طوال فترة عملي، وأبدي استعدادي التام لإتمام إجراءات التسليم.`,
        closing: 'مع تمنياتي للمؤسسة بدوام التوفيق والنجاح،',
        defaultLetterCode: 'RES',
      },
      jv: {
        title: 'Serat Pamit / Nyuwun Lereh',
        subject: 'Nyuwun Pamit saking Kalungguhan',
        attachment: '-',
        salutation: 'Kanthi urmat,',
        body: `Lumantar serat punika, kula {{nama}} ({{jabatan}}) nyuwun pamit mandheg saking kalungguhan wiwit tanggal {{tanggal_acara}}.

Kula ngaturaken matur nuwun sanget awit kapitadosan saha bimbinganipun salami punika.`,
        closing: 'Nyuwun pangapunten menawi wonten kekirangan.\n\nHormat kula,',
        defaultLetterCode: 'RES',
      },
      ms: {
        title: 'Surat Peletakan Jawatan',
        subject: 'Notis Peletakan Jawatan Rasmi',
        attachment: '-',
        salutation: 'Dengan segala hormatnya,',
        body: `Saya, {{nama}} ({{jabatan}} di {{instansi}}), ingin memaklumkan peletakan jawatan berkuat kuasa pada {{tanggal_acara}}.

Terima kasih atas peluang dan bimbingan sepanjang berkhidmat bersama {{pengirim}}.`,
        closing: 'Saya bersedia membantu proses serah tugas.\n\nYang benar,',
        defaultLetterCode: 'PLJ',
      },
    },
  },
  {
    id: 'berita_acara',
    category: 'official',
    labels: {
      id: { name: 'Berita Acara (Serah Terima)', description: 'Catatan resmi hasil rapat, kegiatan, atau serah terima barang/jabatan.', badge: 'Resmi' },
      en: { name: 'Handover / Meeting Minutes', description: 'Official record documenting handover or verified meeting outcomes.', badge: 'Formal' },
      ar: { name: 'محضر رسمي / تسليم واستلام', description: 'توثيق رسمي لنتائج اجتماع أو تسليم واستلام عهدة.', badge: 'رسمي' },
      jv: { name: 'Berita Acara Serah Terima', description: 'Cathetan resmi asil rapat utawi serah terima.', badge: 'Resmi' },
      ms: { name: 'Minit / Akuan Serah Terima', description: 'Rekod rasmi hasil mesyuarat atau serahan tugas dan aset.', badge: 'Rasmi' },
    },
    content: {
      id: {
        title: 'Berita Acara Serah Terima',
        subject: 'Berita Acara Serah Terima Berkas / Barang / Tugas',
        attachment: '-',
        salutation: 'Pada hari ini telah dilaksanakan serah terima:',
        body: `Hari / Tanggal : {{tanggal_acara}}
Waktu          : {{waktu_acara}}
Tempat         : {{lokasi_acara}}

Pihak Pertama (Yang Menyerahkan): Pimpinan / Perwakilan {{pengirim}}
Pihak Kedua (Yang Menerima)     : {{nama}} ({{jabatan}}, {{instansi}})

Objek yang diserahterimakan     : [Tuliskan daftar berkas, inventaris, atau laporan]
Kondisi                         : Baik, lengkap, dan sesuai daftar lampiran.

Demikian Berita Acara ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagai bukti yang sah.`,
        closing: 'Ditandatangani oleh kedua belah pihak dengan penuh tanggung jawab.\n\nPihak Pertama,',
        defaultLetterCode: 'BA',
      },
      en: {
        title: 'Official Handover Record',
        subject: 'Record of Document / Asset Handover',
        attachment: '-',
        salutation: 'This record confirms the handover completed on:',
        body: `Date / Time : {{tanggal_acara}} · {{waktu_acara}}
Location    : {{lokasi_acara}}
Handed Over : Representative of {{pengirim}}
Received By : {{nama}} ({{jabatan}}, {{instansi}})
Items       : [List files, equipment, or responsibilities]
Condition   : Verified complete and in good order.`,
        closing: 'Executed faithfully by both parties.\n\nHanding Over Party,',
        defaultLetterCode: 'HO',
      },
      ar: {
        title: 'محضر تسليم واستلام رسمي',
        subject: 'إثبات تسليم ملفات أو عهدة',
        attachment: '-',
        salutation: 'تم في هذا اليوم توثيق عملية التسليم والاستلام:',
        body: `التاريخ / الوقت : {{tanggal_acara}} · {{waktu_acara}}
المكان          : {{lokasi_acara}}
المسلِّم         : ممثل {{pengirim}}
المستلِم         : {{nama}} ({{jabatan}} - {{instansi}})
العناصر         : [اذكر الوثائق أو الأجهزة]
الحالة          : مكتملة وبحالة جيدة.`,
        closing: 'حُرر هذا المحضر للعمل بموجبه.\n\nالطرف الأول،',
        defaultLetterCode: 'HO',
      },
      jv: {
        title: 'Berita Acara Serah Terima',
        subject: 'Cathetan Resmi Serah Terima',
        attachment: '-',
        salutation: 'Ing dinten punika sampun kalaksanan serah terima:',
        body: `Tanggal : {{tanggal_acara}}
Wekdal  : {{waktu_acara}}
Papan   : {{lokasi_acara}}
Pihak II: {{nama}} ({{jabatan}}, {{instansi}})
Kahanan : Jangkep lan sae.`,
        closing: 'Mekaten berita acara punika kadamel.\n\nPihak Sepisan,',
        defaultLetterCode: 'BA',
      },
      ms: {
        title: 'Akuan Serah Terima Rasmi',
        subject: 'Rekod Serahan Tugas / Aset',
        attachment: '-',
        salutation: 'Adalah dengan ini disahkan serah terima pada:',
        body: `Tarikh / Masa : {{tanggal_acara}} · {{waktu_acara}}
Tempat        : {{lokasi_acara}}
Penerima      : {{nama}} ({{jabatan}}, {{instansi}})
Status        : Lengkap dan dalam keadaan baik.`,
        closing: 'Disahkan oleh kedua-dua pihak.\n\nPihak Pertama,',
        defaultLetterCode: 'AST',
      },
    },
  },
  // ---------- Unofficial / Family / Religious / Personal ----------
  {
    id: 'undangan_walimah',
    category: 'unofficial',
    labels: {
      id: { name: 'Undangan Pernikahan / Walimah', description: 'Undangan akad nikah & resepsi walimatul ursy yang hangat & elegan.', badge: 'Acara Keluarga' },
      en: { name: 'Wedding Invitation Letter', description: 'Warm, graceful invitation for wedding ceremony and reception.', badge: 'Family' },
      ar: { name: 'دعوة زفاف / وليمة عرس', description: 'دعوة كريمة لحضور عقد القران وحفل الزفاف.', badge: 'عائلي' },
      jv: { name: 'Ulem Pawiwahan / Mantén', description: 'Ulem akad nikah lan resepsi pawiwahan.', badge: 'Kulawarga' },
      ms: { name: 'Jemputan Walimatul Urus', description: 'Jemputan penuh doa ke majlis akad nikah dan kenduri kahwin.', badge: 'Keluarga' },
    },
    content: {
      id: {
        title: 'Undangan Walimatul Ursy',
        subject: 'Undangan Akad Nikah & Resepsi Pernikahan',
        attachment: '-',
        salutation: 'Assalamu’alaikum warahmatullahi wabarakatuh,',
        body: `Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i {{nama}} untuk hadir serta memberikan doa restu pada acara pernikahan putra-putri kami yang insyaAllah akan dilaksanakan pada:

Hari / Tanggal : {{tanggal_acara}}
Waktu          : {{waktu_acara}}
Tempat         : {{lokasi_acara}}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan turut mendoakan kedua mempelai agar menjadi keluarga yang sakinah, mawaddah, dan warahmah.`,
        closing: 'Atas kehadiran dan doa restunya, kami ucapkan terima kasih.\n\nWassalamu’alaikum warahmatullahi wabarakatuh,',
        defaultLetterCode: 'WAL',
      },
      en: {
        title: 'Wedding Celebration Invitation',
        subject: 'Invitation to Our Wedding Ceremony & Reception',
        attachment: '-',
        salutation: 'Dear {{nama}},',
        body: `With joyful hearts and gratitude, we warmly invite you to share in our happiness as we celebrate the marriage of our beloved couple:

Date  : {{tanggal_acara}}
Time  : {{waktu_acara}}
Venue : {{lokasi_acara}}

Your presence and heartfelt blessings would mean the world to our families.`,
        closing: 'With love and gratitude,\n',
        defaultLetterCode: 'WED',
      },
      ar: {
        title: 'دعوة زفاف مبارك',
        subject: 'دعوة لحضور حفل الزفاف المبارك',
        attachment: '-',
        salutation: 'السلام عليكم ورحمة الله وبركاته،',
        body: `بارك الله لكما وبارك عليكما وجمع بينكما في خير.
يتشرف أهلنا بدعوة {{nama}} لمشاركتنا فرحتنا في حفل الزفاف المقام:

التاريخ : {{tanggal_acara}}
الوقت   : {{waktu_acara}}
المكان  : {{lokasi_acara}}

بحضوركم تكتمل فرحتنا وتزدان ليلتنا.`,
        closing: 'دامت دياركم عامرة بالأفراح والمسرات،',
        defaultLetterCode: 'WED',
      },
      jv: {
        title: 'Ulem Pawiwahan / Mantén',
        subject: 'Ulem Akad saha Resepsi',
        attachment: '-',
        salutation: 'Assalamu’alaikum wr. wb.,',
        body: `Kanthi nyuwun rahmat lan berkahipun Gusti Allah SWT, kula ngaturi rawuh {{nama}} kangge paring donga pangestu ing pawiwahan putra-putri kula:

Tanggal : {{tanggal_acara}}
Wekdal  : {{waktu_acara}}
Papan   : {{lokasi_acara}}

Mugi dados kulawarga sakinah, mawaddah, warahmah.`,
        closing: 'Agunging panuwun awit rawuh lan donganipun.\n\nWassalamu’alaikum wr. wb.,',
        defaultLetterCode: 'WAL',
      },
      ms: {
        title: 'Jemputan Walimatul Urus',
        subject: 'Undangan Majlis Perkahwinan',
        attachment: '-',
        salutation: 'Assalamualaikum warahmatullahi wabarakatuh,',
        body: `Dengan penuh kesyukuran ke hadrat Ilahi, kami menjemput {{nama}} sekeluarga ke majlis walimatul urus kami:

Tarikh : {{tanggal_acara}}
Masa   : {{waktu_acara}}
Tempat : {{lokasi_acara}}

Semoga kehadiran dan doa restu tuan/puan memberkati majlis ini.`,
        closing: 'Terima kasih atas kehadiran anda.\n\nWassalamualaikum,',
        defaultLetterCode: 'WAL',
      },
    },
  },
  {
    id: 'undangan_aqiqah',
    category: 'unofficial',
    labels: {
      id: { name: 'Undangan Aqiqah & Tasyakuran', description: 'Syukuran kelahiran buah hati, doa bersama, dan pemberian nama.', badge: 'Acara Keluarga' },
      en: { name: 'Baby Aqiqah & Thanksgiving Invite', description: 'Warm family invite celebrating a newborn blessing and naming.', badge: 'Family' },
      ar: { name: 'دعوة عقيقة ومباركة مولود', description: 'دعوة عائلية دافئة لحضور عقيقة المولود والدعاء له.', badge: 'عائلي' },
      jv: { name: 'Ulem Aqiqah & Selamatan', description: 'Syukuran kelahiran putra/putri lan panyuwunan doa.', badge: 'Kulawarga' },
      ms: { name: 'Jemputan Majlis Aqiqah', description: 'Jemputan kesyukuran kelahiran cahaya mata.', badge: 'Keluarga' },
    },
    content: {
      id: {
        title: 'Undangan Tasyakuran & Aqiqah',
        subject: 'Undangan Aqiqah & Doa Bersama',
        attachment: '-',
        salutation: 'Assalamu’alaikum wr. wb.,',
        body: `Alhamdulillah, telah lahir dengan selamat putra/putri kami yang kami beri nama [Nama Bayi]. Sebagai ungkapan rasa syukur, kami mengundang Bapak/Ibu/Saudara/i {{nama}} untuk hadir dalam acara Tasyakuran & Aqiqah yang insyaAllah dilaksanakan pada:

Hari / Tanggal : {{tanggal_acara}}
Waktu          : {{waktu_acara}}
Tempat         : {{lokasi_acara}}

Kami mohon doa restu agar ananda senantiasa sehat, tumbuh menjadi anak yang shalih/shalihah, berbakti kepada orang tua, dan bermanfaat bagi agama serta bangsa.`,
        closing: 'Atas kehadiran dan doanya, kami ucapkan terima kasih.\n\nKeluarga yang berbahagia,',
        defaultLetterCode: 'AQQ',
      },
      en: {
        title: 'Baby Thanksgiving & Aqiqah Invitation',
        subject: 'Celebrating Our Newborn Blessing',
        attachment: '-',
        salutation: 'Dear {{nama}},',
        body: `We are overjoyed to announce the arrival of our precious baby, [Baby Name]. Please join our family for a warm thanksgiving & Aqiqah gathering:

Date  : {{tanggal_acara}}
Time  : {{waktu_acara}}
Venue : {{lokasi_acara}}

Your prayers and presence mean so much to us.`,
        closing: 'With gratitude and love,\n',
        defaultLetterCode: 'AQQ',
      },
      ar: {
        title: 'دعوة عقيقة ومولود جديد',
        subject: 'دعوة لمشاركتنا فرحة المولود',
        attachment: '-',
        salutation: 'السلام عليكم ورحمة الله وبركاته،',
        body: `الحمد لله الذي بنعمته تتم الصالحات، ندعو {{nama}} لحضور مأدبة العقيقة والدعاء لمولودنا الجديد [اسم المولود]:

التاريخ : {{tanggal_acara}}
الوقت   : {{waktu_acara}}
المكان  : {{lokasi_acara}}`,
        closing: 'بارك الله فيكم وجزاكم خيراً،',
        defaultLetterCode: 'AQQ',
      },
      jv: {
        title: 'Ulem Tasyakuran & Aqiqah',
        subject: 'Syukuran Kelahiran Putra/Putri',
        attachment: '-',
        salutation: 'Assalamu’alaikum wr. wb.,',
        body: `Alhamdulillah sampun lair kanthi wilujeng putra/putri kula [Nami Putra]. Kula ngaturi rawuh {{nama}} ing acara Tasyakuran & Aqiqah:

Tanggal : {{tanggal_acara}}
Wekdal  : {{waktu_acara}}
Papan   : {{lokasi_acara}}

Nyuwun pandonga mugi dados putra ingkang shalih/shalihah.`,
        closing: 'Matur nuwun sanget awit rawuhipun.\n\nKulawarga,',
        defaultLetterCode: 'AQQ',
      },
      ms: {
        title: 'Jemputan Majlis Aqiqah & Kesyukuran',
        subject: 'Jemputan Doa Selamat Cahaya Mata',
        attachment: '-',
        salutation: 'Assalamualaikum wr. wb.,',
        body: `Alhamdulillah atas kurniaan cahaya mata [Nama Bayi], kami menjemput {{nama}} sekeluarga ke majlis aqiqah dan kesyukuran pada:

Tarikh : {{tanggal_acara}}
Masa   : {{waktu_acara}}
Tempat : {{lokasi_acara}}`,
        closing: 'Semoga doa kalian memberkati keluarga kami.\n\nTerima kasih,',
        defaultLetterCode: 'AQQ',
      },
    },
  },
  {
    id: 'undangan_khitan',
    category: 'unofficial',
    labels: {
      id: { name: 'Undangan Walimatul Khitan', description: 'Syukuran khitanan putra dengan bahasa santun dan penuh doa.', badge: 'Acara Keluarga' },
      en: { name: 'Family Celebration / Khitan Invite', description: 'Traditional family thanksgiving invitation honoring a young boy.', badge: 'Family' },
      ar: { name: 'دعوة وليمة ختان', description: 'دعوة مباركة لحضور وليمة ختان والدعاء للابن.', badge: 'عائلي' },
      jv: { name: 'Ulem Walimatul Khitan / Supitan', description: 'Ulem syukuran supitan putra kanthi kebak donga.', badge: 'Kulawarga' },
      ms: { name: 'Jemputan Majlis Berkhatan', description: 'Jemputan kenduri doa selamat sempena berkhatan anak.', badge: 'Keluarga' },
    },
    content: {
      id: {
        title: 'Undangan Walimatul Khitan',
        subject: 'Syukuran & Doa Walimatul Khitan',
        attachment: '-',
        salutation: 'Assalamu’alaikum wr. wb.,',
        body: `Dengan penuh rasa syukur atas nikmat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i {{nama}} untuk hadir pada acara tasyakuran Walimatul Khitan putra kami [Nama Putra] yang insyaAllah akan dilaksanakan pada:

Hari / Tanggal : {{tanggal_acara}}
Waktu          : {{waktu_acara}}
Tempat         : {{lokasi_acara}}

Doa terbaik dari Bapak/Ibu sangat kami harapkan agar ananda lekas pulih dan tumbuh menjadi pribadi yang berakhlak mulia.`,
        closing: 'Atas kehadiran dan doanya, kami haturkan terima kasih.\n\nHormat kami,',
        defaultLetterCode: 'KHT',
      },
      en: {
        title: 'Thanksgiving & Khitan Gathering',
        subject: 'Family Invitation to Celebrate Our Son',
        attachment: '-',
        salutation: 'Dear {{nama}},',
        body: `With grateful hearts, we invite you to join our family celebration honoring our son [Son Name]:

Date  : {{tanggal_acara}}
Time  : {{waktu_acara}}
Venue : {{lokasi_acara}}

We would be delighted by your presence and blessings.`,
        closing: 'Warmest thanks,\n',
        defaultLetterCode: 'KHT',
      },
      ar: {
        title: 'دعوة وليمة ختان',
        subject: 'دعوة كريمة للدعاء والمباركة',
        attachment: '-',
        salutation: 'السلام عليكم ورحمة الله وبركاته،',
        body: `يسر عائلتنا دعوة {{nama}} لحضور وليمة ختان ابننا [اسم الابن] ومشاركتنا الفرحة والدعاء:

التاريخ : {{tanggal_acara}}
الوقت   : {{waktu_acara}}
المكان  : {{lokasi_acara}}`,
        closing: 'شكر الله لكم حضوركم ودعاءكم،',
        defaultLetterCode: 'KHT',
      },
      jv: {
        title: 'Ulem Walimatul Khitan',
        subject: 'Syukuran Supitan Putra',
        attachment: '-',
        salutation: 'Assalamu’alaikum wr. wb.,',
        body: `Kula ngaturi rawuh {{nama}} ing acara syukuran supitan putra kula [Nami Putra]:

Tanggal : {{tanggal_acara}}
Wekdal  : {{waktu_acara}}
Papan   : {{lokasi_acara}}`,
        closing: 'Matur nuwun awit rawuh lan donganipun.\n\nKulawarga,',
        defaultLetterCode: 'KHT',
      },
      ms: {
        title: 'Jemputan Majlis Berkhatan',
        subject: 'Kenduri Doa Selamat Berkhatan',
        attachment: '-',
        salutation: 'Assalamualaikum wr. wb.,',
        body: `Kami menjemput {{nama}} ke majlis kesyukuran berkhatan anakanda kami [Nama Anak] pada:

Tarikh : {{tanggal_acara}}
Masa   : {{waktu_acara}}
Tempat : {{lokasi_acara}}`,
        closing: 'Terima kasih atas kehadiran anda.\n\nSalam hormat,',
        defaultLetterCode: 'KHT',
      },
    },
  },
  {
    id: 'undangan_pengajian',
    category: 'unofficial',
    labels: {
      id: { name: 'Undangan Pengajian / Doa Bersama', description: 'Undangan majelis taklim, yasinan, tahlil, atau kajian rutin.', badge: 'Komunitas' },
      en: { name: 'Community Prayer Gathering Invite', description: 'Warm invitation for religious study, prayer circle, or remembrance.', badge: 'Community' },
      ar: { name: 'دعوة مجلس ذكر ودعاء', description: 'دعوة لحضور حلقة علم أو مجلس دعاء جماعي.', badge: 'مجتمعي' },
      jv: { name: 'Ulem Pengajian / Donga Bebarengan', description: 'Ulem pengaosan, tahlil, utawi majelis taklim.', badge: 'Komunitas' },
      ms: { name: 'Jemputan Majlis Ilmu / Doa', description: 'Jemputan kuliah agama, bacaan yasin atau doa selamat.', badge: 'Komuniti' },
    },
    content: {
      id: {
        title: 'Undangan Pengajian & Doa Bersama',
        subject: 'Undangan Majelis Taklim & Silaturahmi',
        attachment: '-',
        salutation: 'Assalamu’alaikum warahmatullahi wabarakatuh,',
        body: `Dengan mengharap ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i {{nama}} untuk hadir dalam acara Pengajian & Doa Bersama yang insyaAllah dilaksanakan pada:

Hari / Tanggal : {{tanggal_acara}}
Waktu          : {{waktu_acara}}
Tempat         : {{lokasi_acara}}
Penceramah     : [Nama Ustadz / Pembicara]

Semoga langkah kita menuju majelis ilmu dicatat sebagai amal kebaikan dan mempererat tali silaturahmi.`,
        closing: 'Atas kehadiran dan perhatiannya, kami ucapkan jazakumullahu khairan katsiran.\n\nWassalamu’alaikum wr. wb.,',
        defaultLetterCode: 'PGJ',
      },
      en: {
        title: 'Community Prayer & Study Invite',
        subject: 'Invitation to Gathering & Shared Prayer',
        attachment: '-',
        salutation: 'Dear {{nama}},',
        body: `You are warmly invited to join our upcoming prayer and reflection gathering:

Date  : {{tanggal_acara}}
Time  : {{waktu_acara}}
Venue : {{lokasi_acara}}

Let us come together in peace, gratitude, and fellowship.`,
        closing: 'With warm peace and blessings,\n',
        defaultLetterCode: 'PRY',
      },
      ar: {
        title: 'دعوة مجلس علم ودعاء',
        subject: 'دعوة لحضور حلقة الذكر والتواصل',
        attachment: '-',
        salutation: 'السلام عليكم ورحمة الله وبركاته،',
        body: `ندعوكم {{nama}} بكل محبة لحضور مجلس العلم والدعاء الجماعي:

التاريخ : {{tanggal_acara}}
الوقت   : {{waktu_acara}}
المكان  : {{lokasi_acara}}`,
        closing: 'جزاكم الله خيراً على حضوركم،',
        defaultLetterCode: 'PRY',
      },
      jv: {
        title: 'Ulem Pengaosan & Donga',
        subject: 'Ulem Majelis Donga Bebarengan',
        attachment: '-',
        salutation: 'Assalamu’alaikum wr. wb.,',
        body: `Kula ngaturi rawuh {{nama}} wonten ing acara pengaosan lan donga bebarengan:

Tanggal : {{tanggal_acara}}
Wekdal  : {{waktu_acara}}
Papan   : {{lokasi_acara}}`,
        closing: 'Jazakumullahu khairan.\n\nWassalamu’alaikum wr. wb.,',
        defaultLetterCode: 'PGJ',
      },
      ms: {
        title: 'Jemputan Majlis Doa & Tazkirah',
        subject: 'Undangan Majlis Ilmu & Silaturahim',
        attachment: '-',
        salutation: 'Assalamualaikum wr. wb.,',
        body: `Kami menjemput {{nama}} ke majlis bacaan doa dan tazkirah yang akan diadakan pada:

Tarikh : {{tanggal_acara}}
Masa   : {{waktu_acara}}
Tempat : {{lokasi_acara}}`,
        closing: 'Semoga kehadiran anda dirahmati.\n\nSalam sejahtera,',
        defaultLetterCode: 'PGJ',
      },
    },
  },
  {
    id: 'surat_izin_tidak_hadir',
    category: 'unofficial',
    labels: {
      id: { name: 'Surat Izin Tidak Hadir', description: 'Izin tidak masuk sekolah, kuliah, atau kerja karena sakit/keperluan.', badge: 'Pribadi' },
      en: { name: 'Absence Excuse Letter', description: 'Polite leave note for school, university, or workplace absence.', badge: 'Personal' },
      ar: { name: 'خطاب اعتذار عن الحضور', description: 'طلب إذن رسمي ومهذب للغياب عن الدراسة أو العمل.', badge: 'شخصي' },
      jv: { name: 'Serat Ijin Mboten Saged Rawuh', description: 'Serat ijin sekolah utawi nyambut damel.', badge: 'Pribadi' },
      ms: { name: 'Surat Cuti / Tidak Hadir', description: 'Pemakluman rasmi ketidakhadiran ke sekolah atau kerja.', badge: 'Peribadi' },
    },
    content: {
      id: {
        title: 'Surat Izin Tidak Masuk',
        subject: 'Permohonan Izin Tidak Hadir',
        attachment: '-',
        salutation: 'Dengan hormat,',
        body: `Melalui surat ini, saya menyampaikan bahwa:

Nama           : {{nama}}
Kelas / Bagian : {{jabatan}}
Instansi       : {{instansi}}

Berhalangan untuk hadir mengikuti kegiatan belajar / bekerja pada hari {{tanggal_acara}} dikarenakan [kondisi sakit / keperluan keluarga yang tidak dapat ditinggalkan].

Mohon kiranya Bapak/Ibu berkenan memberikan izin. Setelah kondisi memungkinkan, saya akan segera kembali aktif seperti biasa.`,
        closing: 'Atas perhatian dan pengertiannya, saya ucapkan terima kasih.\n\nHormat saya,',
        defaultLetterCode: 'IZN',
      },
      en: {
        title: 'Letter of Absence',
        subject: 'Notice of Temporary Absence',
        attachment: '-',
        salutation: 'Dear Sir/Madam,',
        body: `I am writing to inform you that {{nama}} ({{jabatan}}, {{instansi}}) will be unable to attend on {{tanggal_acara}} due to [illness / urgent family matter].

Thank you for your kind understanding. Normal attendance will resume promptly.`,
        closing: 'Sincerely,\n',
        defaultLetterCode: 'ABS',
      },
      ar: {
        title: 'خطاب اعتذار عن الغياب',
        subject: 'طلب إذن بالغياب ليوم واحد',
        attachment: '-',
        salutation: 'السادة المحترمين،',
        body: `أرجو التكرم بقبول اعتذار {{nama}} ({{jabatan}}) عن الحضور بتاريخ {{tanggal_acara}} وذلك بسبب [ظرف صحي / أمر عائلي طارئ].`,
        closing: 'شاكرين لكم تفهمكم وتعاونكم،',
        defaultLetterCode: 'ABS',
      },
      jv: {
        title: 'Serat Ijin Mboten Mlebet',
        subject: 'Nyuwun Ijin Mboten Saged Rawuh',
        attachment: '-',
        salutation: 'Kanthi urmat,',
        body: `Kula ngaturaken bilih {{nama}} ({{jabatan}}) mboten saged mlebet tanggal {{tanggal_acara}} amargi [sakit / keperluan kulawarga].`,
        closing: 'Matur nuwun awit pangertosanipun.\n\nHormat kula,',
        defaultLetterCode: 'IZN',
      },
      ms: {
        title: 'Surat Makluman Tidak Hadir',
        subject: 'Permohonan Cuti / Ketidakhadiran',
        attachment: '-',
        salutation: 'Dengan hormatnya,',
        body: `Dimaklumkan bahawa {{nama}} ({{jabatan}}) tidak dapat hadir pada {{tanggal_acara}} atas sebab [kesihatan / urusan keluarga].`,
        closing: 'Kerjasama dan pengertian pihak tuan/puan amat dihargai.\n\nYang benar,',
        defaultLetterCode: 'IZN',
      },
    },
  },
  {
    id: 'permohonan_maaf_pribadi',
    category: 'unofficial',
    labels: {
      id: { name: 'Surat Permohonan Maaf', description: 'Pesan tulus memohon maaf atas kekhilafan atau keterlambatan.', badge: 'Pribadi' },
      en: { name: 'Sincere Apology Letter', description: 'Heartfelt personal note expressing regret and goodwill.', badge: 'Personal' },
      ar: { name: 'رسالة اعتذار صادقة', description: 'كلمة صادقة للاعتذار وتصفية القلوب.', badge: 'شخصي' },
      jv: { name: 'Serat Nyuwun Pangapunten', description: 'Serat tulus nyuwun pangapunten saking manah.', badge: 'Pribadi' },
      ms: { name: 'Surat Permohonan Maaf', description: 'Nota tulus memohon kemaafan atas kekhilafan.', badge: 'Peribadi' },
    },
    content: {
      id: {
        title: 'Surat Permohonan Maaf',
        subject: 'Permohonan Maaf yang Tulus',
        attachment: '-',
        salutation: 'Kepada {{nama}} yang saya hormati,',
        body: `Melalui surat sederhana ini, saya menyampaikan permohonan maaf yang tulus atas kekhilafan serta ketidaknyamanan yang terjadi baru-baru ini.

Saya sungguh menghargai hubungan baik dan kepercayaan yang telah terjalin selama ini. Ke depannya saya berkomitmen untuk lebih berhati-hati, menjaga komunikasi dengan baik, serta memperbaiki apa yang kurang.

Semoga keikhlasan hati {{nama}} berkenan menerima permohonan maaf ini.`,
        closing: 'Dengan penuh rasa hormat dan kerendahan hati,\n',
        defaultLetterCode: 'PMF',
      },
      en: {
        title: 'Sincere Apology Letter',
        subject: 'My Sincerest Apologies',
        attachment: '-',
        salutation: 'Dear {{nama}},',
        body: `I am writing to offer my heartfelt apology for the misunderstanding and inconvenience caused recently.

I deeply value our relationship and promise to be more thoughtful and attentive moving forward. Thank you for your patience and grace.`,
        closing: 'With sincere humility,\n',
        defaultLetterCode: 'APL',
      },
      ar: {
        title: 'رسالة اعتذار',
        subject: 'خالص الاعتذار والتقدير',
        attachment: '-',
        salutation: 'العزيز {{nama}}،',
        body: `أكتب إليك لأقدم اعتذاري الصادق عما بدر من تقصير أو سوء فهم مؤخراً. أقدر كثيراً علاقتنا الطيبة وأعدك بمزيد من الحرص والاهتمام.`,
        closing: 'مع خالص الاحترام والمودة،',
        defaultLetterCode: 'APL',
      },
      jv: {
        title: 'Serat Nyuwun Pangapunten',
        subject: 'Nyuwun Pangapunten kanthi Tulus',
        attachment: '-',
        salutation: 'Katur {{nama}} ingkang kula urmati,',
        body: `Lumantar serat punika, kula nyuwun pangapunten ingkang ageng awit sedaya kalepatan. Mugi paseduluran kita tansah rukun lan sae.`,
        closing: 'Kanthi andhap asor,\n',
        defaultLetterCode: 'PMF',
      },
      ms: {
        title: 'Surat Permohonan Maaf',
        subject: 'Kemaafan yang Tulus',
        attachment: '-',
        salutation: 'Buat {{nama}} yang dihormati,',
        body: `Saya dengan rendah hati memohon kemaafan atas kekhilafan yang berlaku. Saya amat menghargai hubungan baik kita dan berjanji untuk lebih prihatin selepas ini.`,
        closing: 'Ikhlas daripada hati,\n',
        defaultLetterCode: 'PMF',
      },
    },
  },
];

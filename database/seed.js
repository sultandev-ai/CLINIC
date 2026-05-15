const bcrypt = require('bcryptjs');
const db = require('./db');

console.log('🌱 Seeding CareTrack database...');

// Clear existing data
db.exec(`
  DELETE FROM audit_log;
  DELETE FROM appointments;
  DELETE FROM referrals;
  DELETE FROM diagnoses;
  DELETE FROM patients;
  DELETE FROM doctors;
  DELETE FROM users;
  DELETE FROM sqlite_sequence WHERE name IN ('audit_log', 'appointments', 'referrals', 'diagnoses', 'patients', 'doctors', 'users');
`);

// ── USERS ──────────────────────────────────────────────────────────────────
const password = bcrypt.hashSync('admin123', 10);
const clinicianPw = bcrypt.hashSync('shifokor123', 10);
const receptionPw = bcrypt.hashSync('qabulxona123', 10);

const insertUser = db.prepare(
  'INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)'
);
insertUser.run('admin', password, 'Ahmad Karimov', 'admin');
insertUser.run('shifokor1', clinicianPw, 'Nodira Yusupova', 'shifokor');
insertUser.run('shifokor2', clinicianPw, 'Bekzod Toshmatov', 'shifokor');
insertUser.run('qabulxona', receptionPw, 'Malika Rashidova', 'qabulxona');

// ── DOCTORS ────────────────────────────────────────────────────────────────
const insertDoctor = db.prepare(`
  INSERT INTO doctors (name, specialty, department, phone, email, bio, status)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const doctors = [
  ['Aziz Mirzoev',      'Kardiolog',      'Kardiologiya',      '+998 90 123 4567', 'a.mirzoev@mail.uz',    '15 yillik tajribaga ega oliy toifali kardiolog.', 'active'],
  ['Nodira Yusupova',   'Nevrolog',       'Nevrologiya',       '+998 91 234 5678', 'n.yusupova@mail.uz',   'Insult va nevrologik kasalliklar bo\'yicha mutaxassis.', 'active'],
  ['Bekzod Toshmatov',  'Dermatolog',     'Dermatologiya',     '+998 93 345 6789', 'b.toshmatov@mail.uz',  'Teri kasalliklari va kosmetologiya bo\'yicha ekspert.', 'active'],
  ['Zulfiya Hamidova',  'Ortoped',        'Ortopediya',        '+998 94 456 7890', 'z.hamidova@mail.uz',   'Sport jarohatlari va bo\'g\'im kasalliklari bo\'yicha mutaxassis.', 'active'],
  ['Sanjar Umarov',     'Umumiy amaliyot','Umumiy amaliyot',   '+998 95 567 8901', 's.umarov@mail.uz',     'Oila shifokori, umumiy kasalliklar diagnostikasi.', 'active'],
  ['Feruza Kalandarova','Endokrinolog',   'Endokrinologiya',   '+998 97 678 9012', 'f.kalandarova@mail.uz','Qandli diabet va gormonal buzilishlar bo\'yicha mutaxassis.', 'active'],
  ['Otabek Nazarov',    'Radiolog',       'Diagnostika',       '+998 98 789 0123', 'o.nazarov@mail.uz',    'MRT, KT va UTT diagnostikasi bo\'yicha mutaxassis.', 'active'],
  ['Dilnoza Yoqimova',  'Gastroenterolog','Gastroenterologiya','+998 90 890 1234', 'd.yoqimova@mail.uz',   'Oshqozon-ichak trakti kasalliklari bo\'yicha mutaxassis.', 'inactive'],
];

for (const d of doctors) insertDoctor.run(...d);

// ── PATIENTS ────────────────────────────────────────────────────────────────
const insertPatient = db.prepare(`
  INSERT INTO patients (first_name, last_name, date_of_birth, gender, phone, email, address, blood_type, emergency_contact, emergency_phone, doctor_id, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const patients = [
  ['Jasur',     'Tursunov',  '1985-03-14', 'male',   '+998 90 111 2233', 'j.tursunov@mail.uz',   '15 Navoi Street, Tashkent',     'A+',  'Nilufar Tursunova',  '+998 90 111 2234', 1, 'active'],
  ['Maftuna',   'Rahimova',  '1992-07-22', 'female', '+998 91 222 3344', 'm.rahimova@mail.uz',   '8 Amir Temur Ave, Tashkent',    'B-',  'Alisher Rahimov',   '+998 91 222 3345', 2, 'active'],
  ['Sherzod',   'Ismoilov',  '1978-11-05', 'male',   '+998 93 333 4455', 's.ismoilov@mail.uz',   '22 Yunusobod, Tashkent',        'O+',  'Gulnora Ismoilova', '+998 93 333 4456', 3, 'active'],
  ['Mohira',    'Qodirov',   '2001-01-18', 'female', '+998 94 444 5566', 'm.qodirov@mail.uz',    '5 Chilonzor, Tashkent',         'AB+', 'Behruz Qodirov',    '+998 94 444 5567', 4, 'active'],
  ['Dostonbek', 'Nishonov',  '1968-09-30', 'male',   '+998 95 555 6677', 'd.nishonov@mail.uz',   '3 Mirzo Ulugbek, Tashkent',     'A-',  'Sabohat Nishonova', '+998 95 555 6678', 1, 'active'],
  ['Zulfira',   'Ergasheva', '1995-04-12', 'female', '+998 97 666 7788', 'z.ergasheva@mail.uz',  '19 Sergeli, Tashkent',          'B+',  'Hamid Ergashev',    '+998 97 666 7789', 6, 'active'],
  ['Akbar',     'Jurayev',   '1956-12-25', 'male',   '+998 98 777 8899', 'a.jurayev@mail.uz',    '7 Uchtepa, Tashkent',           'O-',  'Saida Jurayeva',    '+998 98 777 8890', 5, 'active'],
  ['Nilufar',   'Sobirov',   '1988-06-08', 'female', '+998 90 888 9900', 'n.sobirov@mail.uz',    '11 Bektemir, Tashkent',         'A+',  'Farrux Sobirov',    '+998 90 888 9901', 2, 'active'],
  ['Eldor',     'Xoliqov',   '2003-02-28', 'male',   '+998 91 999 0011', 'e.xoliqov@mail.uz',    '30 Almazar, Tashkent',          'B+',  'Xurshid Xoliqov',   '+998 91 999 0012', 3, 'active'],
  ['Barno',     'Tojiboyeva','1972-08-16', 'female', '+998 93 000 1122', 'b.tojiboyeva@mail.uz', '2 Shayxontohur, Tashkent',      'AB-', 'Ilhom Tojiboyev',   '+998 93 000 1123', 4, 'active'],
  ['Husan',     'Mirzayev',  '1980-05-20', 'male',   '+998 94 111 2244', 'h.mirzayev@mail.uz',   '44 Yakkasaroy, Tashkent',       'O+',  'Gulbahor Mirzayeva','+998 94 111 2245', 1, 'active'],
  ['Kamola',    'Usmonova',  '1999-10-10', 'female', '+998 95 222 3355', 'k.usmonova@mail.uz',   '6 Olmazor, Tashkent',           'A+',  'Rustam Usmonov',    '+998 95 222 3356', 6, 'active'],
];

for (const p of patients) insertPatient.run(...p);

// ── DIAGNOSES ───────────────────────────────────────────────────────────────
const insertDiagnosis = db.prepare(`
  INSERT INTO diagnoses (patient_id, icd_code, description, severity, diagnosed_date, treatment, notes, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const diagnoses = [
  [1, 'I10',   'Gipertoniya kasalligi',        'moderate', '2024-01-15', 'Amlodipin 5mg kuniga, tuzsiz dieta',           'Qon bosimi doimiy nazoratda. Dori ichib yuribdi.',           'chronic'],
  [1, 'E11.9', 'Qandli diabet 2-tip',          'moderate', '2023-06-10', 'Metformin 500mg kuniga 2 marta',               'Qand miqdori normada. Har 3 oyda ko\'rik.',                   'chronic'],
  [2, 'G43.9', 'Migren',                       'moderate', '2024-02-20', 'Og\'riq qoldiruvchi dorilar',                  'Oyiga 3-4 marta og\'riq tutadi. Asabiy zo\'riqishdan.',      'active'],
  [2, 'G47.0', 'Uyqusizlik',                   'mild',     '2024-03-05', 'Kechasi uxlashdan oldin tinchlantiruvchi',     'Ishdagi stress tufayli. Davolanish yordam beryapti.',        'active'],
  [3, 'L20.9', 'Atopik dermatit',              'mild',     '2024-01-08', 'Gidrokortizon maz, namlantiruvchi krem',       'Fasl o\'zgarishida qichishish ko\'payadi.',                  'chronic'],
  [3, 'L50.0', 'Allergik toshma',              'moderate', '2024-04-15', 'Setirizin 10mg kuniga, diyetaga amal qilish',  'Ba\'zi oziq-ovqatlardan allergiya beradi.',                  'active'],
  [4, 'M54.5', 'Bel og\'rig\'i',               'severe',   '2024-02-01', 'Fizioterapiya, ukol va mazlar',                'Sportdagi jarohatdan keyin paydo bo\'lgan.',                 'active'],
  [5, 'I25.10','Yurak ishemik kasalligi',      'severe',   '2023-09-20', 'Aspirin, qon suyultiruvchi dorilar',           '2021-yilda miokard infarkti bo\'lgan.',                      'chronic'],
  [5, 'I10',   'Qon bosimi ko\'tarilishi',     'moderate', '2023-09-20', 'Qon bosimini tushiradigan dorilar',            'Yurak kasalligiga bog\'liq. Hozircha yaxshi.',                'chronic'],
  [6, 'E10.9', 'Qandli diabet 1-tip',          'moderate', '2020-03-14', 'Insulin inyeksiyalari',                        'Doimiy nazoratda. O\'zini yaxshi his qilyapti.',             'chronic'],
  [6, 'E03.9', 'Gipotireoz',                   'mild',     '2022-07-30', 'L-tiroksin 50mkg',                             'Gormonlar normaga kelgan.',                                  'chronic'],
  [7, 'J44.1', 'Nafas qisishi (Astma)',        'severe',   '2024-03-10', 'Salbutamol ingalyator',                        'Kup chekish oqibatida kelib chiqqan.',                       'active'],
  [8, 'G35',   'Tarqoq skleroz',               'severe',   '2022-11-05', 'Maxsus dorilar, fizioterapiya',                'Holati stabil. Oxirgi marta 6 oy oldin xuruj bo\'lgan.',     'chronic'],
  [9, 'L40.0', 'Psoriaz',                      'moderate', '2024-01-22', 'Maxsus mazlar',                                'Terining 20% qismida toshma bor.',                           'active'],
  [10,'M05.9', 'Revmatoid artrit',             'moderate', '2023-05-18', 'Og\'riq qoldiruvchi dorilar',                  'Qo\'l bo\'g\'imlarida og\'riq. Holati yaxshilanmoqda.',      'chronic'],
  [11,'I25.10','Yurak tomirlari kasalligi',    'critical', '2024-04-02', 'Jarrohlik amaliyoti, dorilar',                 'Yaqinda operatsiya bo\'lgan. Reabilitatsiyada.',             'active'],
  [12,'E11.9', 'Qandli diabet',                'mild',     '2024-05-01', 'Parhez, Metformin 500mg',                      'Yaqinda aniqlangan. Shakar miqdori biroz baland.',           'active'],
  [12,'I10',   'Gipertoniya',                  'mild',     '2024-05-01', 'Amlodipin 5mg kuniga',                         'Bosh og\'rig\'i bilan kelgan. Nazoratga olingan.',           'active'],
];

for (const d of diagnoses) insertDiagnosis.run(...d);

// ── APPOINTMENTS ─────────────────────────────────────────────────────────────
const insertAppointment = db.prepare(`
  INSERT INTO appointments (patient_id, doctor_id, type, appointment_date, status)
  VALUES (?, ?, ?, ?, ?)
`);

const appointments = [
  [1, 1, 'Umumiy', '2026-05-15', 'Kutilmoqda'],
  [2, 2, 'Mutaxassis', '2026-05-16', 'Bajarildi'],
  [3, 7, 'Diagnostika', '2026-05-17', 'Kutilmoqda']
];

for (const a of appointments) insertAppointment.run(...a);

// ── REFERRALS ────────────────────────────────────────────────────────────────
const insertReferral = db.prepare(`
  INSERT INTO referrals (patient_id, from_doctor_id, to_department, reason, referral_date)
  VALUES (?, ?, ?, ?, ?)
`);

const referrals = [
  [1, 5, 'Kardiologiya', 'Yurak urishida muammo sezildi, kardiogramma kerak', '2026-05-10'],
  [4, 5, 'Ortopediya', 'Belida qattiq og\'riq bor, mutaxassis ko\'rigi zarur', '2026-05-12']
];

for (const r of referrals) insertReferral.run(...r);

console.log('✅ Database seeded successfully!');
console.log('');
console.log('📋 Demo login credentials:');
console.log('  Admin:        username=admin         password=admin123');
console.log('  Shifokor 1:   username=shifokor1     password=shifokor123');
console.log('  Shifokor 2:   username=shifokor2     password=shifokor123');
console.log('  Qabulxona:    username=qabulxona     password=qabulxona123');
console.log('');
console.log(`  Doctors:    ${doctors.length}`);
console.log(`  Patients:   ${patients.length}`);
console.log(`  Diagnoses:  ${diagnoses.length}`);
console.log(`  Appointments: ${appointments.length}`);
console.log(`  Referrals:  ${referrals.length}`);

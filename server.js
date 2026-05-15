const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const db = require('./database/db');

const app = express();

app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: 'caretrack_maxfiy_kalit',
    resave: false,
    saveUninitialized: false
}));

app.post('/api/login', function(sorov, javob) {
    let loginNomi = sorov.body.username;
    let parol = sorov.body.password; 

    let foydalanuvchi = db.prepare("SELECT * FROM users WHERE username = ?").get(loginNomi);
    
    if (foydalanuvchi != null) {
        let parolTogrimi = bcrypt.compareSync(parol, foydalanuvchi.password_hash);
        
        if (parolTogrimi === true) {
            sorov.session.user = foydalanuvchi; 
            return javob.json({ success: true, message: "Tizimga muvaffaqiyatli kirdingiz" });
        } else {
            return javob.status(401).json({ success: false, message: "Parol xato!" });
        }
    } else {
        return javob.status(404).json({ success: false, message: "Bunday foydalanuvchi topilmadi!" });
    }
});

app.get('/api/me', function(sorov, javob) {
    if (sorov.session.user != null) {
        return javob.json(sorov.session.user);
    } else {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }
});

app.post('/api/logout', function(sorov, javob) {
    sorov.session.destroy();
    return javob.json({ success: true });
});

app.get('/api/doctors', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }

    let qidiruvSozi = sorov.query.search;
    if (qidiruvSozi == null) {
        qidiruvSozi = "";
    }
    
    let bolimFiltr = sorov.query.department;
    let ixtisoslikFiltr = sorov.query.specialty;

    let sqlSorov = "SELECT * FROM doctors WHERE (name LIKE ? OR id LIKE ?)";
    let parametrlar = ['%' + qidiruvSozi + '%', '%' + qidiruvSozi + '%'];

    if (bolimFiltr && bolimFiltr !== "") {
        sqlSorov += " AND department = ?";
        parametrlar.push(bolimFiltr);
    }

    if (ixtisoslikFiltr && ixtisoslikFiltr !== "") {
        sqlSorov += " AND specialty = ?";
        parametrlar.push(ixtisoslikFiltr);
    }
    
    let shifokorlar = db.prepare(sqlSorov).all(...parametrlar);
    
    return javob.json(shifokorlar);
});

app.post('/api/doctors', function(sorov, javob) {
    if (sorov.session.user == null || sorov.session.user.role !== 'admin') {
        return javob.status(403).json({ message: "Bunga faqat admin ruxsat etilgan!" });
    }

    let ism = sorov.body.name;
    let mutaxassislik = sorov.body.specialty;
    let bolim = sorov.body.department;
    let telefon = sorov.body.phone;
    let holat = sorov.body.status;

    if (!holat) holat = 'active';

    try {
        let sqlSorov = "INSERT INTO doctors (name, specialty, department, phone, status) VALUES (?, ?, ?, ?, ?)";
        db.prepare(sqlSorov).run(ism, mutaxassislik, bolim, telefon, holat);
        return javob.json({ success: true, message: "Shifokor qo'shildi" });
    } catch (e) {
        return javob.json({ success: false, message: "Xatolik: " + e.message });
    }
});

app.put('/api/doctors/:id', function(sorov, javob) {
    if (sorov.session.user == null || sorov.session.user.role !== 'admin') {
        return javob.status(403).json({ message: "Faqat admin ruxsat etilgan!" });
    }

    let ism = sorov.body.name;
    let mutaxassislik = sorov.body.specialty;
    let bolim = sorov.body.department;
    let telefon = sorov.body.phone;
    let holat = sorov.body.status;
    let shifokorId = sorov.params.id;

    if (!holat) holat = 'active';

    try {
        let sqlSorov = "UPDATE doctors SET name=?, specialty=?, department=?, phone=?, status=? WHERE id=?";
        db.prepare(sqlSorov).run(ism, mutaxassislik, bolim, telefon, holat, shifokorId);
        return javob.json({ success: true, message: "Shifokor yangilandi" });
    } catch (e) {
        return javob.json({ success: false, message: "Xatolik: " + e.message });
    }
});

app.delete('/api/doctors/:id', function(sorov, javob) {
    if (sorov.session.user == null || sorov.session.user.role !== 'admin') {
        return javob.status(403).json({ message: "Faqat admin ruxsat etilgan!" });
    }

    let shifokorId = sorov.params.id;
    try {
        db.prepare("DELETE FROM doctors WHERE id = ?").run(shifokorId);
        return javob.json({ success: true, message: "Shifokor o'chirildi" });
    } catch (e) {
        return javob.json({ success: false, message: "Xatolik: " + e.message });
    }
});

app.get('/api/patients', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }

    let qidiruvSozi = sorov.query.search;
    if (qidiruvSozi == null) {
        qidiruvSozi = "";
    }
    
    let sqlSorov = `
        SELECT patients.*, doctors.name as doctor_name 
        FROM patients 
        LEFT JOIN doctors ON patients.doctor_id = doctors.id 
        WHERE patients.first_name LIKE ? OR patients.last_name LIKE ?
    `;
    let bemorlar = db.prepare(sqlSorov).all('%' + qidiruvSozi + '%', '%' + qidiruvSozi + '%');
    
    return javob.json(bemorlar);
});

app.post('/api/patients', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }
    
    let rol = sorov.session.user.role;
    if (rol !== 'admin' && rol !== 'qabulxona') {
        return javob.status(403).json({ message: "Bunga ruxsatingiz yo'q!" });
    }

    let ism = sorov.body.first_name;
    let familiya = sorov.body.last_name;
    let tugilganSana = sorov.body.date_of_birth;
    let jins = sorov.body.gender;
    let shifokorId = sorov.body.doctor_id;

    if (shifokorId == "") {
        shifokorId = null;
    }

    try {
        let sqlSorov = "INSERT INTO patients (first_name, last_name, date_of_birth, gender, doctor_id) VALUES (?, ?, ?, ?, ?)";
        db.prepare(sqlSorov).run(ism, familiya, tugilganSana, jins, shifokorId);
        return javob.json({ success: true, message: "Bemor qo'shildi" });
    } catch (xato) {
        return javob.json({ success: false, message: "Xatolik: " + xato.message });
    }
});

app.put('/api/patients/:id', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }

    let foydalanuvchiRoli = sorov.session.user.role;
    if (foydalanuvchiRoli !== 'admin' && foydalanuvchiRoli !== 'shifokor') {
        return javob.status(403).json({ message: "Sizda bemor ma'lumotlarini o'zgartirish uchun ruxsat yo'q!" });
    }

    let ism = sorov.body.first_name;
    let familiya = sorov.body.last_name;
    let tugilganSana = sorov.body.date_of_birth;
    let jins = sorov.body.gender;
    let shifokorId = sorov.body.doctor_id;
    let bemorId = sorov.params.id;

    if (shifokorId == "") {
        shifokorId = null;
    }

    try {
        let sqlSorov = "UPDATE patients SET first_name=?, last_name=?, date_of_birth=?, gender=?, doctor_id=? WHERE id=?";
        db.prepare(sqlSorov).run(ism, familiya, tugilganSana, jins, shifokorId, bemorId);
        return javob.json({ success: true, message: "Bemor ma'lumotlari muvaffaqiyatli yangilandi" });
    } catch (xato) {
        return javob.json({ success: false, message: "Xatolik: " + xato.message });
    }
});

app.delete('/api/patients/:id', function(sorov, javob) {
    if (sorov.session.user == null || sorov.session.user.role !== 'admin') {
        return javob.status(403).json({ message: "Faqat admin o'chira oladi!" });
    }

    let bemorId = sorov.params.id;
    try {
        db.prepare("DELETE FROM patients WHERE id = ?").run(bemorId);
        return javob.json({ success: true, message: "Bemor o'chirildi" });
    } catch (xato) {
        return javob.json({ success: false, message: "Xatolik: " + xato.message });
    }
});

app.get('/api/patients/:id/full', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }

    let bemorId = sorov.params.id;

    let bemorSorov = `
        SELECT patients.*, doctors.name as doctor_name 
        FROM patients 
        LEFT JOIN doctors ON patients.doctor_id = doctors.id 
        WHERE patients.id = ?
    `;
    let bemor = db.prepare(bemorSorov).get(bemorId);

    let tashxislarSorov = "SELECT * FROM diagnoses WHERE patient_id = ?";
    let tashxislar = db.prepare(tashxislarSorov).all(bemorId);

    return javob.json({ patient: bemor, diagnoses: tashxislar });
});

app.get('/api/diagnoses', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }
    
    if (sorov.session.user.role === 'qabulxona') {
        return javob.json([]); 
    }

    let qidiruvSozi = sorov.query.search;
    if (qidiruvSozi == null) {
        qidiruvSozi = "";
    }
    
    let sqlSorov = `
        SELECT diagnoses.*, patients.first_name, patients.last_name 
        FROM diagnoses 
        JOIN patients ON diagnoses.patient_id = patients.id 
        WHERE diagnoses.icd_code LIKE ? OR diagnoses.description LIKE ?
    `;
    let tashxislar = db.prepare(sqlSorov).all('%' + qidiruvSozi + '%', '%' + qidiruvSozi + '%');
    
    return javob.json(tashxislar);
});

app.post('/api/diagnoses', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }
    
    let rol = sorov.session.user.role;
    if (rol !== 'admin' && rol !== 'shifokor') {
        return javob.status(403).json({ message: "Faqat admin yoki shifokor ruxsat etilgan!" });
    }

    let bemorId = sorov.body.patient_id;
    let kasallikKodi = sorov.body.icd_code;
    let tavsif = sorov.body.description;
    let ogirlik = sorov.body.severity;
    let sana = sorov.body.diagnosed_date;

    try {
        let sqlSorov = "INSERT INTO diagnoses (patient_id, icd_code, description, severity, diagnosed_date) VALUES (?, ?, ?, ?, ?)";
        db.prepare(sqlSorov).run(bemorId, kasallikKodi, tavsif, ogirlik, sana);
        return javob.json({ success: true, message: "Tashxis qo'shildi" });
    } catch (xato) {
        return javob.json({ success: false, message: "Xatolik: " + xato.message });
    }
});

app.put('/api/diagnoses/:id', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }
    
    let rol = sorov.session.user.role;
    if (rol !== 'admin' && rol !== 'shifokor') {
        return javob.status(403).json({ message: "Ruxsat yo'q!" });
    }

    let bemorId = sorov.body.patient_id;
    let kasallikKodi = sorov.body.icd_code;
    let tavsif = sorov.body.description;
    let ogirlik = sorov.body.severity;
    let sana = sorov.body.diagnosed_date;
    let tashxisId = sorov.params.id;

    try {
        let sqlSorov = "UPDATE diagnoses SET patient_id=?, icd_code=?, description=?, severity=?, diagnosed_date=? WHERE id=?";
        db.prepare(sqlSorov).run(bemorId, kasallikKodi, tavsif, ogirlik, sana, tashxisId);
        return javob.json({ success: true, message: "Tashxis yangilandi" });
    } catch (xato) {
        return javob.json({ success: false, message: "Xatolik: " + xato.message });
    }
});

app.delete('/api/diagnoses/:id', function(sorov, javob) {
    if (sorov.session.user == null || sorov.session.user.role !== 'admin') {
        return javob.status(403).json({ message: "Faqat admin o'chira oladi!" });
    }

    let tashxisId = sorov.params.id;
    try {
        db.prepare("DELETE FROM diagnoses WHERE id = ?").run(tashxisId);
        return javob.json({ success: true, message: "Tashxis o'chirildi" });
    } catch (xato) {
        return javob.json({ success: false, message: "Xatolik: " + xato.message });
    }
});

app.get('/api/dashboard', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }

    let shifokorlarSoni = db.prepare("SELECT COUNT(*) as soni FROM doctors").get().soni;
    let bemorlarSoni = db.prepare("SELECT COUNT(*) as soni FROM patients").get().soni;
    let qabullarSoni = db.prepare("SELECT COUNT(*) as soni FROM appointments").get().soni;
    let yollanmalarSoni = db.prepare("SELECT COUNT(*) as soni FROM referrals").get().soni;

    return javob.json({
        shifokorlar: shifokorlarSoni,
        bemorlar: bemorlarSoni,
        qabullar: qabullarSoni,
        yollanmalar: yollanmalarSoni
    });
});

app.get('/api/appointments', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }

    let qidiruvSozi = sorov.query.search;
    if (qidiruvSozi == null) {
        qidiruvSozi = "";
    }

    let sqlSorov = `
        SELECT appointments.*, 
               patients.first_name, patients.last_name, 
               doctors.name as doctor_name 
        FROM appointments 
        JOIN patients ON appointments.patient_id = patients.id 
        JOIN doctors ON appointments.doctor_id = doctors.id 
        WHERE patients.first_name LIKE ? OR patients.last_name LIKE ?
    `;
    try {
        let qabullar = db.prepare(sqlSorov).all('%' + qidiruvSozi + '%', '%' + qidiruvSozi + '%');
        return javob.json(qabullar);
    } catch(e) {
        return javob.json([]);
    }
});

app.post('/api/appointments', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }

    let bemorId = sorov.body.patient_id;
    let shifokorId = sorov.body.doctor_id;
    let turi = sorov.body.type;
    let sana = sorov.body.appointment_date;
    let holat = sorov.body.status;

    try {
        let sqlSorov = "INSERT INTO appointments (patient_id, doctor_id, type, appointment_date, status) VALUES (?, ?, ?, ?, ?)";
        db.prepare(sqlSorov).run(bemorId, shifokorId, turi, sana, holat);
        return javob.json({ success: true, message: "Qabul belgilandi" });
    } catch (xato) {
        return javob.json({ success: false, message: xato.message });
    }
});

app.delete('/api/appointments/:id', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }

    let qabulId = sorov.params.id;
    try {
        db.prepare("DELETE FROM appointments WHERE id = ?").run(qabulId);
        return javob.json({ success: true, message: "Qabul o'chirildi" });
    } catch(xato) {
        return javob.json({ success: false, message: xato.message });
    }
});

app.get('/api/referrals', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }

    let qidiruvSozi = sorov.query.search;
    if (qidiruvSozi == null) {
        qidiruvSozi = "";
    }

    let sqlSorov = `
        SELECT referrals.*, 
               patients.first_name, patients.last_name, 
               doctors.name as doctor_name 
        FROM referrals 
        JOIN patients ON referrals.patient_id = patients.id 
        JOIN doctors ON referrals.from_doctor_id = doctors.id 
        WHERE patients.first_name LIKE ? OR patients.last_name LIKE ?
    `;
    try {
        let yollanmalar = db.prepare(sqlSorov).all('%' + qidiruvSozi + '%', '%' + qidiruvSozi + '%');
        return javob.json(yollanmalar);
    } catch(e) {
        return javob.json([]);
    }
});

app.post('/api/referrals', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }

    let bemorId = sorov.body.patient_id;
    let shifokorId = sorov.body.from_doctor_id;
    let bolim = sorov.body.to_department;
    let sabab = sorov.body.reason;
    let sana = sorov.body.referral_date;

    try {
        let sqlSorov = "INSERT INTO referrals (patient_id, from_doctor_id, to_department, reason, referral_date) VALUES (?, ?, ?, ?, ?)";
        db.prepare(sqlSorov).run(bemorId, shifokorId, bolim, sabab, sana);
        return javob.json({ success: true, message: "Yo'llanma yozildi" });
    } catch(xato) {
        return javob.json({ success: false, message: xato.message });
    }
});

app.delete('/api/referrals/:id', function(sorov, javob) {
    if (sorov.session.user == null) {
        return javob.status(401).json({ message: "Siz tizimga kirmagansiz!" });
    }

    let yollanmaId = sorov.params.id;
    try {
        db.prepare("DELETE FROM referrals WHERE id = ?").run(yollanmaId);
        return javob.json({ success: true, message: "Yo'llanma o'chirildi" });
    } catch(xato) {
        return javob.json({ success: false, message: xato.message });
    }
});

const PORT = 3000;
app.listen(PORT, function() {
    console.log("Server ishga tushdi: http://localhost:" + PORT);
});

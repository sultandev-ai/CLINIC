let joriyFoydalanuvchi = null;
let shifokorOynasi, bemorOynasi, tashxisOynasi, bemorProfiliOynasi, qabulOynasi, yollanmaOynasi;

window.onload = async function() {
    shifokorOynasi = new bootstrap.Modal(document.getElementById('doctorModal'));
    bemorOynasi = new bootstrap.Modal(document.getElementById('patientModal'));
    tashxisOynasi = new bootstrap.Modal(document.getElementById('diagnosisModal'));
    bemorProfiliOynasi = new bootstrap.Modal(document.getElementById('patientProfileModal'));
    qabulOynasi = new bootstrap.Modal(document.getElementById('appointmentModal'));
    yollanmaOynasi = new bootstrap.Modal(document.getElementById('referralModal'));

    if(localStorage.getItem('rememberedUsername')) {
        let savedUser = localStorage.getItem('rememberedUsername');
        document.getElementById('username').value = savedUser;
        document.getElementById('remember-me').checked = true;
    }

    setInterval(tizimVaqtiniYangilash, 1000);
    tizimVaqtiniYangilash();

    await avtorizatsiyaniTekshirish();
}

function tizimVaqtiniYangilash() {
    let vaqtJoyi = document.getElementById('system-time');
    if(vaqtJoyi) {
        let hozir = new Date();
        let soat = hozir.getHours().toString().padStart(2, '0');
        let minut = hozir.getMinutes().toString().padStart(2, '0');
        let sekund = hozir.getSeconds().toString().padStart(2, '0');
        vaqtJoyi.textContent = soat + ":" + minut + ":" + sekund;
    }
}

function parolniKorsatish() {
    let parolInput = document.getElementById('password');
    let ikonka = document.querySelector('#toggle-password i');
    if (parolInput.type === "password") {
        parolInput.type = "text";
        ikonka.className = "bi bi-eye-slash";
    } else {
        parolInput.type = "password";
        ikonka.className = "bi bi-eye";
    }
}

function xabarKorsatish(matn, xatolikmi) {
    let xabarQutisi = document.getElementById('alert-message');
    if (xatolikmi === true) {
        xabarQutisi.className = "alert alert-danger show shadow-sm border-0";
        xabarQutisi.style.background = "rgba(220, 38, 38, 0.2)";
        xabarQutisi.style.color = "#f87171";
    } else {
        xabarQutisi.className = "alert alert-success show shadow-sm border-0";
        xabarQutisi.style.background = "rgba(16, 185, 129, 0.2)";
        xabarQutisi.style.color = "#34d399";
    }
    xabarQutisi.textContent = matn;
    setTimeout(function() {
        xabarQutisi.className = "alert d-none";
    }, 3000);
}

async function avtorizatsiyaniTekshirish() {
    try {
        let sorov = await fetch('/api/me');
        if (sorov.ok === true) {
            joriyFoydalanuvchi = await sorov.json();
            dasturQisminiKorsatish();
        } else {
            loginQisminiKorsatish();
        }
    } catch (xato) {
        loginQisminiKorsatish();
    }
}

async function login() {
    let kiritilganLogin = document.getElementById('username').value;
    let kiritilganParol = document.getElementById('password').value;
    let xatolikQutisi = document.getElementById('login-error');
    let eslabQol = document.getElementById('remember-me').checked;

    if (eslabQol === true) {
        localStorage.setItem('rememberedUsername', kiritilganLogin);
    } else {
        localStorage.removeItem('rememberedUsername');
    }

    let sorov = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            username: kiritilganLogin, 
            password: kiritilganParol 
        })
    });

    let javob = await sorov.json();
    
    if (javob.success === true) {
        xatolikQutisi.classList.add('d-none');
        await avtorizatsiyaniTekshirish();
    } else {
        xatolikQutisi.textContent = javob.message;
        xatolikQutisi.classList.remove('d-none');
    }
}

async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    joriyFoydalanuvchi = null;
    loginQisminiKorsatish();
}

function dasturQisminiKorsatish() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('app-section').style.display = 'block';
    
    document.getElementById('current-user-name').textContent = joriyFoydalanuvchi.full_name;
    document.getElementById('current-user-role').textContent = joriyFoydalanuvchi.role.toUpperCase();

    if (joriyFoydalanuvchi.role === 'admin') {
        document.getElementById('btn-add-doctor').style.display = 'block';
    } else {
        document.getElementById('btn-add-doctor').style.display = 'none';
    }

    if (joriyFoydalanuvchi.role === 'admin' || joriyFoydalanuvchi.role === 'qabulxona') {
        document.getElementById('btn-add-patient').style.display = 'block';
    } else {
        document.getElementById('btn-add-patient').style.display = 'none';
    }

    if (joriyFoydalanuvchi.role === 'admin' || joriyFoydalanuvchi.role === 'shifokor') {
        document.getElementById('btn-add-diagnosis').style.display = 'block';
    } else {
        document.getElementById('btn-add-diagnosis').style.display = 'none';
    }

    if (joriyFoydalanuvchi.role === 'qabulxona') {
        document.getElementById('nav-diagnoses').style.display = 'none';
        document.getElementById('btn-add-referral').style.display = 'none';
    } else {
        document.getElementById('nav-diagnoses').style.display = 'block';
        document.getElementById('btn-add-referral').style.display = 'block';
    }

    bolimniKorsatish('dashboard'); 
}

function loginQisminiKorsatish() {
    document.getElementById('login-section').style.display = 'block';
    document.getElementById('app-section').style.display = 'none';
}

function bolimniKorsatish(bolimNomi) {
    document.getElementById('section-dashboard').style.display = 'none';
    document.getElementById('section-doctors').style.display = 'none';
    document.getElementById('section-patients').style.display = 'none';
    document.getElementById('section-diagnoses').style.display = 'none';
    document.getElementById('section-appointments').style.display = 'none';
    document.getElementById('section-referrals').style.display = 'none';
    document.getElementById('section-emergency').style.display = 'none';

    document.getElementById('section-' + bolimNomi).style.display = 'block';

    if (bolimNomi === 'dashboard') {
        dashboardStatistikasiniYuklash();
    }
    if (bolimNomi === 'doctors') {
        shifokorlarniYuklash();
    }
    if (bolimNomi === 'patients') {
        bemorlarniYuklash();
    }
    if (bolimNomi === 'diagnoses') {
        tashxislarniYuklash();
    }
    if (bolimNomi === 'appointments') {
        qabullarniYuklash();
    }
    if (bolimNomi === 'referrals') {
        yollanmalarniYuklash();
    }
}

async function dashboardStatistikasiniYuklash() {
    let sorov = await fetch('/api/dashboard');
    let statistika = await sorov.json();

    document.getElementById('dash-doctors').textContent = statistika.shifokorlar;
    document.getElementById('dash-patients').textContent = statistika.bemorlar;
    document.getElementById('dash-appointments').textContent = statistika.qabullar;
    document.getElementById('dash-referrals').textContent = statistika.yollanmalar;
}

async function shifokorlarniYuklash() {
    let qidiruvSozi = document.getElementById('search-doctor').value;
    let qidiruvBolim = document.getElementById('filter-department').value;
    let qidiruvMutaxassislik = document.getElementById('filter-specialty').value;

    let manzil = '/api/doctors?search=' + qidiruvSozi;
    if(qidiruvBolim != "") manzil += '&department=' + qidiruvBolim;
    if(qidiruvMutaxassislik != "") manzil += '&specialty=' + qidiruvMutaxassislik;

    let sorov = await fetch(manzil);
    let shifokorlarMassaivi = await sorov.json();

    let jadvalTanasi = document.getElementById('doctors-tbody');
    jadvalTanasi.innerHTML = '';

    for (let i = 0; i < shifokorlarMassaivi.length; i++) {
        let shifokor = shifokorlarMassaivi[i];
        let tugmalar = "";
        
        if (joriyFoydalanuvchi.role === 'admin') {
            tugmalar = "<button class='btn btn-warning btn-sm' onclick='shifokorniTahrirlash(" + JSON.stringify(shifokor) + ")'>Tahrir</button> " +
                       "<button class='btn btn-danger btn-sm' onclick='shifokorniOchirish(" + shifokor.id + ")'>X</button>";
        } else {
            tugmalar = "<span class='text-muted'>Ruxsat yo'q</span>";
        }

        let holatBadge = "";
        if(shifokor.status === "active") {
            holatBadge = "<span class='badge badge-available'>Available</span>";
        } else {
            holatBadge = "<span class='badge badge-busy'>Busy</span>";
        }

        let qator = "<tr>" +
            "<td>" + shifokor.id + "</td>" +
            "<td class='fw-bold'>" + shifokor.name + "</td>" +
            "<td><span class='badge bg-secondary'>" + shifokor.specialty + "</span></td>" +
            "<td><span class='text-muted'>" + shifokor.department + "</span></td>" +
            "<td>" + holatBadge + "</td>" +
            "<td class='text-end'>" + tugmalar + "</td>" +
        "</tr>";
        
        jadvalTanasi.innerHTML = jadvalTanasi.innerHTML + qator;
    }
}

function yangiShifokorOynasi() {
    document.getElementById('doc_id').value = '';
    document.getElementById('doc_name').value = '';
    document.getElementById('doc_specialty').value = '';
    document.getElementById('doc_department').value = '';
    document.getElementById('doc_phone').value = '';
    document.getElementById('doc_status').value = 'active';
    document.getElementById('doctorModalTitle').textContent = "Yangi Shifokor Qo'shish";
    shifokorOynasi.show();
}

function shifokorniTahrirlash(shifokor) {
    document.getElementById('doc_id').value = shifokor.id;
    document.getElementById('doc_name').value = shifokor.name;
    document.getElementById('doc_specialty').value = shifokor.specialty;
    document.getElementById('doc_department').value = shifokor.department;
    document.getElementById('doc_phone').value = shifokor.phone;
    if(shifokor.status) {
        document.getElementById('doc_status').value = shifokor.status;
    }
    document.getElementById('doctorModalTitle').textContent = "Shifokorni Tahrirlash";
    shifokorOynasi.show();
}

async function shifokorniSaqlash() {
    let shifokorId = document.getElementById('doc_id').value;
    
    let malumotlar = {
        name: document.getElementById('doc_name').value,
        specialty: document.getElementById('doc_specialty').value,
        department: document.getElementById('doc_department').value,
        phone: document.getElementById('doc_phone').value,
        status: document.getElementById('doc_status').value
    };

    let url = "";
    let metod = "";

    if (shifokorId != "") {
        url = '/api/doctors/' + shifokorId;
        metod = 'PUT';
    } else {
        url = '/api/doctors';
        metod = 'POST';
    }

    let sorov = await fetch(url, {
        method: metod,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(malumotlar)
    });

    let javob = await sorov.json();
    shifokorOynasi.hide();
    
    let xatomi = false;
    if (javob.success === false) {
        xatomi = true;
    }
    
    xabarKorsatish(javob.message, xatomi);
    shifokorlarniYuklash();
}

async function shifokorniOchirish(shifokorId) {
    let tasdiq = confirm("Shifokorni o'chirmoqchimisiz?");
    if (tasdiq === true) {
        let sorov = await fetch('/api/doctors/' + shifokorId, { method: 'DELETE' });
        let javob = await sorov.json();
        
        let xatomi = false;
        if (javob.success === false) {
            xatomi = true;
        }
        
        xabarKorsatish(javob.message, xatomi);
        shifokorlarniYuklash();
    }
}

async function bemorlarniYuklash() {
    let qidiruvSozi = document.getElementById('search-patient').value;
    let sorov = await fetch('/api/patients?search=' + qidiruvSozi);
    let bemorlarMassivi = await sorov.json();

    let jadvalTanasi = document.getElementById('patients-tbody');
    jadvalTanasi.innerHTML = '';

    for (let i = 0; i < bemorlarMassivi.length; i++) {
        let bemor = bemorlarMassivi[i];
        
        let jins = "";
        if (bemor.gender === "male") {
            jins = "Erkak";
        } else if (bemor.gender === "female") {
            jins = "Ayol";
        } else {
            jins = "Boshqa";
        }
        
        let tugmalar = "<button class='btn btn-info btn-sm text-white' onclick='bemorProfiliniKorish(" + bemor.id + ")'>Profil</button> ";
        
        if (joriyFoydalanuvchi.role === 'admin' || joriyFoydalanuvchi.role === 'shifokor') {
            tugmalar = tugmalar + "<button class='btn btn-warning btn-sm' onclick='bemorniTahrirlash(" + JSON.stringify(bemor) + ")'>Tahrir</button> ";
        }
        
        if (joriyFoydalanuvchi.role === 'admin') {
            tugmalar = tugmalar + "<button class='btn btn-danger btn-sm' onclick='bemorniOchirish(" + bemor.id + ")'>X</button>";
        }

        let shifokorIsmi = bemor.doctor_name;
        if (shifokorIsmi == null) {
            shifokorIsmi = "<span class='text-muted'>Biriktirilmagan</span>";
        }

        let qator = "<tr>" +
            "<td>" + bemor.id + "</td>" +
            "<td class='fw-bold'>" + bemor.first_name + " " + bemor.last_name + "</td>" +
            "<td>" + bemor.date_of_birth + "</td>" +
            "<td>" + jins + "</td>" +
            "<td>" + shifokorIsmi + "</td>" +
            "<td class='text-end'>" + tugmalar + "</td>" +
        "</tr>";
        
        jadvalTanasi.innerHTML = jadvalTanasi.innerHTML + qator;
    }
}

function yangiBemorOynasi() {
    document.getElementById('pat_id').value = '';
    document.getElementById('pat_first').value = '';
    document.getElementById('pat_last').value = '';
    document.getElementById('pat_dob').value = '';
    document.getElementById('pat_gender').value = 'male';
    document.getElementById('pat_doctor_id').value = '';
    document.getElementById('patientModalTitle').textContent = "Yangi Bemor Qo'shish";
    bemorOynasi.show();
}

function bemorniTahrirlash(bemor) {
    document.getElementById('pat_id').value = bemor.id;
    document.getElementById('pat_first').value = bemor.first_name;
    document.getElementById('pat_last').value = bemor.last_name;
    document.getElementById('pat_dob').value = bemor.date_of_birth;
    document.getElementById('pat_gender').value = bemor.gender;
    
    if (bemor.doctor_id == null) {
        document.getElementById('pat_doctor_id').value = "";
    } else {
        document.getElementById('pat_doctor_id').value = bemor.doctor_id;
    }
    
    document.getElementById('patientModalTitle').textContent = "Bemorni Tahrirlash";
    bemorOynasi.show();
}

async function bemorniSaqlash() {
    let bemorId = document.getElementById('pat_id').value;
    let shifokorIdsi = document.getElementById('pat_doctor_id').value;
    
    if (shifokorIdsi == "") {
        shifokorIdsi = null;
    }

    let malumotlar = {
        first_name: document.getElementById('pat_first').value,
        last_name: document.getElementById('pat_last').value,
        date_of_birth: document.getElementById('pat_dob').value,
        gender: document.getElementById('pat_gender').value,
        doctor_id: shifokorIdsi
    };

    let url = "";
    let metod = "";

    if (bemorId != "") {
        url = '/api/patients/' + bemorId;
        metod = 'PUT';
    } else {
        url = '/api/patients';
        metod = 'POST';
    }

    let sorov = await fetch(url, {
        method: metod,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(malumotlar)
    });

    let javob = await sorov.json();
    bemorOynasi.hide();
    
    let xatomi = false;
    if (javob.success === false) {
        xatomi = true;
    }
    
    xabarKorsatish(javob.message, xatomi);
    bemorlarniYuklash();
}

async function bemorniOchirish(bemorId) {
    let tasdiq = confirm("Bemorni o'chirsangiz barcha ma'lumotlari ketadi. Tasdiqlaysizmi?");
    if (tasdiq === true) {
        let sorov = await fetch('/api/patients/' + bemorId, { method: 'DELETE' });
        let javob = await sorov.json();
        
        let xatomi = false;
        if (javob.success === false) {
            xatomi = true;
        }
        
        xabarKorsatish(javob.message, xatomi);
        bemorlarniYuklash();
    }
}

async function bemorProfiliniKorish(bemorId) {
    let sorov = await fetch('/api/patients/' + bemorId + '/full');
    let javob = await sorov.json();

    let bemor = javob.patient;
    document.getElementById('prof_name').textContent = bemor.first_name + ' ' + bemor.last_name;
    document.getElementById('prof_dob').textContent = bemor.date_of_birth;
    
    if (bemor.gender === "male") {
        document.getElementById('prof_gender').textContent = "Erkak";
    } else {
        document.getElementById('prof_gender').textContent = "Ayol";
    }

    if (bemor.doctor_name != null) {
        document.getElementById('prof_doctor').innerHTML = "<b>" + bemor.doctor_name + "</b>";
    } else {
        document.getElementById('prof_doctor').innerHTML = "<i class='text-muted'>Yo'q</i>";
    }

    let royxat = document.getElementById('prof_diagnoses');
    royxat.innerHTML = '';
    
    let tashxislarMassivi = javob.diagnoses;

    if (tashxislarMassivi.length === 0) {
        royxat.innerHTML = "<li class='list-group-item text-muted'>Hali tashxis qo'yilmagan.</li>";
    } else {
        for (let i = 0; i < tashxislarMassivi.length; i++) {
            let tashxis = tashxislarMassivi[i];
            
            let htmlQator = "<li class='list-group-item'>" +
                "<span class='badge badge-" + tashxis.severity + "'>" + tashxis.icd_code + "</span>" +
                " <b>" + tashxis.description + "</b> <br>" +
                "<small class='text-muted'>Sana: " + tashxis.diagnosed_date + "</small>" +
            "</li>";
            
            royxat.innerHTML = royxat.innerHTML + htmlQator;
        }
    }

    bemorProfiliOynasi.show();
}

async function tashxislarniYuklash() {
    let qidiruvSozi = document.getElementById('search-diagnosis').value;
    let sorov = await fetch('/api/diagnoses?search=' + qidiruvSozi);
    let tashxislarMassivi = await sorov.json();

    let jadvalTanasi = document.getElementById('diagnoses-tbody');
    jadvalTanasi.innerHTML = '';

    for (let i = 0; i < tashxislarMassivi.length; i++) {
        let tashxis = tashxislarMassivi[i];
        let tugmalar = "";
        
        if (joriyFoydalanuvchi.role === 'admin' || joriyFoydalanuvchi.role === 'shifokor') {
            tugmalar = tugmalar + "<button class='btn btn-warning btn-sm' onclick='tashxisniTahrirlash(" + JSON.stringify(tashxis) + ")'>Tahrir</button> ";
        }
        if (joriyFoydalanuvchi.role === 'admin') {
            tugmalar = tugmalar + "<button class='btn btn-danger btn-sm' onclick='tashxisniOchirish(" + tashxis.id + ")'>X</button>";
        }

        if (tugmalar === "") {
            tugmalar = "-";
        }

        let qator = "<tr>" +
            "<td>" + tashxis.id + "</td>" +
            "<td class='fw-bold'>" + tashxis.first_name + " " + tashxis.last_name + "</td>" +
            "<td><span class='badge bg-secondary'>" + tashxis.icd_code + "</span></td>" +
            "<td>" + tashxis.description + "</td>" +
            "<td><span class='badge badge-" + tashxis.severity + "'>" + tashxis.severity.toUpperCase() + "</span></td>" +
            "<td>" + tashxis.diagnosed_date + "</td>" +
            "<td class='text-end'>" + tugmalar + "</td>" +
        "</tr>";
        
        jadvalTanasi.innerHTML = jadvalTanasi.innerHTML + qator;
    }
}

function yangiTashxisOynasi() {
    document.getElementById('diag_id').value = '';
    document.getElementById('diag_pat_id').value = '';
    document.getElementById('diag_icd').value = '';
    document.getElementById('diag_desc').value = '';
    document.getElementById('diag_severity').value = 'mild';
    
    let bugun = new Date().toISOString().split('T')[0];
    document.getElementById('diag_date').value = bugun;
    
    document.getElementById('diagnosisModalTitle').textContent = "Yangi Tashxis Qo'shish";
    tashxisOynasi.show();
}

function tashxisniTahrirlash(tashxis) {
    document.getElementById('diag_id').value = tashxis.id;
    document.getElementById('diag_pat_id').value = tashxis.patient_id;
    document.getElementById('diag_icd').value = tashxis.icd_code;
    document.getElementById('diag_desc').value = tashxis.description;
    document.getElementById('diag_severity').value = tashxis.severity;
    document.getElementById('diag_date').value = tashxis.diagnosed_date;
    document.getElementById('diagnosisModalTitle').textContent = "Tashxisni Tahrirlash";
    tashxisOynasi.show();
}

async function tashxisniSaqlash() {
    let tashxisId = document.getElementById('diag_id').value;
    
    let malumotlar = {
        patient_id: document.getElementById('diag_pat_id').value,
        icd_code: document.getElementById('diag_icd').value,
        description: document.getElementById('diag_desc').value,
        severity: document.getElementById('diag_severity').value,
        diagnosed_date: document.getElementById('diag_date').value
    };

    let url = "";
    let metod = "";

    if (tashxisId != "") {
        url = '/api/diagnoses/' + tashxisId;
        metod = 'PUT';
    } else {
        url = '/api/diagnoses';
        metod = 'POST';
    }

    let sorov = await fetch(url, {
        method: metod,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(malumotlar)
    });

    let javob = await sorov.json();
    tashxisOynasi.hide();
    
    let xatomi = false;
    if (javob.success === false) {
        xatomi = true;
    }
    
    xabarKorsatish(javob.message, xatomi);
    tashxislarniYuklash();
}

async function tashxisniOchirish(tashxisId) {
    let tasdiq = confirm("Tashxisni o'chirishga ishonchingiz komilmi?");
    if (tasdiq === true) {
        let sorov = await fetch('/api/diagnoses/' + tashxisId, { method: 'DELETE' });
        let javob = await sorov.json();
        
        let xatomi = false;
        if (javob.success === false) {
            xatomi = true;
        }
        
        xabarKorsatish(javob.message, xatomi);
        tashxislarniYuklash();
    }
}

async function qabullarniYuklash() {
    let qidiruvSozi = document.getElementById('search-appointment').value;
    let sorov = await fetch('/api/appointments?search=' + qidiruvSozi);
    let qabullarMassivi = await sorov.json();

    let jadvalTanasi = document.getElementById('appointments-tbody');
    jadvalTanasi.innerHTML = '';

    for (let i = 0; i < qabullarMassivi.length; i++) {
        let qabul = qabullarMassivi[i];
        
        let tugmalar = "";
        if (joriyFoydalanuvchi.role === 'admin' || joriyFoydalanuvchi.role === 'qabulxona') {
            tugmalar = "<button class='btn btn-danger btn-sm' onclick='qabulniOchirish(" + qabul.id + ")'>X</button>";
        } else {
            tugmalar = "-";
        }

        let qator = "<tr>" +
            "<td>" + qabul.id + "</td>" +
            "<td class='fw-bold'>" + qabul.first_name + " " + qabul.last_name + "</td>" +
            "<td>" + qabul.doctor_name + "</td>" +
            "<td><span class='badge bg-info'>" + qabul.type + "</span></td>" +
            "<td>" + qabul.appointment_date + "</td>" +
            "<td>" + qabul.status + "</td>" +
            "<td class='text-end'>" + tugmalar + "</td>" +
        "</tr>";
        
        jadvalTanasi.innerHTML = jadvalTanasi.innerHTML + qator;
    }
}

function yangiQabulOynasi() {
    document.getElementById('app_patient_id').value = '';
    document.getElementById('app_doctor_id').value = '';
    document.getElementById('app_type').value = 'Umumiy';
    
    let bugun = new Date().toISOString().split('T')[0];
    document.getElementById('app_date').value = bugun;
    document.getElementById('app_status').value = 'Kutilmoqda';
    
    qabulOynasi.show();
}

async function qabulniSaqlash() {
    let malumotlar = {
        patient_id: document.getElementById('app_patient_id').value,
        doctor_id: document.getElementById('app_doctor_id').value,
        type: document.getElementById('app_type').value,
        appointment_date: document.getElementById('app_date').value,
        status: document.getElementById('app_status').value
    };

    let sorov = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(malumotlar)
    });

    let javob = await sorov.json();
    qabulOynasi.hide();
    
    let xatomi = false;
    if (javob.success === false) {
        xatomi = true;
    }
    
    xabarKorsatish(javob.message, xatomi);
    qabullarniYuklash();
}

async function qabulniOchirish(qabulId) {
    let tasdiq = confirm("Qabulni bekor qilasizmi?");
    if (tasdiq === true) {
        let sorov = await fetch('/api/appointments/' + qabulId, { method: 'DELETE' });
        let javob = await sorov.json();
        
        let xatomi = false;
        if (javob.success === false) {
            xatomi = true;
        }
        
        xabarKorsatish(javob.message, xatomi);
        qabullarniYuklash();
    }
}

async function yollanmalarniYuklash() {
    let qidiruvSozi = document.getElementById('search-referral').value;
    let sorov = await fetch('/api/referrals?search=' + qidiruvSozi);
    let yollanmalarMassivi = await sorov.json();

    let jadvalTanasi = document.getElementById('referrals-tbody');
    jadvalTanasi.innerHTML = '';

    for (let i = 0; i < yollanmalarMassivi.length; i++) {
        let yollanma = yollanmalarMassivi[i];
        
        let tugmalar = "";
        if (joriyFoydalanuvchi.role === 'admin') {
            tugmalar = "<button class='btn btn-danger btn-sm' onclick='yollanmaniOchirish(" + yollanma.id + ")'>X</button>";
        } else {
            tugmalar = "-";
        }

        let qator = "<tr>" +
            "<td>" + yollanma.id + "</td>" +
            "<td class='fw-bold'>" + yollanma.first_name + " " + yollanma.last_name + "</td>" +
            "<td>" + yollanma.doctor_name + "</td>" +
            "<td><span class='badge bg-warning text-dark'>" + yollanma.to_department + "</span></td>" +
            "<td>" + yollanma.reason + "</td>" +
            "<td>" + yollanma.referral_date + "</td>" +
            "<td class='text-end'>" + tugmalar + "</td>" +
        "</tr>";
        
        jadvalTanasi.innerHTML = jadvalTanasi.innerHTML + qator;
    }
}

function yangiYollanmaOynasi() {
    document.getElementById('ref_patient_id').value = '';
    document.getElementById('ref_doctor_id').value = '';
    document.getElementById('ref_department').value = '';
    document.getElementById('ref_reason').value = '';
    
    let bugun = new Date().toISOString().split('T')[0];
    document.getElementById('ref_date').value = bugun;
    
    yollanmaOynasi.show();
}

async function yollanmaniSaqlash() {
    let malumotlar = {
        patient_id: document.getElementById('ref_patient_id').value,
        from_doctor_id: document.getElementById('ref_doctor_id').value,
        to_department: document.getElementById('ref_department').value,
        reason: document.getElementById('ref_reason').value,
        referral_date: document.getElementById('ref_date').value
    };

    let sorov = await fetch('/api/referrals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(malumotlar)
    });

    let javob = await sorov.json();
    yollanmaOynasi.hide();
    
    let xatomi = false;
    if (javob.success === false) {
        xatomi = true;
    }
    
    xabarKorsatish(javob.message, xatomi);
    yollanmalarniYuklash();
}

async function yollanmaniOchirish(yollanmaId) {
    let tasdiq = confirm("Yo'llanmani o'chirasizmi?");
    if (tasdiq === true) {
        let sorov = await fetch('/api/referrals/' + yollanmaId, { method: 'DELETE' });
        let javob = await sorov.json();
        
        let xatomi = false;
        if (javob.success === false) {
            xatomi = true;
        }
        
        xabarKorsatish(javob.message, xatomi);
        yollanmalarniYuklash();
    }
}

# BACKEND'İN PROJEDEKİ ROLÜ VE İŞLEVLERİ

## 🎯 BACKEND NEDİR VE NEDEN GEREKLİ?

Backend, **sunucu tarafında çalışan** ve **veritabanı ile frontend arasında köprü görevi gören** bir sistemdir. Frontend (React) sadece görsel arayüzü gösterirken, backend tüm **iş mantığı, veri işleme, güvenlik ve veritabanı işlemlerini** yönetir.

---

## 📋 BACKEND'İN SORUMLULUKLARI

### 1. 🔐 **GÜVENLİK VE KİMLİK DOĞRULAMA (Authentication & Authorization)**

#### A) Kullanıcı Kayıt ve Giriş
- **`POST /api/auth/register`**: Yeni kullanıcı kaydı
  - Şifreyi hash'ler (bcrypt ile)
  - Email kontrolü yapar (tekrar kayıt engelleme)
  - JWT token oluşturur
  - Validasyon yapar (şifre uzunluğu, email formatı, rol kontrolü)

- **`POST /api/auth/login`**: Kullanıcı girişi
  - Email ve şifre kontrolü
  - Şifre karşılaştırma (hash'lenmiş şifre ile)
  - JWT token oluşturur ve döner

#### B) Token Doğrulama (Middleware)
- **`authenticate` middleware**: Her istekte token kontrolü yapar
  - Token geçerli mi?
  - Token süresi dolmuş mu?
  - Kullanıcı bilgilerini `req.user`'a ekler

#### C) Rol Bazlı Yetkilendirme
- Admin, Employee, Guest rolleri
- Her endpoint'te rol kontrolü yapılır
- Örnek: Sadece admin görev oluşturabilir

---

### 2. 💾 **VERİTABANI YÖNETİMİ**

#### A) Veritabanı Modelleri (Models)
Backend 5 ana model yönetir:

1. **User Model**:
   - Kullanıcı bilgileri (name, email, password, role)
   - Şifre hash'leme (bcrypt)
   - Şifre karşılaştırma metodu

2. **Employee Model**:
   - Çalışan bilgileri (employeeId, name, surname, photo, department, position, phone, email)

3. **Appointment Model**:
   - Randevu bilgileri (date, time, notes, status, userId, adminId)

4. **Task Model**:
   - Görev bilgileri (title, description, priority, status, dueDate, assignedToId, createdById)

5. **CompanyLocation Model**:
   - Şirket konumu (name, address, latitude, longitude, isActive)

#### B) Veritabanı İşlemleri
- **Sequelize ORM** kullanarak SQLite veritabanına bağlanır
- Tabloları otomatik oluşturur (sync)
- CRUD işlemleri (Create, Read, Update, Delete)
- İlişkileri yönetir (User-Task, User-Appointment)

---

### 3. 🌐 **API ENDPOİNTLERİ (REST API)**

Backend, frontend'in ihtiyaç duyduğu tüm verileri sağlayan API endpoint'leri sunar:

#### A) **Auth Endpoints** (`/api/auth`)
- `POST /register` - Kullanıcı kaydı
- `POST /login` - Kullanıcı girişi

#### B) **Employee Endpoints** (`/api/employees`)
- `GET /` - Tüm çalışanları listele (arama, filtreleme ile)
- `GET /:id` - Çalışan detayı
- `POST /` - Yeni çalışan ekle (sadece admin)
- `PUT /:id` - Çalışan güncelle (sadece admin)
- `DELETE /:id` - Çalışan sil (sadece admin)

#### C) **Appointment Endpoints** (`/api/appointments`)
- `GET /` - Randevuları listele (rol bazlı filtreleme)
- `GET /available` - Müsait saatleri getir (tarih bazlı)
- `POST /` - Yeni randevu oluştur (çalışan/misafir)
- `PUT /:id` - Randevu durumunu güncelle (sadece admin)
- `DELETE /:id` - Randevu sil

#### D) **Task Endpoints** (`/api/tasks`)
- `GET /` - Görevleri listele (filtreleme: status, priority, search)
- `GET /:id` - Görev detayı
- `POST /` - Yeni görev oluştur (sadece admin)
- `PUT /:id` - Görev güncelle
- `DELETE /:id` - Görev sil (sadece admin)

#### E) **Location Endpoints** (`/api/location`)
- `GET /` - Şirket konumunu getir
- `PUT /` - Şirket konumunu güncelle (sadece admin)

---

### 4. 🧠 **İŞ MANTIĞI (Business Logic)**

Backend, frontend'in yapamayacağı karmaşık işlemleri yapar:

#### A) Randevu Çakışma Kontrolü
```javascript
// Aynı tarih ve saatte başka randevu var mı?
const existingAppointment = await Appointment.findOne({
  where: { date, time, status: ["pending", "approved"] }
});
```

#### B) Müsait Saat Hesaplama
- Çalışma saatleri: 09:00 - 17:00
- 30 dakikalık aralıklar
- Dolu saatleri filtreler
- Müsait saatleri döner

#### C) Rol Bazlı Veri Filtreleme
- Admin: Tüm görevleri görür
- Employee: Sadece kendisine atanan görevleri görür
- Guest: Görev göremez

#### D) Veri Sıralama
- Görevler: Öncelik → Son Tarih → Oluşturulma Tarihi
- Randevular: Tarih → Saat

---

### 5. ✅ **VALIDASYON VE HATA YÖNETİMİ**

#### A) Girdi Validasyonu
- Email formatı kontrolü
- Şifre uzunluğu kontrolü (min 6 karakter)
- Zorunlu alan kontrolü
- Rol kontrolü (admin, employee, guest)

#### B) Hata Yönetimi
- Try-catch blokları
- Anlamlı hata mesajları
- HTTP status kodları (200, 201, 400, 401, 403, 404, 500)

---

### 6. 🔗 **CORS (Cross-Origin Resource Sharing)**

Backend, frontend'in farklı porttan (5173) istek yapmasına izin verir:
```javascript
app.use(cors());
```

---

## 🔄 FRONTEND-BACKEND İLETİŞİMİ

### Örnek Senaryo: Randevu Oluşturma

1. **Frontend**: Kullanıcı formu doldurur ve "Oluştur" butonuna tıklar
2. **Frontend**: `POST /api/appointments` isteği gönderir (JWT token ile)
3. **Backend**: 
   - Token'ı doğrular (authenticate middleware)
   - Rol kontrolü yapar (admin olamaz)
   - Çakışma kontrolü yapar
   - Veritabanına kaydeder
   - Başarılı yanıt döner
4. **Frontend**: Başarı mesajı gösterir, listeyi yeniler

---

## 📊 VERİ AKIŞI

```
Frontend (React) 
    ↓ HTTP Request (JSON)
Backend (Express.js)
    ↓ Sequelize ORM
SQLite Database
    ↓ Response (JSON)
Backend
    ↓ HTTP Response
Frontend
```

---

## 🎯 ÖZET: BACKEND NE YAPIYOR?

1. ✅ **Güvenlik**: Şifre hash'leme, JWT token, rol kontrolü
2. ✅ **Veritabanı**: Tüm veri işlemleri (CRUD)
3. ✅ **API**: Frontend'e veri sağlama
4. ✅ **İş Mantığı**: Çakışma kontrolü, filtreleme, sıralama
5. ✅ **Validasyon**: Girdi kontrolü ve hata yönetimi
6. ✅ **Yetkilendirme**: Rol bazlı erişim kontrolü

**Backend olmadan frontend hiçbir şey yapamaz!** Çünkü:
- Veritabanına erişemez
- Kullanıcı doğrulaması yapamaz
- Güvenli işlem yapamaz
- İş mantığını uygulayamaz

Backend, **projenin beyni ve kalbi**dir! 🧠❤️


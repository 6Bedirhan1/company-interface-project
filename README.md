# Şirket Arayüzü Uygulaması

Modern bir şirket yönetim sistemi uygulaması. Yönetici, Çalışan ve Misafir rollerine sahip kullanıcılar için tasarlanmıştır.

## Özellikler

- ✅ **3 Farklı Kullanıcı Rolü**: Yönetici, Çalışan, Misafir
- ✅ **Güvenli Kimlik Doğrulama**: JWT token ve bcrypt ile şifre hashleme
- ✅ **Çalışan Yönetimi**: Çalışan bilgileri, fotoğraflar, arama ve filtreleme
- ✅ **Randevu Sistemi**: Çakışma kontrolü, müsait saat gösterimi
- ✅ **Görev Yönetimi**: Öncelik, son tarih, filtreleme, arama
- ✅ **Google Maps Entegrasyonu**: Şirket konumu ve yol tarifi
- ✅ **Dinamik Arayüz Düzenleme**: Menü konumu, buton stilleri, menü öğeleri düzenleme
- ✅ **Modern UI/UX**: Tailwind CSS ile responsive tasarım
- ✅ **Veri Kalıcılığı**: SQLite veritabanı

## Kurulum

### Gereksinimler

- Node.js (v14 veya üzeri)
- npm veya yarn

### Backend Kurulumu

```bash
cd backend
npm install
npm start
```

Backend `http://localhost:5000` adresinde çalışacaktır.

### Frontend Kurulumu

```bash
cd frontend
npm install
npm run dev
```

Frontend `http://localhost:5173` adresinde çalışacaktır (Vite default portu).



## Kullanım

### İlk Kullanıcı Oluşturma

1. Uygulamayı açın ve "Kayıt Ol" butonuna tıklayın
2. Ad, e-posta, şifre ve rol bilgilerinizi girin
3. Kayıt olduktan sonra otomatik olarak giriş yapacaksınız

### Rol Bazlı Yetkiler

#### Yönetici (Admin)

- Tüm çalışanları görüntüleme, ekleme, düzenleme, silme
- Randevuları onaylama/reddetme
- Görev oluşturma ve atama
- Şirket konumunu düzenleme
- Arayüz düzenleme (menü konumu, buton stilleri)

#### Çalışan (Employee)

- Çalışan listesini görüntüleme
- Yöneticiye randevu talep etme
- Kendisine atanan görevleri görüntüleme ve tamamlama
- Şirket konumunu görüntüleme

#### Misafir (Guest)

- Çalışan listesini görüntüleme
- Yöneticiye randevu talep etme
- Şirket konumunu görüntüleme

## Proje Yapısı

```
company-interface-project/
├── backend/
│   ├── models/          # Veritabanı modelleri
│   ├── routes/          # API route'ları
│   ├── middleware/      # Authentication middleware
│   ├── database.js      # Sequelize konfigürasyonu
│   └── index.js         # Server dosyası
├── frontend/
│   ├── src/
│   │   ├── components/  # React bileşenleri
│   │   ├── context/     # Context API (Auth, Layout)
│   │   ├── pages/       # Sayfa bileşenleri
│   │   └── services/    # API servisleri
│   └── ...
└── README.md
```

## Teknolojiler

### Backend

- Node.js
- Express.js
- Sequelize (ORM)
- SQLite
- JWT (jsonwebtoken)
- bcryptjs

### Frontend

- React
- React Router
- Tailwind CSS
- Context API (State Management)

## Önemli Notlar

- Veritabanı otomatik olarak oluşturulur (`database.sqlite`)
- Şifreler bcrypt ile hash'lenir (güvenlik)
- JWT token'lar 7 gün geçerlidir
- Tüm API endpoint'leri authentication gerektirir
- Randevu çakışma kontrolü otomatik yapılır
- Arayüz ayarları localStorage'da saklanır
# Sistem Laboratuvarı — Eğitmen Kullanım ve Teknik Rehber

Bu belge, canlı derste sistemi kullanacak eğitmen için hızlı kullanım adımlarını ve uygulamanın teknik yapısına dair kısa, sistematik bir açıklamayı içerir.

## 1. Canlı site ve erişim

- Canlı site: <https://system-int.vercel.app>
- Eğitmen paneli: <https://system-int.vercel.app/teacher>
- Öğrenci katılımı: <https://system-int.vercel.app/student>
- Desteklenen kullanım: güncel Chrome, Edge veya Safari; öğrenciler telefondan katılabilir.

Yönetici kullanıcı adı ve parola bu dosyaya yazılmamıştır. Parolayı ayrı ve güvenli bir kanaldan, yalnızca yetkili eğitmene iletin. Parolayı sınıf ekranında, ortak sohbetlerde veya ekran görüntülerinde göstermeyin.

## 2. Dersten önce

1. Eğitmen panelini açın ve yönetici hesabıyla giriş yapın.
2. **Canlı oturum oluştur** bölümünde ders başlığını yazıp **Oturumu başlat** düğmesine basın.
3. Açılan oturum ekranındaki altı haneli PIN’i veya QR kodu öğrencilere paylaşın.
4. Projeksiyon kullanıyorsanız oturum ekranını sınıfa yansıtın; PIN ve QR alanı sağdaki katılım kartında bulunur.
5. Öğrenci sayısının panele yansımasını bekleyin. Öğrenci kartlarında ad, okul numarası ve canlı durum görünür.

## 3. Öğrencinin katılımı

Öğrenci `Öğrenci girişi` ekranında:

1. Altı haneli oturum PIN’ini girer.
2. Okul numarasını girer.
3. Ad soyadını girer.
4. Bir avatar seçip **Derse katıl** düğmesine basar.

Katılım tamamlandığında öğrenci bekleme ekranına geçer. Öğretmen modülü başlatmadan oyun açılmaz. Aynı okul numarasıyla yeniden katılım, mevcut öğrenci profilini ve ilerlemesini koruyacak şekilde ele alınır.

## 4. Modül çalıştırma akışı

1. Öğretmen panelindeki hafta sekmelerinden dersi seçin.
2. İlgili modülün **Başlat** düğmesine basın.
3. Öğrenci ekranlarında kısa başlangıç geri sayımı gösterilir; geri sayım tamamlanınca modül açılır.
4. Öğrenciler cevaplarını verir. Öğretmen panelindeki canlı öğrenci kartlarından bekleyen, çözen ve tamamlayan öğrencileri izleyebilirsiniz.
5. Gerektiğinde **Bitir & Sonuçları Açıkla** düğmesiyle turu kapatın.
6. Tur kapandıktan sonra **Sonuçları Gör** düğmesiyle o oynanışın sıralamasını açın.
7. Yeni tur gerekiyorsa modül satırındaki **Tekrar Başlat** düğmesini kullanın.

Sonuçlar açıklanmadan öğrencilerin puan ve sıralama bilgileri gizli tutulur. Öğrenci, sonuç gösterimi sonrasında isteğe bağlı kısa geri bildirim anketini doldurabilir veya atlayabilir.

## 5. Desteklenen haftalar ve modüller

Panelde mevcut içerikler hafta seçicisi üzerinden açılır. Kod tabanında aktif olarak yönlendirilen haftalar şunlardır:

- **Hafta 1:** Sistemi Kur, İlişki Ağını Çalıştır, Kara Kutuyu Aç, Sistem Türlerini Eşleştir, İlişki Balonlarını Patlat
- **Hafta 3:** Süreç Hiyerarşisi, Kara Kutuda Eksik Adım, Akış Diyagramı Sembolleri
- **Hafta 4:** Fabrikayı Dönüştür, Patronun Yaklaşımını Bul, Sistem Nedir, Ne Değildir?
- **Hafta 5:** Gecikmenin İzinde, Sorun Avcısı, Denge Ustası
- **Hafta 6:** Akış Operasyonu, Simülasyon Tamircisi, Model Ajansı
- **Hafta 7:** Döngü İşaretle, Stok Yarışı, Grafiğin Devamını Çiz
- **Hafta 8:** Kriz Toplantısı, Kanıt Pazarı
- **Hafta 9:** Etki Zinciri, Kriter Eleği
- **Hafta 10:** Hata Avı, Kayıp Peşinde
- **Hafta 11:** Yatırım Terazisi, Kalite Kapısı

Diğer haftalar panelde hazırlık aşamasında olarak gösterilir. Modül başlatma, bitirme ve tekrar başlatma işlemleri yalnızca aktif içerikler için yapılabilir.

## 6. Puan, hız bonusu ve sonuçlar

- Her modül kendi oyun motoruna göre temel puanı üretir; toplam değerlendirme 100 puanlık sistemle uyumludur.
- Hız bonusu modülün yapılandırmasına bağlıdır ve sonuç ekranında temel puandan ayrı gösterilir.
- Sonuç ekranındaki **Bu tur** değeri o oynanışın puanını, **Oturum toplamı** ise öğrencinin oturum boyunca biriken puanını gösterir.
- Aynı modül turu için ikinci bir gönderim yeni puan üretmez; veritabanı RPC’si tekil gönderimi korur.
- Öğrenci modül sırasında ayrılırsa taslak ilerleme kaydedilir. Aynı oturum ve tur yeniden açıldığında uygun modüller kaldığı yerden devam eder.

## 7. Sorun giderme

### Öğrenci PIN ile katılamıyor

- PIN’in altı hane olduğundan emin olun.
- Öğrencinin okul numarası ve ad soyadı boş olmamalıdır.
- Oturumun öğretmen panelinde hâlâ açık olduğunu kontrol edin.
- Geçici ağ/veritabanı yoğunluğunda birkaç saniye sonra tekrar deneyin.

### Öğrenci panelde görünmüyor

- Öğrencinin katılım formunu başarıyla gönderdiğini kontrol edin.
- Öğretmen oturum ekranını yenileyin; canlı liste periyodik olarak güncellenir.
- Aynı okul numarası daha önce kullanıldıysa mevcut öğrenci kaydı güncellenerek dönebilir.

### Modül öğrencide açılmıyor

- Öğretmenin doğru hafta ve modülü seçtiğini kontrol edin.
- Modülün başlangıç geri sayımının tamamlanmasını bekleyin.
- Öğrenci sayfasını yenileyin; oturum ve modül durumu yeniden alınır.

### Sonuç görünmüyor

- Öğretmen önce modülü bitirmeli, ardından **Sonuçları Gör** düğmesine basmalıdır.
- Sonuç ekranında yalnızca mevcut tur ve mevcut modülün gönderimleri gösterilir.

### Parola veya erişim sorunu

- Yönetici parolasını ortak ekranlarda paylaşmayın.
- Sekme kapandığında öğretmen yetkisi yeniden doğrulanır; bu beklenen güvenlik davranışıdır.
- Sorun devam ederse yetkili kişi parolayı güvenli kanaldan yeniden iletmeli veya sunucu ortam değişkenlerindeki hesabı güncellemelidir.

## 8. Teknik yapı özeti

### Teknoloji yığını

- **Next.js App Router + React + TypeScript:** sayfa yönlendirme, sunucu/istemci bileşenleri ve uygulama kabuğu.
- **Framer Motion:** modül animasyonları ve giriş geri sayımı.
- **Lucide React / SVG:** arayüz ikonları ve modül çizimleri.
- **Supabase:** oturum, öğrenci, profil, taslak, gönderim, geri bildirim ve sıralama verileri.
- **Vercel:** `main` dalından üretim dağıtımı.

### Klasör haritası

```text
src/app/
  page.tsx                         Ana sayfa
  teacher/page.tsx                 Eğitmen girişi ve oturum listesi
  teacher/session/[pin]/page.tsx   Canlı eğitmen/projeksiyon paneli
  student/page.tsx                 Öğrenci katılım formu
  student/play/[pin]/page.tsx      Öğrenci oyun kabı ve modül yönlendirme
  api/teacher/                     Eğitmen doğrulama ve sahiplik kontrollü API’ler

src/components/
  common/                           Navbar, geri sayım, QR ve ortak demo bileşenleri
  teacher/                          Hafta/modül seçici, canlı öğrenci listesi, liderlik
  student/                          Öğrenci geri bildirim anketi
  modules/                          Haftalara ve modüllere ayrılmış oyun bileşenleri

src/lib/
  session.ts                        Öğrenci katılımı, durum, taslak ve gönderim RPC çağrıları
  teacherApi.ts                     Eğitmen paneli istemci API katmanı
  teacherAuthServer.ts              Sunucu tarafı eğitmen doğrulaması ve imzalı token
  teacherApiServer.ts               Eğitmen sahipliği ve oturum yetkilendirmesi
  supabase.ts / supabaseAdmin.ts    İstemci ve sunucu Supabase bağlantıları
  i18n/                             Türkçe/İngilizce sözlük ve dil bağlamı

supabase/migrations/                 Veritabanı şeması, RPC’ler ve güvenlik politikaları
scripts/                             i18n, modül, replay ve yük testi doğrulayıcıları
public/                              Görsel ve statik varlıklar
```

### Temel veri akışı

```text
Öğretmen girişi
  → /api/teacher/auth
  → sekme kapsamlı imzalı öğretmen token’ı
  → /api/teacher/sessions ve /module
  → Supabase sessions / students / submissions

Öğrenci katılımı
  → join_session_student RPC
  → /student/play/[pin]
  → get_student_game_state RPC
  → modül bileşeni
  → save_module_draft / submit_module_once RPC
  → geri bildirim ve sıralama
```

### Eğitmen API uçları

- `POST /api/teacher/auth`: kullanıcı adı ve parolayı doğrular, imzalı token döndürür.
- `GET /api/teacher/auth`: mevcut token’ı doğrular.
- `GET /api/teacher/sessions`: eğitmenin oturumlarını veya PIN ile oturum ayrıntılarını getirir.
- `POST /api/teacher/sessions`: yeni oturum ve benzersiz PIN oluşturur.
- `PATCH /api/teacher/sessions/[sessionId]`: yalnızca oturum sahibinin oturum alanlarını günceller.
- `POST /api/teacher/sessions/[sessionId]/module`: modül başlatma, başlangıcı iptal etme ve bitirme işlemlerini yürütür.

İstemci, öğretmen API’lerine Bearer token ile bağlanır. Oturum sahipliği sunucu tarafında tekrar kontrol edilir; istemciden doğrudan yönetici veritabanı işlemi yapılmaz.

### Kullanılan önemli Supabase RPC’leri

- `join_session_student`: PIN’i doğrular ve öğrenci katılımını eşzamanlı güvenli biçimde kaydeder.
- `get_student_game_state`: öğrencinin oturum, profil, gönderim, taslak ve sınıf durumunu getirir.
- `get_student_session_status`: hafif periyodik durum kontrolü yapar.
- `save_module_draft`: modül ilerlemesini sürüm numarasıyla taslak olarak saklar.
- `submit_module_once`: bir modül turunun tekil nihai gönderimini ve puanını kaydeder.
- `submit_module_feedback`: öğrencinin eğlence/zorluk puanı ve yorumunu kaydeder.

Bu fonksiyonlar `security definer` ve tur/öğrenci sahipliği kontrolleriyle çalışır. Migration dosyaları `supabase/migrations/` altındadır.

## 9. Ortam değişkenleri ve güvenlik

Sunucuya ait değerleri Markdown dosyasına veya sohbet mesajına yazmayın. Production ortamında aşağıdaki değişkenler Vercel/Supabase ortam ayarlarında tutulur:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` — yalnızca sunucu tarafında
- `TEACHER_ACCOUNTS` — eğitmen kullanıcıları ve parolaları
- `TEACHER_TOKEN_SECRET` — imzalı öğretmen token’larının anahtarı
- `ENABLE_DATA_RESET=false` — production’da açık bırakılmamalıdır

## 10. Geliştirici doğrulama komutları

```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm run build
npm run test:week11-games
```

Modül özelinde başka doğrulayıcılar `package.json` içindeki `test:*` komutlarıyla tanımlıdır. Yük testleri yalnızca izole/staging hedeflerde çalıştırılmalı; production sınıf verisi temizleme bayrağı açılmamalıdır.


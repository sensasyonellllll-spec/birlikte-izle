# Birlikte İzle

İki kişinin farklı yerlerden aynı yüklenmiş videoyu ortak bir oda içinde senkronize izlemesi için başlangıç uygulaması.

## Gereksinimler
- Node.js 18 veya üzeri
- İnternetten erişilebilir bir sunucu (VPS veya Node.js destekleyen hosting)

## Çalıştırma
```bash
npm install
npm start
```
Tarayıcıda `http://localhost:3000` adresini açın.

## Kullanım
1. Bir kişi **Oda oluştur** düğmesine basar.
2. **Oda bağlantısını kopyala** ile bağlantıyı diğer kişiye gönderir.
3. İkinci kişi bağlantıyı açıp aynı oda koduyla katılır.
4. Oda içinden video dosyasını yükleyin. İki kişi de aynı yüklenmiş dosyayı görür.
5. Oynatma, duraklatma ve sarma olayları diğer tarayıcıya iletilir.

## Yayına alma ve önemli notlar
Bu proje bir başlangıç uygulamasıdır; kendi başına herkese açık bir internet adresinde barındırılmaz. İki farklı şehirdeki cihazların bağlanması için Node.js sunucusunu internete açık bir hosting/VPS üzerinde çalıştırıp HTTPS alan adı tanımlayın. Socket.IO bağlantısı ve video yüklemeleri aynı sunucudan servis edilir.

Yüklenen videolar `uploads/` klasöründe saklanır. Bu klasör için yeterli disk alanı, yedekleme ve saklama süresi politikası belirleyin. Demo sürümünde kimlik doğrulama, oda parolası, dosya taraması, kota ve otomatik silme yoktur; herkese açık kullanıma açmadan önce eklenmelidir. Video paylaşırken telif ve paylaşım izinlerine uyun.

Büyük dosyalar için hosting sağlayıcısının istek boyutu/zaman aşımı limitlerini kontrol edin. Üretim ortamında nesne depolama (S3 uyumlu) ve doğrudan yükleme tercih edilir.

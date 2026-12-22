# Koçluk Masası

YKS öğrencileriyle çalışan koçlar için tek sayfalık takip uygulaması. Haftalık programları, denemeleri, görüşmeleri ve ödemeleri tek yerde toplar.

## Özellikler

- Öğrenci profilleri ve haftalık çalışma programları
- TYT / AYT / branş denemesi takibi ve net grafikleri
- Görüşme kayıtları, takvim ve hatırlatmalar
- Ödeme takibi
- Yanlış defteri, günlük takip ve konu takip matrisi
- Ekran paylaşımı için yalnızca tek öğrencinin göründüğü görüşme ekranı
- PDF / PNG haftalık rapor

## Çalıştırma

Kurulum gerekmez. Dosyaları indirip `index.html` dosyasını tarayıcıda açın. Denemek için ilk ekrandaki **Örnek verilerle dene** düğmesini kullanın; örnek öğrenciler kurgusaldır.

## Veriler

Kayıtlar yalnızca kullandığınız tarayıcıda (`localStorage`) saklanır, herhangi bir sunucuya gönderilmez. Tarayıcı verilerini silmek kayıtları da siler, bu yüzden Ayarlar'dan düzenli yedek alın.

## Teknolojiler

HTML, CSS ve JavaScript (framework yok). PDF ve PNG çıktısı için jsPDF ve html2canvas CDN üzerinden yüklenir.

## Geliştirme notu

Özellikler ve kullanım akışı gerçek koçluk ihtiyaçlarına göre belirlendi; kod Claude (yapay zekâ) ile birlikte geliştirildi.

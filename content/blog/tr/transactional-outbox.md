---
title: "Hiçbir olay kaybolmasın: Velora ve MotionMeet'te transactional outbox"
description: Veritabanı değişikliği ile onu duyuran mesajı aynı anda garanti etmenin yolu; Velora'daki basit yayıncıdan MotionMeet'teki confirm'li, yeniden denemeli ve idempotent tüketicili kuruluma.
date: 2026-11-24
minRead: 7
cover: outbox
tags:
  - RabbitMQ
  - PostgreSQL
  - Mikroservis
  - Mimari
pair: outbox
project: motionmeet
---

Bir sipariş oluşturuluyor ve diğer servislerin bunu öğrenmesi gerekiyor. Kod ilk bakışta iki satır: siparişi veritabanına yaz, sonra mesaj kuyruğuna `OrderCreated` gönder. Sorun bu iki satırın arasında. Veritabanı yazıldıktan sonra süreç çökerse olay hiç gitmez; olay gönderilip transaction geri alınırsa, var olmayan bir sipariş duyurulmuş olur.

Bir broker'a yayın, bir PostgreSQL ya da SQL Server transaction'ının parçası olamıyor. Transactional outbox bu boşluğu kapatmanın en sade yolu.

## Fikir

Olayı broker'a değil, **aynı transaction içinde bir tabloya** yazıyorsun. Sipariş ve onu duyuran satır ya birlikte kaydedilir ya hiç kaydedilmez. Ayrı bir süreç bu tabloyu okuyup olayları broker'a taşıyor ve gönderilenleri işaretliyor.

Bedeli şu: teslimat "en az bir kez" oluyor. Yayıncı mesajı gönderip işaretleyemeden çökerse aynı olay ikinci kez gidebilir. Bu yüzden outbox'ın öbür yarısı **idempotent tüketicidir.**

## Velora: en basit hali

Velora'da Order ve Catalog servisleri giden entegrasyon olaylarını EF Core ile outbox tablolarına yazıyor. Bir `BackgroundService` saniyede bir, işlenmemiş satırlardan en eski 50'sini alıyor, sırayla yayınlıyor ve `ProcessedAtUtc` alanını dolduruyor. Bir yayın hata verirse deneme sayısı artıyor, hata mesajı satıra yazılıyor ve döngü o turu bırakıyor; sıra bozulmasın diye sonraki satırlara geçmiyor.

Bu kadarı bile asıl problemi çözüyor: broker kapalıyken alınan sipariş kaybolmuyor, yalnızca gecikiyor.

## MotionMeet: üretime yakın hali

MotionMeet'te aynı fikri daha ileri götürdüm ve kararları bir ADR'da yazdım. Önemli farklar:

**Yayın onaylı.** RabbitMQ'ya confirm kanalı ve `mandatory` bayrağıyla gönderiliyor. Satır, yalnızca broker mesajı onayladığında ve yönlendirilemez diye geri çevirmediğinde `published` oluyor.

**Satırlar kilitlenerek alınıyor.** Birden fazla worker aynı tabloyu okuyabiliyor; satırlar `FOR UPDATE SKIP LOCKED` ile, veritabanı saatine göre süreli bir sahiplikle alınıyor. Başarısız denemeler ±%20 rastgelelikle üstel olarak bekletiliyor; on denemeden sonra satır `dead` oluyor ve bir operatör yeniden gönderene kadar bekliyor.

**Tüketici işini bitirince onaylıyor.** Her tüketicinin kalıcı bir kuyruğu, 10 saniye, 1 dakika, 5 dakika ve 30 dakikalık dört yeniden deneme kuyruğu ve bir `.dead` kuyruğu var. Bozuk zarflar ve bilinmeyen şema sürümleri doğrudan `.dead`'e gidiyor.

**Tekrarlar tek bir tabloyla eleniyor.** `processed_events (consumer, event_id)` tablosu, hangi tüketicinin hangi olayı işlediğini tutuyor. Yalnızca veritabanına yazan tüketiciler bu kaydı etkileriyle aynı transaction içinde ekliyor; böylece aynı olay iki kez gelse bile etkisi bir kez oluyor.

**Broker'sız da çalışıyor.** `OUTBOX_TRANSPORT=direct` olduğunda olaylar aynı süreçte uygulanıyor; geri dönüş yolu bu. İki yol da aynı `applyEventOnce` fonksiyonundan geçtiği için taşıyıcıyı değiştirmek bir olayı iki kez uygulatamıyor.

## Neyi seçmedim

Kafka'yı seçmedim; üç olay tipi için tekrar oynatma ya da analitik akışa ihtiyaç yoktu ve işletme maliyeti orantısızdı. Sıralama garantisi de vermedim: tüketiciler olaydaki veriye değil, veritabanındaki güncel duruma bakıyor, sıra bu yüzden önemli değil.

Ölçülen sonuç: olayın işlenme gecikmesi "60 saniyeye kadar"dan yayıncının yoklama aralığına (varsayılan 1 saniye) indi; RabbitMQ duman testinde commit'ten uygulanmaya 644 ms ölçüldü.

## Çıkardığım ders

Outbox'ı kurmak bir öğleden sonra sürüyor. Asıl iş, "aynı mesaj iki kez gelirse ne olur?" sorusuna her tüketicide dürüstçe cevap vermek.

Kaynaklar: [MotionMeet](https://github.com/uhutsancar/motionmeet.app_monorepo), [Velora](https://github.com/uhutsancar/Velora).

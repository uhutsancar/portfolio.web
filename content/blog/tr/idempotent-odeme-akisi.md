---
title: "Bir tık, bir sipariş: Velora'da idempotent ödeme"
description: Çift tıklama, ağ zaman aşımı ve yeniden denemeler karşısında Velora'nın ödeme isteğini tek siparişe nasıl indirdiğini; Redis SET NX, payload hash'i ve kısa ömürlü kilitle anlatıyorum.
date: 2026-11-20
minRead: 6
cover: idempotency
tags:
  - .NET
  - Redis
  - Mikroservis
  - Güvenilirlik
pair: idempotent-checkout
project: velora
---

Bir e-ticaret sitesinde "Siparişi tamamla" butonuna iki kez basılması sanıldığından sık olur. Bazen kullanıcı sabırsızdır, bazen mobil ağ isteği gönderir ama cevabı yolda kaybeder ve istemci yeniden dener. Sunucu açısından iki istek de meşru görünür. Sonuç: iki sipariş, iki stok rezervasyonu, belki iki ödeme.

Velora'da bu sorunu checkout isteğini **idempotent** yaparak çözdüm: aynı istek kaç kez gelirse gelsin tek bir sipariş doğuruyor.

## İsteğin kimliği istemciden geliyor

Mağaza ilk denemede `crypto.randomUUID()` ile bir istek kimliği üretip `sessionStorage`'a yazıyor; sonraki her deneme, sayfa yenilense bile, aynı kimliği `x-request-id` başlığıyla gönderiyor. Kimliği sunucuda üretmek işe yaramazdı; cevabı yolda kaybolan bir istemci hangi kimliği aldığını hiç öğrenemezdi.

Basket servisi bu kimliği Redis'e kaydediyor. Kayıt `SET NX` ile yapılıyor, yani yalnızca anahtar daha önce yoksa başarılı oluyor:

```csharp
public Task<bool> TryRegisterCheckoutAsync(string customerId, string requestId, string requestHash) =>
    // SET NX: succeeds only the first time this request id is seen.
    database.StringSetAsync(
        CheckoutKey(customerId, requestId),
        requestHash,
        CheckoutIdempotencyTtl,
        When.NotExists);
```

Anahtar müşteri ve istek kimliğinden oluşuyor; başka bir kullanıcının kimliğiyle çakışma ihtimali yok.

## Aynı kimlik, farklı içerik

Yalnızca kimliğe bakmak yetmiyor. Bir hata yüzünden aynı kimlik farklı bir adres ya da farklı bir ödeme yöntemiyle gelirse, ilk isteğin sonucunu döndürmek yanlış olurdu. Bu yüzden kimliğin yanına isteğin içeriğinden bir SHA-256 özeti yazılıyor. Özet; kullanıcı, adres alanları, ödeme sağlayıcısı ve ödeme token'ından hesaplanıyor.

İkinci istek geldiğinde kayıtlı özet ile yeni özet karşılaştırılıyor. Aynıysa bu bir yeniden deneme; ilk isteğin sonucu dönüyor. Farklıysa istek `409 idempotency_conflict` ile reddediliyor. Sessizce yanlış bir sipariş oluşturmaktansa açıkça hata vermeyi tercih ettim.

## Aynı anda gelen iki istek

`SET NX` aynı anda gelen iki isteğin yalnızca birinin kaydolmasını sağlıyor, ama kaydolanın işini bitirmesi zaman alıyor. Bu arada gelen ikinci istek ne döndürecek? Bunun için istek kimliğine bağlı kısa ömürlü bir kilit var. Kilit rastgele bir token ile alınıyor ve yalnızca aynı token'ı tutan tarafından, küçük bir Lua betiğiyle bırakılıyor. Süresi dolmuş bir kilidi başka bir isteğin yanlışlıkla silmesi böyle engelleniyor.

## Fiyat istemciden gelmiyor

Checkout'un ikinci ayağı fiyat. Sepetteki fiyatlar istemcide görünüyor ama siparişe giren fiyat istemciden alınmıyor. Basket, Catalog servisinden sunucu tarafında hesaplanmış, süresi sınırlı bir fiyat teklifi istiyor; kupon ve kampanyalar bu teklifin içinde. Sipariş bu teklifle oluşturuluyor.

Ardından `OrderCreated` olayı yayınlanıyor ve istemciye `202 Accepted` dönülüyor. Catalog stoğu transaction içinde rezerve ediyor. Rezervasyon reddedilirse sipariş ödemeden önce iptal ediliyor, ödeme başarısız olursa rezervasyon geri bırakılıyor.

## Test etmeden inanmadım

Bu tür kodun mutlu yolu her zaman çalışır. Velora'nın yığın doğrulama betiği aynı checkout isteğini ikinci kez gönderip yine `202` döndüğünü kontrol ediyor; canlı test ise aynı ürün için eşzamanlı stok yarışını ve broker kesintisinden sonra toparlanmayı deniyor.

Kod [GitHub'da](https://github.com/uhutsancar/Velora).

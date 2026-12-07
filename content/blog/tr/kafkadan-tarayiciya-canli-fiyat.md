---
title: "Kafka'dan grafiğe: Seanscope'ta canlı fiyat akışı"
description: Seanscope'ta fiyat akışını Kafka'dan SignalR'a, oradan grafiğe taşırken yavaş istemcileri, birleştirme penceresini ve React render'larını nasıl yönettim.
date: 2026-11-28
minRead: 8
cover: realtime
tags:
  - SignalR
  - Kafka
  - React
  - Performans
pair: live-prices
project: seanscope
---

Seanscope'ta bir izleme listesinde yüzlerce satır, yanında birkaç grafik ve emir paneli aynı anda açık duruyor. Fiyatlar saniyede birçok kez değişiyor. Her güncellemeyi React state'ine yazmak, her seferinde bileşen ağacının bir kısmını yeniden render etmek demek; yüzlerce satırda bu maliyet hızla büyüyor.

Bu yazı, fiyatın Kafka'dan çıkıp ekrandaki bir hücreye varana kadar geçtiği yolu ve her adımda neyi bilerek yapmadığımı anlatıyor.

## Worker: her sembol için 250 ms

Piyasa verisi `market.quotes.live.v1` konusuna bir worker tarafından yazılıyor. Worker, aynı enstrüman için gelen kotasyonları 250 ms'lik pencerelerde birleştiriyor (conflation). İnsan gözü bir hücrenin saniyede dört kez değişmesini zaten zor takip ediyor; arada kalan ara değerleri göndermek yalnızca bant genişliği ve render maliyeti.

Açık mum çubukları için de aynı pencere API tarafında uygulanıyor. Mumun kapanması ya da düzeltilmesi ise pencereyi beklemeden hemen gidiyor, çünkü bunlar ara değer değil, sonuç.

## API: her örnek yalnızca kendi izleyicilerine

Birden fazla API örneği çalışabiliyor. Her biri Kafka'yı kendine ait bir consumer group ile okuyor (`api-fanout-{makine}-{pid}-{örnek}`) ve yalnızca kendi bağlantılarının abone olduğu sembolleri iletiyor. Abonelikler SignalR grupları üzerinden tutuluyor: `q:{feed}:{id}` kotasyonlar, `b:{feed}:{id}:{interval}` mumlar için.

Asıl kritik karar şuydu: **yavaş bir istemci diğerlerini bekletmemeli.** Her bağlantının kendi sınırlı gönderim kuyruğu var:

```csharp
outbox = Channel.CreateBounded<Outgoing>(
    new BoundedChannelOptions(256) { FullMode = BoundedChannelFullMode.DropOldest, SingleReader = true },
    _ => Interlocked.Exchange(ref resync, Overflowed));
```

Kuyruk dolarsa en eski fiyat güncellemesi atılıyor ve istemciye bir `Resync` mesajı gidiyor. İstemci bunu görünce eldeki sembollerin güncel halini HTTP'den yeniden çekiyor. Bir fiyatı kaçırmak sorun değil; yanlış fiyatı göstermeye devam etmek sorun. Gönderim hata verirse de aynı yol izleniyor ve pompa durmuyor.

## Tarayıcı: fiyat React state'ine hiç girmiyor

Bağlantı MessagePack protokolüyle kuruluyor; JSON'a göre daha küçük ve daha hızlı çözülüyor. Gelen kotasyonlar bir `QuoteStore` içinde, React'in dışında tutuluyor. Satırlar bu depoyu `useSyncExternalStore` ile okuyor ve yalnızca kendi sembolleri değiştiğinde haberdar oluyor.

Değişiklik bildirimleri de toplanıyor: bir kare içinde değişen anahtarlar bir kümede birikiyor ve `requestAnimationFrame` ile karede bir kez yayınlanıyor.

```ts
class QuoteStore {
  // ...
  schedule(key: string): void {
    this.pending.add(key)
    this.frame ??= requestAnimationFrame(this.run)
  }
}
```

Böylece aynı karede üç kez değişen bir fiyat, ekranda tek bir güncelleme oluyor. Grafikler ise depodan bile geçmiyor; seri güncellemesi doğrudan grafik kütüphanesine gidiyor.

HTTP anlık görüntüsü ile canlı mesajlar `seq` alanına göre birleştiriliyor. Geç gelen eski bir HTTP cevabı, daha yeni bir canlı fiyatın üstüne yazamıyor.

## Kopmalar

Sanal listede satırlar kaydırdıkça bağlanıp ayrılıyor. Her ayrılışta aboneliği hemen bırakmak, hızlı kaydırmada sunucuya bir yığın abone ol/ayrıl çağrısı demek. Bu yüzden bırakılan bir abonelik iki saniye bekletiliyor; satır geri gelirse hiçbir şey olmamış gibi devam ediyor. Yeni açılan satırların anlık görüntü istekleri de 20 ms'lik bir pencerede birleştirilip tek istekte gidiyor.

Bağlantı koptuğunda grafik, aradaki eksik mumları geri döndüğünde kendisi tamamlıyor. Beş saniyeden uzun süre güncelleme almayan bir fiyat ise ekranda bayat olarak işaretleniyor; kullanıcı eski bir sayıya güvenmesin diye.

## Ölçmeden olmadı

Bu kararların çoğu, OpenTelemetry ve Prometheus metriklerine bakınca netleşti. Worker'ın fiyatı aldığı an ile istemciye gönderildiği an arasındaki süre her mesajda ölçülüyor, yavaş istemci sayısı ayrı bir sayaç. Grafana'da bu iki çizgiyi yan yana görmek, "hızlı hissettiriyor" ile "hızlı" arasındaki farkı gösterdi.

Kaynak kodun tamamı [GitHub'da](https://github.com/uhutsancar/seanscope).

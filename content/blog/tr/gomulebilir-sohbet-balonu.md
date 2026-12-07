---
title: "Her sitede aynı görünen 25 KB'lık bir sohbet widget'ı"
description: Supbort.io'nun widget'ını Shadow DOM ile siteden yalıtmak, boyutunu derleme sırasında bir bütçeyle korumak ve tekrar gönderilen mesajları tek bir kurala bağlamak.
date: 2026-11-14
minRead: 5
cover: widget
tags:
  - Shadow DOM
  - Performans
  - Frontend
  - Socket.IO
pair: widget
project: supbort
---

Supbort.io'nun ziyaretçiye görünen tek parçası, sağ altta duran sohbet balonu. Site sahibi onu tek bir script etiketiyle ekliyor; sonrası benim kontrolümde değil. Sayfanın CSS'i, yazı tipleri, başka script'ler ve ziyaretçinin bağlantısı her sitede farklı. Bu yazı, balonu bu belirsizliğe dayanıklı hale getiren üç kararı anlatıyor.

## Stiller içeri sızmasın

Sayfanın `button` ya da `*` gibi genel kuralları, sıradan bir DOM ağacına eklenen balonun içine de uygulanır. Sınıf adlarına önek koymak bunu çözmüyor, çünkü kalıtım yoluyla gelen yazı tipi, satır yüksekliği ve renk yine geçiyor.

Çözüm balonu bir Shadow DOM içinde çalıştırmak oldu. Kökte `:host { all: initial; }` ile miras alınan her şeyi sıfırlıyorum, sonra kendi değişkenlerimi tanımlıyorum. Sayfanın kuralları artık balonun içine ulaşamıyor, balonun kuralları da sayfaya taşmıyor.

## Boyut bir bütçeyle korunsun

Balon, ziyaretçinin hiç istemediği bir sayfada yükleniyor; ağırlığı doğrudan site sahibinin performansından düşüyor. Bu yüzden script'in bağımlılığı yok ve gzip'li boyutu 25,6 KB.

Bu rakamı korumak için derleme sırasında `scripts/check-bundle-size.mjs` çalışıyor ve gzip'li çıktıyı 35 KB'lık bir bütçeyle karşılaştırıyor. Bütçe aşılırsa derleme başarısız oluyor. Böylece "küçük bir kütüphane ekleyelim" kararı, sessizce değil bilinçli olarak veriliyor.

Bu sınırın içinde 8 dil, sohbet öncesi ve çevrimdışı formlar, puanlama, dosya paylaşımı ve kimlik doğrulama var.

## Aynı mesaj iki kez kaydedilmesin

Ziyaretçinin bağlantısı zayıf olabilir. Mesaj sunucuya ulaşıp onay geri dönmezse, istemci aynı mesajı yeniden gönderiyor. Sunucu bunu yeni bir mesaj sanarsa sohbette iki kez görünüyor.

Her mesaj, istemcide üretilen bir `clientMessageId` ile gönderiliyor ve veritabanında `(conversation_id, client_message_id)` çifti benzersiz. Yeniden gönderilen mesaj aynı satıra çarpıyor ve sunucu ilk kaydı geri döndürüyor. Kural tek bir kısıtta yaşadığı için, hangi yoldan gelirse gelsin tekrar oluşamıyor.

## Çıkardığım ders

Başkasının sayfasında çalışan kod, kendi sayfanda çalışan koddan daha fazla disiplin istiyor. Yalıtım, bütçe ve idempotentlik baştan kurulduğunda, balon her sitede aynı davranıyor.

Kaynak: [Supbort.io](https://github.com/uhutsancar/support.io).

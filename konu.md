1. Projenin konusu
Enigma makinesinin üç rotor, reflektör ve fiş paneli mantığını tarayıcıda çalışan bir web simülasyonu olarak yeniden kurmak. Kullanıcı bir harfe bastığında rotorlar ilerler, sinyal rotorlardan ileri yönde geçer, reflektörden döner ve geri yönde tekrar rotorlardan geçerek sonuç harfini üretir.
2. Slogan
“Her tuş bir şifre, her rotor bir sır.”
Alternatifler: “Tarihin şifresini yeniden çevir.” · “Bir harf gir, makine düşünsün.”
3. Amaç ve önemi
- Enigma’nın neden “kırılamaz” sanıldığını rotor mantığını uygulamalı göstererek öğretmek.
- Durum makinesi, modüler aritmetik, veri modeli ve olay yönetimini tek projede birleştirmek.
- Öğrenciye algoritma + arayüz + etkileşim pratiğini birlikte kazandırmak.
- Klasik kriptografiye ve Bletchley Park’taki çözülme sürecine tarihsel farkındalık oluşturmak.
4. Getirdiği yenilikler
- Rotor ilerlemesinin her tuşta adım adım görünmesi.
- Sinyalin rotorlar arasındaki yolunun izlenebilir gösterilmesi.
- Aynı başlangıç ayarıyla şifreleme ve çözme işleminin doğrulanabilmesi.
- Eğitim odaklı, sade ve Türkçe arayüz.
- Kurulum gerektirmeyen, tarayıcıda çalışan hafif yapı.
5. Taslak şekli
┌────────────────────────────────────────────────┐
│  ENIGMA                          Rotor Konumu  │
│                                  [I: A][II:K]  │
│                                  [III:M]       │
├────────────────────────────────────────────────┤
│  Sinyal:  A → R3 → R2 → R1 → REF → R1 → ...    │
├────────────────────────────────────────────────┤
│  LAMBA PANOSU                                  │
│   Q W E R T Z U I O P                          │
│    A S D F G H J K L                           │
│     P Y X C V B N M                            │
├────────────────────────────────────────────────┤
│  KLAVYE (A–Z)                                  │
├────────────────────────────────────────────────┤
│  Giriş metni   →   Şifreli metin    [Temizle]  │
└────────────────────────────────────────────────┘
Akış: Kullanıcı klavyeden harfe basar → sağ rotor bir adım ilerler → sinyal rotorlardan geçer → reflektörden döner → sonuç harfi lamba panosunda yanar → giriş ve çıktı metnine eklenir. Rotor konumları her tuşta güncellenir.
6. Projenin web sitesi
1. Proje adı, slogan, “Makineyi Çalıştır” butonu
2. Nedir: Enigma’nın kısa tanımı
3. Nasıl Çalışır: Rotor → reflektör → geri dönüş, üç adımda
4. Tarihçe: Bletchley Park ve çözülme süreci (kısa)
5. Simülatör: Asıl uygulama ekranı
6. Alt bilgi: Proje sahibi, ders, iletişim
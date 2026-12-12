# Enigma Web Simülasyonu — Proje Raporu & Ajan Devir-Teslim Kaydı (`rapor.md`)

> **Ajanlar İçin Kural (CRITICAL HANDOFF RULE):**
> Bu proje kullanıcı ile **adım adım onaylaşarak** ilerlemektedir. Herhangi bir ajan (token/limit dolumu sonrası devralan ajanlar dahil) çalışmaya başlamadan önce bu dosyayı okumalı, **onaylanmamış hiçbir aşamanın kodunu yazmamalı** ve tamamlanan/onaylanan her adımı bu dosyada güncellemelidir.

---

## 1. Proje Özeti (Kaynak: `konu.md`)
- **Konu:** Enigma makinesinin 3 rotor, reflektör ve fiş paneli (plugboard) mantığını tarayıcıda çalışan eğitici bir web simülasyonu olarak kurmak.
- **Slogan:** *"Her tuş bir şifre, her rotor bir sır."*
- **Temel Hedefler:**
  1. Rotorların adım adım ilerlemesini (stepping / double-stepping / çentik mantığı) görselleştirmek.
  2. Sinyalin ileri ve geri dönüş yolunu (`Giriş → Plugboard → R3 → R2 → R1 → Reflektör → R1 → R2 → R3 → Plugboard → Lamba`) canlı göstermek.
  3. Simetrik şifreleme/çözme doğrulamasını aynı başlangıç ayarlarıyla uygulamalı kanıtlamak.
  4. 3D model destekli, Türkçe, sade ve kurulum gerektirmeyen/hafif web arayüzü sunmak.

---

## 2. Mevcut Dosya ve 3D Model Analizi (Keşif Bulguları)
`3d/` klasörü incelendi ve aşağıdaki kritik teknik bulgular tespit edildi:
- **Modellerin Durumu:** Klasördeki 4 içerik (`enigma_machine.glb`, `Enigma_Machine.usdz`, `enigma_machine/scene.gltf`, `enigma-machine/source/low.fbx`) farklı makineler değil, **aynı modelin 4 farklı dosya formatıdır**.
- **Lisans Zorunluluğu:** Model Sketchfab üzerinden **ASHISH (`3dmodelsmith`)** tarafından **CC-BY-4.0** lisansıyla paylaşılmıştır (`3d/enigma_machine/license.txt`). Sitenin alt bilgi (footer) kısmında yazar atfı bulunması zorunludur.
- **Dosya Boyutu & Optimizasyon İhtiyacı:**
  - `enigma_machine.glb` şu an **170.9 MB** boyutundadır (içinde sıkıştırılmamış 4K PNG dokular barındırıyor).
  - Web'de doğrudan kullanılırsa tarayıcıyı dondurur. Faz 2'de doku küçültme (WebP 1K/2K) ve mesh sıkıştırma (Draco/Meshopt) ile **~5–10 MB** aralığına indirilecektir.
- **3D Parça (Mesh) Yapısı:**
  - Model tek parça değildir; içinde **79 ayrı mesh / 161 node** (`part.001_low` ... `part.087_low`) ve 5 materyal (`low_mec.002`, `w2_low_mec`, `low_box.001`, `w1_low_box`, `glass`) vardır.
  - Parça isimleri jenerik olduğu için koordinat/boyut analiziyle rotorlar, tuşlar, lamba camları ve ahşap kutu eşleştirilebilir; böylece kamera odaklama, parça vurgulama (highlight) ve rotor döndürme animasyonu yapılabilir.

---

## 3. Mimari Karar Tablosu (Tartışma & Onay Bekleyen Kararlar)

| Karar Başlığı | Seçenekler | Önerilen Yaklaşım | Durum |
| :--- | :--- | :--- | :---: |
| **1. Dil & Teknoloji Yığını** | **A)** Vite + JavaScript/TypeScript + Three.js + Modern CSS<br>**B)** Saf HTML/CSS/JS<br>**C)** React + R3F | **Vite + Vanilla JavaScript (ES Modules, `.js`) + Three.js + Saf CSS** *(vizede anlatımı en sade ve derleme yükü en hafif yapı)* | ✅ Onaylandı |
| **2. Sayfa Yapısı & Çoklu Dil** | Tek Sayfa + Simülatör Odak Modu + Navbar `TR / EN` Dil Geçişi | **Tek Sayfa + Odak Modu + Anlık `TR \| EN` Dil Desteği** | ✅ Onaylandı |
| **3. 3D Kullanım Rolü** | **A)** Hibrit: "Nasıl Çalışır"da 3D interaktif kamera turu + Simülatörde 3D makine & 2D sinyal/klavye paneli<br>**B)** Sadece 3D tıklamalı | **A Seçildi** (Hibrit 3D + 2D Sinyal/Kontrol Paneli) | ✅ Onaylandı |
| **4. Görsel Tasarım & Tema** | **"Bletchley Park Gece Masası"** (Koyu metal/antrasit zemin, kehribar ileri sinyal & lamba ışığı, turkuaz dönüş sinyali, daktilo fontu) | **Tema 1 Seçildi** | ✅ Onaylandı |
| **5. Enigma Modeli** | Tarihsel **Enigma I (Wehrmacht)**: Rotor I–III (opsiyonel IV–V), Reflektör B (`UKW-B`), Fiş Paneli (Plugboard) | **Enigma I (Rotor I–V seçilebilir, varsayılan I-II-III + UKW-B + Plugboard)** | ✅ Onaylandı |

---

## 4. Adım Adım Uygulama Yol Haritası (Fazlar)

Her faz bitiminde kullanıcıdan onay alınmadan bir sonraki faza geçilmeyecektir:

- [x] **Faz 0 — Planlama ve Mimari Onay:** Dil (`Vite + Vanilla JS + Three.js`), Tek Sayfa + `TR/EN` dil butonu, "Bletchley Park Gece Masası" teması ve Hibrit 3D+2D yapısı onaylandı.
- [x] **Faz 1 — 3D Model Optimizasyonu ve Parça Haritalama:**
  - `scripts/prepare_model.py` ile `3d/enigma_machine/scene.gltf` (170.9 MB ham boyut) sıkıştırılarak **`public/models/enigma_opt.glb` (11.10 MB — %93.5 küçülme)** üretildi (`3d/` orijinal klasörüne dokunulmadı).
  - UV doku doğrulamasıyla Alman Enigma dizilimi (`QWERTZUIO` / `ASDFGHJK` / `PYXCVBNML`) teyit edildi ve birleşik mesh'ler glTF içinde ayrı ayrı isimlendirilmiş node'lara bölündü:
    - **26 Tuş:** `key_Q` ... `key_L` (basıldığında 3D tuş aşağı inebilecek!)
    - **26 Lamba:** `lamp_Q` ... `lamp_L` (çıktı harfinin 3D lambası tam yerinde parlayabilecek!)
    - **3 Rotor Dişlisi & Penceresi:** `rotor_wheel_1..3`, `rotor_drum_1..3`, `rotor_glass_window` *(Not: `rotor_wheel` mesh'leri tam silindir değil üst görünür dişli yay parçası olduğu için 360° takla attırmak yerine dişli adımlama [tooth-step] animasyonu + pencere üstü harf göstergesi kullanılacaktır).*
    - **Fiş Paneli:** `plugboard_sockets`, `plugboard_cables`, `plugboard_labels`
  - Tüm dünya (world-space) koordinatları ve kamera odak hedefleri `src/data/modelMap.json` dosyasına kaydedildi.
- [x] **Faz 2 — Çekirdek Enigma Kriptografi Motoru + Doğrulama Testi:**
  - `src/core/enigma.js` içinde sıfır bağımlılıklı tarihsel **Wehrmacht Enigma I** motoru yazıldı (Rotor `I–V`, `UKW-B` & `UKW-C` reflektörler, `Grundstellung` [konum], `Ringstellung` [halka ayarı], `Steckerbrett` [fiş paneli] doğrulaması ve gerçek mekanik **double-stepping** adımlaması).
  - Türkçe karakter normalizasyonu (`Ş→S`, `İ/ı→I`, `Ğ→G`, `Ü→U`, `Ö→O`, `Ç→C`) eklendi.
  - Her tuş basımında 10 adımlı tam elektrik sinyal izi (`key → plugIn → r3Fwd → r2Fwd → r1Fwd → reflector → r1Back → r2Back → r3Back → plugOut`) döndürülüyor.
  - `tests/enigma.test.js` ile 6 doğrulama testi (`AAAAA → BDZGO`, halka ayarı `BBB → EWTYX`, `ADV → AEW → BFX` double-stepping, simetrik çözme ve 2.000 adımda öz-şifreleme olmaması) çalıştırıldı ve **6/6 başarılı** geçti (`npm test`).
- [x] **Faz 3 — İskelet Arayüz, Vite Kurulumu & Eğitici Bölümler (`konu.md` 1-2-3-4-6):**
  - `three` ve `vite` kuruldu (`package.json`, `.gitignore`), `npm run build` ile üretim derlemesi doğrulandı (61 ms).
  - `src/data/i18n.js` ile tam kapsamlı **Türkçe (`TR`) & İngilizce (`EN`)** çift dil sözlüğü kuruldu; `src/main.js` ile sayfa yenilenmeden anlık dil geçişi, ses anahtarı ve Simülatör **Tam Ekran Odak Modu** bağlandı.
  - `index.html` ve `src/styles/main.css` içinde *"Bletchley Park Gece Masası"* koyu metal/kehribar/turkuaz temasıyla Hero, Nedir, 3 Adımda Nasıl Çalışır, Bletchley Park Tarihçesi, Simülatör Kabuğu ve Alt Bilgi (CC-BY-4.0 atfı dahil) oluşturuldu.
- [x] **Faz 4 — 3D Sahne Entegrasyonu & Etkileşimli Eğitim Turu:**
  - `src/scene/enigmaScene.js` ile Three.js (`v0.187.0`) sahnesi, `RoomEnvironment` PBR metal yansımaları, sıcak masa lambası / soğuk kontur ışıkları ve `OrbitControls` kuruldu.
  - **Tek WebGL Sahnesi Taşıma Sistemi:** Sayfa kaydırma konumuna ve Tam Ekran Odak Moduna göre aynı 3D sahne yeniden yüklenmeden `Hero ↔ Nasıl Çalışır ↔ Simülatör` yuvalarına kesintisiz taşınıyor (`src/main.js`).
  - **Kamera Turu & Parça Vurgulama:** *"Nasıl Çalışır?"* adımlarına tıklandığında kamera yumuşakça Fiş Paneline, Rotorlara ve Lamba Panosuna kayıyor ve ilgili 3D parçaları kehribar ışıltıyla vurguluyor.
  - **Canlı 3D Donanım Tepkileri & Raycaster:** 3D modelin rotor pencerelerine canlı harf göstergeleri (`CanvasTexture`), 26 tuşa basılma animasyonu (`-4.5mm`), 26 lambaya gerçek noktasal ışık + emissive yanma efekti, 3 rotor dişlisine adımlama darbesi ve 3D tuşlara fareyle doğrudan tıklama (`Raycaster`) eklendi.
- [x] **Faz 5 — Tam Fonksiyonel Simülatör Ekranı (`konu.md` 5):**
  - `src/audio/sound.js` ile harici ses dosyası gerektirmeyen Web Audio mekanik tuş + rotor dişlisi ses sentezleyici yazıldı.
  - `src/ui/simulator.js` ile tam etkileşimli hibrit simülatör devreye alındı:
    - **Rotor Kontrolleri:** Rotor `I–V` seçimi, `▲/▼` ve fare tekerleği (scroll) ile konum çevirme, halka ayarı (`Ringstellung`) ve çentik (`notch`) uyarısı.
    - **Fiş Paneli (Steckerbrett):** Gerçek zamanlı doğrulama, hata mesajları ve tek tıkla çıkarılabilir kablo çipleri (`A ↔ K`, `S ↔ T`).
    - **10 Adımlı Canlı Sinyal İzleyici:** Kehribar (ileri), altın (reflektör), turkuaz (dönüş) renk kodlu devre şeması, **Yavaş Çekim (190 ms adımlı)** izleme modu ve **Çift Adımlama** rozeti.
    - **Lamba Panosu & Mekanik Klavye:** Fiziksel PC klavyesi (`Backspace` geri alma geçmişi dahil), ekran tuşları ve 3D tuşlarla tam senkron çalışma.
    - **Tek Tık Doğrulama & Örnek Mesaj:** *"🔄 Çıktıyı Girişe Al & Çözmeyi Kanıtla"* ve *"⚡ Örnek Mesaj Yükle"* otomatik yazım demoları.
- [x] **Faz 6 — Son Kontroller, Canlı Önizleme & Teslim Hazırlığı:**
  - Alt bilgi **Mert Özemir** ve `mert65ozemir@proton.me` olarak güncellendi (ders bilgisi kullanıcı isteğiyle çıkarıldı).
  - Kurulum, dosya yapısı ve vize sunum ipuçlarını içeren `README.md` oluşturuldu.
- [x] **Faz 7 — Elle Şifre Çözme Düzeltmesi, Görsel/Animasyon Yükseltmeleri & Tam Mobil Uyumluluk:**
  - **Elle Şifre Çözme Düzeltmesi:** `↺ Temizle & Başa Al` butonu artık başlangıç anahtarını ezmek yerine rotorları otomatik olarak kayıtlı başlangıç harflerine (`Başlangıç: A-A-A → Şu An: ...`) döndürüyor; ayrıca `📋 Kopyala` ve `Ctrl+V` yapıştırarak çözme desteği eklendi.
  - **Telgraf Şeridi & Kasa Detayları:** Delikli telgraf kağıt şeridi (*ticker tape*), `5'li Grup` askeri şifre bloklama anahtarı ve fırçalanmış pirinç köşe perçinleri eklendi.
  - **U-Dönüşlü SVG Canlı Elektrik Akımı:** Sinyal yoluna kehribar gidiş ve turkuaz dönüş kıvılcımı akıtan SVG devre animasyonu eklendi.
  - **Mekanik Tambur & Sarkık Kablolu Fiş Paneli:** Rotor harflerine dikey mekanik tambur (`drum-roll`) animasyonu ve Fiş Paneline tıklayarak renkli sarkık Bezier kablo takıp çıkarılabilen 26 soketli görsel panel eklendi.
  - **Yaşayan 3D Hero & Scroll-Reveal:** Hero bölümünde 3D makineye hafif süzülme, otomatik sessiz demo tuş/lamba canlandırması, sayfa kaydırmayı engellemeyen akıllı zoom kontrolü ve kartlara `IntersectionObserver` kaydırma animasyonları eklendi.
  - **Tam Mobil/Tablet Responsive Uyum:** `<=980px` ve `<=640px` ekranlar için mobil alt navigasyon çubuğu (`.mobile-subnav`), taşmasız esnek 26 tuş/lamba/soket dizilimi (`clamp`) ve yan yana 3 rotor görünümü tamamlandı.
  - **Sıfır Hata Kontrolü:** CSS blok dengesi (`264/264`), `npm test` (**8/8 test başarılı**) ve `npm run build` (**175 ms, 0 hata, 0 uyarı**) doğrulandı.
- [x] **Faz 8 — Hero Otonom 3D Turntable & Simülatör 3D Kadraj Orantısı İyileştirmesi:**
  - **Hero 3D Davranışı:** Giriş bölümündeki 3D makine otonom olarak tuşlara basıp lambalarını yakıyor (kullanıcının Hero'da 3D tuşlara tıklaması kapatıldı, yalnızca Simülatör bölümünde açık). Model kendi kendine yavaşça sağa doğru dönüyor (`OrbitControls.autoRotateSpeed = -1.15`); kullanıcı fareyle tutup çevirdiğinde istediği yöne serbestçe dönüyor ve bıraktıktan **tam 2 saniye sonra** kaldığı açıdan otomatik dönmeye devam ediyor.
  - **Simülatör 3D Alan Orantısı:** `.sim-stage-slot` içindeki sabit `300px` yükseklik kaldırılıp sağdaki kontrol paneliyle birebir aynı boyda esneyen (`flex: 1; height: 100%; min-height: 460px`) tam boy sahneye dönüştürüldü (alttaki boş siyah alan tamamen giderildi) ve `simulator` kamera açısı tüm makineyi dengeli gösterecek şekilde ayarlandı.

---

## 5. İşlem Geçmişi (Log)
- **2026-12-04:** `konu.md` ve `3d/` dizini incelendi. 4 model dosyasının aynı Sketchfab modelinin farklı formatları olduğu, `.glb` dosyasının 170.9 MB olduğu ve 79 ayrı alt parçadan (`part.XXX_low`) oluştuğu tespit edildi. `rapor.md` oluşturuldu.
- **2026-12-04 (Güncelleme 1):** Kullanıcı **Vite + JS/TS + Three.js (A)**, **Tek Sayfa yapısı** ve **Hibrit 3D+2D yaklaşımını** onayladı. Görsel tema ve bölüm-bölüm ekran tasarımı kullanıcı onayına sunuldu.
- **2026-12-04 (Güncelleme 2 — Faz 0 & Faz 1 Tamamlandı):** Kullanıcı temayı onayladı, üst menüye `TR / EN` dil geçişi eklenmesini istedi ve JS/TS seçimini ajana bıraktı (`Vanilla JS` seçildi). Faz 1 kapsamında `scripts/prepare_model.py` yazılıp çalıştırıldı: 170.9 MB model **11.10 MB** `public/models/enigma_opt.glb` dosyasına indirildi; 26 tuş, 26 lamba ve 3 rotor ayrı node'lara bölündü ve `src/data/modelMap.json` üretildi.
- **2026-12-04 (Güncelleme 3 — Faz 2 Tamamlandı):** `src/core/enigma.js`, `tests/enigma.test.js` ve `package.json` oluşturuldu. `node --test` ile tüm tarihsel vektörler, double-stepping, simetri ve fiş paneli testleri 6/6 geçti.
- **2026-12-04 (Güncelleme 4 — Faz 3 Tamamlandı):** `vite` ve `three` paketleri kuruldu. `index.html`, `src/styles/main.css`, `src/data/i18n.js` ve `src/main.js` ile TR/EN tek sayfa arayüz, eğitici bölümler ve Tam Ekran Odak Modu tamamlandı (`npm run build` başarılı).
- **2026-12-05 (Güncelleme 5 — Faz 4 Tamamlandı):** `src/scene/enigmaScene.js` yazıldı ve `src/main.js` içine entegre edildi. Tek WebGL sahnesi kaydırma yuvalama sistemi, kamera odak geçişleri, 3D rotor pencere harfleri, 3D tuş basma / lamba yanma ve Raycaster tıklama desteği tamamlandı (`npm run build && npm test` başarılı).
- **2026-12-05 (Güncelleme 6 — Faz 5 Tamamlandı):** `src/audio/sound.js` ve `src/ui/simulator.js` oluşturuldu, `src/styles/main.css` ve `src/main.js` içine bağlandı. Rotor/Fiş kontrolleri, 10 adımlı canlı/yavaş çekim sinyal izleyici, PC+2D+3D klavye senkronizasyonu, `Backspace` durum geri alma ve *"Çözmeyi Kanıtla"* özelliği tamamlandı (`npm run build && npm test` başarılı).
- **2026-12-05 (Güncelleme 7 — Faz 6 Tamamlandı / Proje Hazır):** Alt bilgi **Mert Özemir (`mert65ozemir@proton.me`)** olarak işlendi, `README.md` oluşturuldu, `npm test` ve `npm run build` doğrulandı.
- **2026-12-05 (Güncelleme 8 — Faz 7 Tamamlandı):** Elle şifre çözme düzeltmesi, U-dönüşlü SVG elektrik kıvılcımı, mekanik rotor tamburu, sarkık kablolu görsel fiş paneli, yaşayan 3D Hero animasyonu, sayfa kaydırma dostu 3D zoom ve tam mobil responsive uyum tamamlandı (`8/8 test`, `0 derleme uyarısı`).
- **2026-12-05 (Güncelleme 9 — Faz 8 Tamamlandı):** Hero 3D modeline otonom tuş basımı (kullanıcı tuş tıklaması Hero'da kilitli), sağa yavaş otomatik dönüş + tutup bıraktıktan 2 sn sonra devam etme ve Simülatör sol 3D penceresini sağ panelle tam boy eşitleyen kadraj düzeltmesi uygulandı (`8/8 test`, `0 uyarı`).
- **2026-12-05 (Güncelleme 10 — Sonsuz Uzama Hotfix):** `flex: 1` + yüksek DPR `<canvas>` etkileşiminden kaynaklanan `ResizeObserver` sonsuz büyüme döngüsü düzeltildi (`.stage-viewport` kapsayıcı içinde `position: absolute; inset: 0`, `<canvas>` `inset: 0`, `renderer.setSize(w, h, false)` ve boyut önbelleklemesi eklendi).
- **2026-12-05 (Güncelleme 11 — Rotor Fare Tekerleği Sabitlemesi & Son Kapsamlı Hata Taraması):**
  - Rotor kartlarının her adımda `innerHTML` ile silinip yeniden yaratılması kaldırılarak kalıcı DOM güncellemesine (`buildRotorCards` + yerinde `renderRotors`) geçildi ve `#rotorsMount` üzerine kalıcı `{ passive: false }` tekerlek kilidi eklendi (hızlı tekerlek çevirmede sayfa kayması tamamen engellendi).
  - Kod denetiminde saptanan 3 ek uç durum giderildi: aynı rotorun iki yuvaya seçilmesini önleyen otomatik takas, fiziksel klavyede tuşa basılı tutulduğunda (`e.repeat`) çoklu basım engeli, 3D rotor harf dokularının asenkron yükleme senkronu ve `Esc` tuşuyla Tam Ekran Odak Modundan çıkış.
- **2026-12-05 (Güncelleme 12 — Tek Ekran Ergonomik Ölçekleme & Gerçek Tarayıcı Tam Ekran API):**
  - Simülatör yüksekliği `~1086px` seviyesinden `~690px` seviyesine optimize edildi (kompakt rotor kartları, yan yana fiş giriş + çip satırı, `32px` lamba/tuş takımı, kompakt sinyal ve telgraf şeritleri, `scroll-margin-top` hizalaması); böylece standart dizüstü/masaüstü ekranlarda **Rotorlar ile Giriş/Çıktı Şeritleri aynı anda tek ekrana tam sığıyor**.
  - `⛶ Tam Ekran Odak Modu` butonuna gerçek tarayıcı **Fullscreen API (`requestFullscreen` / `exitFullscreen` + `webkit` yedekleri + `fullscreenchange` senkronizasyonu)** bağlandı; `Esc` veya `F11` ile çıkıldığında arayüz otomatik olarak normal moda dönüyor.
- **2026-12-05 (Güncelleme 13 — Son Performans, GPU & Üretim Optimizasyonu — PROJE TAMAMLANDI):**
  - **WebGL GPU & Pil Optimizasyonu:** Sekme arka plandayken (`document.hidden`) veya 3D sahne ekrandan dışarı kaydırıldığında (`IntersectionObserver`) boşuna kare çizimi durduruluyor (%0 boşta GPU kullanımı).
  - **Kaydırma & Bellek Optimizasyonu:** `scroll` / `resize` dinleyicileri `requestAnimationFrame` ile birleştirildi; Web Audio osilatör/kazanç düğümlerine `onended` bellek temizliği ve Gizli Sekme `localStorage` koruması eklendi.
  - **Dağıtım & Konsol Temizliği:** `favicon.ico` 404 hatasını önleyen gömülü SVG ikon + meta etiketleri eklendi; `vite.config.js` içinde `base: './'` (GitHub Pages alt klasör uyumu) ve `three-vendor` kod bölme (code-splitting) yapılandırıldı; yerel ağ HTTP kopyalama yedeği eklendi.
- **2026-12-05 (Güncelleme 14 — Hero HUD Gizleme, 60fps Animasyon Akıcılığı & GitHub Pages Otomasyonu):**
  - Hero bölümündeki 3D sahnenin sağ üst köşesindeki `I / II / III` rotor etiketleri (`#heroStageSlot .rotor-hud`) gizlendi (yalnızca Simülatör/Tur modunda aktif).
  - Alt bölümlerdeki kasma/takılma nedenleri giderildi: SVG kıvılcım ve kablo çizgilerindeki ağır `filter: drop-shadow(...)` ve üst bardaki `backdrop-filter: blur(14px)` kaldırıldı; sinyal yolu devresi her tuşta `innerHTML` ile baştan yaratılmak yerine kalıcı DOM (`ensureCircuitDom`) yapısına geçirildi; `.offsetWidth` zorunlu reflow'u kaldırıldı (`drumSnapA/B`); Three.js `pixelRatio <= 1.5` ve paylaşımlı 2 materyal yapısıyla 35 ayrı PBR klonu teke indirildi.
  - GitHub 100 MB dosya sınırına takılmaması için ham `3d/` klasörü `.gitignore` içine alındı (`11.1 MB` optimize `public/models/enigma_opt.glb` korunuyor) ve otomatik yayınlama için `.github/workflows/deploy.yml` eklendi.

## Update 15 — Mini Sınav + Rotor Düzeltmesi
- Yeni: `#quiz` bölümü (9 soru, TR/EN, anlık geri bildirim, puan, tekrar dene) — `src/data/quiz.js`, `src/ui/quiz.js`, i18n `quiz*` anahtarları, nav + mobil nav linki.
- Rotor hatası: mesaj yazılmışken rotor çevrilince Başlangıç anahtarı eziliyor, `Temizle & Başa Al` yanlış konuma dönüyordu. Artık Başlangıç yalnızca metin boşken güncellenir.
- Doğrulama: `npm test` 8/8, `npm run build` hatasız.

## Update 16 — Mobil Görünüm & Odak Modu Hata Düzeltmeleri
- Mobil yatay taşma hatası (`390px` ekranda `423px` taşan rotor/kontrol grid'i): `.workbench-top > *`, `.controls-panel > *`, `.rotors-row > *`, `.deck-grid > *` için `min-width: 0` ve `minmax(0, 1fr)` eklendi (`bad: []`, `scrollW === vw`).
- Mobil rotor kartlarında yan yana taşan `Halka` seçicisi (`<= 640px`) dikey yığıldı, `.rotor-select` / `.ring-select` font ve iç boşlukları daraltılarak `Rotor III` kırpılması giderildi.
- Mobil alt menüde (`.mobile-subnav`) gri kaydırma çubuğu gizlendi ve 5 bağlantının (`Mini Sınav` dahil) 375–390px ekrana kırpılmadan sığması sağlandı.
- Tam Ekran Odak Modu'nda (`body.focus-mode`) yeni eklenen `#quiz` bölümünün de gizlenmesi eklendi.
- Quiz başlığındaki "8 kısa soru" metni gerçek soru sayısıyla ("9 kısa soru" / "9 short questions") eşitlendi.
- Doğrulama: `npm test` 8/8, `npm run build` hatasız, headless Chromium mobil (375/390px) ölçümü 0 taşma ve 0 konsol hatası.


## Update 17 — 3D Model Yükleme Hızlandırması (11.64 MB → 3.04 MB)
- **WebP Dokular (`EXT_texture_webp`):** `scripts/prepare_model.py` güncellenerek 9 doku JPEG'den WebP'ye geçirildi (`low_mec.002_baseColor` 2048px keskin harfler korundu; toplam doku boyutu `3.73 MB → 1.43 MB`).
- **Meshopt Geometri Sıkıştırması (`EXT_meshopt_compression` + `KHR_mesh_quantization`):** 7.75 MB ham geometri `@gltf-transform/cli meshopt --level high` ile `~1.55 MB`'ye indirildi; 219 düğümün tamamı (`key_*`, `lamp_*`, `rotor_wheel_*`, `rotor_drum_*`, `plugboard_*`) eksiksiz korundu.
- **Toplam GLB Boyutu:** `11.64 MB → 3.04 MB` (**%74 küçülme**, ~4x daha hızlı indirme).
- **Tarayıcı Optimizasyonları:** `src/scene/enigmaScene.js` içine dahili `MeshoptDecoder` (harici CDN gerektirmez) ve canlı yükleme yüzdesi (`%0–%100`) eklendi; `index.html`'e `<link rel="preload" as="fetch" href="./models/enigma_opt.glb" crossorigin />` eklenerek modelin JS/CSS ile paralel indirilmesi sağlandı.
- **Doğrulama:** `npm test` 8/8, `npm run build` hatasız; headless Chromium'da modelin yüklendiği, `Q → C` tuş/lamba/rotor mekaniğinin 0 konsol hatasıyla çalıştığı ve görsel kalitenin korunduğu doğrulandı.

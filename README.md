# ENIGMA // Etkileşimli 3D Web Simülasyonu

> *“Her tuş bir şifre, her rotor bir sır.”*

Tarihsel **Wehrmacht Enigma I** şifre makinesinin üç rotor, reflektör (`UKW-B`) ve fiş paneli (`Steckerbrett`) mekaniğini Three.js 3D sahne ve 10 adımlı canlı elektrik sinyal izleyicisiyle öğreten çift dilli (`TR | EN`) web simülasyonu.

- **Geliştirici:** Mert Özemir (`mert65ozemir@proton.me`)
- **Teknoloji:** Vanilla JavaScript (ES Modules) · Three.js · Vite · Saf CSS · Web Audio API

---

## Hızlı Başlangıç

```bash
# Bağımlılıkları kur (ilk seferde)
npm install

# Geliştirme sunucusunu başlat (http://localhost:5173)
npm run dev

# Kriptografi motoru doğrulama testlerini çalıştır
npm test

# Üretim (statik dağıtım) paketini derle (dist/)
npm run build
```

---

## Proje Mimarisi

| Dosya | Açıklama |
| :--- | :--- |
| `src/core/enigma.js` | Sıfır bağımlılıklı Enigma I motoru (Rotor `I–V`, `UKW-B/C`, `Ringstellung`, `Steckerbrett`, mekanik *double-stepping* ve 10 adımlı sinyal izi). |
| `tests/enigma.test.js` | Tarihsel şifre vektörleri (`AAAAA → BDZGO`), çift adımlama (`ADV → AEW → BFX`), simetrik çözme ve öz-şifreleme yasağı (`A ≠ A`) testleri. |
| `src/scene/enigmaScene.js` | Three.js 3D sahnesi, kamera odak turu, 3D tuş basma, 3D lamba yanma, rotor pencere harfleri ve 3D Raycaster tıklama desteği. |
| `src/ui/simulator.js` | Hibrit simülatör kontrolcüsü, 10 adımlı kehribar/turkuaz canlı ve yavaş çekim sinyal yolu, PC/2D/3D klavye senkronu ve *"Çözmeyi Kanıtla"* otomasyonu. |
| `src/audio/sound.js` | Harici ses dosyası kullanmayan Web Audio mekanik tuş ve rotor dişlisi ses sentezleyici. |
| `src/data/i18n.js` | Sayfa yenilemeden anlık `TR | EN` dil geçiş sözlüğü. |
| `scripts/prepare_model.py` | 171 MB ham Sketchfab modelini 11.1 MB `public/models/enigma_opt.glb` boyutuna sıkıştırıp 26 tuş, 26 lamba ve 3 rotoru ayrı glTF düğümlerine ayıran betik. |

---

## Sunum İçin Kısa Gösterim Akışı
1. **Neden Kırılamaz Sanıldı?:** Rotorlar `A-A-A`, Fiş panelini temizleyip üst üste 5 kez **`A`** tuşuna basın → Çıktının **`BDZGO`** olduğunu (her basışta alfabenin kaydığını) gösterin.
2. **Yavaş Çekim Sinyal Yolu:** *"Yavaş Çekim"* kutusunu işaretleyip bir harfe basın → Sinyalin kehribar renkle ileri gidip `UKW-B` reflektörden turkuaz renkle döndüğünü adım adım izletin.
3. **Çift Adımlama (Double-Stepping):** Rotorları `I - II - III`, konumları **`A - D - V`** yapıp 2 kez tuşa basın → `A-D-V → A-E-W → B-F-X` geçişini ve *"ÇİFT ADIMLAMA TETİKLENDİ!"* uyarısını gösterin.
4. **Simetrik Çözme Kanıtı:** *"⚡ Örnek Mesaj Yükle"* butonuna basın, ardından *"🔄 Çıktıyı Girişe Al & Çözmeyi Kanıtla"* butonuna tıklayarak şifreli metnin aynı başlangıç ayarlarıyla orijinal mesaja dönüştüğünü canlı kanıtlayın.

---

## Lisans & Atıf
3D Model: [“Enigma Machine”](https://sketchfab.com/3d-models/enigma-machine-30b85c037a164174a109ad6f002b9c47) — [ASHISH (`3dmodelsmith`)](https://sketchfab.com/3dmodelsmith), [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/) lisansı ile kullanılmıştır.

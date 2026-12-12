/**
 * Bilingual (TR / EN) content dictionary for the Enigma Web Simulation.
 */

export const I18N = {
  tr: {
    metaTitle: 'ENIGMA // Etkileşimli 3D Şifreleme Simülasyonu',
    navAbout: 'Nedir?',
    navHow: 'Nasıl Çalışır?',
    navHistory: 'Tarihçe',
    navSimulator: 'Simülatör',
    navRunCta: 'Makineyi Çalıştır',
    soundOn: 'Ses: Açık',
    soundOff: 'Ses: Kapalı',

    heroBadge: 'KRİPTOGRAFİ TARİHİ · ETKİLEŞİMLİ 3D SİMÜLASYON',
    heroTitle: 'ENIGMA',
    heroSlogan: '“Her tuş bir şifre, her rotor bir sır.”',
    heroDesc:
      'II. Dünya Savaşı’nın en ünlü elektromekanik şifre makinesini tarayıcıda keşfedin. Rotorların her tuşta nasıl döndüğünü, elektrik sinyalinin reflektörden nasıl geri sektiğini 3D makine ve canlı devre izleyici üzerinde adım adım deneyimleyin.',
    heroBtnPrimary: 'Makineyi Çalıştır →',
    heroBtnSecondary: 'Nasıl Çalıştığını Keşfet',
    statKeysVal: '158.9 Kentilyon',
    statKeysLbl: 'Olası Anahtar Dizilimi',
    statRotorsVal: '3 Rotor + UKW-B',
    statRotorsLbl: 'Modüler Durum Makinesi',
    statFlawVal: 'A ≠ A',
    statFlawLbl: 'Reflektörün Ölümcül Kusuru',
    stageHint: 'Fareyle 3D makineyi döndürebilir, yakınlaştırabilirsiniz',
    stageLoading: '3D Enigma Makinesi Yükleniyor...',

    aboutTag: '01 // ENIGMA NEDİR?',
    aboutTitle: 'Neden “Kırılamaz” Sanıldı?',
    aboutLead:
      'Klasik Sezar şifresinde A harfi her zaman aynı harfe dönüşür. Enigma ise her tuş basımında iç kablolama haritasını değiştiren mekanik bir durum makinesidir: arka arkaya beş kez “A” tuşuna bassanız bile makine “BDZGO” gibi beş farklı harf üretir.',
    aboutCard1Title: 'Modüler Aritmetik (Mod 26)',
    aboutCard1Body:
      'Her rotor 26 harflik alfabeyi kendi iç kablolamasıyla karıştırır ve her adımda (x + konum − halka) mod 26 kaydırması uygular.',
    aboutCard2Title: '158,962,555,217,826,360,000 İhtimal',
    aboutCard2Body:
      'Rotor sırası, 26³ başlangıç konumu ve fiş panelindeki 10 kablo eşleşmesi birleştiğinde ortaya 158.9 kentilyon farklı başlangıç anahtarı çıkar.',
    aboutCard3Title: 'Kusursuz Simetri',
    aboutCard3Body:
      'Reflektör devresi sayesinde şifreleme ve çözme işlemi birebir aynıdır: alıcı makineyi aynı başlangıç harflerine getirip şifreli metni tuşladığında orijinal mesaj belirir.',

    howTag: '02 // ÜÇ ADIMDA NASIL ÇALIŞIR?',
    howTitle: 'Bir Tuşa Bastığınız Milisaniyede Ne Olur?',
    howSubtitle:
      'Adımlara tıklayarak sinyalin makine içindeki yolculuğunu ve 3D makine üzerindeki ilgili bileşenleri inceleyin.',
    howOverviewBtn: 'Genel Görünüm',
    dockPlug: '1. Fiş Paneli',
    dockRotors: '2. Rotorlar',
    dockLamp: '3. Lamba Panosu',

    step1Badge: 'ADIM 1 · MEKANİK TETİK & FİŞ PANELİ',
    step1Title: 'Rotor İlerler ve Fiş Paneli İlk Değişimi Yapar',
    step1Body:
      'Tuşa basıldığı anda elektrik akımı geçmeden hemen önce en sağdaki hızlı rotor (R3) bir adım döner (çentik noktasındaysa orta ve sol rotoru da tetikler). Ardından akım ön yüzdeki Fiş Panelinden (Steckerbrett) geçerek bağlı harf çiftlerini (ör. A↔K) birbiriyle takas eder.',
    step1Formula: 'Giriş → Rotor Adımlaması (+1 mod 26) → Fiş Paneli Takası',

    step2Badge: 'ADIM 2 · İLERİ ROTOR YOLU (KEHRİBAR SİNYAL)',
    step2Title: 'Sinyal Üç Rotordan Sağdan Sola Geçer (R3 → R2 → R1)',
    step2Body:
      'Elektrik sinyali sırasıyla Sağ (R3), Orta (R2) ve Sol (R1) rotorların karmaşık iç tellerinden geçer. Her rotor harfi bambaşka bir kontağa yönlendirir; üstelik rotorlar döndüğü için aynı harf bir sonraki vuruşta tamamen farklı bir telden geçer.',
    step2Formula: 'Fiş Çıkışı → Sağ Rotor (R3) → Orta Rotor (R2) → Sol Rotor (R1)',

    step3Badge: 'ADIM 3 · REFLEKTÖR & GERİ DÖNÜŞ (TURKUAZ SİNYAL)',
    step3Title: 'Reflektörden Seker, Ters Yönde Dönüp Lambayı Yakar',
    step3Body:
      'En soldaki Reflektör (UKW-B) sinyali geri çevirir ve akım R1 → R2 → R3 → Fiş Paneli üzerinden ters yönde geçerek Lamba Panosundaki sonuç harfini yakar. Reflektör hiçbir teli kendisine bağlamadığı için hiçbir harf asla kendisine şifrelenemez (A ≠ A).',
    step3Formula: 'UKW-B Reflektör → R1 → R2 → R3 → Fiş Paneli → Yanan Lamba',

    histTag: '03 // TARİHÇE & ÇÖZÜLME SÜRECİ',
    histTitle: 'Ticari İcattan Bletchley Park Zaferine',
    histSubtitle:
      'Enigma’nın kırılması hem II. Dünya Savaşı’nın seyrini değiştirdi hem de modern bilgisayar biliminin temellerini attı.',

    hist1Year: '1918 – 1926',
    hist1Title: 'Arthur Scherbius’un İcadı',
    hist1Body:
      'Alman mühendis Arthur Scherbius, başlangıçta bankacılık ve ticari sırları korumak için Enigma’yı tasarladı; kısa süre sonra Alman ordusu makineyi askeri standart haline getirdi.',

    hist2Year: '1932 – 1938',
    hist2Title: 'Polonya Şifre Bürosu & Rejewski',
    hist2Body:
      'Genç matematikçi Marian Rejewski ve ekibi, dilbilim yerine saf permütasyon matematiği kullanarak Enigma’nın iç rotor kablolamasını görmeden yeniden inşa etmeyi başardı.',

    hist3Year: '1939 – 1942',
    hist3Title: 'Bletchley Park & Alan Turing',
    hist3Body:
      'İngiltere’deki Bletchley Park’ta Alan Turing ve Gordon Welchman, Polonya’nın bulgularını geliştirerek “Bombe” adlı elektromekanik makineyi kurdu. Tahmin edilen hava durumu kalıplarını (“WETTER”) ve A≠A kusurunu kullanarak milyonlarca ihtimali dakikalar içinde elediler.',

    hist4Year: 'MİRAS',
    hist4Title: 'Modern Bilgisayar Çağına Geçiş',
    hist4Body:
      'Tarihçilere göre Ultra istihbaratı savaşı yaklaşık 2 yıl kısalttı; Bletchley Park’taki çalışmalar algoritmik düşünce ve modern bilgisayar mimarisinin doğuşuna öncülük etti.',

    simTag: '04 // CANLI UYGULAMA EKRANI',
    simTitle: 'Enigma I Etkileşimli Simülatörü',
    simSubtitle:
      'Bilgisayar klavyenizden veya ekran tuşlarından harflere basın; rotorların dönüşünü ve elektrik sinyalinin 10 adımlı yolunu canlı izleyin.',
    focusEnter: '⛶ Tam Ekran Odak Modu',
    focusExit: '✕ Odak Modundan Çık',
    presetBtn: '⚡ Örnek Mesaj Yükle',
    resetRotorsBtn: '↺ Rotorları Başa Al',
    slowMoLabel: 'Yavaş Çekim (Adım Adım Sinyal)',

    rotorPanelTitle: 'Rotor Konumları & Ayarları',
    startKeyLbl: 'Başlangıç:',
    nowKeyLbl: 'Şu An:',
    rotorLeftLbl: 'Sol Rotor',
    rotorMidLbl: 'Orta Rotor',
    rotorRightLbl: 'Sağ (Hızlı)',
    ringLbl: 'Halka',
    notchLbl: 'Çentik',

    plugPanelTitle: 'Fiş Paneli (Steckerbrett)',
    plugPlaceholder: 'Örn: AK ST PL (en fazla 13 çift)',
    plugHint: 'Harf soketlerine tıklayarak kablo takın/çıkarın veya kutuya çiftleri yazın (ör. AK ST).',
    plugValid: 'Fiş bağlantıları aktif',
    plugErrLength: 'Hata: Her bağlantı tam 2 harf olmalıdır (ör. AK).',
    plugErrSelf: 'Hata: Bir harf kendisine bağlanamaz (ör. AA).',
    plugErrDup: 'Hata: Bir harf birden fazla kabloda kullanılamaz.',

    signalTitle: 'CANLI ELEKTRİK SİNYAL YOLU',
    signalIdle: 'Sinyal izini görmek için bir tuşa basın...',
    sigForwardLegend: 'İleri Akım',
    sigReflectorLegend: 'Reflektör',
    sigReturnLegend: 'Dönüş Akımı',
    sigKey: 'Tuş',
    sigPlugIn: 'Fiş Giriş',
    sigRef: 'Reflektör',
    sigPlugOut: 'Fiş / Lamba',
    doubleStepBadge: 'ÇİFT ADIMLAMA TETİKLENDİ!',

    lampboardTitle: 'LAMBA PANOSU (GLÜHLAMPENFELD)',
    keyboardTitle: 'MEKANİK KLAVYE (TASTATUR — PC KLAVYESİ AKTİF)',

    ioInputLbl: 'Giriş Şeridi (Telgraf)',
    ioOutputLbl: 'Çıktı Şeridi (Şifreli / Çözülmüş)',
    group5Lbl: "5'li Grup",
    copyOutBtn: '📋 Kopyala',
    copiedMsg: '✓ Kopyalandı',
    ioInputEmpty: 'Henüz harf girilmedi...',
    ioOutputEmpty: 'Çıktı burada belirecek...',
    proveDecryptBtn: '🔄 Çıktıyı Girişe Al & Çözmeyi Kanıtla',
    clearTextBtn: '↺ Temizle & Başa Al',

    footerProjectTitle: 'Enigma Web Simülasyonu',
    footerSlogan: '“Her tuş bir şifre, her rotor bir sır.”',
    footerOwnerLbl: 'Geliştirici:',
    footerContactLbl: 'İletişim:',
    footerCreditPrefix: '3D Model Lisansı:',

    navQuiz: 'Mini Sınav',
    quizTag: '05 // MİNİ SINAV',
    quizTitle: 'Ne Kadar Öğrendin?',
    quizLead: 'Enigma hakkında 8 kısa soru. Her cevaptan sonra açıklamayı oku ve puanını gör.',
    quizQuestion: 'Soru',
    quizScore: 'Puan',
    quizCorrect: '✓ Doğru!',
    quizWrong: '✗ Yanlış.',
    quizNext: 'Sonraki Soru →',
    quizFinish: 'Sonucu Gör',
    quizRetry: '↺ Tekrar Dene',
    quizMsgPerfect: 'Mükemmel! Artık bir Bletchley Park şifre çözücüsüsün.',
    quizMsgGood: 'Güzel! Simülatörde biraz daha oynayıp tekrar dene.',
    quizMsgTry: 'Bir şansın daha var: bölümleri tekrar oku ve simülatörü dene.',
  },

  en: {
    metaTitle: 'ENIGMA // Interactive 3D Cipher Simulation',
    navAbout: 'What is Enigma?',
    navHow: 'How It Works',
    navHistory: 'History',
    navSimulator: 'Simulator',
    navRunCta: 'Launch Machine',
    soundOn: 'Sound: On',
    soundOff: 'Sound: Off',

    heroBadge: 'HISTORY OF CRYPTOGRAPHY · INTERACTIVE 3D SIMULATION',
    heroTitle: 'ENIGMA',
    heroSlogan: '“Every key a cipher, every rotor a secret.”',
    heroDesc:
      'Explore World War II’s iconic electromechanical cipher machine right in your browser. Watch the rotors step on every keystroke and trace how electrical current bounces back from the reflector across both a 3D machine and a live circuit tracer.',
    heroBtnPrimary: 'Launch Machine →',
    heroBtnSecondary: 'Explore How It Works',
    statKeysVal: '158.9 Quintillion',
    statKeysLbl: 'Possible Key Settings',
    statRotorsVal: '3 Rotors + UKW-B',
    statRotorsLbl: 'Modular State Machine',
    statFlawVal: 'A ≠ A',
    statFlawLbl: 'Fatal Reflector Flaw',
    stageHint: 'Drag to orbit the 3D machine, scroll to zoom',
    stageLoading: 'Loading 3D Enigma Machine...',

    aboutTag: '01 // WHAT IS ENIGMA?',
    aboutTitle: 'Why Was It Believed “Unbreakable”?',
    aboutLead:
      'In a simple Caesar cipher, the letter A always maps to the same letter. Enigma is a mechanical state machine that rewires its permutation on every single keystroke: press “A” five times in a row and it outputs five different letters like “BDZGO”.',
    aboutCard1Title: 'Modular Arithmetic (Mod 26)',
    aboutCard1Body:
      'Each rotor scrambles the 26-letter alphabet through internal wiring while applying a dynamic (x + pos − ring) mod 26 rotational offset.',
    aboutCard2Title: '158,962,555,217,826,360,000 Keys',
    aboutCard2Body:
      'Combining rotor wheel order, 26³ starting positions, and 10 plugboard cables yields 158.9 quintillion possible daily configurations.',
    aboutCard3Title: 'Reciprocal Symmetry',
    aboutCard3Body:
      'Thanks to the reflector loop, encryption and decryption are identical: set the receiver machine to the same starting letters, type the ciphertext, and the original message appears.',

    howTag: '02 // HOW IT WORKS IN 3 STEPS',
    howTitle: 'What Happens the Millisecond You Press a Key?',
    howSubtitle:
      'Click through each step to inspect the electrical journey and focus the camera on the corresponding 3D parts.',
    howOverviewBtn: 'Full Overview',
    dockPlug: '1. Plugboard',
    dockRotors: '2. Rotors',
    dockLamp: '3. Lampboard',

    step1Badge: 'STEP 1 · MECHANICAL STEP & PLUGBOARD',
    step1Title: 'Rotors Advance & Plugboard Swaps Pairs',
    step1Body:
      'The instant a key is pressed—before current even flows—the rightmost fast rotor (R3) steps forward by one letter (triggering middle and left rotors at turnover notches). Current then enters the front Plugboard (Steckerbrett), swapping paired letters (e.g. A↔K).',
    step1Formula: 'Keypress → Rotor Step (+1 mod 26) → Plugboard Swap',

    step2Badge: 'STEP 2 · FORWARD ROTOR PASS (AMBER SIGNAL)',
    step2Title: 'Current Travels Right-to-Left Across Three Rotors (R3 → R2 → R1)',
    step2Body:
      'The signal passes through the scrambled internal wiring of the Right (R3), Middle (R2), and Left (R1) rotors. Because the rotors rotate, pressing the same letter again routes electricity through completely different wires.',
    step2Formula: 'Plugboard Out → Right Rotor (R3) → Middle Rotor (R2) → Left Rotor (R1)',

    step3Badge: 'STEP 3 · REFLECTOR & RETURN PATH (TEAL SIGNAL)',
    step3Title: 'Reflector Bounces Current Back to Light a Lamp',
    step3Body:
      'The leftmost Reflector (UKW-B) loops the current back through R1 → R2 → R3 → Plugboard in reverse to illuminate the output bulb on the Lampboard. Because no contact loops back to itself, no letter can ever encrypt to itself (A ≠ A).',
    step3Formula: 'UKW-B Reflector → R1 → R2 → R3 → Plugboard → Lit Lamp',

    histTag: '03 // HISTORY & CRYPTANALYSIS',
    histTitle: 'From Commercial Patent to Bletchley Park',
    histSubtitle:
      'Breaking Enigma reshaped World War II and laid the foundations of modern computer science.',

    hist1Year: '1918 – 1926',
    hist1Title: 'Arthur Scherbius’s Invention',
    hist1Body:
      'German engineer Arthur Scherbius patented Enigma in Berlin to protect commercial and banking communications before the German military adopted and fortified it.',

    hist2Year: '1932 – 1938',
    hist2Title: 'Polish Cipher Bureau & Rejewski',
    hist2Body:
      'Mathematician Marian Rejewski and his Polish colleagues applied pure permutation group theory instead of linguistics to reconstruct Enigma’s secret internal rotor wiring.',

    hist3Year: '1939 – 1942',
    hist3Title: 'Bletchley Park & Alan Turing',
    hist3Body:
      'At Britain’s Bletchley Park, Alan Turing and Gordon Welchman built upon Polish breakthroughs to design the electromechanical “Bombe”, exploiting known weather-report cribs (“WETTER”) and the A≠A flaw to eliminate millions of settings in minutes.',

    hist4Year: 'LEGACY',
    hist4Title: 'Dawn of Modern Computing',
    hist4Body:
      'Historians estimate Ultra intelligence shortened the war by roughly two years while pioneering algorithmic cryptanalysis and programmable computing.',

    simTag: '04 // LIVE INTERACTIVE WORKBENCH',
    simTitle: 'Enigma I Interactive Simulator',
    simSubtitle:
      'Press keys on your physical keyboard or click on-screen keys; watch the rotors step and trace the 10-stage electrical path live.',
    focusEnter: '⛶ Fullscreen Focus Mode',
    focusExit: '✕ Exit Focus Mode',
    presetBtn: '⚡ Load Sample Cipher',
    resetRotorsBtn: '↺ Reset Rotors to Start',
    slowMoLabel: 'Slow Motion (Step-by-Step Signal)',

    rotorPanelTitle: 'Rotor Positions & Settings',
    startKeyLbl: 'Start:',
    nowKeyLbl: 'Now:',
    rotorLeftLbl: 'Left Rotor',
    rotorMidLbl: 'Middle Rotor',
    rotorRightLbl: 'Right (Fast)',
    ringLbl: 'Ring',
    notchLbl: 'Notch',

    plugPanelTitle: 'Plugboard (Steckerbrett)',
    plugPlaceholder: 'e.g. AK ST PL (up to 13 pairs)',
    plugHint: 'Click two letter sockets to patch/unplug a cable, or type pairs (e.g. AK ST).',
    plugValid: 'Plugboard cables active',
    plugErrLength: 'Error: Each cable must be a 2-letter pair (e.g. AK).',
    plugErrSelf: 'Error: A letter cannot be plugged into itself (e.g. AA).',
    plugErrDup: 'Error: A letter cannot be used in multiple cables.',

    signalTitle: 'LIVE ELECTRICAL SIGNAL PATH',
    signalIdle: 'Press any letter key to trace the electrical circuit...',
    sigForwardLegend: 'Forward Pass',
    sigReflectorLegend: 'Reflector',
    sigReturnLegend: 'Return Pass',
    sigKey: 'Key',
    sigPlugIn: 'Plug In',
    sigRef: 'Reflector',
    sigPlugOut: 'Plug / Lamp',
    doubleStepBadge: 'DOUBLE-STEP TRIGGERED!',

    lampboardTitle: 'LAMPBOARD (GLÜHLAMPENFELD)',
    keyboardTitle: 'MECHANICAL KEYBOARD (TASTATUR — PC KEYBOARD ACTIVE)',

    ioInputLbl: 'Input Tape (Telegraph)',
    ioOutputLbl: 'Output Tape (Cipher / Plaintext)',
    group5Lbl: '5-Char Groups',
    copyOutBtn: '📋 Copy',
    copiedMsg: '✓ Copied',
    ioInputEmpty: 'No letters typed yet...',
    ioOutputEmpty: 'Output will appear here...',
    proveDecryptBtn: '🔄 Copy Output to Input & Prove Decryption',
    clearTextBtn: '↺ Clear & Reset Key',

    footerProjectTitle: 'Enigma Web Simulation',
    footerSlogan: '“Every key a cipher, every rotor a secret.”',
    footerOwnerLbl: 'Developer:',
    footerContactLbl: 'Contact:',
    footerCreditPrefix: '3D Model Attribution:',

    navQuiz: 'Quiz',
    quizTag: '05 // MINI QUIZ',
    quizTitle: 'How Much Did You Learn?',
    quizLead: '8 short questions about Enigma. Read the explanation after each answer and track your score.',
    quizQuestion: 'Question',
    quizScore: 'Score',
    quizCorrect: '✓ Correct!',
    quizWrong: '✗ Wrong.',
    quizNext: 'Next Question →',
    quizFinish: 'See Result',
    quizRetry: '↺ Try Again',
    quizMsgPerfect: 'Perfect! You are a true Bletchley Park codebreaker now.',
    quizMsgGood: 'Nice! Play a bit more in the simulator and try again.',
    quizMsgTry: 'You get another shot: reread the sections and try the simulator.',
  },
};

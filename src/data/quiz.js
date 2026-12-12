/**
 * Enigma mini quiz. `a` is the index of the correct option (same in TR and EN).
 */
export const QUIZ = [
  {
    a: 0,
    tr: {
      q: 'Enigma’da bir harfe basıldığında, yanan lamba hangi harf ASLA olamaz?',
      o: ['Bastığın harfin kendisi', 'Alfabedeki bir sonraki harf', 'Z harfi', 'Hiçbir kısıt yoktur'],
      e: 'Yansıtıcı (reflektör) yüzünden bir harf asla kendine şifrelenmez. Bu zayıflık, kodu kıranların en büyük yardımcısıydı.',
    },
    en: {
      q: 'When you press a key on the Enigma, which letter can the lit lamp NEVER be?',
      o: ['The same letter you pressed', 'The next letter of the alphabet', 'The letter Z', 'There is no restriction'],
      e: 'Because of the reflector, a letter is never encrypted to itself. This weakness was the codebreakers’ best friend.',
    },
  },
  {
    a: 1,
    tr: {
      q: 'Wehrmacht Enigma I makinesinde aynı anda kaç rotor takılıdır?',
      o: ['2', '3', '4', '5'],
      e: 'Enigma I, 5 rotordan seçilen 3 tanesini kullanır (Kriegsmarine M4 ise 4 rotor kullanırdı).',
    },
    en: {
      q: 'How many rotors are installed at the same time in the Wehrmacht Enigma I?',
      o: ['2', '3', '4', '5'],
      e: 'Enigma I uses 3 rotors chosen from a set of 5 (the Kriegsmarine M4 used 4).',
    },
  },
  {
    a: 2,
    tr: {
      q: 'Yansıtıcının (Umkehrwalze, UKW) görevi nedir?',
      o: [
        'Tuşa basılınca rotorları döndürmek',
        'Harfleri kablolarla değiştirmek',
        'Sinyali rotorlardan geri göndermek',
        'Lambaları yakmak için akım üretmek',
      ],
      e: 'Yansıtıcı sinyali aynı rotorlardan ters yönde geri yollar. Bu sayede aynı ayarla şifreleme ve çözme aynı işlemdir.',
    },
    en: {
      q: 'What does the reflector (Umkehrwalze, UKW) do?',
      o: [
        'Turns the rotors when a key is pressed',
        'Swaps letters using cables',
        'Sends the signal back through the rotors',
        'Generates current to light the lamps',
      ],
      e: 'The reflector sends the signal back through the same rotors in reverse, so encryption and decryption are the same operation.',
    },
  },
  {
    a: 3,
    tr: {
      q: 'Şifreli metni, aynı başlangıç ayarlarıyla makineye tekrar yazarsan ne olur?',
      o: ['Daha da karışık bir metin çıkar', 'Hiçbir şey çıkmaz', 'Rastgele harfler çıkar', 'Orijinal metin geri gelir'],
      e: 'Enigma karşılıklıdır (reciprocal): A→X ise X→A olur. Tek şart, rotorların aynı başlangıç konumunda olmasıdır.',
    },
    en: {
      q: 'What happens if you type the ciphertext back in using the same starting settings?',
      o: ['An even more scrambled text', 'Nothing comes out', 'Random letters', 'The original text comes back'],
      e: 'Enigma is reciprocal: if A→X then X→A. The only requirement is that the rotors start at the same position.',
    },
  },
  {
    a: 1,
    tr: {
      q: 'Fiş panelinde (Steckerbrett) en fazla kaç harf çifti bağlanabilir?',
      o: ['10', '13', '26', '6'],
      e: '26 harf ikişer ikişer eşleşir, yani en fazla 13 çift. Pratikte Wehrmacht genelde 10 kablo kullandı.',
    },
    en: {
      q: 'What is the maximum number of letter pairs on the plugboard (Steckerbrett)?',
      o: ['10', '13', '26', '6'],
      e: '26 letters pair up two by two, so at most 13 pairs. In practice the Wehrmacht usually used 10 cables.',
    },
  },
  {
    a: 0,
    tr: {
      q: 'Orta rotor çentik (notch) konumundayken bir tuşa basılırsa ne olur?',
      o: [
        'Orta ve sol rotor birlikte ilerler (çift adımlama)',
        'Sadece sağ rotor ilerler',
        'Makine kilitlenir',
        'Yansıtıcı döner',
      ],
      e: 'Buna çift adımlama (double stepping) denir: orta rotor, sol rotoru da yanında götürür. Bu mekanik tuhaflık Enigma’yı karmaşıklaştırır.',
    },
    en: {
      q: 'What happens when you press a key while the middle rotor is at its notch?',
      o: [
        'Middle and left rotors advance together (double stepping)',
        'Only the right rotor advances',
        'The machine locks up',
        'The reflector turns',
      ],
      e: 'This is called double stepping: the middle rotor carries the left rotor along with it. This mechanical quirk adds complexity.',
    },
  },
  {
    a: 2,
    tr: {
      q: 'İngilizler Enigma’yı hangi merkezde kırmaya çalıştı?',
      o: ['Scapa Flow', 'Dover Kalesi', 'Bletchley Park', 'Buckingham Sarayı'],
      e: 'Alan Turing ve ekibi, Bletchley Park’ta “Bombe” makinesiyle günlük Enigma ayarlarını bulmaya çalıştı.',
    },
    en: {
      q: 'At which site did the British work to break Enigma?',
      o: ['Scapa Flow', 'Dover Castle', 'Bletchley Park', 'Buckingham Palace'],
      e: 'Alan Turing and his team used the “Bombe” machine at Bletchley Park to find the daily Enigma settings.',
    },
  },
  {
    a: 1,
    tr: {
      q: 'Enigma’yı ilk kez matematiksel olarak kıran Polonyalı matematikçi kimdir?',
      o: ['Alan Turing', 'Marian Rejewski', 'Claude Shannon', 'Konrad Zuse'],
      e: 'Marian Rejewski ve Polonya Şifre Bürosu, 1932’de permütasyon teorisiyle Enigma’nın kablolamasını çözdü.',
    },
    en: {
      q: 'Which Polish mathematician first broke Enigma mathematically?',
      o: ['Alan Turing', 'Marian Rejewski', 'Claude Shannon', 'Konrad Zuse'],
      e: 'Marian Rejewski and the Polish Cipher Bureau solved Enigma’s wiring in 1932 using permutation theory.',
    },
  },
  {
    a: 3,
    tr: {
      q: 'Halka ayarı (Ringstellung) neyi değiştirir?',
      o: [
        'Klavyenin dizilişini',
        'Lambaların rengini',
        'Fiş paneli bağlantılarını',
        'Rotor kablolamasının harf halkasına göre kaymasını',
      ],
      e: 'Halka ayarı, rotorun iç kablolamasını pencere harfine göre kaydırır; çentik de buna göre farklı anda tetiklenir.',
    },
    en: {
      q: 'What does the ring setting (Ringstellung) change?',
      o: [
        'The keyboard layout',
        'The color of the lamps',
        'The plugboard connections',
        'How the rotor wiring is offset relative to its letter ring',
      ],
      e: 'The ring setting shifts the rotor’s internal wiring relative to the window letter, which changes when the turnover is triggered.',
    },
  },
];

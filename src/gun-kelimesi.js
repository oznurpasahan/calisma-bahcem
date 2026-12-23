// Günün kelimesi: kelime defterinden ya da aşağıdaki hazır listeden. Bildirimler (cekirdek.js) ve ekranlar kullanır.
// Listeye satır ekleyebilirsin: [kelime, anlamı, örnek cümle]
const YENI_KELIMELER = [
  ['reliable', 'güvenilir', 'She is the most reliable person on the team.'],
  ['to postpone', 'ertelemek', 'They postponed the meeting until Friday.'],
  ['curious', 'meraklı', 'The cat was curious about the open box.'],
  ['to achieve', 'başarmak, ulaşmak', 'You can achieve a lot in one quiet hour.'],
  ['gradually', 'yavaş yavaş, giderek', 'My English is gradually getting better.'],
  ['a habit', 'alışkanlık', 'Reading before bed is a good habit.'],
  ['to encourage', 'cesaretlendirmek', 'My teacher encouraged me to speak more.'],
  ['although', '-e rağmen', 'Although it was raining, we went for a walk.'],
  ['effort', 'çaba', 'Learning a language takes time and effort.'],
  ['to avoid', 'kaçınmak', 'I try to avoid my phone while I study.'],
  ['grateful', 'minnettar', 'I am grateful for your help.'],
  ['to improve', 'geliştirmek, gelişmek', 'Listening every day will improve your accent.'],
  ['an opportunity', 'fırsat', 'This job is a great opportunity for me.'],
  ['to realize', 'farkına varmak', 'I realized that I had left my keys at home.'],
  ['confident', 'kendinden emin', 'He felt confident before the exam.'],
  ['a goal', 'hedef', 'Set a small goal for each day.'],
  ['to borrow', 'ödünç almak', 'Can I borrow your pen for a minute?'],
  ['certain', 'emin; belirli', 'I am certain that we have met before.'],
  ['to complain', 'şikâyet etmek', 'They complained about the noise.'],
  ['meanwhile', 'bu arada', 'I cooked dinner. Meanwhile, she set the table.'],
  ['to forgive', 'affetmek', 'It took her a long time to forgive him.'],
  ['patient', 'sabırlı', 'Be patient with yourself.'],
  ['to recognize', 'tanımak, fark etmek', 'I did not recognize you with short hair.'],
  ['a journey', 'yolculuk', 'The journey took almost nine hours.'],
  ['to depend on', 'bağlı olmak', 'The price depends on the size.'],
  ['rarely', 'nadiren', 'We rarely eat out during the week.'],
  ['to suggest', 'önermek', 'She suggested a different plan.'],
  ['ordinary', 'sıradan', 'It started as an ordinary Monday.'],
  ['to remind', 'hatırlatmak', 'Please remind me to call my mother.'],
  ['a solution', 'çözüm', 'We finally found a simple solution.'],
  ['to hesitate', 'tereddüt etmek', 'Do not hesitate to ask a question.'],
  ['familiar', 'tanıdık', 'Your voice sounds familiar.'],
  ['to manage', 'idare etmek, başarmak', 'He managed to finish the book in two days.'],
  ['a delay', 'gecikme', 'There is a short delay because of the snow.'],
  ['to notice', 'fark etmek', 'Did you notice the new sign?'],
  ['exhausted', 'bitkin', 'After the hike we were exhausted.'],
  ['to compare', 'karşılaştırmak', 'Do not compare your first day with their fifth year.'],
  ['nevertheless', 'yine de', 'It was difficult. Nevertheless, she kept going.'],
  ['to provide', 'sağlamak', 'The hotel provides free breakfast.'],
  ['a shortcut', 'kestirme yol', 'He knows a shortcut through the park.'],
  ['to spill', 'dökmek', 'I spilled coffee on my notebook.'],
  ['valuable', 'değerli', 'Thank you for your valuable advice.'],
  ['to interrupt', 'sözünü kesmek, bölmek', 'Sorry to interrupt, but the taxi is here.'],
  ['a mood', 'ruh hali', 'Music changes my mood quickly.'],
  ['to whisper', 'fısıldamak', 'She whispered the answer to her friend.'],
  ['obvious', 'açık, belli', 'The answer was obvious to everyone.'],
  ['to look forward to', 'dört gözle beklemek', 'I am looking forward to the summer.'],
  ['a challenge', 'zorluk, meydan okuma', 'Every new project is a challenge.'],
  ['to give up', 'vazgeçmek', 'She never gave up on her dream.'],
  ['cozy', 'sıcak ve rahat', 'We found a cozy café near the river.'],
  ['to figure out', 'çözmek, anlamak', 'I need to figure out how this works.'],
  ['a deadline', 'son teslim tarihi', 'The deadline is next Thursday.'],
  ['to concentrate', 'odaklanmak', 'It is hard to concentrate in a noisy room.'],
  ['suddenly', 'aniden', 'Suddenly, the lights went out.'],
  ['to gather', 'toplamak, toplanmak', 'The family gathered around the table.'],
  ['a bloom', 'çiçek açma; çiçek', 'The garden is in full bloom.'],
  ['to put off', 'ertelemek', 'Stop putting off your homework.'],
  ['thoughtful', 'düşünceli', 'It was thoughtful of you to call.'],
  ['to turn out', 'ortaya çıkmak, sonuçlanmak', 'The cake turned out better than I expected.'],
  ['worth', '-e değer', 'The museum is worth a visit.'],
];

// Aynı gün her cihazda aynı kelime çıkar
function gununKelimesi(veri, gun) {
  const sayi = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
  if (veri.ayar.gunKelimeKaynak === 'defter' && veri.kelimeler.length) {
    const aday = veri.kelimeler.filter((k) => k.gun < gun); // bugün eklenen, bugünün kelimesini değiştirmesin
    const k = (aday.length ? aday : veri.kelimeler).reduce((a, b) => (sayi(gun + b.id) < sayi(gun + a.id) ? b : a));
    return { kelime: k.kelime, anlam: k.anlam, ornek: k.ornek || '', defterden: true };
  }
  const n = Math.round(Date.parse(`${gun}T00:00:00Z`) / 86400000);
  const [kelime, anlam, ornek] = YENI_KELIMELER[(n * 23) % YENI_KELIMELER.length];
  return { kelime, anlam, ornek, defterden: false };
}

if (typeof module !== 'undefined') module.exports = { YENI_KELIMELER, gununKelimesi };

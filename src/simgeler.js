// Alışkanlık simgeleri ve kapak renkleri. Ekranlar ve ana ekran widget'ları kullanır.
const KAPAKLAR = { lavanta: '#7B6DB5', deniz: '#2F7F92', yaprak: '#4B7F52', gul: '#B8506A', bal: '#A8700F', gece: '#3E5480' };
const SIMGELER = {
  damla: ['Su', '<path d="M12 3C8 8.500 6 11.500 6 14.500a6 6 0 0 0 12 0C18 11.500 16 8.500 12 3Z"/>'],
  kitap: ['Kitap', '<path d="M12 6.500C9.500 4.500 6 4.500 3 5.200V18.500C6 17.800 9.500 17.800 12 19.800C14.500 17.800 18 17.800 21 18.500V5.200C18 4.500 14.500 4.500 12 6.500Z"/>'],
  agirlik: ['Spor', '<path d="M2 10h2V7h3v10H4v-3H2zM22 10h-2V7h-3v10h3v-3h2zM8 10.500h8v3H8z"/>'],
  ayak: ['Yürüyüş', '<ellipse cx="8" cy="9" rx="3.200" ry="5"/><ellipse cx="8" cy="17" rx="2.300" ry="2.200"/><ellipse cx="16" cy="11" rx="3.200" ry="5"/><ellipse cx="16" cy="19" rx="2.300" ry="2.200"/>'],
  ay: ['Uyku', '<path d="M19.500 14.500A8.500 8.500 0 1 1 10 3.500a7 7 0 0 0 9.500 11Z"/>'],
  gunes: ['Sabah', '<circle cx="12" cy="12" r="4.500"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'],
  kalp: ['Sağlık', '<path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 11.500 19 15 12 20Z"/>'],
  yaprak: ['Sakinlik', '<path d="M5 19C3 9 9 4 20 4C21 15 15 21 7 18L4 21Z"/>'],
  elma: ['Beslenme', '<path d="M12 8C9 6 4.500 7.500 4.500 12.500C4.500 17 8 21 10.500 20.500C11.500 20.200 12.500 20.200 13.500 20.500C16 21 19.500 17 19.500 12.500C19.500 7.500 15 6 12 8ZM12 7C12 4.500 13.500 3 16 3C16 5.500 14.500 7 12 7Z"/>'],
  kalem: ['Yazma', '<path d="M4 20l1-5L16 4l4 4L9 19Z"/>'],
  nota: ['Müzik', '<path d="M9 5l11-2v13a3 3 0 1 1-2.500-3V7L11.500 8.200V18A3 3 0 1 1 9 15Z"/>'],
  telefon: ['Ekransız', '<path fill-rule="evenodd" d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm0 3v12h8V5Z"/>'],
  yildiz: ['Diğer', '<path d="M12 3l2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800Z"/>'],
};

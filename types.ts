export interface Cat {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  additionalImages?: string[]; // Qo'shimcha rasmlar (base64 strings)
  phoneNumber: string; // Sotuvchi telefoni
  region: string; // Viloyat
  district: string; // Tuman
  createdAt: string; // ISO string
}

export interface Stats {
  total: number;
  addedToday: number;
  addedWeek: number;
  addedMonth: number;
  growth: {
    week: number; // percentage
    month: number; // percentage
  }
}

export const UZB_REGIONS: Record<string, string[]> = {
  "Toshkent shahri": [
    "Bektemir", "Chilonzor", "Hamza (Yashnobod)", "Mirobod", "Mirzo Ulug'bek", 
    "Sergeli", "Shayxontohur", "Olmazor", "Uchtepa", "Yakkasaroy", "Yunusobod", "Yangihayot"
  ],
  "Toshkent viloyati": [
    "Angren", "Bekobod", "Chirchiq", "Olmaliq", "Ohangaron", "Yangiyo'l", 
    "Bo'stonliq", "Parkent", "Piskent", "Zangiota", "Qibray"
  ],
  "Andijon viloyati": [
    "Andijon sh", "Asaka", "Baliqchi", "Bo'z", "Buloqboshi", "Xo'jaobod", "Shahrixon"
  ],
  "Buxoro viloyati": [
    "Buxoro sh", "G'ijduvon", "Jondor", "Kogon", "Olot", "Qorako'l", "Vobkent"
  ],
  "Farg'ona viloyati": [
    "Farg'ona sh", "Marg'ilon", "Qo'qon", "Oltiariq", "Bag'dod", "Beshariq", "Rishton"
  ],
  "Jizzax viloyati": [
    "Jizzax sh", "Arnasoy", "Baxmal", "G'allaorol", "Paxtakor", "Zomin"
  ],
  "Xorazm viloyati": [
    "Urganch", "Xiva", "Gurlan", "Hazorasp", "Xonqa", "Shovot"
  ],
  "Namangan viloyati": [
    "Namangan sh", "Chust", "Kosonsoy", "Mingbuloq", "Pop", "To'raqo'rg'on", "Uchqo'rg'on"
  ],
  "Navoiy viloyati": [
    "Navoiy sh", "Zarafshon", "Karmana", "Qiziltepa", "Nurota", "Uchquduq"
  ],
  "Qashqadaryo viloyati": [
    "Qarshi", "Shahrisabz", "Dehqonobod", "Kasbi", "Kitob", "Koson", "Yakkabog'"
  ],
  "Qoraqalpog'iston": [
    "Nukus", "Beruniy", "Qo'ng'irot", "Mo'ynoq", "To'rtko'l", "Xo'jayli"
  ],
  "Samarqand viloyati": [
    "Samarqand sh", "Urgut", "Kattaqo'rg'on", "Narpay", "Payariq", "Pastdarg'om", "Toyloq"
  ],
  "Sirdaryo viloyati": [
    "Guliston", "Yangiyer", "Boyovut", "Sayxunobod", "Sirdaryo", "Mirzaobod"
  ],
  "Surxondaryo viloyati": [
    "Termiz", "Denov", "Boysun", "Jarqo'rg'on", "Qumqo'rg'on", "Sherobod", "Sariosiyo"
  ]
};
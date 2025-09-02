export interface Ceremony {
  id: string;
  tip: string;
  mesto: string;
  datum: string;
  vreme: string;
  vremeKrstenja?: string;
  adresa: string;
  kucniBroj: string;
  telefon: string;
  parohija: string;
  svestenik: string;
  zakazaoSvestenik?: string; // Ко је заказао обред
  datumKreiranja?: string;    // Када је заказан
  vremeKreiranja?: string;    // У које време је заказан
  napomene?: string;
}

export interface PriestAccount {
  id: string;
  ime: string;
  email: string;
  password: string;
  role: 'priest' | 'admin';
  active: boolean;
  picture?: string;
  googleId?: string;
}

export type CeremonyType = 'opelo' | 'krstenje' | 'krstenje-x2' | 'krstenje-x3' | 'krstenje-x4' | 'krstenje-x5' | 'vencanje' | 'vencanje-krstenje' | 'parastos' | 'osvecenje-doma' | 'osvecenje-lokala';

export const ceremonyTypes: Record<CeremonyType, string> = {
  'opelo': 'Опело',
  'krstenje': 'Крштење',
  'krstenje-x2': 'Крштење x2',
  'krstenje-x3': 'Крштење x3',
  'krstenje-x4': 'Крштење x4',
  'krstenje-x5': 'Крштење x5',
  'vencanje': 'Венчање',
  'vencanje-krstenje': 'Венчање + Крштење',
  'parastos': 'Парастос',
  'osvecenje-doma': 'Освећење дома',
  'osvecenje-lokala': 'Освећење локала'
};

export const ceremonyColors: Record<CeremonyType, string> = {
  'opelo': 'bg-gray-100 text-gray-800 border-gray-300',
  'krstenje': 'bg-blue-100 text-blue-800 border-blue-300',
  'krstenje-x2': 'bg-blue-100 text-blue-800 border-blue-300',
  'krstenje-x3': 'bg-blue-100 text-blue-800 border-blue-300',
  'krstenje-x4': 'bg-blue-100 text-blue-800 border-blue-300',
  'krstenje-x5': 'bg-blue-100 text-blue-800 border-blue-300',
  'vencanje': 'bg-pink-100 text-pink-800 border-pink-300',
  'vencanje-krstenje': 'bg-purple-100 text-purple-800 border-purple-300',
  'parastos': 'bg-purple-100 text-purple-800 border-purple-300',
  'osvecenje-doma': 'bg-green-100 text-green-800 border-green-300',
  'osvecenje-lokala': 'bg-yellow-100 text-yellow-800 border-yellow-300'
};

export const priests = [
  'о. Радоје',
  'о. Миленко', 
  'о. Дарјан',
  'о. Саша',
  'о. Милорад',
  'о. Душан',
  'о. Урош',
  'о. Самоило'
];
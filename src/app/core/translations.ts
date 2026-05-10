import { Language } from './language';

type TranslationSet = {
  nav: {
    home: string;
    about: string;
    contact: string;
  };
};

export const translations: Record<Language, TranslationSet> = {
  it: {
    nav: {
      home: 'Home',
      about: 'Chi sono',
      contact: 'Contatti'
    }
  },
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      contact: 'Contact'
    }
  }
};
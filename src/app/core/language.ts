import { Injectable, signal } from '@angular/core';

export type Language = 'it' | 'en';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  currentLanguage = signal<Language>('it');

  setLanguage(lang: Language): void {
    this.currentLanguage.set(lang);
    localStorage.setItem('site-language', lang);
  }

  initLanguage(): void {
    const saved = localStorage.getItem('site-language');
    if (saved === 'it' || saved === 'en') {
      this.currentLanguage.set(saved);
    }
  }
}
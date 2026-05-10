import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LanguageService } from '../../core/language';
import { translations } from '../../core/translations';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {
  languageService = inject(LanguageService);

  menuOpen = signal(false);

  text = computed(() => {
    const lang = this.languageService.currentLanguage();
    return translations[lang];
  });

  setLanguage(lang: 'it' | 'en') {
    this.languageService.setLanguage(lang);
  }

  toggleMenu() {
    this.menuOpen.update(value => !value);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }

  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth > 900) {
      this.menuOpen.set(false);
    }
  }
}
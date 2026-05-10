import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './shared/header/header';
import { Footer } from './shared/footer/footer';
import { Cursor } from './shared/cursor/cursor';
import { LanguageService } from './core/language';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header, Footer, Cursor],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  constructor(private languageService: LanguageService) {
    this.languageService.initLanguage();
  }
}
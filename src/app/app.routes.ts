import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { About } from './pages/about/about';
import { Contact } from './pages/contact/contact';
import { Privacy } from './pages/privacy/privacy';
import { Cursor } from './shared/cursor/cursor';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'chi-sono', component: About },
  { path: 'contatti', component: Contact },
  { path: 'privacy', component: Privacy }
  
];

import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { DiarioDetalhes } from './pages/diario-detalhes/diario-detalhes';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'jogo/:id', component: DiarioDetalhes },
  { path: '**', redirectTo: '' }
];
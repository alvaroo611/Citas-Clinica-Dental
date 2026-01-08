import { Routes } from '@angular/router';
import { MainPageComponent } from './main-page/main-page.component';

export const routes: Routes = [
    
 
  {
    path: '', component: MainPageComponent  // Esta ruta se mostrará al inicio, por ejemplo
  },
  {
    path: '**', redirectTo: ''
  }
];

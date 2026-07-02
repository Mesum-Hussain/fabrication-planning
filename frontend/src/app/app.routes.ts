import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { IsoListComponent } from './isos/iso-list/iso-list.component';
import { IsoDetailsComponent } from './isos/iso-details/iso-details.component';
import { SpoolListComponent } from './spools/spool-list/spool-list.component';
import { SpoolDetailsComponent } from './spools/spool-details/spool-details.component';
import { MaterialListComponent } from './materials/material-list/material-list.component';
import { BatchListComponent } from './batches/batch-list/batch-list.component';
import { BatchDetailsComponent } from './batches/batch-details/batch-details.component';
import { LoginComponent } from './auth/login/login.component';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'isos', component: IsoListComponent, canActivate: [authGuard] },
  { path: 'isos/:id', component: IsoDetailsComponent, canActivate: [authGuard] },
  { path: 'spools', component: SpoolListComponent, canActivate: [authGuard] },
  { path: 'spools/:id', component: SpoolDetailsComponent, canActivate: [authGuard] },
  { path: 'materials', component: MaterialListComponent, canActivate: [authGuard] },
  { path: 'batches', component: BatchListComponent, canActivate: [authGuard] },
  { path: 'batches/:id', component: BatchDetailsComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];

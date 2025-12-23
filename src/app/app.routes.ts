import { Routes } from '@angular/router';
import { UsersComponent } from './components/users-component/users-component.component';
import { UserFormComponent } from './components/user-form/user-form.component';

export const routes: Routes = [
    {path : 'users', component : UsersComponent},
    {path : 'users/add', component : UserFormComponent},
    {path : 'users/edit/:id', component : UserFormComponent},
    {path : '', redirectTo : 'users', pathMatch : 'full'}
];

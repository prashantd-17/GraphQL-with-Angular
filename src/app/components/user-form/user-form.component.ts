import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../services/user-service.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApolloError } from '@apollo/client';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './user-form.component.html',
  styleUrl: './user-form.component.scss'
})
export class UserFormComponent implements OnInit {

  selectedUser:any;
  userForm!:FormGroup
  userId!:number
  isEditMode:boolean = false;

  constructor(private fb:FormBuilder, private userService:UserService, private route:ActivatedRoute, private toastr:ToastrService, private router:Router){}
  ngOnInit(): void {
    this.userForm = this.fb.group({
      name : ['', Validators.required],
      email : ['', [Validators.required, Validators.email]],
      age :['', Validators.required],
      gender : ['', Validators.required],
      mobileNumber: ['', Validators.required]
    })
     this.userId = Number(this.route.snapshot.paramMap.get('id'));
     if(this.router.url.includes('edit')) this.isEditMode = true;

    if (this.userId) {
      this.userService.getUserById(this.userId).subscribe(res => {
        const user = res.data.user;

        this.userForm.patchValue({
          name: user.name,
          email: user.email,
          age: user.age,
          gender: user.gender,
          mobileNumber: user.mobileNo
        });
      });
    }
  }

  cancel(){
    this.userForm.reset();
    this.router.navigate([''])
  }

  
  submit() {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const v = this.userForm.value;

    if (this.userId) {
      this.userService.updateUser(
        this.userId,
        v.name,
        v.email,
        v.age,
        v.gender,
        v.mobileNumber
      ).subscribe({
    next: () => {
     this.toastr.info('User updated successfully');
        this.router.navigate(['/users']);
      },
      error: (err) => {
    }
    });
  }
    // ADD user
    else {
      this.userService.addUser(
        v.name,
        v.email,
        v.age,
        v.gender,
      v.mobileNumber
      ).subscribe({
        next :()=> {
          this.toastr.success('User added successfully');
          this.router.navigate(['/users']);
        },
        error:()=>{}
      });
    }
  }

  // handleError(err:any){
  //    if (err instanceof ApolloError) {
  //       const gqlError = err.graphQLErrors?.[0];
  //       const code = gqlError?.extensions?.['code'];

  //       switch (code) {
  //         case 'BAD_USER_INPUT':
  //           this.toastr.error(gqlError.message)
  //           break;

  //         case 'UNAUTHENTICATED':
  //           this.toastr.error('Please login again')
  //           break;

  //         case 'FORBIDDEN':
  //           this.toastr.error('You do not have permission')
  //           break;

  //         default:
  //           this.toastr.error('Something went wrong')
  //       }
  //     } else {
  //           this.toastr.error('Network error. Please try again.')
  //     }
  // }

}

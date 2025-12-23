import { Component, OnInit, signal } from '@angular/core';
import { UserService } from '../../services/user-service.service';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { ApolloQueryResult } from '@apollo/client';
interface UsersQueryResponse {
  users: {
    edges: {
      node: {
        id: number;
        name: string;
        email: string;
        age: number;
        gender: string;
        mobileNo: string;
      };
    }[];
    pageInfo: {
      endCursor: string;
      hasNextPage: boolean;
    };
  };
}

@Component({
  selector: 'app-users-component',
  standalone: true,
  imports: [FormsModule, CommonModule, ReactiveFormsModule],
  templateUrl: './users-component.component.html',
  styleUrl: './users-component.component.scss'
})
export class UsersComponent implements OnInit {

  endCursor!:string;
  hasNextPage:boolean = false;
  users$!:Observable<ApolloQueryResult<UsersQueryResponse>>;;
  selectedUser: any = null;
  showForm = signal(false);
  
  pageSize = 10;
  currentPage = 1;

  pageCursors: (string | null)[] = [null];

  constructor(private userService: UserService, private fb:FormBuilder, private toastr: ToastrService, private router:Router) {}

  ngOnInit(): void {
    // this.userService.getUsers().subscribe((res:any)=>{
    //   this.users = res.data.users
    // })
    this.loadPage(1);
    this.users$ = this.userService.getUsers(10);
  }

  // loadMore(result: any){
  //   const pageInfo = result.data.users.pageInfo;
  //    if (pageInfo.hasNextPage) {
  //     this.userService.loadMoreUsers(pageInfo.endCursor);
  //   }
  // }

  loadPage(page: number) {
    this.currentPage = page;
    const cursor = this.pageCursors[page - 1] ?? null;
    this.users$ = this.userService.getUsers(this.pageSize, cursor);
  }

  addUser() {
    this.router.navigate(['/users/add']);
  }

  editUser(id: number) {
    this.router.navigate(['/users/edit', id]);
  }

  deleteUser(id: number) {
    this.userService.deleteUser(id).subscribe();
    this.toastr.error('User Deleted Successfully!')
  }

  nextPage(result: ApolloQueryResult<UsersQueryResponse>) {
    const pageInfo = result.data.users.pageInfo;
    if (!pageInfo.hasNextPage) return;

    this.pageCursors[this.currentPage] = pageInfo.endCursor;
    this.loadPage(this.currentPage + 1);
  }

  previousPage() {
    if (this.currentPage === 1) return;
    this.loadPage(this.currentPage - 1);
  }

  goToPage(page: number) {
    this.loadPage(page);
  }
}

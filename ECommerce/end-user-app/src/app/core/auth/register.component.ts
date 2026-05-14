import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>Register</h2>
        <form (ngSubmit)="onSubmit()">
          <div class="form-group"><label>Email</label><input type="email" [(ngModel)]="email" name="email" class="form-control" /></div>
          <div class="form-group"><label>Password</label><input type="password" [(ngModel)]="password" name="password" class="form-control" /></div>
          <div *ngIf="error" class="error">{{ error }}</div>
          <button type="submit" class="btn btn-primary" [disabled]="loading">{{ loading ? 'Loading...' : 'Register' }}</button>
        </form>
        <p class="auth-link">Already have an account? <a routerLink="/login">Login</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container { display: flex; justify-content: center; align-items: center; min-height: 80vh; }
    .auth-card { background: white; padding: 2rem; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); width: 100%; max-width: 400px; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 500; }
    .form-control { width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
    .btn { width: 100%; padding: 0.75rem; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; }
    .btn:disabled { opacity: 0.6; }
    .error { color: red; margin-bottom: 1rem; }
    .auth-link { text-align: center; margin-top: 1rem; }
    h2 { text-align: center; margin-bottom: 1.5rem; }
  `]
})
export class RegisterComponent {
  email = ''; password = ''; error = ''; loading = false;
  constructor(private auth: AuthService, private router: Router) {}
  onSubmit() {
    this.loading = true; this.error = '';
    this.auth.register(this.email, this.password).subscribe({
      next: (res) => { if (res.succeeded) { this.router.navigate(['/login']); } else this.error = res.errors.join(', '); this.loading = false; },
      error: () => { this.error = 'Registration failed'; this.loading = false; }
    });
  }
}

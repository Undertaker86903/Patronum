import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css'
})
export class Contact {

  nom = '';
  email = '';
  message = '';
  envoye = false;

  user: any = JSON.parse(localStorage.getItem('user') || 'null');

  logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.reload();
  }

  constructor(private http: HttpClient, public router: Router) {}

  envoyer() {
    this.http.post('http://localhost:8080/api/contact', { nom: this.nom, email: this.email, message: this.message }).subscribe((res: any) => {
      this.envoye = true;
      this.nom = '';
      this.email = '';
      this.message = '';
    });
  }
}

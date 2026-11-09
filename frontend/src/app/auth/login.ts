import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
<div class="w-full bg-[#0b0a1a]/90 border-b border-[#d4a017]/20 fixed top-0 z-50 backdrop-blur" style="height: 72px">
  <div class="max-w-[1180px] mx-auto px-[22px] flex items-center justify-between h-full">
    <div class="flex items-center gap-3 cursor-pointer" (click)="router.navigate(['/'])">
      <img src="assets/logo.png" class="w-[38px] h-[38px]">
      <h1 class="font-['Cinzel'] text-[24px] text-[#f3e3b5] tracking-[0.14em]">PATRONUM</h1>
    </div>
    <div class="hidden md:flex items-center gap-[34px] text-[15px] text-[#cfc8e6]">
      <div class="hover:text-[#f3d27a] cursor-pointer transition" (click)="router.navigate(['/'])">Accueil</div>
      <div class="hover:text-[#f3d27a] cursor-pointer transition" (click)="router.navigate(['/categorie', 1])">Objets</div>
      <div class="hover:text-[#f3d27a] cursor-pointer transition" (click)="router.navigate(['/categorie', 2])">Créatures</div>
      <div class="hover:text-[#f3d27a] cursor-pointer transition" (click)="router.navigate(['/categorie', 3])">Lieux</div>
      <div class="hover:text-[#f3d27a] cursor-pointer transition" (click)="router.navigate(['/categorie', 4])">Personnages</div>
        <div class="hover:text-[#f3d27a] cursor-pointer transition" (click)="router.navigate(['/recherche'])">Recherche</div>
    </div>
    <div>
      @if (user) {
        <div class="flex items-center gap-4 text-[14px]">
          <div class="text-[#cfc8e6]">Bonjour {{user.username}}</div>
          <div class="text-[#f3d27a] cursor-pointer hover:underline" (click)="router.navigate(['/favoris'])">Mes favoris</div>
          <div class="text-[#a69fc2] cursor-pointer hover:text-white" (click)="logout()">Déconnexion</div>
        </div>
      } @else {
        <div class="px-[18px] py-[8px] rounded-full border border-[#d4a017]/60 text-[#f3d27a] text-[14px] hover:bg-[#d4a017]/10 cursor-pointer transition" (click)="router.navigate(['/connexion'])">Connexion</div>
      }
    </div>
  </div>
</div>

<div class="pt-[72px] bg-[#0b0a1a] min-h-screen flex items-center justify-center px-[22px]" style="background-image: radial-gradient(circle at 50% 0%, #2a1f55 0%, #0b0a1a 60%);">
  <div class="w-full max-w-[440px] my-[80px] p-[38px] rounded-[24px] bg-[#14122a]/90 border border-[#d4a017]/20 shadow-[0_20px_80px_-20px_rgba(0,0,0,0.8)]">
    <h1 class="font-['Cinzel'] text-[32px] text-[#f8edd0] text-center mb-2">Connexion</h1>
    <div class="text-center text-[#a69fc2] mb-8 text-[14px]">Retrouvez vos articles favoris</div>
    <input [(ngModel)]="email" placeholder="Email" class="w-full mb-4 bg-white/5 border border-white/15 rounded-[12px] px-[18px] py-[13px] text-white placeholder:text-[#6f6890] outline-none focus:border-[#d4a017]/70">
    <input [(ngModel)]="password" type="password" placeholder="Mot de passe" class="w-full mb-6 bg-white/5 border border-white/15 rounded-[12px] px-[18px] py-[13px] text-white placeholder:text-[#6f6890] outline-none focus:border-[#d4a017]/70">
    @if (erreur) {
      <div class="mb-4 text-[14px] text-[#ff8a8a] bg-[#ff4d4d]/10 rounded-[10px] px-[14px] py-[10px]">{{erreur}}</div>
    }
    <div class="w-full text-center py-[14px] rounded-[12px] bg-gradient-to-r from-[#d4a017] to-[#f3d27a] text-[#1a1305] font-semibold cursor-pointer hover:brightness-110" (click)="login()">Se connecter</div>
    <div class="text-center text-[14px] text-[#a69fc2] mt-6">Pas encore de compte ? <span class="text-[#f3d27a] cursor-pointer underline" (click)="router.navigate(['/inscription'])">Cliquez ici</span></div>
  </div>
</div>

<div class="bg-[#07061a] border-t border-[#d4a017]/15 mt-[90px]">
  <div class="max-w-[1180px] mx-auto px-[22px] py-[52px] grid md:grid-cols-3 gap-10 text-[#a69fc2] text-[14px]">
    <div>
      <div class="font-['Cinzel'] text-[#f3e3b5] text-[20px] tracking-[0.14em] mb-3">PATRONUM</div>
      <div class="leading-[1.7]">L'encyclopédie illustrée du monde des sorciers. Objets, créatures, lieux et personnages, racontés avec passion.</div>
    </div>
    <div class="flex flex-col gap-2">
      <div class="text-[#f3e3b5] font-semibold mb-1">Explorer</div>
      <div class="cursor-pointer hover:text-[#f3d27a]" (click)="router.navigate(['/categorie', 1])">Objets magiques</div>
      <div class="cursor-pointer hover:text-[#f3d27a]" (click)="router.navigate(['/categorie', 2])">Créatures</div>
      <div class="cursor-pointer hover:text-[#f3d27a]" (click)="router.navigate(['/contact'])">Nous contacter</div>
      <a href="/mentions-legales" class="hover:text-[#f3d27a]">Mentions légales</a>
    </div>
    <div class="md:text-right">
      <div>© 2023 Patronum — tous droits réservés</div>
      <div class="mt-2 text-[12px] text-[#6f6890]">Site de fan, non officiel.</div>
    </div>
  </div>
</div>
`,
})
export class Login {

  email = '';
  password = '';
  erreur = '';

  user: any = JSON.parse(localStorage.getItem('user') || 'null');

  logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.reload();
  }

  constructor(private http: HttpClient, public router: Router) {}

  login() {
    this.http.post('http://localhost:8080/api/login', { email: this.email, password: this.password }).subscribe({
      next: (res: any) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        console.log('connecte', res.user);
        this.router.navigate(['/']).then(() => window.location.reload());
      },
      error: (err: any) => {
        this.erreur = err.error.erreur;
      }
    });
  }
}

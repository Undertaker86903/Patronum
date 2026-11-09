import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-favoris',
  standalone: true,
  imports: [CommonModule],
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
        <div class="hover:text-[#f3d27a] cursor-pointer transition" (click)="router.navigate(['/contact'])">Contact</div>
    </div>
    <div>
      <div *ngIf="user" class="flex items-center gap-4 text-[14px]">
        <div class="text-[#cfc8e6]">Bonjour {{user.username}}</div>
        <div class="text-[#f3d27a] cursor-pointer hover:underline" (click)="router.navigate(['/favoris'])">Mes favoris</div>
        <div class="text-[#a69fc2] cursor-pointer hover:text-white" (click)="logout()">Déconnexion</div>
      </div>
      <div *ngIf="!user" class="px-[18px] py-[8px] rounded-full border border-[#d4a017]/60 text-[#f3d27a] text-[14px] hover:bg-[#d4a017]/10 cursor-pointer transition" (click)="router.navigate(['/connexion'])">Connexion</div>
    </div>
  </div>
</div>

<div class="pt-[72px] bg-[#0b0a1a] min-h-screen">
  <div class="max-w-[1180px] mx-auto px-[22px] pt-[70px]">
    <h1 class="font-['Cinzel'] text-[44px] text-[#f8edd0] mb-2">Mes favoris</h1>
    <div class="text-[#a69fc2] mb-10">Les articles que vous avez mis de côté.</div>
    <div *ngIf="!user" class="p-[28px] rounded-[18px] bg-[#14122a] text-[#cfc8e6]">Vous devez être connecté. <span class="text-[#f3d27a] underline cursor-pointer" (click)="router.navigate(['/connexion'])">Cliquez ici</span></div>
    <div *ngIf="user && favoris.length == 0" class="p-[28px] rounded-[18px] bg-[#14122a] text-[#cfc8e6]">Aucun favori pour le moment.</div>
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <div *ngFor="let a of favoris" class="rounded-[18px] overflow-hidden bg-[#14122a] border border-white/5">
        <img [src]="a.image" class="w-full h-[190px] object-cover cursor-pointer" (click)="goTo(a.id)">
        <div class="p-[20px] flex items-center justify-between">
          <h4 class="font-['Cinzel'] text-[20px] text-[#f8edd0]">{{a.titre}}</h4>
          <div class="text-[13px] text-[#ff8a8a] cursor-pointer hover:underline" (click)="retirer(a.id)">Retirer</div>
        </div>
      </div>
    </div>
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
export class FavorisComponent implements OnInit {

  favoris: any = [];

  user: any = JSON.parse(localStorage.getItem('user') || 'null');

  logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.reload();
  }

  constructor(private http: HttpClient, public router: Router) {}

  ngOnInit() {
    if (this.user) {
      let headers = new HttpHeaders({ 'Authorization': localStorage.getItem('token') || '' });
      this.http.get('http://localhost:8080/api/users/' + this.user.id + '/favoris', { headers: headers }).subscribe((data: any) => {
        this.favoris = data;
      });
    }
  }

  retirer(id: any) {
    this.http.delete('http://localhost:8080/api/users/' + this.user.id + '/favoris/' + id).subscribe(() => {
      this.favoris = this.favoris.filter((f: any) => f.id != id);
    });
  }

  goTo(id: any) {
    if (id == 1) {
      this.router.navigate(['/baguette-de-sureau']);
    } else if (id == 2) {
      this.router.navigate(['/retourneur-de-temps']);
    } else if (id == 3) {
      this.router.navigate(['/cape-invisibilite']);
    } else if (id == 4) {
      this.router.navigate(['/hippogriffe']);
    } else if (id == 5) {
      this.router.navigate(['/niffleur']);
    } else if (id == 6) {
      this.router.navigate(['/phenix']);
    } else if (id == 7) {
      this.router.navigate(['/poudlard']);
    } else if (id == 8) {
      this.router.navigate(['/chemin-de-traverse']);
    } else if (id == 9) {
      this.router.navigate(['/albus-dumbledore']);
    } else if (id == 10) {
      this.router.navigate(['/luna-lovegood']);
    }
  }
}

import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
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

<div class="relative min-h-[640px] flex items-center pt-[72px] overflow-hidden" style="background-image: url('assets/fond-site-new-NE-PAS-SUPPRIMER.png'); background-size: cover; background-position: center;">
  <div class="absolute inset-0 bg-gradient-to-b from-[#0b0a1a]/30 via-[#0b0a1a]/60 to-[#0b0a1a]"></div>
  <div class="relative max-w-[1180px] mx-auto px-[22px] w-full">
    <div class="max-w-[700px]">
      <div class="text-[#f3d27a] uppercase tracking-[0.3em] text-[13px] mb-5">L'encyclopédie du monde magique</div>
      <h1 class="font-['Cinzel'] text-[48px] md:text-[68px] leading-[1.05] text-[#f8edd0] mb-6">Plongez dans l'univers des sorciers</h1>
      <div class="text-[18px] text-[#cfc8e6] leading-[1.7] mb-9">Baguettes légendaires, créatures fantastiques, lieux secrets et personnages inoubliables : découvrez nos fiches illustrées.</div>
      <div class="flex gap-3 max-w-[560px]">
        <input [(ngModel)]="recherche" (keyup.enter)="chercher()" placeholder="Rechercher un article..." class="flex-1 bg-white/10 border border-white/15 rounded-full px-[22px] py-[14px] text-white placeholder:text-[#a69fc2] outline-none focus:border-[#d4a017]/70 backdrop-blur">
        <div class="px-[26px] py-[14px] rounded-full bg-gradient-to-r from-[#d4a017] to-[#f3d27a] text-[#1a1305] font-semibold cursor-pointer hover:brightness-110 transition" (click)="chercher()">Rechercher</div>
      </div>
    </div>
  </div>
</div>

<div class="bg-[#0b0a1a]">
  <div class="max-w-[1180px] mx-auto px-[22px] -mt-[60px] relative">
    <div class="grid grid-cols-2 md:grid-cols-4 gap-5">
      <div class="rounded-[18px] p-[24px] bg-[#14122a] border border-white/5 hover:border-[#d4a017]/50 cursor-pointer transition" (click)="router.navigate(['/categorie', 1])">
        <div class="text-[30px] mb-3">🪄</div>
        <div class="font-['Cinzel'] text-[19px] text-[#f8edd0]">Objets magiques</div>
        <div class="text-[13px] text-[#a69fc2] mt-1">Artefacts et reliques</div>
      </div>
      <div class="rounded-[18px] p-[24px] bg-[#14122a] border border-white/5 hover:border-[#2f9e6b]/60 cursor-pointer transition" (click)="router.navigate(['/categorie', 2])">
        <div class="text-[30px] mb-3">🐉</div>
        <div class="font-['Cinzel'] text-[19px] text-[#f8edd0]">Créatures</div>
        <div class="text-[13px] text-[#a69fc2] mt-1">Bêtes fantastiques</div>
      </div>
      <div class="rounded-[18px] p-[24px] bg-[#14122a] border border-white/5 hover:border-[#5b6ee1]/60 cursor-pointer transition" (click)="router.navigate(['/categorie', 3])">
        <div class="text-[30px] mb-3">🏰</div>
        <div class="font-['Cinzel'] text-[19px] text-[#f8edd0]">Lieux</div>
        <div class="text-[13px] text-[#a69fc2] mt-1">Écoles et rues cachées</div>
      </div>
      <div class="rounded-[18px] p-[24px] bg-[#14122a] border border-white/5 hover:border-[#b03a48]/60 cursor-pointer transition" (click)="router.navigate(['/categorie', 4])">
        <div class="text-[30px] mb-3">🧙</div>
        <div class="font-['Cinzel'] text-[19px] text-[#f8edd0]">Personnages</div>
        <div class="text-[13px] text-[#a69fc2] mt-1">Sorcières et sorciers</div>
      </div>
    </div>

    <div class="mt-[90px]">
      <div class="flex items-end justify-between mb-8">
        <div>
          <div class="text-[#f3d27a] uppercase tracking-[0.25em] text-[12px] mb-2">Sélection</div>
          <h1 class="font-['Cinzel'] text-[34px] text-[#f8edd0]">À la une</h1>
        </div>
      </div>
      <div class="grid md:grid-cols-2 gap-6">
        <div *ngFor="let a of aLaUne" class="group relative h-[340px] rounded-[22px] overflow-hidden cursor-pointer" (click)="goTo(a.id)">
          <img [src]="a.image" class="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700">
          <div class="absolute inset-0 bg-gradient-to-t from-[#0b0a1a] via-[#0b0a1a]/30 to-transparent"></div>
          <div class="absolute bottom-0 p-[28px]">
            <div class="text-[11px] font-bold uppercase tracking-[0.14em] mb-2" [style.color]="a.categorie?.couleur">{{a.categorie?.nom}}</div>
            <h4 class="font-['Cinzel'] text-[28px] text-[#f8edd0] mb-2">{{a.titre}}</h4>
            <div class="text-[14px] text-[#cfc8e6]">{{formatDate(a.datePublication)}} · {{a.vues}} vues</div>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-[90px]">
      <div class="text-[#f3d27a] uppercase tracking-[0.25em] text-[12px] mb-2">Tout le grimoire</div>
      <h4 class="font-['Cinzel'] text-[34px] text-[#f8edd0] mb-8">Tous les articles</h4>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div *ngFor="let a of articles" class="group cursor-pointer rounded-[18px] overflow-hidden bg-[#14122a] border border-white/5 hover:border-[#d4a017]/40 hover:-translate-y-[4px] transition-all duration-300 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.6)]" (click)="goTo(a.id)">
            <div class="h-[210px] overflow-hidden">
              <img [src]="a.image" class="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500">
            </div>
            <div class="p-[22px]">
              <div class="text-[11px] font-bold uppercase tracking-[0.14em] mb-2" [style.color]="a.categorie?.couleur">{{a.categorie?.nom}}</div>
              <h4 class="font-['Cinzel'] text-[21px] text-[#f8edd0] mb-2">{{a.titre}}</h4>
              <div class="text-[14px] text-[#a69fc2] leading-[1.6]">{{ a.resume.length > 95 ? a.resume.substring(0, 95) + '...' : a.resume }}</div>
              <div class="text-[12px] text-[#6f6890] mt-4">{{formatDate(a.datePublication)}}</div>
            </div>
          </div>
      </div>
    </div>

    <div class="mt-[90px] rounded-[26px] p-[44px] bg-gradient-to-r from-[#1c1638] to-[#2a1838] border border-[#d4a017]/20 text-center">
      <div class="font-['Cinzel'] text-[28px] text-[#f8edd0] mb-3">Une créature manque à l'appel ?</div>
      <div class="text-[#cfc8e6] mb-6">Proposez-nous un sujet d'article, nous lisons tous les messages.</div>
      <span class="text-[#f3d27a] underline cursor-pointer" (click)="router.navigate(['/contact'])">Cliquez ici</span>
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
export class HomeComponent implements OnInit {

  articles: any = [];
  aLaUne: any = [];
  recherche = '';

  user: any = JSON.parse(localStorage.getItem('user') || 'null');

  logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.reload();
  }

  constructor(private http: HttpClient, public router: Router) {}

  ngOnInit() {
    this.http.get('http://localhost:8080/api/articles').subscribe((data: any) => {
      this.articles = data;
      this.aLaUne = [];
      for (let i = 0; i < data.length; i++) {
        if (data[i].miseEnAvant == true) {
          this.aLaUne.push(data[i]);
        }
      }
      console.log(this.articles);
    });
  }

  chercher() {
    this.router.navigate(['/recherche'], { queryParams: { q: this.recherche } });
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

  formatDate(d: any) {
    return new Date(d).toLocaleDateString('fr-FR');
  }
}

import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dumbledore',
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
  <div class="relative h-[460px] w-full overflow-hidden">
    <img src="assets/IMG_8841.png" class="w-full h-full object-cover">
    <div class="absolute inset-0 bg-gradient-to-t from-[#0b0a1a] via-[#0b0a1a]/40 to-transparent"></div>
    <div class="absolute bottom-0 left-0 right-0">
      <div class="max-w-[860px] mx-auto px-[22px] pb-[40px]">
        <div class="text-[13px] text-[#a69fc2] mb-4"><span class="cursor-pointer hover:text-[#f3d27a]" (click)="router.navigate(['/'])">Accueil</span> / <span>{{article?.categorie?.nom}}</span></div>
        <div class="inline-block px-[12px] py-[4px] rounded-full text-[12px] font-semibold uppercase tracking-[0.1em] mb-4" [style.background]="article?.categorie?.couleur + '33'" [style.color]="article?.categorie?.couleur">{{article?.categorie?.nom}}</div>
        <h1 class="font-['Cinzel'] text-[42px] md:text-[56px] leading-[1.1] text-[#f8edd0]">{{article?.titre}}</h1>
      </div>
    </div>
  </div>

  <div class="max-w-[860px] mx-auto px-[22px]">
    <div class="flex flex-wrap items-center gap-4 text-[14px] text-[#a69fc2] py-6 border-b border-white/10">
      <div>Publié le {{formatDate(article?.datePublication)}}</div>
      <div>•</div>
      <div>{{article?.vues}} vues</div>
      <div class="ml-auto px-[16px] py-[8px] rounded-full border border-[#d4a017]/50 text-[#f3d27a] cursor-pointer hover:bg-[#d4a017]/10 transition" (click)="ajouterFavori()">♡ Ajouter aux favoris</div>
    </div>

    <div class="text-[19px] leading-[1.75] italic py-8" style="color: #e6dcc3">{{article?.resume}}</div>

    <div class="contenu text-[#d8d2e8] text-[17px] leading-[1.85]" [innerHTML]="contenu"></div>

    <div *ngIf="article?.images?.length > 0" class="mt-12">
      <h3 class="font-['Cinzel'] text-[24px] text-[#f3e3b5] mb-5">Galerie</h3>
      <div class="grid grid-cols-2 gap-4">
        <div *ngFor="let img of article.images">
          <img [src]="img.url" class="rounded-[14px] w-full h-[220px] object-cover">
          <div class="text-[13px] text-[#a69fc2] mt-2">{{img.legende}}</div>
        </div>
      </div>
    </div>

    <div class="mt-14 p-[28px] rounded-[18px] bg-[#16142b] border border-white/5 text-[#cfc8e6]">
      Envie d'en découvrir plus ? <span class="text-[#f3d27a] underline cursor-pointer" (click)="router.navigate(['/categorie', article?.categorie?.id])">Cliquez ici</span> pour voir les autres articles de la catégorie.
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
  styles: [`
    :host ::ng-deep .contenu p { margin-bottom: 20px; }
    :host ::ng-deep .contenu h4 { font-family: 'Cinzel', serif; font-size: 24px; color: #f3e3b5; margin: 34px 0 12px; }
    :host ::ng-deep .contenu strong { color: #f3d27a; font-weight: 600; }
  `]
})
export class DumbledoreComponent implements OnInit {

  article: any;
  contenu: any;

  user: any = JSON.parse(localStorage.getItem('user') || 'null');

  logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.reload();
  }

  constructor(private http: HttpClient, public router: Router, private sanitizer: DomSanitizer) {}

  ngOnInit() {
    this.http.get('http://localhost:8080/api/articles/9').subscribe((res: any) => {
      this.article = res;
      this.contenu = this.sanitizer.bypassSecurityTrustHtml(res.contenu);
      console.log(res);
    });
  }

  ajouterFavori() {
    if (!this.user) {
      alert('Vous devez etre connecte');
      return;
    }
    let headers = new HttpHeaders({ 'Authorization': localStorage.getItem('token') || '' });
    this.http.post('http://localhost:8080/api/users/' + this.user.id + '/favoris/9', {}, { headers: headers }).subscribe((res: any) => {
      alert('Ajouté aux favoris !');
    });
  }

  formatDate(d: any) {
    var date = new Date(d);
    var mois = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
    return date.getDate() + ' ' + mois[date.getMonth()] + ' ' + date.getFullYear();
  }
}

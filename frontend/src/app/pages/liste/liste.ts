import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-liste',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './liste.html',
})
export class Liste implements OnInit {

  articles: any = [];
  categorie: any;
  loading = true;

  user: any = JSON.parse(localStorage.getItem('user') || 'null');

  logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.reload();
  }

  constructor(private http: HttpClient, public router: Router, private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.params.subscribe((p: any) => {
      this.loading = true;
      this.http.get('http://localhost:8080/api/categories').subscribe((cats: any) => {
        for (let c of cats) {
          if (c.id == p.id) {
            this.categorie = c;
          }
        }
      });
      this.http.get('http://localhost:8080/api/categories/' + p.id + '/articles').subscribe((data: any) => {
        this.articles = data;
        this.loading = false;
      });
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

  formatDate(d: any) {
    if (!d) return '';
    let p = d.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }
}

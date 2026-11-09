import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';

// ancienne version de la home, garder au cas ou
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-home-old',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="background: black; color: white; padding: 20px">
      <h1>Bienvenue sur Patronum</h1>
      <p>Site en construction...</p>
      <div *ngFor="let a of articles">{{a.titre}}</div>
    </div>
  `
})
export class HomeOldComponent {
  articles: any = [];
}

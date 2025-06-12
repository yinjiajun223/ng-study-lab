import { Component } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.component.html',
  styleUrl: './welcome.component.less',
  imports: [NzButtonModule],
})
export class WelcomeComponent {
  constructor() {}
}

import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-sign-out',
  templateUrl: './sign-out.html',
  styleUrl: './sign-out.scss',
})
export class SignOut {
  readonly host = input.required<string>();
  readonly pending = input.required<boolean>();
  readonly error = input.required<string>();
  readonly confirmed = output<void>();
}

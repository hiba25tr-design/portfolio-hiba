import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {
  private readonly fb = inject(FormBuilder);

  readonly isSubmitting = signal(false);
  readonly isSuccess = signal(false);
  readonly errorMessage = signal('');
  readonly hasSubmitted = signal(false);

  readonly form = this.fb.group({
    fullName: [
      '',
      [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(60),
        this.fullNameValidator(),
      ],
    ],
    email: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(120),
      ],
    ],
    subject: [
      'Richiesta dal portfolio',
      [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(80),
        this.noOnlySymbolsValidator(),
      ],
    ],
    message: [
      '',
      [
        Validators.required,
        Validators.minLength(20),
        Validators.maxLength(1200),
        this.messageValidator(),
      ],
    ],
    privacy: [false, [Validators.requiredTrue]],
    companyWebsite: [''],
  });

  readonly messageLength = computed(() => {
    const value = this.form.get('message')?.value ?? '';
    return String(value).length;
  });

  async onSubmit(): Promise<void> {
    this.hasSubmitted.set(true);
    this.isSuccess.set(false);
    this.errorMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    try {
      const response = await fetch('http://localhost:3000/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(this.form.getRawValue()),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || 'Invio non riuscito.');
      }

      this.isSuccess.set(true);
      this.hasSubmitted.set(false);

      this.form.reset({
        fullName: '',
        email: '',
        subject: 'Richiesta dal portfolio',
        message: '',
        privacy: false,
        companyWebsite: '',
      });
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error ? error.message : 'Si è verificato un errore.'
      );
    } finally {
      this.isSubmitting.set(false);
    }
  }

  showError(controlName: 'fullName' | 'email' | 'subject' | 'message' | 'privacy'): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.hasSubmitted());
  }

  getErrorMessage(controlName: 'fullName' | 'email' | 'subject' | 'message' | 'privacy'): string {
    const control = this.form.get(controlName);

    if (!control || !control.errors) return '';

    if (controlName === 'fullName') {
      if (control.errors['required']) return 'Inserisci nome e cognome.';
      if (control.errors['minlength']) return 'Inserisci nome e cognome completi.';
      if (control.errors['maxlength']) return 'Il nome è troppo lungo.';
      if (control.errors['fullName']) return 'Inserisci almeno nome e cognome, senza simboli strani.';
    }

    if (controlName === 'email') {
      if (control.errors['required']) return 'Inserisci la tua email.';
      if (control.errors['email']) return 'Inserisci un indirizzo email valido.';
      if (control.errors['maxlength']) return 'L’email è troppo lunga.';
    }

    if (controlName === 'subject') {
      if (control.errors['required']) return 'Inserisci un oggetto.';
      if (control.errors['minlength']) return 'L’oggetto è troppo corto.';
      if (control.errors['maxlength']) return 'L’oggetto è troppo lungo.';
      if (control.errors['onlySymbols']) return 'Scrivi un oggetto valido.';
    }

    if (controlName === 'message') {
      if (control.errors['required']) return 'Inserisci un messaggio.';
      if (control.errors['minlength']) return 'Il messaggio deve contenere almeno 20 caratteri.';
      if (control.errors['maxlength']) return 'Il messaggio è troppo lungo.';
      if (control.errors['invalidMessage']) return 'Scrivi un messaggio reale, non solo simboli o testo casuale.';
    }

    if (controlName === 'privacy') {
      return 'Devi accettare il trattamento dei dati.';
    }

    return 'Campo non valido.';
  }

  private fullNameValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const rawValue = String(control.value ?? '').trim().replace(/\s+/g, ' ');

      if (!rawValue) return null;

      const parts = rawValue.split(' ').filter(Boolean);
      const validChars = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/u.test(rawValue);
      const hasTwoWords = parts.length >= 2;
      const everyPartValid = parts.every((part) => part.length >= 2);

      return validChars && hasTwoWords && everyPartValid ? null : { fullName: true };
    };
  }

  private noOnlySymbolsValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = String(control.value ?? '').trim();

      if (!value) return null;

      const hasLettersOrNumbers = /[A-Za-zÀ-ÖØ-öø-ÿ0-9]/u.test(value);
      return hasLettersOrNumbers ? null : { onlySymbols: true };
    };
  }

  private messageValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = String(control.value ?? '').trim();

      if (!value) return null;

      const hasLetters = /[A-Za-zÀ-ÖØ-öø-ÿ]/u.test(value);
      const uniqueChars = new Set(value.replace(/\s/g, '').toLowerCase()).size;
      const notOnlyRepeatedChar = uniqueChars > 2;

      return hasLetters && notOnlyRepeatedChar ? null : { invalidMessage: true };
    };
  }
}
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Regex Sénégal (+221) et Gambie (+220) — mobile 7XXXXXXXX, fixe 33XXXXXXX */
export const PHONE_PATTERN_SN = /^(\+?(221|220)|00(221|220))?(?:7\d{8}|3[30]\d{7})$/;

/** Validator Angular compatible FormControl / FormGroup */
export function telephoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const v = control.value as string;
    if (!v || v.trim() === '') return null; // laisser @NotBlank gérer le requis
    const cleaned = v.replace(/[\s\-().]+/g, '');
    return PHONE_PATTERN_SN.test(cleaned) ? null : { telephone: true };
  };
}

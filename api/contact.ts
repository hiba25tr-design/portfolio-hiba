/// <reference types="node" />

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';
const resendApiKey = process.env.RESEND_API_KEY;

if (!resendApiKey) {
  throw new Error('Missing RESEND_API_KEY environment variable.');
}

const resend = new Resend(resendApiKey);

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Metodo non consentito.' });
    return;
  }

  try {
    const {
      fullName,
      email,
      subject,
      message,
      privacy,
      companyWebsite,
    } = req.body ?? {};

    console.log('CONTACT_API_HIT');
    console.log(req.body);

    if (companyWebsite) {
      res.status(200).json({ ok: true });
      return;
    }

    if (!fullName || !email || !subject || !message) {
      res.status(400).json({ error: 'Compila tutti i campi obbligatori.' });
      return;
    }

    if (!privacy) {
      res.status(400).json({ error: 'Devi accettare il trattamento dei dati.' });
      return;
    }

    const normalizedFullName = String(fullName).trim().replace(/\s+/g, ' ');
    const normalizedEmail = String(email).trim();
    const normalizedSubject = String(subject).trim();
    const normalizedMessage = String(message).trim();

    if (!isValidFullName(normalizedFullName)) {
      res.status(400).json({ error: 'Inserisci nome e cognome validi.' });
      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      res.status(400).json({ error: 'Inserisci un indirizzo email valido.' });
      return;
    }

    if (!isValidSubject(normalizedSubject)) {
      res.status(400).json({ error: 'Inserisci un oggetto valido.' });
      return;
    }

    if (!isValidMessage(normalizedMessage)) {
      res.status(400).json({ error: 'Inserisci un messaggio valido.' });
      return;
    }

    const result = await resend.emails.send({
      from: 'Portfolio <onboarding@resend.dev>',
      to: ['hiba25tr@gmail.com'],
      replyTo: normalizedEmail,
      subject: `Nuovo contatto — ${normalizedSubject}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f1f1f;">
          <h2>Nuovo messaggio dal portfolio</h2>
          <p><strong>Nome e cognome:</strong> ${escapeHtml(normalizedFullName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(normalizedEmail)}</p>
          <p><strong>Oggetto:</strong> ${escapeHtml(normalizedSubject)}</p>
          <p><strong>Messaggio:</strong></p>
          <div style="padding: 12px; border: 1px solid #ddd; border-radius: 8px;">
            ${escapeHtml(normalizedMessage).replace(/\n/g, '<br>')}
          </div>
        </div>
      `,
      text: `
Nuovo messaggio dal portfolio

Nome e cognome: ${normalizedFullName}
Email: ${normalizedEmail}
Oggetto: ${normalizedSubject}

Messaggio:
${normalizedMessage}
      `.trim(),
    });

    if (result.error) {
      console.error('RESEND_ERROR', result.error);
      res.status(500).json({ error: 'Invio email fallito.' });
      return;
    }

    console.log('CONTACT_API_SUCCESS');
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error('CONTACT_API_ERROR', error);
    res.status(500).json({ error: 'Errore interno del server.' });
  }
}

function isValidFullName(value: string): boolean {
  if (!value) return false;
  if (value.length < 5 || value.length > 60) return false;

  const parts = value.split(' ').filter(Boolean);
  if (parts.length < 2) return false;

  const validChars = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/u.test(value);
  const everyPartValid = parts.every((part) => part.length >= 2);

  return validChars && everyPartValid;
}

function isValidEmail(value: string): boolean {
  if (!value) return false;
  if (value.length > 120) return false;

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidSubject(value: string): boolean {
  if (!value) return false;
  if (value.length < 5 || value.length > 80) return false;

  return /[A-Za-zÀ-ÖØ-öø-ÿ0-9]/u.test(value);
}

function isValidMessage(value: string): boolean {
  if (!value) return false;
  if (value.length < 20 || value.length > 1200) return false;

  const hasLetters = /[A-Za-zÀ-ÖØ-öø-ÿ]/u.test(value);
  const uniqueChars = new Set(value.replace(/\s/g, '').toLowerCase()).size;
  const notOnlyRepeatedChars = uniqueChars > 2;

  return hasLetters && notOnlyRepeatedChars;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}


/**
 * CONTACT FORM API – DESCRIZIONE
 *
 * Questo file gestisce l'invio del form contatti del sito.
 * Quando un utente compila il form e invia la richiesta,
 * viene effettuata una chiamata POST a questa API.
 *
 * Flusso:
 *
 * 1. Il frontend invia i dati del form (nome, email, oggetto, messaggio)
 * 2. Questa funzione riceve la richiesta HTTP
 * 3. Verifica che il metodo sia POST
 * 4. Legge i dati dal body della richiesta
 * 5. Esegue controlli di validazione:
 *    - presenza dei campi obbligatori
 *    - formato email valido
 *    - nome completo valido
 *    - lunghezza minima del messaggio
 *    - consenso privacy
 *
 * 6. Se i dati sono validi:
 *    invia una email tramite il servizio Resend
 *
 * 7. In caso di errore:
 *    restituisce una risposta con codice HTTP appropriato
 *
 * Invio email:
 *
 * Viene utilizzata la libreria "resend" con una API key
 * definita nel file .env:
 *
 *   RESEND_API_KEY=...
 *
 * L'email viene inviata all'indirizzo configurato nel codice.
 * Il campo replyTo viene impostato con l'email dell'utente,
 * in modo da poter rispondere direttamente al mittente.
 *
 * Sicurezza:
 *
 * - Campo honeypot anti-spam (companyWebsite)
 * - Sanitizzazione HTML tramite funzione escapeHtml
 * - Validazione dei dati in ingresso
 *
 * Debug:
 *
 * - console.log('CONTACT_API_HIT') indica che la richiesta è arrivata
 * - console.log('CONTACT_API_SUCCESS') indica invio completato
 * - console.error(...) gestisce gli errori
 *
 * Note:
 *
 * - Questa API funziona solo avviando il progetto con:
 *     npx vercel dev
 *
 * - Non è attiva usando solo il server Angular (ng serve)
 *
 * - Se il form resta in stato di invio, verificare la risposta API
 *
 * Risultato:
 *
 * Il form consente l'invio di email reali dal sito,
 * rendendo il portfolio interattivo e utilizzabile per contatti diretti.
 */
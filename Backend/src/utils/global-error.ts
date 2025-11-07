import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

// Fängt alle Fehler ab, die in der Express-App auftreten
export function globalErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  // (Zod) Eingabedaten sind ungültig (z. B. falscher Typ, fehlendes Feld usw.)
  if (err instanceof ZodError) {
    res.status(400).json({
      errors: err.issues, 
    });
    return; 
  }

  // Alle anderen (nicht behandelten) Fehler
  console.error('Unhandled error:', err);

  // Standardantwort für unerwartete Serverfehler
  res.status(500).json({
    errors: ['Internal Server Error'], 
  });
}

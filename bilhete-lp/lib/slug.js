// Gera um codigo curto tipo "xvqd49" (6 caracteres, sem vogais confusas).
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function gerarSlug(tamanho = 6) {
  let s = "";
  for (let i = 0; i < tamanho; i++) {
    s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return s;
}

export function gerarId() {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

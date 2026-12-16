// Fica fora de actions.ts porque arquivos "use server" só podem exportar funções async.
export function isValidUsername(username: string) {
  return /^[a-zA-Z0-9](?:-?[a-zA-Z0-9]){0,38}$/.test(username);
}

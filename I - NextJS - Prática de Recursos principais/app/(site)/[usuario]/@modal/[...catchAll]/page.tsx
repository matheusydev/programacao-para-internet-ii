// Limpa o slot quando a navegação vai para as telas. Sem esta página, o slot manteria o último
// estado na navegação por clique, e o modal continuaria aberto.
export default function EmptyModal() {
  return null;
}

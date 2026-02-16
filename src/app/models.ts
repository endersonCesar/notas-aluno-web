export interface Aluno { id: number; nome: string; }
export interface Avaliacao { id: number; titulo: string; peso: number; }
export interface Nota { alunoId: number; avaliacaoId: number; valor: number | null; }

export interface BoletimData {
  alunos: Aluno[];
  avaliacoes: Avaliacao[];
  notas: Nota[];
}

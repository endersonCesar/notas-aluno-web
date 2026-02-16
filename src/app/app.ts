import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Aluno, Avaliacao, BoletimData, Nota } from './models';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styles: [`
    .container { max-width: 900px; margin: 20px auto; font-family: sans-serif; position: relative; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { border: 1px solid #ccc; padding: 10px; text-align: center; }
    th { background-color: #f4f4f4; }
    input { width: 60px; text-align: center; padding: 5px; border: 1px solid #ccc; border-radius: 3px; }
    input:focus { outline: none; border-color: #007bff; box-shadow: 0 0 3px rgba(0, 123, 255, 0.5); }
    input:invalid { border-color: #f44336; background-color: #ffebee; }
    button { background-color: #007bff; color: white; border: none; padding: 10px 20px; cursor: pointer; font-size: 16px; border-radius: 4px; }
    button:hover { background-color: #0056b3; }
    button:disabled { background-color: #cccccc; cursor: not-allowed; opacity: 0.6; }
    .alerta-customizado {
      position: fixed;
      top: 20px;
      right: 20px;
      min-width: 300px;
      padding: 15px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 16px;
      font-weight: 500;
      z-index: 1000;
      animation: slideIn 0.3s ease-out;
    }

    .alerta-erro {
      background-color: #f44336;
      color: white;
      border-left: 5px solid #d32f2f;
    }

    .alerta-sucesso {
      background-color: #4caf50;
      color: white;
      border-left: 5px solid #388e3c;
    }

    .alerta-conteudo {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .alerta-icone {
      font-size: 24px;
    }

    .alerta-fechar {
      background: transparent;
      border: none;
      color: white;
      font-size: 24px;
      cursor: pointer;
      padding: 0;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: background-color 0.2s;
    }

    .alerta-fechar:hover {
      background-color: rgba(0, 0, 0, 0.1);
    }

    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `]
})
export class AppComponent implements OnInit {
  dados: BoletimData = { alunos: [], avaliacoes: [], notas: [] };
  grid: { [key: string]: string | number | null } = {};
  apiUrl = '/api/boletim';

  alertaMensagem: string = '';
  alertaTipo: 'sucesso' | 'erro' = 'erro';
  alertaVisivel: boolean = false;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.carregarDados();
  }

  carregarDados() {
    this.http.get<BoletimData>(this.apiUrl).subscribe({
      next: (res: BoletimData) => {
        this.dados = res;
        res.notas.forEach((n: Nota) => {
            this.grid[`${n.alunoId}-${n.avaliacaoId}`] = n.valor;
        });
      },
      error: (err) => console.error('Erro ao buscar dados:', err)
    });
  }

  getNota(alunoId: number, avaliacaoId: number): string {
    const valor = this.grid[`${alunoId}-${avaliacaoId}`];
    if (valor === null || valor === undefined) return '';
    return String(valor);
  }

  getNotaNumero(alunoId: number, avaliacaoId: number): number | null {
    const valor = this.grid[`${alunoId}-${avaliacaoId}`];
    if (!valor) return null;
    return Number(valor);
  }

  atualizarNota(alunoId: number, avaliacaoId: number, valor: any) {

    let valorStr = '';
    if (valor !== null && valor !== undefined && valor !== '') {
      valorStr = String(valor).replace(',', '.');
    }
    this.grid[`${alunoId}-${avaliacaoId}`] = valorStr === '' ? null : valorStr;

    const numeroValor = valorStr === '' ? null : Number(valorStr);
    if(numeroValor !== null && !isNaN(numeroValor) && (numeroValor < 0 || numeroValor > 10)){
      this.mostrarAlerta('A nota deve estar entre 0 e 10.', 'erro');
    }
  }

  mostrarAlerta(mensagem: string, tipo: 'sucesso' | 'erro' = 'erro') {
    this.alertaMensagem = mensagem;
    this.alertaTipo = tipo;
    this.alertaVisivel = true;
    setTimeout(() => {
      this.alertaVisivel = false;
    }, 3000);
  }

  fecharAlerta() {
    this.alertaVisivel = false;
  }

  validarDigitacao(event: KeyboardEvent, alunoId: number, avaliacaoId: number): void {
    const input = event.target as HTMLInputElement;
    const valor = input.value;
    const key = event.key;

    if (['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(key)) {
      return;
    }

    if (!/^[0-9.,]$/.test(key)) {
      event.preventDefault();
      return;
    }
    if ((key === '.' || key === ',') && (valor.includes('.') || valor.includes(','))) {
      event.preventDefault();
      return;
    }

    const temDecimal = valor.includes('.') || valor.includes(',');
    if (temDecimal) {
      const partes = valor.split(/[.,]/);
      if (partes[1] && partes[1].length >= 2) {
        const cursorPos = input.selectionStart || 0;
        const posDecimal = valor.search(/[.,]/);
        if (cursorPos > posDecimal) {
          event.preventDefault();
          return;
        }
      }
    }
  }

  temNotasInvalidas(): boolean {
    for (const key in this.grid) {
      const nota = this.grid[key];
      if (nota) {
        const valorNumerico = Number(nota);
        if (!isNaN(valorNumerico) && (valorNumerico < 0 || valorNumerico > 10)) {
          return true;
        }
      }
    }
    return false;
  }

  calcularMedia(alunoId: number): string {
    let somaNotas = 0;
    let somaPesos = 0;
    let temNota = false;

    this.dados.avaliacoes.forEach((av: Avaliacao) => {
      const nota = this.grid[`${alunoId}-${av.id}`];
      if (nota) {
        const valorNumerico = Number(nota);
        if (!isNaN(valorNumerico) && valorNumerico > 0) {
          somaNotas += valorNumerico * av.peso;
          somaPesos += av.peso;
          temNota = true;
        }
      }
    });

    if (!temNota || somaPesos === 0) return '-';
    return (somaNotas / somaPesos).toFixed(1);
  }

  salvar() {
    const payload: Nota[] = [];
    this.dados.alunos.forEach((aluno: Aluno) => {
      this.dados.avaliacoes.forEach((av: Avaliacao) => {
        const valor = this.grid[`${aluno.id}-${av.id}`];
        if (valor) {
          payload.push({ alunoId: aluno.id, avaliacaoId: av.id, valor: Number(valor) });
        }
      });
    });

    this.http.post(this.apiUrl, payload).subscribe({
      next: () => this.mostrarAlerta('Notas salvas com sucesso!', 'sucesso'),
      error: (err) => this.mostrarAlerta('Erro ao salvar: ' + JSON.stringify(err), 'erro')
    });
  }
}

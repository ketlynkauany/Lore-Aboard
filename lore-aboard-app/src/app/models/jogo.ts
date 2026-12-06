export class Jogo {
  id?: string;
  userId?: string;
  titulo: string;
  genero: string;
  plataforma: string;
  status: 'Em andamento' | 'Concluído' | 'Pausado';
  horasJogadas: number;
  capaUrl?: string;

  constructor(
    titulo: string,
    genero: string,
    plataforma: string,
    status: 'Em andamento' | 'Concluído' | 'Pausado' = 'Em andamento',
    horasJogadas: number = 0,
    capaUrl?: string,
    id?: string,
    userId?: string
  ) {
    this.id = id;
    this.userId = userId;
    this.titulo = titulo;
    this.genero = genero;
    this.plataforma = plataforma;
    this.status = status;
    this.horasJogadas = horasJogadas;
    this.capaUrl = capaUrl;
  }

  getResumoProgresso(): string {
    return `${this.titulo} (${this.plataforma}) - ${this.status} (${this.horasJogadas}h)`;
  }
}
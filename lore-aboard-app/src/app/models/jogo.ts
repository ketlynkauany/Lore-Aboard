export interface NotaLore {
  id: string;
  titulo: string;
  conteudo: string;
  data: string;
}

export interface PontoColeta {
  id: string;
  regiao: string;
  item: string;
  referencia: string;
  coletado: boolean;
}

export interface BuildEquipamento {
  id: string;
  nomeBuild: string;
  armaPrincipal: string;
  armadura: string;
  acessorios: string;
  atributosFoco: string;
}

export interface SegredoJogo {
  id: string;
  titulo: string;
  dicaLocal: string;
  descoberto: boolean;
}

export class Jogo {
  id?: string;
  userId?: string;
  titulo: string;
  genero: string;
  plataforma: string;
  status: 'Em andamento' | 'Concluído' | 'Pausado';
  horasJogadas: number;
  capaUrl?: string;
  loreNotas: NotaLore[];
  pontosColeta: PontoColeta[];
  builds: BuildEquipamento[];
  segredos: SegredoJogo[];

  constructor(
    titulo: string,
    genero: string,
    plataforma: string,
    status: 'Em andamento' | 'Concluído' | 'Pausado' = 'Em andamento',
    horasJogadas: number = 0,
    capaUrl?: string,
    id?: string,
    userId?: string,
    loreNotas: NotaLore[] = [],
    pontosColeta: PontoColeta[] = [],
    builds: BuildEquipamento[] = [],
    segredos: SegredoJogo[] = []
  ) {
    this.id = id;
    this.userId = userId;
    this.titulo = titulo;
    this.genero = genero;
    this.plataforma = plataforma;
    this.status = status;
    this.horasJogadas = horasJogadas;
    this.capaUrl = capaUrl;
    this.loreNotas = loreNotas;
    this.pontosColeta = pontosColeta;
    this.builds = builds;
    this.segredos = segredos;
  }

  getResumoProgresso(): string {
    return `${this.titulo} (${this.plataforma}) - ${this.status} (${this.horasJogadas}h)`;
  }
}
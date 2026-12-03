export class Anotacao {
  id?: string;
  jogoId: string;
  titulo: string;
  categoria: 'Lore' | 'Mapa / Acesso Bloqueado' | 'Chefe' | 'Build / Item';
  descricao: string;
  resolvido: boolean;
  dataRegistro: Date;

  constructor(
    jogoId: string,
    titulo: string,
    categoria: 'Lore' | 'Mapa / Acesso Bloqueado' | 'Chefe' | 'Build / Item',
    descricao: string,
    resolvido: boolean = false,
    dataRegistro: Date = new Date(),
    id?: string
  ) {
    this.id = id;
    this.jogoId = jogoId;
    this.titulo = titulo;
    this.categoria = categoria;
    this.descricao = descricao;
    this.resolvido = resolvido;
    this.dataRegistro = dataRegistro;
  }

  alternarResolvido(): void {
    this.resolvido = !this.resolvido;
  }
}
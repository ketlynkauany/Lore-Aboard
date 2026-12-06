export class Perfil {
  uid: string;
  apelido: string;
  dataNascimento: string;
  avatarUrl: string;

  constructor(
    uid: string,
    apelido: string,
    dataNascimento: string,
    avatarUrl: string
  ) {
    this.uid = uid;
    this.apelido = apelido;
    this.dataNascimento = dataNascimento;
    this.avatarUrl = avatarUrl;
  }

  getIdade(): number {
    if (!this.dataNascimento) return 0;
    const hoje = new Date();
    const nasc = new Date(this.dataNascimento + 'T00:00:00');
    let idade = hoje.getFullYear() - nasc.getFullYear();
    const m = hoje.getMonth() - nasc.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) {
      idade--;
    }
    return idade;
  }
}
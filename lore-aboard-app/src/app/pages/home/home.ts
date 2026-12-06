import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { User, Unsubscribe } from 'firebase/auth';
import { Diario } from '../../services/diario';
import { Jogo } from '../../models/jogo';
import { Perfil } from '../../models/perfil';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit, OnDestroy {
  private diarioService = inject(Diario);
  private cdr = inject(ChangeDetectorRef);
  private authUnsubscribe?: Unsubscribe;

  private readonly rawgApiKey = '0bc9d222547444d797ed5fd720806a7a';

  readonly bannerPadrao = 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80';
  readonly capaPadraoJogo = 'https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?auto=format&fit=crop&w=900&q=80';

  readonly opcoesStatus: Array<'Em andamento' | 'Concluído' | 'Pausado'> = [
    'Em andamento',
    'Concluído',
    'Pausado'
  ];

  generosSugeridos: string[] = ['RPG', 'Soulslike', 'Ação', 'Aventura', 'Estratégia', 'Mundo Aberto'];
  plataformasSugeridas: string[] = ['PC', 'PS5', 'PS4', 'Xbox Series', 'Nintendo Switch'];

  generosSelecionados: string[] = [];
  plataformasSelecionadas: string[] = [];

  mostrandoOutroGenero = false;
  outroGeneroTexto = '';

  mostrandoOutraPlataforma = false;
  outraPlataformaTexto = '';

  readonly avataresPadrao = [
    {
      nome: 'Ordem do Escudo',
      url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23101715'/><path d='M50 18 L76 30 V54 C76 70 50 84 50 84 C50 84 24 70 24 54 V30 Z' fill='%23182421' stroke='%23529487' stroke-width='3'/><path d='M50 28 V72 M36 46 H64' stroke='%23d4e0dd' stroke-width='4'/></svg>"
    },
    {
      nome: 'Círculo Arcano',
      url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23101715'/><polygon points='50,18 74,72 26,72' fill='%23182421' stroke='%23529487' stroke-width='3'/><line x1='20' y1='72' x2='80' y2='72' stroke='%23529487' stroke-width='3'/><circle cx='50' cy='48' r='5' fill='%23d4e0dd'/></svg>"
    },
    {
      nome: 'Bússola de Ferro',
      url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23101715'/><circle cx='50' cy='50' r='30' fill='%23182421' stroke='%23529487' stroke-width='3'/><polygon points='50,24 57,46 78,50 57,54 50,76 43,54 22,50 43,46' fill='%23d4e0dd'/></svg>"
    },
    {
      nome: 'Frasco Alquímico',
      url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23101715'/><rect x='43' y='20' width='14' height='12' fill='%233d7a6e'/><circle cx='50' cy='56' r='24' fill='%23182421' stroke='%23529487' stroke-width='3'/><path d='M30 58 Q50 49 70 58 A22 22 0 0 1 30 58 Z' fill='%23529487'/></svg>"
    },
    {
      nome: 'Crónica Antiga',
      url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23101715'/><rect x='28' y='22' width='44' height='56' fill='%23182421' stroke='%23529487' stroke-width='3'/><line x1='38' y1='38' x2='62' y2='38' stroke='%23d4e0dd' stroke-width='3'/><line x1='38' y1='50' x2='62' y2='50' stroke='%23d4e0dd' stroke-width='3'/><line x1='38' y1='62' x2='54' y2='62' stroke='%23529487' stroke-width='3'/></svg>"
    }
  ];

  readonly perguntasQuiz = [
    {
      pergunta: 'Quando entra em um jogo novo, qual é sua primeira reação?',
      opcoes: [
        { texto: 'Explorar cada canto do mapa antes da missão principal', indice: 2 },
        { texto: 'Testar habilidades, magias ou mecânicas diferentes', indice: 1 },
        { texto: 'Garantir uma boa defesa e equipamentos resistentes', indice: 0 },
        { texto: 'Ler todas as anotações, itens e história do mundo', indice: 4 }
      ]
    },
    {
      pergunta: 'Diante de um chefe difícil, como você vence?',
      opcoes: [
        { texto: 'Preparando itens de cura, poções e recursos extras', indice: 3 },
        { texto: 'Bloqueando ataques e contra-atacando na hora certa', indice: 0 },
        { texto: 'Descobrindo o ponto fraco escondido na arena', indice: 2 },
        { texto: 'Combinando efeitos e estratégias fora do padrão', indice: 1 }
      ]
    },
    {
      pergunta: 'O que não pode faltar no seu diário de campanhas?',
      opcoes: [
        { texto: 'Teorias sobre a história e diálogos marcantes', indice: 4 },
        { texto: 'Lista de receitas, melhorias e recursos coletados', indice: 3 },
        { texto: 'Segredos ocultos e rotas alternativas', indice: 2 },
        { texto: 'Configurações de armas, poderes e builds', indice: 1 }
      ]
    }
  ];

  quizAberto = false;
  quizEtapa = 0;
  quizPontos = [0, 0, 0, 0, 0];
  emblemaSorteadoNome = '';
  emblemaReveladoAnimacao = false;

  usuario: User | null = null;
  perfil: Perfil | null = null;
  verificandoAuth = true;
  autenticando = false;
  editandoPerfil = false;

  perfilApelido = '';
  perfilDataNascimento = '';
  perfilAvatarUrl = '';
  erroPerfil = '';
  salvandoPerfil = false;

  jogos: Jogo[] = [];
  carregando = false;
  formularioAberto = false;

  filtroStatus: string = 'Todos';
  filtroTexto: string = '';

  termoBusca = '';
  resultadosBusca: any[] = [];
  buscandoApi = false;

  titulo = '';
  status: 'Em andamento' | 'Concluído' | 'Pausado' = 'Em andamento';
  horasInput = 0;
  minutosInput = 0;
  capaUrl = '';
  erroFormulario = '';

  jogoEmEdicaoId: string | null = null;
  menuAbertoId: string | null = null;

  ngOnInit() {
    this.authUnsubscribe = this.diarioService.observarUsuario(async (user) => {
      this.usuario = user;
      this.autenticando = false;

      if (user) {
        this.perfil = await this.diarioService.obterPerfil(user.uid);
        if (this.perfil) {
          this.preencherCamposPerfil(this.perfil);
          this.verificandoAuth = false;
          await this.carregarJogos();
        } else {
          this.perfilApelido = user.displayName?.split(' ')[0] || '';
          this.perfilAvatarUrl = user.photoURL || this.avataresPadrao[0].url;
          this.verificandoAuth = false;
          this.cdr.detectChanges();
        }
      } else {
        this.perfil = null;
        this.jogos = [];
        this.verificandoAuth = false;
        this.cdr.detectChanges();
      }
    });
  }

  ngOnDestroy() {
    if (this.authUnsubscribe) {
      this.authUnsubscribe();
    }
  }

  get jogoMaisJogado(): Jogo | null {
    if (this.jogos.length === 0) return null;
    return [...this.jogos].sort((a, b) => (Number(b.horasJogadas) || 0) - (Number(a.horasJogadas) || 0))[0];
  }

  get imagemHero(): string {
    const destaque = this.jogoMaisJogado;
    if (destaque && destaque.capaUrl && destaque.capaUrl.trim() !== '') {
      return destaque.capaUrl;
    }
    return this.bannerPadrao;
  }

  formatarTempo(horasDecimais: number): string {
    const totalMinutos = Math.round((Number(horasDecimais) || 0) * 60);
    const h = Math.floor(totalMinutos / 60);
    const m = totalMinutos % 60;
    if (m === 0) return `${h}h`;
    return `${h}h ${m.toString().padStart(2, '0')}m`;
  }

  alternarFormularioCampanha() {
    if (this.formularioAberto && this.jogoEmEdicaoId) {
      this.cancelarEdicaoJogo();
    }
    this.formularioAberto = !this.formularioAberto;
    this.erroFormulario = '';
  }

  alternarGenero(g: string) {
    const idx = this.generosSelecionados.indexOf(g);
    if (idx >= 0) {
      this.generosSelecionados.splice(idx, 1);
    } else {
      this.generosSelecionados.push(g);
    }
  }

  adicionarOutroGenero() {
    const val = this.outroGeneroTexto.trim();
    if (!val) return;
    if (!this.generosSugeridos.includes(val)) {
      this.generosSugeridos.push(val);
    }
    if (!this.generosSelecionados.includes(val)) {
      this.generosSelecionados.push(val);
    }
    this.outroGeneroTexto = '';
    this.mostrandoOutroGenero = false;
  }

  alternarPlataforma(p: string) {
    const idx = this.plataformasSelecionadas.indexOf(p);
    if (idx >= 0) {
      this.plataformasSelecionadas.splice(idx, 1);
    } else {
      this.plataformasSelecionadas.push(p);
    }
  }

  adicionarOutraPlataforma() {
    const val = this.outraPlataformaTexto.trim();
    if (!val) return;
    if (!this.plataformasSugeridas.includes(val)) {
      this.plataformasSugeridas.push(val);
    }
    if (!this.plataformasSelecionadas.includes(val)) {
      this.plataformasSelecionadas.push(val);
    }
    this.outraPlataformaTexto = '';
    this.mostrandoOutraPlataforma = false;
  }

  preencherCamposPerfil(p: Perfil) {
    this.perfilApelido = p.apelido;
    this.perfilDataNascimento = p.dataNascimento;
    this.perfilAvatarUrl = p.avatarUrl;
    const achado = this.avataresPadrao.find(a => a.url === p.avatarUrl);
    this.emblemaSorteadoNome = achado ? achado.nome : '';
  }

  abrirEdicaoPerfil() {
    if (this.perfil) {
      this.preencherCamposPerfil(this.perfil);
    }
    this.quizAberto = false;
    this.emblemaReveladoAnimacao = false;
    this.erroPerfil = '';
    this.salvandoPerfil = false;
    this.editandoPerfil = true;
    this.cdr.detectChanges();
  }

  cancelarEdicaoPerfil() {
    this.editandoPerfil = false;
    this.quizAberto = false;
    this.emblemaReveladoAnimacao = false;
    this.salvandoPerfil = false;
    this.erroPerfil = '';
    this.cdr.detectChanges();
  }

  iniciarQuizEmblema() {
    this.quizAberto = true;
    this.quizEtapa = 0;
    this.quizPontos = [0, 0, 0, 0, 0];
    this.emblemaReveladoAnimacao = false;
  }

  responderQuiz(indiceEmblema: number) {
    this.quizPontos[indiceEmblema] = (this.quizPontos[indiceEmblema] || 0) + 1;
    if (this.quizEtapa < this.perguntasQuiz.length - 1) {
      this.quizEtapa++;
    } else {
      let vencedor = 0;
      for (let i = 1; i < this.quizPontos.length; i++) {
        if (this.quizPontos[i] > this.quizPontos[vencedor]) {
          vencedor = i;
        }
      }
      this.perfilAvatarUrl = this.avataresPadrao[vencedor].url;
      this.emblemaSorteadoNome = this.avataresPadrao[vencedor].nome;
      this.quizAberto = false;
      this.emblemaReveladoAnimacao = true;
    }
  }

  usarFotoGoogle() {
    if (this.usuario?.photoURL) {
      this.perfilAvatarUrl = this.usuario.photoURL;
      this.emblemaSorteadoNome = 'Foto da Conta Google';
      this.quizAberto = false;
      this.emblemaReveladoAnimacao = false;
    }
  }

  async confirmarPerfil() {
    if (!this.usuario || this.salvandoPerfil) return;

    if (!this.perfilApelido.trim() || this.perfilApelido.trim().length < 2) {
      this.erroPerfil = 'Escolhe um apelido com pelo menos 2 caracteres.';
      this.cdr.detectChanges();
      return;
    }

    if (!this.perfilDataNascimento) {
      this.erroPerfil = 'Informa a tua data de nascimento.';
      this.cdr.detectChanges();
      return;
    }

    const dataNasc = new Date(this.perfilDataNascimento + 'T00:00:00');
    const hoje = new Date();
    if (dataNasc >= hoje || dataNasc.getFullYear() < 1920) {
      this.erroPerfil = 'Informa uma data de nascimento válida.';
      this.cdr.detectChanges();
      return;
    }

    const eraPrimeiroCadastro = !this.perfil;

    this.erroPerfil = '';
    this.salvandoPerfil = true;
    this.cdr.detectChanges();

    try {
      const novoPerfil = new Perfil(
        this.usuario.uid,
        this.perfilApelido.trim(),
        this.perfilDataNascimento,
        this.perfilAvatarUrl.trim() || this.avataresPadrao[0].url
      );
      await this.diarioService.salvarPerfil(novoPerfil);

      this.perfil = novoPerfil;
      this.salvandoPerfil = false;
      this.editandoPerfil = false;
      this.emblemaReveladoAnimacao = false;
      this.cdr.detectChanges();

      if (eraPrimeiroCadastro) {
        await this.carregarJogos();
      }
    } catch (erro) {
      console.error('Erro ao guardar perfil:', erro);
      this.salvandoPerfil = false;
      this.erroPerfil = 'Não foi possível guardar o perfil agora. Tenta novamente.';
      this.cdr.detectChanges();
    }
  }

  async fazerLogin() {
    if (this.autenticando) return;
    this.autenticando = true;
    this.cdr.detectChanges();
    try {
      await this.diarioService.entrarComGoogle();
    } catch (erro) {
      console.error('Erro ao fazer login:', erro);
      this.autenticando = false;
      this.cdr.detectChanges();
    }
  }

  async fazerLogout() {
    await this.diarioService.sair();
  }

  get jogosFiltrados(): Jogo[] {
    return this.jogos.filter(jogo => {
      const bateStatus = this.filtroStatus === 'Todos' || jogo.status === this.filtroStatus;
      const termo = this.filtroTexto.toLowerCase().trim();
      const bateTexto = !termo ||
        jogo.titulo.toLowerCase().includes(termo) ||
        jogo.genero.toLowerCase().includes(termo) ||
        jogo.plataforma.toLowerCase().includes(termo);
      return bateStatus && bateTexto;
    });
  }

  get totalHorasFormatado(): string {
    const soma = this.jogos.reduce((acc, j) => acc + (Number(j.horasJogadas) || 0), 0);
    return this.formatarTempo(soma);
  }

  get totalConcluidos(): number {
    return this.jogos.filter(j => j.status === 'Concluído').length;
  }

  get totalEmAndamento(): number {
    return this.jogos.filter(j => j.status === 'Em andamento').length;
  }

  async carregarJogos() {
    this.carregando = true;
    this.cdr.detectChanges();
    try {
      this.jogos = await this.diarioService.listarJogos();
    } catch (erro) {
      console.error('Erro ao buscar jogos:', erro);
    } finally {
      this.carregando = false;
      this.cdr.detectChanges();
    }
  }

  async pesquisarJogoApi() {
    if (!this.termoBusca.trim()) return;

    this.buscandoApi = true;
    this.resultadosBusca = [];
    this.cdr.detectChanges();

    try {
      const url = `https://api.rawg.io/api/games?key=${this.rawgApiKey}&search=${encodeURIComponent(this.termoBusca)}&page_size=5`;
      const resposta = await fetch(url);
      const dados = await resposta.json();
      this.resultadosBusca = dados.results || [];
    } catch (erro) {
      console.error('Erro ao pesquisar na RAWG:', erro);
    } finally {
      this.buscandoApi = false;
      this.cdr.detectChanges();
    }
  }

  selecionarJogoApi(item: any) {
    this.titulo = item.name || '';
    this.capaUrl = item.background_image || '';

    const generosApi: string[] = item.genres?.map((g: any) => g.name) || [];
    if (generosApi.length > 0) {
      this.generosSugeridos = Array.from(new Set([...generosApi, 'RPG', 'Soulslike', 'Ação', 'Aventura']));
      this.generosSelecionados = [generosApi[0]];
    }

    const plataformasApi: string[] = item.platforms?.map((p: any) => p.platform.name) || [];
    if (plataformasApi.length > 0) {
      this.plataformasSugeridas = Array.from(new Set([...plataformasApi, 'PC', 'PS5', 'Xbox Series']));
      this.plataformasSelecionadas = [plataformasApi[0]];
    }

    this.resultadosBusca = [];
    this.termoBusca = '';
    this.erroFormulario = '';
    this.cdr.detectChanges();
  }

  validarFormulario(): boolean {
    if (!this.titulo.trim() || this.titulo.trim().length < 2) {
      this.erroFormulario = 'Pesquisa um jogo no catálogo ou escreve o título da campanha.';
      return false;
    }
    if (this.generosSelecionados.length === 0) {
      this.erroFormulario = 'Seleciona pelo menos um género para a campanha.';
      return false;
    }
    if (this.plataformasSelecionadas.length === 0) {
      this.erroFormulario = 'Seleciona pelo menos uma plataforma.';
      return false;
    }
    const h = Number(this.horasInput);
    const m = Number(this.minutosInput);
    if (isNaN(h) || h < 0 || h > 50000 || isNaN(m) || m < 0 || m > 59) {
      this.erroFormulario = 'Informa horas válidas (0 a 50.000) e minutos entre 0 e 59.';
      return false;
    }
    this.erroFormulario = '';
    return true;
  }

  alternarMenuCard(id?: string, event?: Event) {
    if (event) event.stopPropagation();
    if (!id) return;
    this.menuAbertoId = this.menuAbertoId === id ? null : id;
  }

  iniciarEdicaoJogo(jogo: Jogo) {
    if (!jogo.id) return;
    this.menuAbertoId = null;
    this.formularioAberto = true;
    this.jogoEmEdicaoId = jogo.id;
    this.titulo = jogo.titulo;
    this.status = jogo.status;

    const totalMin = Math.round((Number(jogo.horasJogadas) || 0) * 60);
    this.horasInput = Math.floor(totalMin / 60);
    this.minutosInput = totalMin % 60;
    this.capaUrl = jogo.capaUrl || '';

    const generosAtuais = jogo.genero
      ? jogo.genero.split(',').map(g => g.trim()).filter(Boolean)
      : [];
    this.generosSugeridos = Array.from(new Set([...this.generosSugeridos, ...generosAtuais]));
    this.generosSelecionados = generosAtuais;

    const plataformasAtuais = jogo.plataforma
      ? jogo.plataforma.split(',').map(p => p.trim()).filter(Boolean)
      : [];
    this.plataformasSugeridas = Array.from(new Set([...this.plataformasSugeridas, ...plataformasAtuais]));
    this.plataformasSelecionadas = plataformasAtuais;

    this.erroFormulario = '';
    window.scrollTo({ top: 320, behavior: 'smooth' });
  }

  cancelarEdicaoJogo() {
    this.jogoEmEdicaoId = null;
    this.titulo = '';
    this.generosSelecionados = [];
    this.plataformasSelecionadas = [];
    this.generosSugeridos = ['RPG', 'Soulslike', 'Ação', 'Aventura', 'Estratégia', 'Mundo Aberto'];
    this.plataformasSugeridas = ['PC', 'PS5', 'PS4', 'Xbox Series', 'Nintendo Switch'];
    this.status = 'Em andamento';
    this.horasInput = 0;
    this.minutosInput = 0;
    this.capaUrl = '';
    this.erroFormulario = '';
    this.formularioAberto = false;
  }

  async salvarJogo() {
    if (!this.validarFormulario()) {
      this.cdr.detectChanges();
      return;
    }

    const horasCalculadas = Number(((Number(this.horasInput) || 0) + (Number(this.minutosInput) || 0) / 60).toFixed(2));

    const dadosCampanha = {
      titulo: this.titulo.trim(),
      genero: this.generosSelecionados.join(', '),
      plataforma: this.plataformasSelecionadas.join(', '),
      status: this.status,
      horasJogadas: horasCalculadas,
      capaUrl: this.capaUrl.trim() || this.capaPadraoJogo
    };

    if (this.jogoEmEdicaoId) {
      await this.diarioService.atualizarJogo(this.jogoEmEdicaoId, dadosCampanha);
    } else {
      const novoJogo = new Jogo(
        dadosCampanha.titulo,
        dadosCampanha.genero,
        dadosCampanha.plataforma,
        dadosCampanha.status,
        dadosCampanha.horasJogadas,
        dadosCampanha.capaUrl
      );
      await this.diarioService.adicionarJogo(novoJogo);
    }

    this.cancelarEdicaoJogo();
    await this.carregarJogos();
  }

  async excluirJogo(id?: string) {
    if (!id) return;
    if (confirm('Tens a certeza que queres remover este jogo?')) {
      await this.diarioService.removerJogo(id);
      await this.carregarJogos();
    }
  }
}
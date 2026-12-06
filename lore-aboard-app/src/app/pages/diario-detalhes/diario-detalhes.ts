import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Diario } from '../../services/diario';
import {
  Jogo,
  NotaLore,
  PontoColeta,
  BuildEquipamento,
  SegredoJogo
} from '../../models/jogo';

type AbaAtiva = 'lore' | 'mapa' | 'builds' | 'segredos';

@Component({
  selector: 'app-diario-detalhes',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './diario-detalhes.html',
  styleUrl: './diario-detalhes.css',
})
export class DiarioDetalhes implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private diarioService = inject(Diario);
  private cdr = inject(ChangeDetectorRef);
  private unsubAuth?: () => void;

  jogoId = '';
  jogo?: Jogo;
  carregando = true;
  salvando = false;
  abaAtiva: AbaAtiva = 'lore';
  mensagemErro = '';
  mensagemSucesso = '';

  loreTitulo = '';
  loreConteudo = '';

  coletaRegiao = '';
  coletaItem = '';
  coletaReferencia = '';

  buildNome = '';
  buildArma = '';
  buildArmadura = '';
  buildAcessorios = '';
  buildAtributos = '';

  segredoTitulo = '';
  segredoDica = '';

  ngOnInit() {
    this.jogoId = this.route.snapshot.paramMap.get('id') || '';
    if (!this.jogoId) {
      this.carregando = false;
      return;
    }

    const usuarioAtual = this.diarioService.getUsuarioAtual();
    if (usuarioAtual) {
      this.carregarDados();
      return;
    }

    this.unsubAuth = this.diarioService.observarUsuario((usuario) => {
      if (usuario) {
        this.unsubAuth?.();
        this.carregarDados();
      } else {
        this.carregando = false;
        this.cdr.detectChanges();
      }
    });
  }

  ngOnDestroy() {
    this.unsubAuth?.();
  }

  selecionarAba(aba: AbaAtiva) {
    this.abaAtiva = aba;
    this.mensagemErro = '';
    this.mensagemSucesso = '';
  }

  private exibirFeedback(tipo: 'erro' | 'sucesso', texto: string) {
    if (tipo === 'erro') {
      this.mensagemErro = texto;
      this.mensagemSucesso = '';
    } else {
      this.mensagemSucesso = texto;
      this.mensagemErro = '';
      setTimeout(() => {
        this.mensagemSucesso = '';
        this.cdr.detectChanges();
      }, 3000);
    }
    this.cdr.detectChanges();
  }

  private gerarId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
  }

  async carregarDados() {
    this.carregando = true;
    this.cdr.detectChanges();
    try {
      const encontrado = await this.diarioService.obterJogoPorId(this.jogoId);
      if (encontrado) {
        this.jogo = encontrado;
      }
    } catch (erro) {
      console.error('Erro ao carregar diário:', erro);
      this.exibirFeedback('erro', 'Não foi possível carregar os dados deste diário.');
    } finally {
      this.carregando = false;
      this.cdr.detectChanges();
    }
  }

  async atualizarProgressoJogo() {
    if (!this.jogo || !this.jogo.id) return;
    if (this.jogo.horasJogadas < 0 || isNaN(Number(this.jogo.horasJogadas))) {
      this.exibirFeedback('erro', 'As horas jogadas devem ser um número igual ou maior que zero.');
      return;
    }

    this.salvando = true;
    try {
      await this.diarioService.atualizarDiarioJogo(this.jogo.id, {
        status: this.jogo.status,
        horasJogadas: Number(this.jogo.horasJogadas)
      });
      this.exibirFeedback('sucesso', 'Progresso da campanha atualizado!');
    } catch {
      this.exibirFeedback('erro', 'Erro ao atualizar o progresso.');
    } finally {
      this.salvando = false;
      this.cdr.detectChanges();
    }
  }

  async adicionarLore() {
    if (!this.jogo?.id) return;
    if (this.loreTitulo.trim().length < 3 || this.loreConteudo.trim().length < 5) {
      this.exibirFeedback('erro', 'Informe um título (mín. 3 letras) e o relato da história (mín. 5 letras).');
      return;
    }

    const novaNota: NotaLore = {
      id: this.gerarId(),
      titulo: this.loreTitulo.trim(),
      conteudo: this.loreConteudo.trim(),
      data: new Date().toLocaleDateString('pt-BR')
    };

    const listaAtualizada = [novaNota, ...this.jogo.loreNotas];
    this.salvando = true;
    try {
      await this.diarioService.atualizarDiarioJogo(this.jogo.id, { loreNotas: listaAtualizada });
      this.jogo.loreNotas = listaAtualizada;
      this.loreTitulo = '';
      this.loreConteudo = '';
      this.exibirFeedback('sucesso', 'Registro de Lore adicionado ao grimório!');
    } finally {
      this.salvando = false;
      this.cdr.detectChanges();
    }
  }

  async removerLore(id: string) {
    if (!this.jogo?.id || !confirm('Remover esta anotação de história?')) return;
    const listaAtualizada = this.jogo.loreNotas.filter(n => n.id !== id);
    await this.diarioService.atualizarDiarioJogo(this.jogo.id, { loreNotas: listaAtualizada });
    this.jogo.loreNotas = listaAtualizada;
    this.cdr.detectChanges();
  }

  async adicionarPontoColeta() {
    if (!this.jogo?.id) return;
    if (!this.coletaRegiao.trim() || !this.coletaItem.trim()) {
      this.exibirFeedback('erro', 'Preencha a região/local do mapa e o item ou recurso encontrado.');
      return;
    }

    const novoPonto: PontoColeta = {
      id: this.gerarId(),
      regiao: this.coletaRegiao.trim(),
      item: this.coletaItem.trim(),
      referencia: this.coletaReferencia.trim() || 'Sem referência adicional',
      coletado: false
    };

    const listaAtualizada = [novoPonto, ...this.jogo.pontosColeta];
    this.salvando = true;
    try {
      await this.diarioService.atualizarDiarioJogo(this.jogo.id, { pontosColeta: listaAtualizada });
      this.jogo.pontosColeta = listaAtualizada;
      this.coletaRegiao = '';
      this.coletaItem = '';
      this.coletaReferencia = '';
      this.exibirFeedback('sucesso', 'Ponto de coleta marcado no mapa!');
    } finally {
      this.salvando = false;
      this.cdr.detectChanges();
    }
  }

  async alternarColetado(ponto: PontoColeta) {
    if (!this.jogo?.id) return;
    ponto.coletado = !ponto.coletado;
    await this.diarioService.atualizarDiarioJogo(this.jogo.id, { pontosColeta: this.jogo.pontosColeta });
    this.cdr.detectChanges();
  }

  async removerPontoColeta(id: string) {
    if (!this.jogo?.id || !confirm('Remover este ponto de coleta?')) return;
    const listaAtualizada = this.jogo.pontosColeta.filter(p => p.id !== id);
    await this.diarioService.atualizarDiarioJogo(this.jogo.id, { pontosColeta: listaAtualizada });
    this.jogo.pontosColeta = listaAtualizada;
    this.cdr.detectChanges();
  }

  async adicionarBuild() {
    if (!this.jogo?.id) return;
    if (!this.buildNome.trim() || !this.buildArma.trim()) {
      this.exibirFeedback('erro', 'Informe pelo menos o nome da Build e a Arma/Equipamento principal.');
      return;
    }

    const novaBuild: BuildEquipamento = {
      id: this.gerarId(),
      nomeBuild: this.buildNome.trim(),
      armaPrincipal: this.buildArma.trim(),
      armadura: this.buildArmadura.trim() || 'Padrão / Livre',
      acessorios: this.buildAcessorios.trim() || 'Nenhum registrado',
      atributosFoco: this.buildAtributos.trim() || 'Equilibrado'
    };

    const listaAtualizada = [novaBuild, ...this.jogo.builds];
    this.salvando = true;
    try {
      await this.diarioService.atualizarDiarioJogo(this.jogo.id, { builds: listaAtualizada });
      this.jogo.builds = listaAtualizada;
      this.buildNome = '';
      this.buildArma = '';
      this.buildArmadura = '';
      this.buildAcessorios = '';
      this.buildAtributos = '';
      this.exibirFeedback('sucesso', 'Build de equipamentos salva com sucesso!');
    } finally {
      this.salvando = false;
      this.cdr.detectChanges();
    }
  }

  async removerBuild(id: string) {
    if (!this.jogo?.id || !confirm('Excluir esta build?')) return;
    const listaAtualizada = this.jogo.builds.filter(b => b.id !== id);
    await this.diarioService.atualizarDiarioJogo(this.jogo.id, { builds: listaAtualizada });
    this.jogo.builds = listaAtualizada;
    this.cdr.detectChanges();
  }

  async adicionarSegredo() {
    if (!this.jogo?.id) return;
    if (!this.segredoTitulo.trim()) {
      this.exibirFeedback('erro', 'Digite o nome ou pista do segredo.');
      return;
    }

    const novoSegredo: SegredoJogo = {
      id: this.gerarId(),
      titulo: this.segredoTitulo.trim(),
      dicaLocal: this.segredoDica.trim() || 'Localização não especificada',
      descoberto: false
    };

    const listaAtualizada = [novoSegredo, ...this.jogo.segredos];
    this.salvando = true;
    try {
      await this.diarioService.atualizarDiarioJogo(this.jogo.id, { segredos: listaAtualizada });
      this.jogo.segredos = listaAtualizada;
      this.segredoTitulo = '';
      this.segredoDica = '';
      this.exibirFeedback('sucesso', 'Segredo registrado na lista!');
    } finally {
      this.salvando = false;
      this.cdr.detectChanges();
    }
  }

  async alternarSegredo(segredo: SegredoJogo) {
    if (!this.jogo?.id) return;
    segredo.descoberto = !segredo.descoberto;
    await this.diarioService.atualizarDiarioJogo(this.jogo.id, { segredos: this.jogo.segredos });
    this.cdr.detectChanges();
  }

  async removerSegredo(id: string) {
    if (!this.jogo?.id || !confirm('Remover este segredo?')) return;
    const listaAtualizada = this.jogo.segredos.filter(s => s.id !== id);
    await this.diarioService.atualizarDiarioJogo(this.jogo.id, { segredos: listaAtualizada });
    this.jogo.segredos = listaAtualizada;
    this.cdr.detectChanges();
  }

  get totalSegredosDescobertos(): number {
    return this.jogo?.segredos.filter(s => s.descoberto).length || 0;
  }
}
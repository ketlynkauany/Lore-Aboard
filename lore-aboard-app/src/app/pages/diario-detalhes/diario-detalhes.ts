import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Diario } from '../../services/diario';
import { Jogo } from '../../models/jogo';
import { Anotacao } from '../../models/anotacao';

@Component({
  selector: 'app-diario-detalhes',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './diario-detalhes.html',
  styleUrl: './diario-detalhes.css',
})
export class DiarioDetalhes implements OnInit {
  private route = inject(ActivatedRoute);
  private diarioService = inject(Diario);

  jogoId = '';
  jogo?: Jogo;
  anotacoes: Anotacao[] = [];
  carregando = true;

  // Campos do formulário de anotação
  titulo = '';
  categoria: 'Lore' | 'Mapa / Acesso Bloqueado' | 'Chefe' | 'Build / Item' = 'Lore';
  descricao = '';

  async ngOnInit() {
    this.jogoId = this.route.snapshot.paramMap.get('id') || '';
    if (this.jogoId) {
      await this.carregarDados();
    }
  }

  async carregarDados() {
    this.carregando = true;
    try {
      const jogos = await this.diarioService.listarJogos();
      this.jogo = jogos.find(j => j.id === this.jogoId);
      this.anotacoes = await this.diarioService.listarAnotacoesPorJogo(this.jogoId);
    } catch (erro) {
      console.error('Erro ao carregar diário:', erro);
    } finally {
      this.carregando = false;
    }
  }

  async salvarAnotacao() {
    if (!this.titulo.trim() || !this.descricao.trim()) {
      alert('Preenche o título e a descrição da anotação!');
      return;
    }

    const novaAnotacao = new Anotacao(
      this.jogoId,
      this.titulo,
      this.categoria,
      this.descricao,
      false,
      new Date()
    );

    await this.diarioService.adicionarAnotacao(novaAnotacao);

    this.titulo = '';
    this.categoria = 'Lore';
    this.descricao = '';

    await this.carregarDados();
  }

  async alternarStatus(anotacao: Anotacao) {
    if (!anotacao.id) return;
    anotacao.alternarResolvido();
    await this.diarioService.atualizarStatusAnotacao(anotacao.id, anotacao.resolvido);
  }

  async excluirAnotacao(id?: string) {
    if (!id) return;
    if (confirm('Remover esta anotação?')) {
      await this.diarioService.removerAnotacao(id);
      await this.carregarDados();
    }
  }
}
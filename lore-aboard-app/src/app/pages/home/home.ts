import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Diario } from '../../services/diario';
import { Jogo } from '../../models/jogo';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private diarioService = inject(Diario);
  private cdr = inject(ChangeDetectorRef);

  private readonly rawgApiKey = '0bc9d222547444d797ed5fd720806a7a';

  jogos: Jogo[] = [];
  carregando = true;

  // Pesquisa na API RAWG
  termoBusca = '';
  resultadosBusca: any[] = [];
  buscandoApi = false;

  // Campos do formulário de novo jogo
  titulo = '';
  genero = '';
  plataforma = '';
  status: 'Em andamento' | 'Concluído' | 'Pausado' = 'Em andamento';
  horasJogadas = 0;
  capaUrl = '';

  async ngOnInit() {
    await this.carregarJogos();
  }

  async carregarJogos() {
    this.carregando = true;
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
      alert('Não foi possível pesquisar agora. Verifica a ligação à internet.');
    } finally {
      this.buscandoApi = false;
      this.cdr.detectChanges();
    }
  }

  selecionarJogoApi(item: any) {
    this.titulo = item.name || '';
    this.capaUrl = item.background_image || '';
    this.genero = item.genres?.map((g: any) => g.name).slice(0, 2).join(', ') || 'RPG';
    this.plataforma = item.platforms?.map((p: any) => p.platform.name).slice(0, 3).join(', ') || 'PC';

    this.resultadosBusca = [];
    this.termoBusca = '';
    this.cdr.detectChanges();
  }

  async salvarJogo() {
    if (!this.titulo.trim() || !this.genero.trim() || !this.plataforma.trim()) {
      alert('Preenche pelo menos o Título, Género e Plataforma!');
      return;
    }

    const novoJogo = new Jogo(
      this.titulo,
      this.genero,
      this.plataforma,
      this.status,
      Number(this.horasJogadas) || 0,
      this.capaUrl
    );

    await this.diarioService.adicionarJogo(novoJogo);

    this.titulo = '';
    this.genero = '';
    this.plataforma = '';
    this.status = 'Em andamento';
    this.horasJogadas = 0;
    this.capaUrl = '';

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
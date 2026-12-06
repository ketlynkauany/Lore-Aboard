import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  updateDoc,
  doc,
  query,
  where,
  Timestamp
} from 'firebase/firestore';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import {
  Jogo,
  NotaLore,
  PontoColeta,
  BuildEquipamento,
  SegredoJogo
} from '../models/jogo';
import { Anotacao } from '../models/anotacao';
import { Perfil } from '../models/perfil';

const firebaseConfig = {
  apiKey: "AIzaSyDmJ4NAvu1P-Yoka8xataMOAK94YL0cysU",
  authDomain: "lore-aboard.firebaseapp.com",
  projectId: "lore-aboard",
  storageBucket: "lore-aboard.firebasestorage.app",
  messagingSenderId: "425204670999",
  appId: "1:425204670999:web:3ed988d5d0b4964c92b252",
  measurementId: "G-RV24KKCE1B"
};

@Injectable({
  providedIn: 'root'
})
export class Diario {
  private app = initializeApp(firebaseConfig);
  private db = getFirestore(this.app);
  private auth = getAuth(this.app);
  private googleProvider = new GoogleAuthProvider();

  constructor() {
    this.googleProvider.setCustomParameters({
      prompt: 'select_account'
    });
  }

  observarUsuario(callback: (usuario: User | null) => void) {
    getRedirectResult(this.auth).catch(() => {});
    return onAuthStateChanged(this.auth, callback);
  }

  getUsuarioAtual(): User | null {
    return this.auth.currentUser;
  }

  async entrarComGoogle(): Promise<void> {
    try {
      await signInWithPopup(this.auth, this.googleProvider);
    } catch (erro: any) {
      if (erro?.code === 'auth/popup-blocked') {
        await signInWithRedirect(this.auth, this.googleProvider);
      } else {
        throw erro;
      }
    }
  }

  async sair(): Promise<void> {
    await signOut(this.auth);
  }

  async obterPerfil(uid: string): Promise<Perfil | null> {
    const ref = doc(this.db, 'perfis', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data();
    return new Perfil(
      uid,
      data['apelido'],
      data['dataNascimento'],
      data['avatarUrl']
    );
  }

  async salvarPerfil(perfil: Perfil): Promise<void> {
    const ref = doc(this.db, 'perfis', perfil.uid);
    await setDoc(ref, {
      apelido: perfil.apelido,
      dataNascimento: perfil.dataNascimento,
      avatarUrl: perfil.avatarUrl,
      atualizadoEm: Timestamp.now()
    });
  }

  async adicionarJogo(jogo: Jogo): Promise<string> {
    const usuario = this.auth.currentUser;
    if (!usuario) throw new Error('Usuário não autenticado');

    const docRef = await addDoc(collection(this.db, 'jogos'), {
      userId: usuario.uid,
      titulo: jogo.titulo,
      genero: jogo.genero,
      plataforma: jogo.plataforma,
      status: jogo.status,
      horasJogadas: jogo.horasJogadas,
      capaUrl: jogo.capaUrl || '',
      loreNotas: [],
      pontosColeta: [],
      builds: [],
      segredos: [],
      dataCriacao: Timestamp.now()
    });
    return docRef.id;
  }

  async listarJogos(): Promise<Jogo[]> {
    const usuario = this.auth.currentUser;
    if (!usuario) return [];

    const q = query(
      collection(this.db, 'jogos'),
      where('userId', '==', usuario.uid)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => {
      const data = d.data();
      return new Jogo(
        data['titulo'],
        data['genero'],
        data['plataforma'],
        data['status'],
        data['horasJogadas'] ?? 0,
        data['capaUrl'],
        d.id,
        data['userId'],
        data['loreNotas'] ?? [],
        data['pontosColeta'] ?? [],
        data['builds'] ?? [],
        data['segredos'] ?? []
      );
    });
  }

  async obterJogoPorId(id: string): Promise<Jogo | null> {
    const ref = doc(this.db, 'jogos', id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data();
    return new Jogo(
      data['titulo'],
      data['genero'],
      data['plataforma'],
      data['status'],
      data['horasJogadas'] ?? 0,
      data['capaUrl'],
      snap.id,
      data['userId'],
      data['loreNotas'] ?? [],
      data['pontosColeta'] ?? [],
      data['builds'] ?? [],
      data['segredos'] ?? []
    );
  }

  async atualizarDiarioJogo(
    id: string,
    dados: {
      status?: 'Em andamento' | 'Concluído' | 'Pausado';
      horasJogadas?: number;
      loreNotas?: NotaLore[];
      pontosColeta?: PontoColeta[];
      builds?: BuildEquipamento[];
      segredos?: SegredoJogo[];
    }
  ): Promise<void> {
    await updateDoc(doc(this.db, 'jogos', id), dados);
  }

  async removerJogo(id: string): Promise<void> {
    await deleteDoc(doc(this.db, 'jogos', id));
  }

  async adicionarAnotacao(anotacao: Anotacao): Promise<string> {
    const docRef = await addDoc(collection(this.db, 'anotacoes'), {
      jogoId: anotacao.jogoId,
      titulo: anotacao.titulo,
      categoria: anotacao.categoria,
      descricao: anotacao.descricao,
      resolvido: anotacao.resolvido,
      dataRegistro: Timestamp.fromDate(anotacao.dataRegistro)
    });
    return docRef.id;
  }

  async listarAnotacoesPorJogo(jogoId: string): Promise<Anotacao[]> {
    const q = query(
      collection(this.db, 'anotacoes'),
      where('jogoId', '==', jogoId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => {
      const data = d.data();
      return new Anotacao(
        data['jogoId'],
        data['titulo'],
        data['categoria'],
        data['descricao'],
        data['resolvido'] ?? false,
        data['dataRegistro']?.toDate ? data['dataRegistro'].toDate() : new Date(),
        d.id
      );
    });
  }

  async atualizarStatusAnotacao(id: string, resolvido: boolean): Promise<void> {
    await updateDoc(doc(this.db, 'anotacoes', id), { resolvido });
  }

  async removerAnotacao(id: string): Promise<void> {
    await deleteDoc(doc(this.db, 'anotacoes', id));
  }
  async atualizarJogo(
    id: string,
    dados: {
      titulo: string;
      genero: string;
      plataforma: string;
      status: 'Em andamento' | 'Concluído' | 'Pausado';
      horasJogadas: number;
      capaUrl?: string;
    }
  ): Promise<void> {
    await updateDoc(doc(this.db, 'jogos', id), {
      titulo: dados.titulo,
      genero: dados.genero,
      plataforma: dados.plataforma,
      status: dados.status,
      horasJogadas: dados.horasJogadas,
      capaUrl: dados.capaUrl || ''
    });
  }
}

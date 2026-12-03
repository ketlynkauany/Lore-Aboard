import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
  query,
  where,
  orderBy,
  Timestamp
} from 'firebase/firestore';
import { Jogo } from '../models/jogo';
import { Anotacao } from '../models/anotacao';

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


  async adicionarJogo(jogo: Jogo): Promise<string> {
    const docRef = await addDoc(collection(this.db, 'jogos'), {
      titulo: jogo.titulo,
      genero: jogo.genero,
      plataforma: jogo.plataforma,
      status: jogo.status,
      horasJogadas: jogo.horasJogadas,
      capaUrl: jogo.capaUrl || '',
      dataCriacao: Timestamp.now()
    });
    return docRef.id;
  }

  async listarJogos(): Promise<Jogo[]> {
    const q = query(collection(this.db, 'jogos'), orderBy('dataCriacao', 'desc'));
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
        d.id
      );
    });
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
}
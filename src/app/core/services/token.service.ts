import { Injectable, signal } from '@angular/core';
import { Usuario } from '../models/usuario';

@Injectable({
  providedIn: 'root'
})
export class TokenService {

  private readonly TOKEN_KEY = 'saac_token';
  private readonly USER_KEY = 'saac_user';

  usuarioLogado = signal<Usuario | null>(null);

  constructor() {
    this.carregarUsuario();
  }

  salvarToken(token: string): void {
    console.log('TOKEN.SERVICE - salvando token. Tamanho:', token?.length);
    localStorage.setItem(this.TOKEN_KEY, token);
    console.log('TOKEN.SERVICE - token salvo no localStorage');
  }

  obterToken(): string | null {
    const token = localStorage.getItem(this.TOKEN_KEY);
    console.log('TOKEN.SERVICE - obterToken. Existe?', !!token, 'Tamanho:', token?.length);
    return token;
  }

  salvarUsuario(usuario: Usuario): void {
    console.log('TOKEN.SERVICE - salvando usuario:', usuario);
    localStorage.setItem(this.USER_KEY, JSON.stringify(usuario));
    this.usuarioLogado.set(usuario);
  }

  obterUsuario(): Usuario | null {
    const usuarioJson = localStorage.getItem(this.USER_KEY);
    if (usuarioJson) {
      try {
        return JSON.parse(usuarioJson);
      } catch {
        return null;
      }
    }
    return null;
  }

  limpar(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.usuarioLogado.set(null);
  }

  tokenExpirado(): boolean {
    const token = this.obterToken();
    if (!token) {
      console.log('TOKEN.SERVICE - tokenExpirado: true (token ausente)');
      return true;
    }

    try {
      const payloadBase64 = token.split('.')[1];
      const payloadJson = this.base64UrlDecode(payloadBase64);
      const payload = JSON.parse(payloadJson);

      console.log('TOKEN.SERVICE - payload decodificado:', payload);

      if (!payload.exp) {
        console.log('TOKEN.SERVICE - tokenExpirado: false (sem exp)');
        return false;
      }

      const expMs = payload.exp * 1000;
      const agora = Date.now();

      console.log('TOKEN.SERVICE - exp:', new Date(expMs).toISOString());
      console.log('TOKEN.SERVICE - agora:', new Date(agora).toISOString());
      console.log('TOKEN.SERVICE - expirado?', expMs < agora);

      return expMs < agora;
    } catch (erro) {
      console.error('TOKEN.SERVICE - erro ao decodificar token:', erro);
      return true;
    }
  }

  private carregarUsuario(): void {
    const usuario = this.obterUsuario();
    this.usuarioLogado.set(usuario);
  }

  private base64UrlDecode(value: string): string {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const padding = '='.repeat((4 - base64.length % 4) % 4);
    const decoded = atob(base64 + padding);
    return decodeURIComponent(
      decoded.split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    );
  }
}

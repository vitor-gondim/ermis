/*
 * DADOS FICTÍCIOS (MOCK) — existem só para montar o visual da Fase 01.
 * Serão removidos quando as fases de Identity, Social, Communication e Spaces
 * trouxerem dados reais. Nada aqui vem de um banco ou de uma API.
 */
import type { PresenceStatus } from '../../components/ui/Avatar'

export interface MockPerson {
  id: string
  name: string
  status: PresenceStatus
  activity?: string
}

export interface MockSpace {
  id: string
  name: string
  channels: string[]
}

export const mockMe: MockPerson = { id: 'me', name: 'Você', status: 'online' }

export const mockFriends: MockPerson[] = [
  { id: 'f1', name: 'Ana Souza', status: 'online', activity: 'Estudando' },
  { id: 'f2', name: 'Bruno Lima', status: 'busy', activity: 'Jogando' },
  { id: 'f3', name: 'Carla Dias', status: 'away' },
  { id: 'f4', name: 'Diego Ramos', status: 'offline' },
]

export const mockSpaces: MockSpace[] = [
  { id: 's1', name: 'Turma de Sistemas', channels: ['geral', 'duvidas', 'projetos'] },
  { id: 's2', name: 'Squad Gamer', channels: ['geral', 'partidas'] },
]

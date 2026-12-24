import { supabase } from '../lib/supabase';
import type { CharacterMock } from '../mocks/characterMock';
import {
  DEFAULT_EXTRAS,
  type ArmagedomExtras,
  type StoredCharacter,
} from '../types/sheet';

interface CharacterRow {
  id: string;
  user_id: string;
  sheet: CharacterMock;
  armagedom: Partial<ArmagedomExtras> | null;
  updated_at: string;
}

function getClient() {
  if (!supabase) {
    throw new Error('Supabase não está configurado (.env.local).');
  }
  return supabase;
}

function toStoredCharacter(row: CharacterRow): StoredCharacter {
  return {
    id: row.id,
    sheet: row.sheet,
    armagedom: { ...DEFAULT_EXTRAS, ...(row.armagedom ?? {}) },
  };
}

function toRowPayload(userId: string, record: StoredCharacter) {
  return {
    id: record.id,
    user_id: userId,
    sheet: record.sheet,
    armagedom: { ...DEFAULT_EXTRAS, ...record.armagedom },
  };
}

export async function listCharactersRemote(
  userId: string
): Promise<StoredCharacter[]> {
  const client = getClient();
  const { data, error } = await client
    .from('characters')
    .select('id, user_id, sheet, armagedom, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(`Erro ao carregar fichas: ${error.message}`);
  }

  return ((data ?? []) as CharacterRow[]).map(toStoredCharacter);
}

export async function upsertCharacterRemote(
  userId: string,
  record: StoredCharacter
): Promise<void> {
  const client = getClient();
  const { error } = await client
    .from('characters')
    .upsert(toRowPayload(userId, record), { onConflict: 'user_id,id' });

  if (error) {
    throw new Error(`Erro ao salvar ficha: ${error.message}`);
  }
}

export async function upsertCharactersBatchRemote(
  userId: string,
  records: StoredCharacter[]
): Promise<void> {
  if (records.length === 0) return;
  const client = getClient();
  const { error } = await client
    .from('characters')
    .upsert(
      records.map((rec) => toRowPayload(userId, rec)),
      { onConflict: 'user_id,id' }
    );

  if (error) {
    throw new Error(`Erro ao importar fichas: ${error.message}`);
  }
}

export async function deleteCharacterRemote(
  userId: string,
  characterId: string
): Promise<void> {
  const client = getClient();
  const { error } = await client
    .from('characters')
    .delete()
    .eq('user_id', userId)
    .eq('id', characterId);

  if (error) {
    throw new Error(`Erro ao deletar ficha: ${error.message}`);
  }
}
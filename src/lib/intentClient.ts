import { supabase } from './supabase';
import { trySupabase, fail, ok } from './apiClient';
import type { ApiResult } from './apiClient';
import type { Contact, CreateContactInput } from '@/types/contact';
import type { Deal } from '@/types/deal';

// ─── Contatos ────────────────────────────────────────────────────────────────

export async function createContact(
  input: CreateContactInput & { organization_id: string }
): Promise<ApiResult<Contact>> {
  return trySupabase(() =>
    supabase
      .from('contacts')
      .insert({
        full_name: input.full_name,
        email: input.email ?? null,
        phone: input.phone ?? null,
        organization_id: input.organization_id,
        tags: input.tags ?? [],
        metadata: input.custom_fields ?? {},
        company_id: input.company_id ?? null,
      })
      .select()
      .single()
  );
}

export async function updateContact(
  id: string,
  updates: Partial<Contact>
): Promise<ApiResult<Contact>> {
  return trySupabase(() =>
    supabase
      .from('contacts')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
  );
}

export async function deleteContact(id: string): Promise<ApiResult<null>> {
  const { error } = await supabase.from('contacts').delete().eq('id', id);
  if (error) return fail(error);
  return ok(null);
}

export async function mergeContacts(input: {
  survivorId: string;
  duplicateId: string;
  fieldChoices: Record<string, string>;
}): Promise<ApiResult<null>> {
  const { error } = await supabase.functions.invoke('merge-contacts', { body: input });
  if (error) return fail(error as Error);
  return ok(null);
}

// ─── Conversas ───────────────────────────────────────────────────────────────

export async function assignConversation(
  conversationId: string,
  agentId: string | null
): Promise<ApiResult<null>> {
  const { error } = await supabase
    .from('conversations')
    .update({ assigned_to: agentId, updated_at: new Date().toISOString() })
    .eq('id', conversationId);
  if (error) return fail(error);
  return ok(null);
}

export async function updateConversationStatus(
  conversationId: string,
  status: 'open' | 'pending' | 'closed'
): Promise<ApiResult<null>> {
  const { error } = await supabase
    .from('conversations')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', conversationId);
  if (error) return fail(error);
  return ok(null);
}

export async function sendConversationReply(input: {
  conversationId: string;
  text: string;
  isInternal?: boolean;
  attachmentUrls?: string[];
}): Promise<ApiResult<unknown>> {
  const { data, error } = await supabase.functions.invoke('send-message', {
    body: {
      conversationId: input.conversationId,
      text: input.text,
      isInternalNote: input.isInternal ?? false,
      attachmentUrls: input.attachmentUrls,
    },
  });
  if (error) return fail(error as Error);
  return ok(data);
}

// ─── Deals ───────────────────────────────────────────────────────────────────

export async function moveDeal(
  dealId: string,
  stageId: string
): Promise<ApiResult<Deal>> {
  return trySupabase(() =>
    supabase
      .from('deals')
      .update({ stage_id: stageId, updated_at: new Date().toISOString() })
      .eq('id', dealId)
      .select()
      .single()
  );
}

export async function closeDeal(
  dealId: string,
  outcome: 'won' | 'lost'
): Promise<ApiResult<Deal>> {
  const now = new Date().toISOString();
  return trySupabase(() =>
    supabase
      .from('deals')
      .update({ outcome, closed_at: now, updated_at: now })
      .eq('id', dealId)
      .select()
      .single()
  );
}

// ─── Notas ───────────────────────────────────────────────────────────────────

export async function createNote(input: {
  entity_type: 'contact' | 'deal' | 'company';
  entity_id: string;
  content: string;
  organization_id: string;
  author_id: string;
}): Promise<ApiResult<{ id: string }>> {
  return trySupabase(() =>
    supabase.from('notes').insert(input).select('id').single()
  );
}

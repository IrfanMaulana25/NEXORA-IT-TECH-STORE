
import { supabase } from '../lib/supabase';

export async function sendAIMessage(messages) {
  const { data, error } = await supabase.functions.invoke(
    'ai-assistant',
    {
      body: { messages }
    }
  );

  if (error) {
    throw new Error(error.message || 'Gagal menghubungi AI Assistant.');
  }

  if (!data?.reply) {
    throw new Error('AI tidak memberikan jawaban.');
  }

  return data.reply;
}

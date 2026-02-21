import type { BackgroundMessage, MessageResponse } from '@shared/types/messages';
import { profileStorage } from '@shared/storage/profileStorage';
import { qaStorage } from '@shared/storage/qaStorage';
import { settingsStorage } from '@shared/storage/settingsStorage';
import type { QAEntry } from '@shared/types/qa';
import { v4 as uuid } from 'uuid';
import { getAIRequiredQuestions } from '@shared/constants/commonQuestions';
import { buildQAPrompt } from '@shared/utils/promptBuilder';
import { callAnthropicAPI, callAnthropicAPIRaw } from './apiClient';
import { generateDirectMappingEntries, mergeEntries } from './qaGenerator';
import { buildLinkedInParsePrompt, type ParsedLinkedInData } from '@shared/utils/linkedinParser';

export async function handleMessage(
  message: BackgroundMessage,
): Promise<MessageResponse> {
  try {
    switch (message.type) {
      case 'GET_PROFILE': {
        const profile = await profileStorage.get();
        return { success: true, data: profile };
      }
      case 'SAVE_PROFILE': {
        const profile = { ...message.payload, lastUpdated: Date.now() };
        await profileStorage.set(profile);

        // Auto-generate direct mapping Q&A entries
        const existingEntries = await qaStorage.get();
        const directEntries = generateDirectMappingEntries(profile, existingEntries);
        const merged = mergeEntries(directEntries, existingEntries);
        await qaStorage.set(merged);

        return { success: true, data: profile };
      }
      case 'GET_QA_DATABASE': {
        const entries = await qaStorage.get();
        return { success: true, data: entries };
      }
      case 'SAVE_QA_ENTRY': {
        const entries = await qaStorage.get();
        const idx = entries.findIndex((e) => e.id === message.payload.id);
        if (idx >= 0) {
          entries[idx] = message.payload;
        } else {
          entries.push(message.payload);
        }
        await qaStorage.set(entries);
        return { success: true, data: message.payload };
      }
      case 'DELETE_QA_ENTRY': {
        const entries = await qaStorage.get();
        const filtered = entries.filter((e) => e.id !== message.payload.id);
        await qaStorage.set(filtered);
        return { success: true, data: null };
      }
      case 'GET_SETTINGS': {
        const settings = await settingsStorage.get();
        return { success: true, data: settings };
      }
      case 'SAVE_SETTINGS': {
        await settingsStorage.set(message.payload);
        return { success: true, data: message.payload };
      }
      case 'GENERATE_QA': {
        const settings = await settingsStorage.get();
        if (!settings.apiKey) {
          return { success: false, error: 'No API key set. Add your Anthropic API key in Settings.' };
        }

        const profile = await profileStorage.get();
        if (!profile.id) {
          return { success: false, error: 'No profile found. Set up your profile first.' };
        }

        const existingEntries = await qaStorage.get();
        const aiQuestions = getAIRequiredQuestions();

        // Filter to only unanswered or non-user-edited AI questions
        const questionsToGenerate = aiQuestions.filter((q) => {
          const existing = existingEntries.find((e) => e.questionId === q.id);
          return !existing?.isUserEdited && !existing?.answer;
        });

        if (questionsToGenerate.length === 0) {
          return { success: true, data: { generated: 0, message: 'All questions already answered' } };
        }

        // Generate in batches of 15
        const batchSize = 15;
        let totalGenerated = 0;

        for (let i = 0; i < questionsToGenerate.length; i += batchSize) {
          const batch = questionsToGenerate.slice(i, i + batchSize);
          const { system, userMessages } = buildQAPrompt(profile, batch);
          const result = await callAnthropicAPI(settings.apiKey, system, userMessages);

          if (result.error) {
            // Partial success — save what we have so far
            if (totalGenerated > 0) {
              return {
                success: true,
                data: {
                  generated: totalGenerated,
                  message: `Generated ${totalGenerated} answers. Stopped due to error: ${result.error}`,
                },
              };
            }
            return { success: false, error: result.error };
          }

          // Convert AI answers to QAEntries and save
          const currentEntries = await qaStorage.get();
          for (const aiAnswer of result.answers) {
            const question = batch.find((q) => q.id === aiAnswer.id);
            if (!question || !aiAnswer.answer) continue;

            const existing = currentEntries.find((e) => e.questionId === question.id);
            const entry: QAEntry = {
              id: existing?.id ?? uuid(),
              questionId: question.id,
              question: question.question,
              answer: aiAnswer.answer,
              fieldType: question.expectedFieldType,
              alternateQuestions: question.alternatePhrasings,
              confidence: 0.85,
              source: 'ai_generated',
              isUserEdited: false,
            };

            const idx = currentEntries.findIndex((e) => e.questionId === question.id);
            if (idx >= 0) {
              currentEntries[idx] = entry;
            } else {
              currentEntries.push(entry);
            }
            totalGenerated++;
          }
          await qaStorage.set(currentEntries);
        }

        return { success: true, data: { generated: totalGenerated } };
      }
      case 'FILL_PAGE': {
        // Forward to content script in active tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab?.id) {
          return { success: false, error: 'No active tab found' };
        }
        const profile = await profileStorage.get();
        const qaEntries = await qaStorage.get();
        const response = await chrome.tabs.sendMessage(tab.id, {
          type: 'FILL_FIELDS',
          payload: { qaEntries, profile },
        });
        return response;
      }
      case 'PARSE_LINKEDIN': {
        const settings = await settingsStorage.get();
        if (!settings.apiKey) {
          return { success: false, error: 'No API key set. Add your Anthropic API key in Settings.' };
        }
        const text = message.payload.text;
        if (!text || text.length < 50) {
          return { success: false, error: 'LinkedIn text is too short. Paste your full profile.' };
        }
        const { system, userMessage } = buildLinkedInParsePrompt(text);
        const result = await callAnthropicAPIRaw<ParsedLinkedInData>(settings.apiKey, system, userMessage);
        if (result.error) {
          return { success: false, error: result.error };
        }
        return { success: true, data: result.data };
      }
      default:
        return { success: false, error: `Unknown message type` };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

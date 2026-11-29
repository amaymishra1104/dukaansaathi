'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  RefreshCw,
  Info,
} from 'lucide-react';
import {
  AssistantVoiceState,
  ParsedIntent,
  Customer,
  PendingConfirmation,
  ShopSettings,
} from '@/lib/types';
import { parseSpeechIntent, numberToHindiWords } from '@/lib/intent-parser';
import { speakText, stopSpeaking, getSpeechRecognitionConstructor } from '@/lib/speech';
import { soundBox } from '@/lib/audio-chimes';

interface VoiceMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  type?: 'normal' | 'confirmation' | 'success' | 'clarification' | 'error';
}

interface VoiceControllerProps {
  customers: Customer[];
  settings: ShopSettings;
  onInitiateConfirmation: (pending: PendingConfirmation) => void;
  onExecuteConfirmedTransaction: (pending: PendingConfirmation) => Promise<void>;
  onCancelPending: () => void;
  onNavigateToCustomer: (customer: Customer) => void;
  onViewTransactions: () => void;
  pendingConfirmation: PendingConfirmation | null;
  onVoiceStateChange?: (state: AssistantVoiceState) => void;
}

export function VoiceController({
  customers,
  settings,
  onInitiateConfirmation,
  onExecuteConfirmedTransaction,
  onCancelPending,
  onNavigateToCustomer,
  onViewTransactions,
  pendingConfirmation,
  onVoiceStateChange,
}: VoiceControllerProps) {
  const [voiceState, setVoiceState] = useState<AssistantVoiceState>('ready');
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [manualInput, setManualInput] = useState<string>('');
  const [conversation, setConversation] = useState<VoiceMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: 'Namaste! Main DukaanSaathi hoon. Mic dabakar boliye, jaise "Rahul ko 500 rupaye udhaar de diya".',
      timestamp: 'Pehle se taiyaar',
      type: 'normal',
    },
  ]);
  const [isSpeechSupported, setIsSpeechSupported] = useState<boolean>(true);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [isSpeakingResponse, setIsSpeakingResponse] = useState<boolean>(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const startListeningRef = useRef<() => void>(() => {});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const voiceStateRef = useRef<AssistantVoiceState>(voiceState);
  const pendingConfirmationRef = useRef<PendingConfirmation | null>(pendingConfirmation);

  useEffect(() => {
    voiceStateRef.current = voiceState;
  }, [voiceState]);

  useEffect(() => {
    pendingConfirmationRef.current = pendingConfirmation;
  }, [pendingConfirmation]);

  const updateState = useCallback(
    (newState: AssistantVoiceState) => {
      voiceStateRef.current = newState;
      setVoiceState(newState);
      if (onVoiceStateChange) onVoiceStateChange(newState);
    },
    [onVoiceStateChange]
  );

  // Scroll to bottom of chat when new message arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  // Check Web Speech API support
  useEffect(() => {
    const SpeechConstructor = getSpeechRecognitionConstructor();
    if (!SpeechConstructor) {
      setIsSpeechSupported(false);
    }
  }, []);

  const addAssistantMessage = useCallback(
    (
      text: string,
      type: VoiceMessage['type'] = 'normal',
      autoSpeak = true,
      onSpeakEnd?: () => void
    ) => {
      setConversation((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
          sender: 'assistant',
          text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type,
        },
      ]);

      if (autoSpeak) {
        setIsSpeakingResponse(true);
        speakText(text, settings.preferredLanguage, () => {
          setIsSpeakingResponse(false);
          if (onSpeakEnd) {
            onSpeakEnd();
          }
        });
      } else if (onSpeakEnd) {
        onSpeakEnd();
      }
    },
    [settings.preferredLanguage]
  );

  const addUserMessage = useCallback((text: string) => {
    setConversation((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        sender: 'user',
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  }, []);

  // Process text or speech through intent engine
  const processInputQuery = useCallback(
    async (rawSpeech: string) => {
      const trimmed = rawSpeech.trim();
      if (!trimmed) return;

      stopSpeaking();
      addUserMessage(trimmed);
      updateState('processing');

      // Intent parsing with current customer database context
      const parsed: ParsedIntent = parseSpeechIntent(trimmed, customers);

      // Handle confirmation response when a confirmation modal is already active
      if (pendingConfirmation) {
        if (parsed.intent === 'CONFIRM') {
          updateState('success');
          soundBox.play('success');
          await onExecuteConfirmedTransaction(pendingConfirmation);
          const reply = `Ho gaya! ${pendingConfirmation.customerName} ke account mein entry save ho gayi hai.`;
          addAssistantMessage(reply, 'success', false);
          setTimeout(() => updateState('ready'), 2500);
          return;
        }

        if (parsed.intent === 'CANCEL') {
          updateState('ready');
          soundBox.play('stop');
          onCancelPending();
          addAssistantMessage('Theek hai, entry cancel kar di gayi.', 'normal');
          return;
        }

        if (parsed.intent === 'UPDATE_AMOUNT' && parsed.amount) {
          soundBox.play('click');
          const updatedPaise = parsed.amount * 100;
          const updatedPending: PendingConfirmation = {
            ...pendingConfirmation,
            id: `pending-${Date.now()}`,
            amount: parsed.amount,
            amountPaise: updatedPaise,
            projectedBalancePaise:
              pendingConfirmation.intent === 'CREDIT'
                ? pendingConfirmation.previousBalancePaise + updatedPaise
                : Math.max(0, pendingConfirmation.previousBalancePaise - updatedPaise),
          };
          onInitiateConfirmation(updatedPending);
          updateState('awaiting_confirmation');
          const hindiWords = numberToHindiWords(parsed.amount);
          addAssistantMessage(
            `Amount badal kar ${hindiWords} rupaye (${parsed.amount.toLocaleString('en-IN')}) kar diya hai. Save kar doon?`,
            'confirmation',
            true,
            () => {
              if (pendingConfirmationRef.current) {
                startListeningRef.current();
              }
            }
          );
          return;
        }
      }

      // Handle standard intents
      switch (parsed.intent) {
        case 'ADD_CREDIT':
        case 'RECORD_PAYMENT': {
          if (!parsed.amount || !parsed.customerName) {
            updateState('error');
            soundBox.play('error');
            const prompt =
              parsed.clarificationPrompt ||
              'Kripya grahak ka naam aur kitne rupaye ka transaction hai, dono batayein.';
            addAssistantMessage(prompt, 'clarification');
            setTimeout(() => updateState('ready'), 3500);
            return;
          }

          // Check if customer exists in store
          const existingCustomer = customers.find(
            (c) => c.name.toLowerCase() === parsed.customerName!.toLowerCase()
          );

          const prevBal = existingCustomer ? existingCustomer.balancePaise : 0;
          const projBal =
            parsed.intent === 'ADD_CREDIT'
              ? prevBal + parsed.amountPaise!
              : Math.max(0, prevBal - parsed.amountPaise!);

          const pendingItem: PendingConfirmation = {
            id: `pending-${Date.now()}`,
            intent: parsed.intent === 'ADD_CREDIT' ? 'CREDIT' : 'PAYMENT',
            customerId: existingCustomer?.id,
            customerName: parsed.customerName,
            isNewCustomer: !existingCustomer,
            amount: parsed.amount,
            amountPaise: parsed.amountPaise!,
            previousBalancePaise: prevBal,
            projectedBalancePaise: projBal,
            rawText: trimmed,
            createdAt: Date.now(),
          };

          onInitiateConfirmation(pendingItem);
          updateState('awaiting_confirmation');
          soundBox.play('click');

          const hindiWords = numberToHindiWords(parsed.amount);
          const confirmPrompt =
            parsed.intent === 'ADD_CREDIT'
              ? `${parsed.customerName} ke account mein ${hindiWords} rupaye (${parsed.amount.toLocaleString('en-IN')}) udhaar add kar doon?`
              : `${parsed.customerName} ne ${hindiWords} rupaye (${parsed.amount.toLocaleString('en-IN')}) jama kiye hain. Save kar doon?`;

          addAssistantMessage(confirmPrompt, 'confirmation', true, () => {
            if (pendingConfirmationRef.current) {
              startListeningRef.current();
            }
          });
          break;
        }

        case 'CHECK_BALANCE': {
          updateState('success');
          soundBox.play('success');
          if (parsed.matchedCustomer) {
            const balRupees = parsed.matchedCustomer.balancePaise / 100;
            const reply = `${parsed.matchedCustomer.name} ka baaki udhaar ₹${balRupees.toLocaleString('en-IN')} hai.`;
            addAssistantMessage(reply, 'normal');
            onNavigateToCustomer(parsed.matchedCustomer);
          } else if (parsed.customerName) {
            const reply = `"${parsed.customerName}" naam ka customer khate mein nahi mila. Kya naya account banayein?`;
            addAssistantMessage(reply, 'clarification');
          } else {
            addAssistantMessage('Kripya customer ka naam batayein jinka hisab dekhna hai.', 'clarification');
          }
          setTimeout(() => updateState('ready'), 2500);
          break;
        }

        case 'TOP_DEBTOR': {
          updateState('success');
          soundBox.play('success');
          const sorted = [...customers].sort((a, b) => b.balancePaise - a.balancePaise);
          const top = sorted[0];
          if (top && top.balancePaise > 0) {
            const reply = `Sabse zyada udhaar ${top.name} ka hai: ₹${(top.balancePaise / 100).toLocaleString('en-IN')}.`;
            addAssistantMessage(reply, 'normal');
            onNavigateToCustomer(top);
          } else {
            addAssistantMessage('Kisi bhi customer ka koi udhaar baaki nahi hai. Sab hisab chukta hai!', 'normal');
          }
          setTimeout(() => updateState('ready'), 2500);
          break;
        }

        case 'VIEW_TRANSACTIONS': {
          updateState('success');
          soundBox.play('success');
          addAssistantMessage('Aaj ke transactions ledger mein dikha rahe hain.', 'normal');
          onViewTransactions();
          setTimeout(() => updateState('ready'), 2000);
          break;
        }

        case 'LIST_CUSTOMERS': {
          updateState('success');
          soundBox.play('success');
          addAssistantMessage(`Aapke khate mein kul ${customers.length} grahak registered hain.`, 'normal');
          setTimeout(() => updateState('ready'), 2000);
          break;
        }

        case 'HELP': {
          updateState('ready');
          soundBox.play('click');
          const helpMsg =
            'Aap bol sakte hain:\n• "Rahul ko 500 rupaye udhaar de diya"\n• "Priya ne 200 wapas kiye"\n• "Rahul ka kitna udhaar baaki hai?"\n• "Sabse zyada udhaar kiska hai?"';
          addAssistantMessage(helpMsg, 'normal');
          break;
        }

        default: {
          updateState('error');
          soundBox.play('error');
          const clarify =
            parsed.clarificationPrompt ||
            'Thoda shor hai. Kripya ek baar phir se boliye ya text box mein likhiye.';
          addAssistantMessage(clarify, 'clarification');
          setTimeout(() => updateState('ready'), 3500);
          break;
        }
      }
    },
    [
      customers,
      pendingConfirmation,
      addUserMessage,
      updateState,
      onInitiateConfirmation,
      onExecuteConfirmedTransaction,
      onCancelPending,
      onNavigateToCustomer,
      onViewTransactions,
      addAssistantMessage,
    ]
  );

  // Start speech recognition
  const startListening = () => {
    setPermissionError(null);
    setLiveTranscript('');
    stopSpeaking();

    const SpeechConstructor = getSpeechRecognitionConstructor();
    if (!SpeechConstructor) {
      setIsSpeechSupported(false);
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition = new (SpeechConstructor as any)();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;

      // Set speech recognition language based on settings
      if (settings.preferredLanguage === 'hi-IN') {
        recognition.lang = 'hi-IN';
      } else if (settings.preferredLanguage === 'en-IN') {
        recognition.lang = 'en-IN';
      } else {
        // Hinglish/Mixed: Hindi parser handles romanized & devanagari
        recognition.lang = 'hi-IN';
      }

      recognitionRef.current = recognition;

      recognition.onstart = () => {
        updateState('listening');
        soundBox.play('start');
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            let chosenTranscript = item[0]?.transcript || '';
            // If multiple alternatives exist, pick candidate that produces a confident actionable intent
            if (item.length > 1) {
              for (let a = 0; a < item.length; a++) {
                const altText = item[a]?.transcript?.trim();
                if (!altText) continue;
                const candidateParsed = parseSpeechIntent(altText, customers);
                if (
                  candidateParsed.intent === 'CONFIRM' ||
                  candidateParsed.intent === 'CANCEL' ||
                  candidateParsed.intent === 'UPDATE_AMOUNT' ||
                  (candidateParsed.amount && candidateParsed.customerName)
                ) {
                  chosenTranscript = altText;
                  break;
                }
              }
            }
            final += chosenTranscript;
          } else {
            interim += item[0]?.transcript || '';
          }
        }

        const currentText = final || interim;
        setLiveTranscript(currentText);

        if (final) {
          soundBox.play('stop');
          processInputQuery(final);
          setLiveTranscript('');
        }
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        soundBox.play('error');

        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          setPermissionError(
            'Microphone access blocked hai. Browser URL bar ke paas lock icon par click karke mic allow karein.'
          );
          if (pendingConfirmationRef.current) {
            updateState('awaiting_confirmation');
          } else {
            updateState('ready');
          }
        } else if (event.error === 'no-speech') {
          if (pendingConfirmationRef.current) {
            // Stay in awaiting_confirmation, leave visual modal open
            updateState('awaiting_confirmation');
          } else {
            addAssistantMessage('Koi aawaz nahi suni gayi. Kripya dobara boliye.', 'clarification', false);
            updateState('ready');
          }
        } else {
          if (pendingConfirmationRef.current) {
            updateState('awaiting_confirmation');
          } else {
            addAssistantMessage('Thoda shor hai. Kripya ek baar phir se boliye.', 'clarification', false);
            updateState('ready');
          }
        }
      };

      recognition.onend = () => {
        if (voiceStateRef.current === 'listening') {
          if (pendingConfirmationRef.current) {
            updateState('awaiting_confirmation');
          } else {
            updateState('ready');
          }
        }
      };

      recognition.start();
    } catch (err) {
      console.error('Failed to initialize SpeechRecognition:', err);
      if (pendingConfirmationRef.current) {
        updateState('awaiting_confirmation');
      } else {
        updateState('ready');
      }
    }
  };

  startListeningRef.current = startListening;

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    soundBox.play('stop');
    updateState('ready');
  };

  const toggleMic = () => {
    if (voiceState === 'listening') {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    const text = manualInput;
    setManualInput('');
    processInputQuery(text);
  };

  // Quick test voice command examples
  const sampleCommands = [
    { label: 'Rahul ko ₹500 udhaar diya', query: 'Rahul ko 500 rupaye ka udhaar de diya' },
    { label: 'Priya ne ₹500 wapas kiye', query: 'Priya ne 500 rupaye wapas kar diye' },
    { label: 'Rahul ka kitna udhaar baaki hai?', query: 'Rahul ka kitna udhaar baaki hai?' },
    { label: 'Sabse zyada udhaar kiska hai?', query: 'Sabse zyada udhaar kis customer ka hai?' },
    { label: 'Aaj ke transactions dikhao', query: 'Mujhe aaj ke transactions dikhao' },
  ];

  return (
    <div className="bg-[#FAF8F5] rounded-3xl border border-[#E2DDD2] shadow-sm overflow-hidden flex flex-col">
      {/* Voice Assistant Header */}
      <div className="bg-white px-5 py-4 border-b border-[#E7E2D8] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-[#0E382B] flex items-center justify-center shadow-md shadow-[#0E382B]/20">
              <Sparkles className="w-5 h-5 text-[#10B981]" />
            </div>
            {voiceState === 'listening' && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-[#0E382B]">
                Smart Voice Assistant (स्मार्ट मुनीम)
              </h2>
              {/* Dynamic State Pill */}
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold transition-all ${
                  voiceState === 'listening'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 animate-pulse'
                    : voiceState === 'processing'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : voiceState === 'awaiting_confirmation'
                    ? 'bg-purple-100 text-purple-800 border border-purple-300'
                    : voiceState === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : voiceState === 'error'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-[#F2EFE8] text-[#5C6B64]'
                }`}
              >
                {voiceState === 'listening' && '● Sun rahe hain (Listening)...'}
                {voiceState === 'processing' && 'Soch rahe hain (Processing)...'}
                {voiceState === 'awaiting_confirmation' && 'Confirmation Chahiye'}
                {voiceState === 'success' && 'Ho gaya (Completed)'}
                {voiceState === 'error' && 'Dhyan de (Retry)'}
                {voiceState === 'ready' && 'Taiyaar (Ready)'}
              </span>
            </div>
            <p className="text-xs text-[#718079]">
              Hindi, Hinglish ya English mein khata manage karein
            </p>
          </div>
        </div>

        {/* TTS Mute indicator */}
        {isSpeakingResponse && (
          <button
            onClick={stopSpeaking}
            className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium hover:bg-emerald-100 transition-colors"
          >
            <Volume2 className="w-3.5 h-3.5 text-emerald-600 animate-bounce" />
            <span className="hidden sm:inline">Bol rahe hain (Click to mute)</span>
          </button>
        )}
      </div>

      {/* Permission alert if blocked */}
      {permissionError && (
        <div className="mx-4 mt-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start space-x-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold">Microphone Permission Error:</span> {permissionError}
          </div>
        </div>
      )}

      {/* Unsupported browser fallback notice */}
      {!isSpeechSupported && (
        <div className="mx-4 mt-4 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start space-x-2.5">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold">Browser Voice Support:</span> Aapka browser Web Speech
            API support nahi karta hai. Koi baat nahi! Aap niche diye text input se ya example
            buttons par click karke natural commands chala sakte hain.
          </div>
        </div>
      )}

      {/* Conversation Dialogue Box */}
      <div className="flex-1 min-h-[220px] max-h-[320px] overflow-y-auto p-4 space-y-3 bg-[#FAF8F5]">
        {conversation.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-2xs ${
                msg.sender === 'user'
                  ? 'bg-[#0E382B] text-white rounded-tr-none'
                  : msg.type === 'confirmation'
                  ? 'bg-amber-50 border border-amber-200 text-amber-950 font-medium rounded-tl-none'
                  : msg.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-tl-none'
                  : msg.type === 'clarification'
                  ? 'bg-rose-50 border border-rose-200 text-rose-950 rounded-tl-none'
                  : 'bg-white border border-[#E2DDD2] text-[#0E382B] rounded-tl-none'
              }`}
            >
              <div className="whitespace-pre-line">{msg.text}</div>
              <div
                className={`text-[10px] mt-1 text-right ${
                  msg.sender === 'user' ? 'text-white/60' : 'text-[#86968F]'
                }`}
              >
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}

        {/* Live speech transcription bubble */}
        {liveTranscript && (
          <div className="flex justify-end">
            <div className="max-w-[80%] rounded-2xl rounded-tr-none px-4 py-2 bg-[#0E382B]/80 text-emerald-200 text-xs sm:text-sm italic border border-[#10B981]/30 animate-pulse">
              <span className="text-[10px] uppercase font-bold text-emerald-300 block mb-0.5">
                Listening...
              </span>
              &ldquo;{liveTranscript}&rdquo;
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Central Microphone & Audio Waveform Banner */}
      <div className="bg-white border-t border-[#E7E2D8] p-4 sm:p-5 flex flex-col items-center">
        {/* Animated Ripple Mic Button */}
        <div className="relative my-2 flex items-center justify-center">
          {voiceState === 'listening' && (
            <>
              <div className="absolute w-24 h-24 rounded-full bg-[#10B981]/20 animate-ping pointer-events-none" />
              <div className="absolute w-20 h-20 rounded-full bg-[#10B981]/30 animate-pulse pointer-events-none" />
            </>
          )}

          <button
            type="button"
            onClick={toggleMic}
            className={`relative z-10 w-16 h-16 sm:w-18 sm:h-18 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 cursor-pointer ${
              voiceState === 'listening'
                ? 'bg-rose-600 text-white shadow-rose-600/40 ring-4 ring-rose-200 scale-105'
                : 'bg-[#0E382B] text-white shadow-[#0E382B]/30 hover:bg-[#124234] hover:scale-105 active:scale-95'
            }`}
            title={voiceState === 'listening' ? 'Click to Stop' : 'Click to Speak (Boliye)'}
          >
            {voiceState === 'listening' ? (
              <MicOff className="w-8 h-8 animate-pulse text-white" />
            ) : (
              <Mic className="w-8 h-8 text-[#10B981]" />
            )}
          </button>
        </div>

        {/* Guidance Prompt under mic */}
        <p className="text-xs font-semibold text-[#5C6B64] mt-2 text-center">
          {voiceState === 'listening' ? (
            <span className="text-rose-600 animate-pulse font-bold">
              Sun rahe hain... Apna transaction boliye (Click to finish)
            </span>
          ) : (
            'Mic dabayein aur natural aawaz mein boliye'
          )}
        </p>

        {/* Quick Suggestion Chips */}
        <div className="w-full mt-4">
          <div className="text-[11px] font-semibold text-[#86968F] uppercase tracking-wider mb-2 text-center">
            Aise Boliye (Click to test instantly)
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            {sampleCommands.map((cmd, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => processInputQuery(cmd.query)}
                className="px-2.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E2DDD2] hover:border-[#0E382B]/40 hover:bg-[#F2EFE8] text-[11px] sm:text-xs font-medium text-[#0E382B] transition-colors cursor-pointer text-left shadow-2xs"
              >
                &ldquo;{cmd.label}&rdquo;
              </button>
            ))}
          </div>
        </div>

        {/* Manual Text Fallback Input Bar */}
        <form onSubmit={handleManualSubmit} className="w-full mt-4 flex items-center space-x-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Ya yahan likhein (e.g. Ramesh ke account mein 1200 add karo)..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#DCD6C9] focus:outline-none focus:ring-2 focus:ring-[#10B981] text-xs sm:text-sm text-[#0E382B] placeholder:text-[#9BA8A1]"
          />
          <button
            type="submit"
            disabled={!manualInput.trim()}
            className="p-2.5 rounded-xl bg-[#0E382B] text-white hover:bg-[#124234] disabled:opacity-40 transition-colors cursor-pointer"
            title="Send query"
          >
            <Send className="w-4 h-4 text-[#10B981]" />
          </button>
        </form>
      </div>
    </div>
  );
}

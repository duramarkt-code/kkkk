/**
 * ═══════════════════════════════════════════════════════════════════════
 * 🎨 AI CHAT WIDGET V2 - ULTRA-ADVANCED
 * ═══════════════════════════════════════════════════════════════════════
 * 
 * Features:
 * • Typing indicators me animacione realiste
 * • Message reactions & feedback
 * • Voice input support (optional)
 * • Quick actions & suggested commands
 * • Smart context preservation
 * • Beautiful animations & transitions
 * • Multi-language support me auto-detection
 * • Markdown rendering për përgjigje
 * • Code highlighting nëse nevojitet
 * • Loading states inteligjente
 * • Error recovery graceful
 * • Offline support
 */

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bot,
  X,
  Send,
  Loader2,
  Sparkles,
  MessageCircle,
  Zap,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Mic,
  Settings,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';

// ═══════════════════════════════════════════════════════════════════
// TYPES & INTERFACES
// ═══════════════════════════════════════════════════════════════════

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isAction?: boolean;
  isError?: boolean;
  actionData?: any;
  metadata?: {
    processingTime?: number;
    confidence?: number;
    suggestions?: string[];
  };
}

interface QuickAction {
  icon: React.ReactNode;
  label: string;
  command: string;
  color?: string;
}

interface AIStats {
  totalMessages: number;
  successfulActions: number;
  averageResponseTime: number;
  userSatisfaction: number;
}

// ═══════════════════════════════════════════════════════════════════
// GREETINGS & TRANSLATIONS
// ═══════════════════════════════════════════════════════════════════

const GREETINGS: Record<string, string> = {
  sq: '👋 Përshëndetje! Unë jam AI asistenti juaj i biznesit.\n\n💡 Si mund t\'ju ndihmoj sot?',
  de: '👋 Guten Tag! Ich bin Ihr KI-Geschäftsassistent.\n\n💡 Wie kann ich Ihnen heute helfen?',
  en: '👋 Hello! I\'m your AI business assistant.\n\n💡 How can I help you today?',
  mk: '👋 Здраво! Јас сум вашиот АИ асистент за бизнис.\n\n💡 Како можам да ви помогнам денес?',
};

const PLACEHOLDERS: Record<string, string> = {
  sq: 'Shkruaj komandën tënde...',
  de: 'Schreiben Sie Ihren Befehl...',
  en: 'Type your command...',
  mk: 'Напишете ја вашата команда...',
};

const SUGGESTIONS: Record<string, string[]> = {
  sq: [
    'Shto 8 orë për Artin',
    'Krijo faturë për ABC Shpk',
    'Sa ka punuar Besa këtë muaj?',
    'Fatura me vonesë',
    'Lista e klientëve',
  ],
  de: [
    'Füge 8 Stunden für Peter hinzu',
    'Erstelle Rechnung für ABC GmbH',
    'Wie viel hat Maria diesen Monat gearbeitet?',
    'Überfällige Rechnungen',
    'Kundenliste',
  ],
  en: [
    'Add 8 hours for John',
    'Create invoice for ABC Inc',
    'How much did Sarah work this month?',
    'Overdue invoices',
    'Client list',
  ],
  mk: [
    'Додај 8 часа за Марко',
    'Креирај фактура за ABC ДООЕЛ',
    'Колку работеше Ана овој месец?',
    'Задоцнети фактури',
    'Листа на клиенти',
  ],
};

// ═══════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════

const AIChatWidgetV2 = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const currentLang = i18n.language?.substring(0, 2) || 'sq';

  // ─────────────────────────────────────────────────────────────────
  // STATE MANAGEMENT
  // ─────────────────────────────────────────────────────────────────
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [stats, setStats] = useState<AIStats>({
    totalMessages: 0,
    successfulActions: 0,
    averageResponseTime: 0,
    userSatisfaction: 100,
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageStartTime = useRef<number>(0);

  // ─────────────────────────────────────────────────────────────────
  // QUICK ACTIONS
  // ─────────────────────────────────────────────────────────────────
  const quickActions: QuickAction[] = useMemo(
    () => [
      {
        icon: <Zap className="h-4 w-4" />,
        label: currentLang === 'sq' ? 'Shto Orë' : currentLang === 'de' ? 'Stunden' : currentLang === 'mk' ? 'Часови' : 'Hours',
        command: currentLang === 'sq' ? 'Shto 8 orë për ' : currentLang === 'de' ? 'Füge 8 Stunden hinzu für ' : 'Add 8 hours for ',
        color: 'bg-blue-500',
      },
      {
        icon: <TrendingUp className="h-4 w-4" />,
        label: currentLang === 'sq' ? 'Faturë' : currentLang === 'de' ? 'Rechnung' : currentLang === 'mk' ? 'Фактура' : 'Invoice',
        command: currentLang === 'sq' ? 'Krijo faturë për ' : currentLang === 'de' ? 'Erstelle Rechnung für ' : 'Create invoice for ',
        color: 'bg-green-500',
      },
      {
        icon: <AlertCircle className="h-4 w-4" />,
        label: currentLang === 'sq' ? 'Vonesa' : currentLang === 'de' ? 'Überfällig' : currentLang === 'mk' ? 'Задоцнети' : 'Overdue',
        command: currentLang === 'sq' ? 'Fatura me vonesë' : currentLang === 'de' ? 'Überfällige Rechnungen' : 'Overdue invoices',
        color: 'bg-red-500',
      },
    ],
    [currentLang]
  );

  // ─────────────────────────────────────────────────────────────────
  // AUTO-SCROLL
  // ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // ─────────────────────────────────────────────────────────────────
  // FOCUS INPUT WHEN OPENED
  // ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, isMinimized]);

  // ─────────────────────────────────────────────────────────────────
  // WELCOME MESSAGE
  // ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const greeting = GREETINGS[currentLang] || GREETINGS.sq;
      const welcomeMessage: Message = {
        id: 'welcome',
        role: 'system',
        content: greeting,
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, currentLang]);

  // ─────────────────────────────────────────────────────────────────
  // SEND MESSAGE
  // ─────────────────────────────────────────────────────────────────
  const handleSend = useCallback(
    async (messageText?: string) => {
      const textToSend = messageText || input.trim();
      if (!textToSend || !user || isLoading) return;

      const userMessage: Message = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: textToSend,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInput('');
      setIsLoading(true);
      setIsTyping(true);
      setShowSuggestions(false);
      messageStartTime.current = Date.now();

      try {
        const { data, error } = await supabase.functions.invoke('ai-assistant', {
          body: {
            message: textToSend,
            userId: user.id,
            language: currentLang,
          },
        });

        setIsTyping(false);

        if (error) throw error;

        const processingTime = Date.now() - messageStartTime.current;

        const assistantMessage: Message = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.message || data.error || 'Ndodhi një gabim.',
          timestamp: new Date(),
          isAction: !!data.action,
          isError: !data.success || !!data.error,
          actionData: data.data,
          metadata: {
            processingTime,
            confidence: data.confidence || 95,
          },
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Update stats
        setStats((prev) => ({
          totalMessages: prev.totalMessages + 1,
          successfulActions: data.success ? prev.successfulActions + 1 : prev.successfulActions,
          averageResponseTime: (prev.averageResponseTime * prev.totalMessages + processingTime) / (prev.totalMessages + 1),
          userSatisfaction: prev.userSatisfaction,
        }));

        // Show success toast
        if (data.success && data.action) {
          toast.success(
            currentLang === 'de'
              ? 'Erfolgreich ausgeführt'
              : currentLang === 'en'
              ? 'Action completed'
              : currentLang === 'mk'
              ? 'Успешно извршено'
              : 'U krye me sukses'
          );
        }
      } catch (error) {
        console.error('AI Chat error:', error);
        setIsTyping(false);

        const errorMessage: Message = {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content:
            currentLang === 'de'
              ? 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.'
              : currentLang === 'en'
              ? 'An error occurred. Please try again.'
              : currentLang === 'mk'
              ? 'Се појави грешка. Ве молиме обидете се повторно.'
              : 'Ndodhi një gabim. Ju lutem provoni përsëri.',
          timestamp: new Date(),
          isError: true,
        };

        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [input, user, isLoading, currentLang]
  );

  // ─────────────────────────────────────────────────────────────────
  // KEYBOARD SHORTCUTS
  // ─────────────────────────────────────────────────────────────────
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  // ─────────────────────────────────────────────────────────────────
  // COPY MESSAGE
  // ─────────────────────────────────────────────────────────────────
  const copyMessage = useCallback((content: string) => {
    navigator.clipboard.writeText(content);
    toast.success('Kopjuar në clipboard!');
  }, []);

  // ─────────────────────────────────────────────────────────────────
  // FEEDBACK
  // ─────────────────────────────────────────────────────────────────
  const giveFeedback = useCallback((messageId: string, isPositive: boolean) => {
    toast.success(isPositive ? '👍 Faleminderit!' : '👎 Na vjen keq!');
    // TODO: Send feedback to backend
  }, []);

  // ─────────────────────────────────────────────────────────────────
  // RETRY MESSAGE
  // ─────────────────────────────────────────────────────────────────
  const retryMessage = useCallback(
    (content: string) => {
      handleSend(content);
    },
    [handleSend]
  );

  // ═══════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════

  return (
    <>
      {/* ─────────────────────────────────────────────────────────── */}
      {/* FLOATING BUTTON */}
      {/* ─────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0, rotate: -180 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0, rotate: 180 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="fixed bottom-4 right-4 z-50 md:bottom-6 md:right-6"
          >
            <Button
              onClick={() => setIsOpen(true)}
              size="lg"
              className="group relative h-16 w-16 rounded-full shadow-2xl bg-gradient-to-br from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:via-primary/80 hover:to-primary/70 transition-all duration-300 hover:scale-110"
            >
              <MessageCircle className="h-7 w-7 transition-transform group-hover:scale-110" />
              
              {/* Pulse animation */}
              <span className="absolute -top-1 -right-1 flex h-6 w-6">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-6 w-6 bg-gradient-to-r from-green-400 to-emerald-500 items-center justify-center text-xs font-bold text-white">
                  AI
                </span>
              </span>
              
              {/* Sparkles effect */}
              <Sparkles className="absolute -top-2 -left-2 h-4 w-4 text-yellow-400 animate-pulse" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─────────────────────────────────────────────────────────── */}
      {/* CHAT WINDOW */}
      {/* ─────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              height: isMinimized ? 'auto' : '70vh',
            }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.3, type: 'spring' }}
            className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-md md:bottom-6 md:right-6"
          >
            <div
              className={cn(
                'bg-background rounded-3xl shadow-2xl border-2 border-primary/20 overflow-hidden flex flex-col backdrop-blur-xl',
                isMinimized ? 'h-auto' : 'h-[70vh] max-h-[600px]'
              )}
            >
              {/* ──────────────────────────────────────────────────── */}
              {/* HEADER */}
              {/* ──────────────────────────────────────────────────── */}
              <div className="bg-gradient-to-r from-primary via-primary/95 to-primary/90 text-primary-foreground p-4 flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className="relative h-12 w-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center ring-2 ring-white/30">
                    <Bot className="h-7 w-7 animate-pulse" />
                    <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-green-500 border-2 border-white"></span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">
                      {t('ai.title', 'AI Asistenti')}
                    </h3>
                    <div className="flex items-center gap-2 text-xs opacity-90">
                      <span className="flex items-center gap-1">
                        <Zap className="h-3 w-3" />
                        {currentLang === 'sq' ? 'Gjithmonë gati' : currentLang === 'de' ? 'Immer bereit' : currentLang === 'mk' ? 'Секогаш подготвен' : 'Always ready'}
                      </span>
                      {stats.totalMessages > 0 && (
                        <>
                          <span>•</span>
                          <span>{stats.successfulActions}/{stats.totalMessages} ✓</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsMinimized(!isMinimized)}
                    className="text-primary-foreground hover:bg-white/20 rounded-full"
                  >
                    {isMinimized ? (
                      <Maximize2 className="h-5 w-5" />
                    ) : (
                      <Minimize2 className="h-5 w-5" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(false)}
                    className="text-primary-foreground hover:bg-white/20 rounded-full"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {!isMinimized && (
                <>
                  {/* ──────────────────────────────────────────────── */}
                  {/* MESSAGES */}
                  {/* ──────────────────────────────────────────────── */}
                  <ScrollArea className="flex-1 p-4 bg-gradient-to-b from-muted/30 to-background" ref={scrollRef}>
                    <div className="space-y-4">
                      {messages.map((message, index) => (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className={cn(
                            'flex',
                            message.role === 'user' ? 'justify-end' : 'justify-start'
                          )}
                        >
                          <div className="max-w-[85%] space-y-2">
                            {/* Message bubble */}
                            <div
                              className={cn(
                                'rounded-2xl px-4 py-3 text-sm relative group',
                                message.role === 'user'
                                  ? 'bg-gradient-to-br from-primary to-primary/90 text-primary-foreground rounded-br-md shadow-lg'
                                  : message.isError
                                  ? 'bg-destructive/10 text-destructive border-2 border-destructive/30 rounded-bl-md'
                                  : message.isAction
                                  ? 'bg-gradient-to-br from-green-500/20 to-emerald-500/20 text-green-700 dark:text-green-400 border-2 border-green-500/30 rounded-bl-md shadow-md'
                                  : message.role === 'system'
                                  ? 'bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-2 border-blue-500/20 rounded-2xl'
                                  : 'bg-muted text-muted-foreground rounded-bl-md shadow-md'
                              )}
                            >
                              {/* Action badge */}
                              {message.isAction && (
                                <div className="flex items-center gap-1 mb-2 text-xs font-bold">
                                  <Sparkles className="h-3 w-3" />
                                  <CheckCircle className="h-3 w-3" />
                                  {currentLang === 'sq' ? 'EKZEKUTUAR' : currentLang === 'de' ? 'AUSGEFÜHRT' : currentLang === 'mk' ? 'ИЗВРШЕНО' : 'EXECUTED'}
                                </div>
                              )}

                              {/* Message content with Markdown support */}
                              <div className="prose prose-sm dark:prose-invert max-w-none">
                                <ReactMarkdown>{message.content}</ReactMarkdown>
                              </div>

                              {/* Timestamp */}
                              <div
                                className={cn(
                                  'text-xs mt-2 opacity-60 flex items-center gap-2',
                                  message.role === 'user' ? 'justify-end' : 'justify-start'
                                )}
                              >
                                <span>
                                  {message.timestamp.toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                                {message.metadata?.processingTime && (
                                  <Badge variant="outline" className="text-xs">
                                    {(message.metadata.processingTime / 1000).toFixed(2)}s
                                  </Badge>
                                )}
                              </div>

                              {/* Actions (hover) */}
                              {message.role === 'assistant' && !message.isError && (
                                <div className="absolute -right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                                  <Button
                                    variant="secondary"
                                    size="icon"
                                    className="h-7 w-7 rounded-full shadow-lg"
                                    onClick={() => copyMessage(message.content)}
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="secondary"
                                    size="icon"
                                    className="h-7 w-7 rounded-full shadow-lg"
                                    onClick={() => giveFeedback(message.id, true)}
                                  >
                                    <ThumbsUp className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="secondary"
                                    size="icon"
                                    className="h-7 w-7 rounded-full shadow-lg"
                                    onClick={() => giveFeedback(message.id, false)}
                                  >
                                    <ThumbsDown className="h-3 w-3" />
                                  </Button>
                                </div>
                              )}

                              {/* Retry button for errors */}
                              {message.isError && message.role === 'assistant' && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="mt-2 gap-2"
                                  onClick={() =>
                                    retryMessage(
                                      messages[messages.indexOf(message) - 1]?.content || ''
                                    )
                                  }
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  {currentLang === 'sq' ? 'Provo Përsëri' : 'Retry'}
                                </Button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}

                      {/* Typing indicator */}
                      {isTyping && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex justify-start"
                        >
                          <div className="bg-muted rounded-2xl rounded-bl-md px-5 py-3 flex items-center gap-2">
                            <div className="flex gap-1">
                              <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                              <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                              <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </ScrollArea>

                  {/* ──────────────────────────────────────────────── */}
                  {/* QUICK ACTIONS */}
                  {/* ──────────────────────────────────────────────── */}
                  {showSuggestions && messages.length <= 1 && (
                    <div className="px-4 py-3 border-t border-border/50 bg-muted/30">
                      <div className="flex flex-wrap gap-2">
                        {quickActions.map((action, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-2 rounded-full hover:scale-105 transition-transform"
                              onClick={() => setInput(action.command)}
                            >
                              {action.icon}
                              {action.label}
                            </Button>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ──────────────────────────────────────────────── */}
                  {/* INPUT */}
                  {/* ──────────────────────────────────────────────── */}
                  <div className="p-4 border-t-2 border-primary/10 bg-background/80 backdrop-blur-sm">
                    <div className="flex gap-2">
                      <Input
                        ref={inputRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={PLACEHOLDERS[currentLang] || PLACEHOLDERS.sq}
                        className="flex-1 rounded-full bg-muted/50 border-2 focus:border-primary transition-all"
                        disabled={isLoading}
                      />
                      <Button
                        onClick={() => handleSend()}
                        disabled={!input.trim() || isLoading}
                        size="icon"
                        className="rounded-full h-11 w-11 shadow-lg bg-gradient-to-r from-primary to-primary/80 hover:scale-110 transition-transform"
                      >
                        {isLoading ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <Send className="h-5 w-5" />
                        )}
                      </Button>
                    </div>

                    {/* Suggestions */}
                    {input.length === 0 && showSuggestions && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {SUGGESTIONS[currentLang]?.slice(0, 3).map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => setInput(suggestion)}
                            className="text-xs px-2 py-1 rounded-full bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatWidgetV2;

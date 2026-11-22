import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, CheckCircle2, Sparkles, Loader2, AlertCircle, Image as ImageIcon, Mic, Square, Paperclip } from 'lucide-react';
import { TransactionItem, formatCOP } from '../data/mockData';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  attachmentType?: 'image' | 'audio';
  attachmentPreview?: string;
  functionExecuted?: {
    name: string;
    args: any;
  };
  timestamp: string;
}

interface AssistantDrawerProps {
  currentBudget: number;
  totalExpenses: number;
  userName?: string;
  transactions: TransactionItem[];
  onRegisterExpense: (expense: Omit<TransactionItem, 'id'>) => void;
  onUpdateExpense: (updated: TransactionItem) => void;
  onDeleteExpense: (id: string) => void;
}

export const AssistantDrawer: React.FC<AssistantDrawerProps> = ({
  currentBudget,
  totalExpenses,
  userName = 'Wilson Paredes',
  transactions,
  onRegisterExpense,
  onUpdateExpense,
  onDeleteExpense,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      role: 'assistant',
      content: `¡Hola ${userName}! Soy tu asistente financiero. Puedes registrar, **editar** ("cambia el almuerzo a 40000") o **borrar** ("elimina el transporte") gastos usando lenguaje natural, imágenes o audio.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Multimodal attachments state
  const [attachedImage, setAttachedImage] = useState<{ data: string; mimeType: string; preview: string } | null>(null);
  const [attachedAudio, setAttachedAudio] = useState<{ data: string; mimeType: string; preview: string } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle Image Upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      setAttachedImage({
        data: base64String,
        mimeType: file.type || 'image/jpeg',
        preview: reader.result as string,
      });
    };
    reader.readAsDataURL(file);
  };

  // Start Voice Recording
  const startRecording = async () => {
    audioChunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1];
          setAttachedAudio({
            data: base64String,
            mimeType: 'audio/webm',
            preview: 'Nota de voz grabada',
          });
        };
        reader.readAsDataURL(audioBlob);

        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert('No se pudo acceder al micrófono. Por favor verifica los permisos en la configuración.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !attachedImage && !attachedAudio) || isLoading) return;

    const userMsgText = input.trim() || (attachedImage ? '[Imagen de recibo adjunta]' : '[Nota de voz adjunta]');
    const imgData = attachedImage;
    const audData = attachedAudio;

    setInput('');
    setAttachedImage(null);
    setAttachedAudio(null);

    const userMessage: Message = {
      id: 'u_' + Date.now(),
      role: 'user',
      content: userMsgText,
      attachmentType: imgData ? 'image' : audData ? 'audio' : undefined,
      attachmentPreview: imgData?.preview || audData?.preview,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const currentDateStr = new Date().toISOString().split('T')[0];

      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({ role: m.role, content: m.content })),
          currentBudget,
          totalExpenses,
          userName,
          currentDate: currentDateStr,
          transactions,
          image: imgData ? { data: imgData.data, mimeType: imgData.mimeType } : undefined,
          audio: audData ? { data: audData.data, mimeType: audData.mimeType } : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        let errorMsg = data.error || 'Ocurrió un error inesperado al conectar con el asistente.';
        
        if (data.code === 'HIGH_DEMAND' || response.status === 503) {
          errorMsg = 'El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.';
        } else if (data.code === 'QUOTA_EXCEEDED' || response.status === 429) {
          errorMsg = 'He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.';
        }

        throw new Error(errorMsg);
      }

      let assistantText = data.text;
      let executedFunc: any = null;

      if (data.functionCalls && data.functionCalls.length > 0) {
        const fc = data.functionCalls[0];
        const args = fc.args;

        if (fc.name === 'registerExpense') {
          const expenseItem: Omit<TransactionItem, 'id'> = {
            name: args.description || 'Gasto registrado por IA',
            amount: Number(args.amount) || 0,
            date: args.date || new Date().toLocaleDateString('es-CO'),
            type: 'Expense',
            status: 'Paid',
            category: args.category || 'Otros',
            notes: 'Registrado con Asistente IA',
            paymentMethod: 'Asistente IA',
          };
          onRegisterExpense(expenseItem);
          executedFunc = { name: 'registerExpense', args };
        } else if (fc.name === 'editExpense') {
          // Find matching transaction
          const query = (args.searchQuery || '').toLowerCase();
          const found = transactions.find((t) => t.name.toLowerCase().includes(query) || t.category.toLowerCase().includes(query));
          if (found) {
            const updated: TransactionItem = {
              ...found,
              name: args.newDescription || found.name,
              amount: args.newAmount ? Number(args.newAmount) : found.amount,
              category: args.newCategory || found.category,
            };
            onUpdateExpense(updated);
            executedFunc = { name: 'editExpense', args };
          } else {
            assistantText = `No encontré ningún gasto que coincida con "${args.searchQuery}" para editar, ${userName}.`;
          }
        } else if (fc.name === 'deleteExpense') {
          const query = (args.searchQuery || '').toLowerCase();
          const found = transactions.find((t) => t.name.toLowerCase().includes(query) || t.category.toLowerCase().includes(query));
          if (found) {
            onDeleteExpense(found.id);
            executedFunc = { name: 'deleteExpense', args };
          } else {
            assistantText = `No encontré ningún gasto que coincida con "${args.searchQuery}" para eliminar, ${userName}.`;
          }
        }
      }

      const assistantMessage: Message = {
        id: 'a_' + Date.now(),
        role: 'assistant',
        content: assistantText,
        functionExecuted: executedFunc,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      const errorMessage: Message = {
        id: 'err_' + Date.now(),
        role: 'assistant',
        content: err.message || 'Error de conexión con el servidor.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Assistant Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-[#5B3DF5] to-purple-600 text-white shadow-2xl hover:scale-105 transition-all flex items-center justify-center relative group border-2 border-purple-400/40 cursor-pointer"
          aria-label="Abrir asistente financiero"
        >
          <Sparkles className="w-6 h-6 animate-pulse" />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-950 animate-ping" />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-950" />
        </button>
      </div>

      {/* Drawer / Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-full max-w-sm sm:max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col h-[560px] overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-[#5B3DF5] flex items-center justify-center border border-purple-500/30">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
                  <span>Asistente IA CRUD</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                </h3>
                <p className="text-[11px] text-slate-400">Registra, edita y borra con IA</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-900/60">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-sm ${
                      isUser
                        ? 'bg-[#5B3DF5] text-white rounded-br-none'
                        : 'bg-slate-800 text-slate-200 border border-slate-700/80 rounded-bl-none'
                    }`}
                  >
                    {msg.attachmentType === 'image' && msg.attachmentPreview && (
                      <div className="mb-2.5 overflow-hidden rounded-xl border border-white/20">
                        <img src={msg.attachmentPreview} alt="Ticket adjunto" className="w-full h-32 object-cover" />
                      </div>
                    )}
                    {msg.attachmentType === 'audio' && (
                      <div className="mb-2.5 bg-purple-900/40 border border-purple-500/30 px-3 py-2 rounded-xl text-xs flex items-center space-x-2 text-purple-200">
                        <Mic className="w-4 h-4 text-purple-400 animate-pulse" />
                        <span>🎤 Nota de voz adjunta</span>
                      </div>
                    )}

                    <div className="whitespace-pre-wrap">{msg.content}</div>

                    {msg.functionExecuted && (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-700/60 flex items-center space-x-2 text-emerald-400 font-semibold text-[11px]">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>¡Acción completada con éxito en el dashboard!</span>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 px-1">{msg.timestamp}</span>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start space-x-2">
                <div className="bg-slate-800 border border-slate-700 rounded-2xl rounded-bl-none px-4 py-3 text-xs text-slate-300 flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#5B3DF5]" />
                  <span>Gestionando gastos con IA...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Attachment Previews */}
          {(attachedImage || attachedAudio) && (
            <div className="px-4 py-2 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
              <div className="flex items-center space-x-2 truncate">
                {attachedImage && (
                  <span className="inline-flex items-center space-x-1 bg-purple-500/20 text-purple-300 px-2.5 py-1 rounded-lg border border-purple-500/30">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[150px]">Ticket adjunto</span>
                  </span>
                )}
                {attachedAudio && (
                  <span className="inline-flex items-center space-x-1 bg-purple-500/20 text-purple-300 px-2.5 py-1 rounded-lg border border-purple-500/30">
                    <Mic className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[150px]">Nota de voz adjunta</span>
                  </span>
                )}
              </div>
              <button
                onClick={() => {
                  setAttachedImage(null);
                  setAttachedAudio(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <input
            type="file"
            ref={imageInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
          />

          {/* Input Form */}
          <form onSubmit={handleSendMessage} className="p-3 bg-slate-950 border-t border-slate-800 flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                title="Subir ticket (Imagen)"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                  isRecording ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white'
                }`}
                title={isRecording ? 'Detener grabación' : 'Grabar nota de voz'}
              >
                {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>

            <input
              type="text"
              placeholder={isRecording ? 'Grabando audio...' : 'Escribe, edita o borra gastos...'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading || isRecording}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
            />
            <button
              type="submit"
              disabled={isLoading || (!input.trim() && !attachedImage && !attachedAudio)}
              className="w-10 h-10 rounded-xl bg-[#5B3DF5] hover:bg-[#4a2fe0] disabled:opacity-50 disabled:cursor-not-allowed text-white flex items-center justify-center transition-all shrink-0 shadow-md cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
